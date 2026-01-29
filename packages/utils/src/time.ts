import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

export function formatDate(value: string | number | Date, format = "YYYY-MM-DD HH:mm") {
  return dayjs(value).format(format);
}

export function timeAgo(value: string | number | Date) {
  return dayjs(value).fromNow();
}

export function isToday(value: string | number | Date) {
  return dayjs(value).isSame(dayjs(), "day");
}

export function isYesterday(value: string | number | Date) {
  return dayjs(value).isSame(dayjs().subtract(1, "day"), "day");
}
