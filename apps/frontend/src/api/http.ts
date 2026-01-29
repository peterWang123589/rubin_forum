import axios, { AxiosError } from "axios";
import { useUserStore } from "../stores/useUserStore";
import { useToast } from "../composables/useToast";
import { config } from "../config";

const http = axios.create({
  baseURL: config.apiBase,
  withCredentials: false,
});

http.interceptors.request.use((config) => {
  const store = useUserStore();
  const token = store.accessToken;
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshing: Promise<string | null> | null = null;
let refreshRetries = 0;
let waitingRequests = 0; // Track how many requests are waiting for refresh
const MAX_REFRESH_RETRIES = 3;

// Helper function to wait with exponential backoff
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

http.interceptors.response.use(
  (resp) => resp,
  async (error: AxiosError) => {
    const store = useUserStore();
    const toast = useToast();

    // 处理统一错误响应格式
    const responseData = error.response?.data as
      | {
          success?: boolean;
          error?: { code?: string; message?: string };
        }
      | undefined;

    // 获取错误信息
    const errorMessage = responseData?.error?.message || "请求失败，请稍后重试";
    const errorCode = responseData?.error?.code;

    if (error.response?.status === 401) {
      // Try to refresh if we have a refresh token
      if (store.refreshToken && refreshRetries < MAX_REFRESH_RETRIES) {
        // Check if a refresh is already in progress
        if (!refreshing) {
          // No refresh in progress, start a new one
          refreshRetries++;
          waitingRequests = 1;
          console.log(
            `[HTTP] 🔄 Token expired, initiating refresh (attempt ${refreshRetries}/${MAX_REFRESH_RETRIES})`
          );

          refreshing = (async () => {
            try {
              // Exponential backoff: 500ms, 1000ms, 1500ms
              if (refreshRetries > 1) {
                const backoffTime = 500 * refreshRetries;
                console.log(
                  `[HTTP] ⏳ Waiting ${backoffTime}ms before retry...`
                );
                await delay(backoffTime);
              }

              const newToken = await store.refreshTokens();
              console.log(
                `[HTTP] ✅ Token refresh successful! ${waitingRequests} request(s) will retry.`
              );
              refreshRetries = 0; // Reset counter on success
              return newToken;
            } catch (e) {
              console.error(
                `[HTTP] ❌ Token refresh failed (attempt ${refreshRetries}/${MAX_REFRESH_RETRIES}):`,
                e
              );
              return null;
            } finally {
              // Reset waiting counter after refresh completes
              waitingRequests = 0;
            }
          })();
        } else {
          // A refresh is already in progress, this request will wait for it
          waitingRequests++;
          console.log(
            `[HTTP] ⏸️  Request queued, waiting for ongoing refresh (${waitingRequests} waiting)...`
          );
        }

        // Wait for the shared refresh promise
        const newToken = await refreshing;
        refreshing = null;

        if (newToken && error.config) {
          // Refresh succeeded, retry the original request with new token
          console.log(`[HTTP] ♻️  Retrying request with fresh token`);
          error.config.headers = error.config.headers ?? {};
          error.config.headers.Authorization = `Bearer ${newToken}`;
          return http.request(error.config);
        } else {
          // Refresh failed, but we haven't exceeded max retries yet
          if (refreshRetries < MAX_REFRESH_RETRIES && error.config) {
            console.log(
              "[HTTP] ⚠️  Refresh attempt failed, will retry on next request"
            );
            return Promise.reject(error);
          }
        }
      }

      // Max retries exceeded or no refresh token - force logout
      console.warn(
        "[HTTP] 🚪 Max refresh retries exceeded or no refresh token, logging out..."
      );
      refreshRetries = 0; // Reset for next session
      waitingRequests = 0;
      await store.logout();

      // Store message for login page to display
      sessionStorage.setItem("auth_expired_message", "登录已过期，请重新登录");

      // Redirect to login
      window.location.href = "/login?expired=1";

      return Promise.reject(error);
    }

    // 显示错误消息（排除一些不需要显示的情况）
    const silentErrorCodes = ["TOKEN_EXPIRED", "UNAUTHORIZED"];
    if (errorCode && !silentErrorCodes.includes(errorCode)) {
      toast.show(errorMessage, "error");
    } else if (!errorCode && error.response?.status !== 401) {
      // 非统一格式的错误也显示
      toast.show(errorMessage, "error");
    }

    // 将错误信息附加到 error 对象上，方便业务代码获取
    (error as any).errorCode = errorCode;
    (error as any).errorMessage = errorMessage;

    return Promise.reject(error);
  }
);

export default http;
