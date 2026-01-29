import { defineStore } from "pinia";
import { computed, ref } from "vue";
import type { User } from "@rubin-types/core";
import { config } from "@/config";
import {
  login as apiLogin,
  register as apiRegister,
  refresh as apiRefresh,
} from "@/api/auth";

export const useUserStore = defineStore(
  "user",
  () => {
    const current = ref<User | null>(null);
    const accessToken = ref<string | null>(null);
    const refreshToken = ref<string | null>(null);

    const isAuthenticated = computed(
      () => !!accessToken.value && !!current.value
    );

    async function login(account: string, password: string) {
      const data = await apiLogin(account, password);
      applyAuth(data);
      // Auto-connect to chat
      const { useDmStore } = await import("./useDmStore");
      useDmStore().connect();
      return data;
    }

    async function register(email: string, username: string, password: string) {
      const data = await apiRegister(email, username, password);
      applyAuth(data);
      // Auto-connect to chat
      const { useDmStore } = await import("./useDmStore");
      useDmStore().connect();
      return data;
    }

    async function logout() {
      // Disconnect socket before clearing tokens
      const { useDmStore } = await import("./useDmStore");
      useDmStore().disconnect();
      console.log("[UserStore] Socket disconnected on logout");

      current.value = null;
      accessToken.value = null;
      refreshToken.value = null;
    }

    async function refreshTokens() {
      if (!refreshToken.value) return null;
      const data = await apiRefresh(refreshToken.value);
      applyAuth(data);
      return accessToken.value;
    }

    function applyAuth(data: {
      user: User;
      accessToken: string;
      refreshToken: string;
    }) {
      current.value = data.user;
      accessToken.value = data.accessToken;
      refreshToken.value = data.refreshToken;
    }

    async function fetchCurrentUser() {
      if (!accessToken.value) return;
      try {
        const response = await fetch(`${config.apiBase}/users/me`, {
          headers: { Authorization: `Bearer ${accessToken.value}` },
        });
        if (response.ok) {
          current.value = await response.json();
        }
      } catch (e) {
        console.error("Failed to fetch current user", e);
      }
    }

    async function initialize() {
      if (isAuthenticated.value) {
        console.log(
          "[UserStore] Initializing socket connection for logged in user"
        );
        const { useDmStore } = await import("./useDmStore");
        useDmStore().connect();
        // Sync user data on init
        fetchCurrentUser();
      }
    }

    return {
      current,
      accessToken,
      refreshToken,
      isAuthenticated,
      login,
      register,
      logout,
      refreshTokens,
      fetchCurrentUser,
      initialize,
    };
  },
  { persist: true }
);
