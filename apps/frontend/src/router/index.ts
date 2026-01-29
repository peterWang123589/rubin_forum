import { createRouter, createWebHistory } from "vue-router";
import HomePage from "../pages/HomePage.vue";
import ThreadListPage from "../pages/ThreadListPage.vue";
import ThreadDetailPage from "../pages/ThreadDetailPage.vue";
import DmPage from "../pages/DmPage.vue";
import LoginPage from "../pages/LoginPage.vue";
import RegisterPage from "../pages/RegisterPage.vue";
import ForgotPasswordPage from "../pages/ForgotPasswordPage.vue";
import ResetPasswordPage from "../pages/ResetPasswordPage.vue";
import PostEditorPage from "../pages/PostEditorPage.vue";
import ProfileEditPage from "../pages/ProfileEditPage.vue";
import CommentDemoPage from "../pages/CommentDemoPage.vue";
import HistoryPage from "../pages/HistoryPage.vue";
import ProfilePage from "../pages/ProfilePage.vue";
import { useUserStore } from "../stores/useUserStore";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", redirect: "/home" },
    { path: "/home", component: HomePage },
    { path: "/threads", component: ThreadListPage },
    { path: "/threads/:id", component: ThreadDetailPage },
    { path: "/dm", component: DmPage, meta: { requiresAuth: true } },
    { path: "/login", component: LoginPage },
    { path: "/register", component: RegisterPage },
    { path: "/forgot", component: ForgotPasswordPage },
    { path: "/reset", component: ResetPasswordPage },
    {
      path: "/post/create",
      component: PostEditorPage,
      meta: { requiresAuth: true },
    },
    {
      path: "/post/edit/:id",
      component: PostEditorPage,
      meta: { requiresAuth: true },
    },
    {
      path: "/profile/edit",
      component: ProfileEditPage,
      meta: { requiresAuth: true },
    },
    {
      path: "/profile/:userId",
      component: ProfilePage,
    },
    { path: "/comment-demo", component: CommentDemoPage },
    {
      path: "/notifications/comments",
      component: () =>
        import("../pages/notifications/CommentNotifications.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/notifications/followers",
      component: () =>
        import("../pages/notifications/FollowerNotifications.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/history",
      component: HistoryPage,
      meta: { requiresAuth: true },
    },
  ],
});

router.beforeEach(async (to) => {
  const user = useUserStore();

  // Check if route requires authentication
  if (to.meta.requiresAuth) {
    // No token at all - redirect immediately
    if (!user.accessToken) {
      sessionStorage.setItem("auth_expired_message", "请先登录后再访问该页面");
      return { path: "/login", query: { redirect: to.fullPath } };
    }

    // Has token but might be expired - try to validate by refreshing
    // This ensures stale tokens in localStorage are caught
    try {
      // Try a lightweight validation - refresh tokens proactively
      // Only do this if we suspect token might be stale (e.g., page reload)
      if (!user.current) {
        // Token exists but user info is missing - likely stale localStorage
        const newToken = await user.refreshTokens();
        if (!newToken) {
          await user.logout();
          sessionStorage.setItem(
            "auth_expired_message",
            "登录已过期，请重新登录"
          );
          return { path: "/login", query: { redirect: to.fullPath } };
        }
      }
    } catch {
      await user.logout();
      sessionStorage.setItem("auth_expired_message", "登录已过期，请重新登录");
      return { path: "/login", query: { redirect: to.fullPath } };
    }
  }

  // Redirect logged-in users away from login/register
  if (
    (to.path === "/login" || to.path === "/register") &&
    user.isAuthenticated
  ) {
    return { path: "/home" };
  }

  return true;
});

export default router;
