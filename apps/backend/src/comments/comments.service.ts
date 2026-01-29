import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, IsNull } from "typeorm";
import { Comment } from "./comment.entity";
import { CreateCommentDto } from "./dto/create-comment.dto";
import { User } from "../users/user.entity";
import { Post } from "../posts/post.entity";
import { NotificationsService } from "../notifications/notifications.service";
import { NotificationType } from "../notifications/entities/notification.entity";

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment)
    private commentsRepository: Repository<Comment>,
    @InjectRepository(Post)
    private postsRepository: Repository<Post>,
    private notificationsService: NotificationsService
  ) {}

  async create(createCommentDto: CreateCommentDto, user: any) {
    const post = await this.postsRepository.findOneBy({
      id: createCommentDto.postId,
    });
    if (!post) {
      throw new NotFoundException("Post not found");
    }

    const authorId = user.id || user.userId;

    const comment = this.commentsRepository.create({
      ...createCommentDto,
      authorId: authorId,
      postId: post.id,
      // author: user, // user is not a valid Entity (missing id), so don't set it to avoid TypeORM errors
      post: post,
      rootId: createCommentDto.parentId ? undefined : null, // Todo: optimize rootId logic if needed
    });

    if (createCommentDto.parentId) {
      const parent = await this.commentsRepository.findOneBy({
        id: createCommentDto.parentId,
      });
      if (parent) {
        // If parent is a Reply (has rootId), inherit it. If parent is Root (no rootId), parent IS the root.
        comment.rootId = parent.rootId || parent.id;
      }
    }

    const saved = await this.commentsRepository.save(comment);

    // Notify logic
    try {
      if (createCommentDto.parentId) {
        // Find parent to notify its author
        const parent = await this.commentsRepository.findOneBy({
          id: createCommentDto.parentId,
        });

        // Set to track notified users to avoid duplicate notifications
        const notifiedUsers = new Set<number>();

        // 1. Notify parent comment author (if not self)
        if (parent && parent.authorId !== authorId) {
          await this.notificationsService.create({
            type: NotificationType.COMMENT_REPLY,
            senderId: authorId,
            recipientId: parent.authorId,
            relatedEntityId: saved.id,
            content: saved.content.substring(0, 50),
          });
          notifiedUsers.add(parent.authorId);
        }

        // 2. Notify replyToUserId if @mentioning someone different
        if (
          createCommentDto.replyToUserId &&
          createCommentDto.replyToUserId !== authorId &&
          !notifiedUsers.has(createCommentDto.replyToUserId)
        ) {
          await this.notificationsService.create({
            type: NotificationType.COMMENT_REPLY,
            senderId: authorId,
            recipientId: createCommentDto.replyToUserId,
            relatedEntityId: saved.id,
            content: saved.content.substring(0, 50),
          });
        }
      } else {
        // Root comment -> Notify Post Author
        if (post.authorId !== authorId) {
          await this.notificationsService.create({
            type: NotificationType.POST_COMMENT,
            senderId: authorId,
            recipientId: post.authorId,
            relatedEntityId: saved.id,
            content: saved.content.substring(0, 50),
          });
        }
      }
    } catch (error) {
      console.error("Failed to send notification", error);
    }

    return this.commentsRepository.findOne({
      where: { id: saved.id },
      relations: ["author", "replyToUser"],
    });
  }

  async findAll(postId: number, page: number = 1, limit: number = 20) {
    // 1. Fetch top-level comments for pagination
    const [comments, topLevelTotal] =
      await this.commentsRepository.findAndCount({
        where: { postId, parentId: IsNull() },
        relations: ["author"],
        order: { isTop: "DESC", pinnedAt: "DESC", createdAt: "DESC" },
        skip: (page - 1) * limit,
        take: limit,
      });

    // Get TRUE total count (comments + replies) for the UI
    const totalAll = await this.commentsRepository.count({
      where: { postId },
    });

    // 2. Populate reply counts and preview (Top 3) for each comment
    // This is N+1 but efficient enough for page size 20.
    const items = await Promise.all(
      comments.map(async (comment) => {
        const replyCount = await this.commentsRepository.count({
          where: { rootId: comment.id },
        });

        // Preview: Fetch latest 3 (or oldest 3?) - Bilibili usually shows earliest or high heat.
        // Let's show earliest 3 to keep context, or latest?
        // User asked for "Expand...". Usually we show top 3.
        const previewReplies = await this.commentsRepository.find({
          where: { rootId: comment.id },
          relations: ["author", "replyToUser"],
          order: { createdAt: "ASC" },
          take: 3,
        });

        return {
          ...comment,
          replyCount,
          replies: previewReplies, // Frontend can use this for initial display
        };
      })
    );

    return {
      items,
      total: topLevelTotal, // Pagination strictly on ROOT comments
      totalAll: totalAll, // For UI Header "Comments (X)"
      page,
      pageSize: limit,
      hasMore: topLevelTotal > page * limit,
    };
  }

  async findReplies(rootId: number, page: number = 1, limit: number = 10) {
    const [replies, total] = await this.commentsRepository.findAndCount({
      where: { rootId },
      relations: ["author", "replyToUser"],
      order: { createdAt: "ASC" },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      items: replies,
      total,
      page,
      pageSize: limit,
      hasMore: total > page * limit,
    };
  }

  async like(id: number) {
    // Simple increment for now. Real logic needs a Likes table.
    await this.commentsRepository.increment({ id }, "likeCount", 1);
    return { success: true };
  }

  async remove(id: number, userId: number) {
    const comment = await this.commentsRepository.findOne({
      where: { id },
      relations: ["post"],
    });
    if (!comment) throw new NotFoundException("Comment not found");

    // Permission check: Author OR Post Owner
    // We need to fetch the post author to verify owner.
    // comment.post is eager loaded above? No, relations uses "post" but we need "post.authorId".
    // Actually our entity has postId, so we can fetch post separately if needed.
    // Let's rely on TypeORM loading post.

    // Check if user is comment author
    const isAuthor = comment.authorId === userId;

    // Check if user is post owner
    let isPostOwner = false;
    if (comment.post) {
      // Ideally we check comment.post.authorId, but we might need to query it if not loaded.
      // The `post` relation in findOne only loads the object, check if authorId is accessible.
      // TypeORM relation usually loads the full object if joined.
      // But 'post' entity might not have authorId column explicitly if only via relation.
      // Let's explicitly fetch post with authorId if doubtful, or just check IDs.
      const post = await this.postsRepository.findOneBy({ id: comment.postId });
      if (post && post.authorId === userId) {
        isPostOwner = true;
      }
    }

    if (!isAuthor && !isPostOwner) {
      // Throw 403
      throw new Error(
        "Forbidden: You can only delete your own comments or you must be the post author."
      );
    }

    // Cascade Logic:
    // If it's a root comment (rootId is null), we must delete all replies (where rootId = id)
    // If it's a sub comment, we just delete it (and potentially its children if we had infinite depth, but we flattened).
    // Bilibili style: deeply nested are flattened under root.

    if (!comment.rootId) {
      // It is a root, delete all sub-comments
      await this.commentsRepository.delete({ rootId: id });
    }

    return this.commentsRepository.remove(comment);
  }

  async togglePin(id: number, userId: number) {
    const comment = await this.commentsRepository.findOneBy({ id });
    if (!comment) throw new NotFoundException("Comment not found");

    // Only root comments can be pinned
    if (comment.rootId) {
      throw new Error("Only top-level comments can be pinned");
    }

    // Only post owner can pin
    const post = await this.postsRepository.findOneBy({ id: comment.postId });
    if (!post || post.authorId !== userId) {
      throw new Error("Only the post author can pin comments");
    }

    // Toggle
    comment.isTop = !comment.isTop;
    comment.pinnedAt = comment.isTop ? new Date() : null;
    return this.commentsRepository.save(comment);
  }
  async findOne(id: number) {
    const comment = await this.commentsRepository.findOne({
      where: { id },
      relations: ["author"],
    });
    if (!comment) throw new NotFoundException("Comment not found");
    return comment;
  }
}
