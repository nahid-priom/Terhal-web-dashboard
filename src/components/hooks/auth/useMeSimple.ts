import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import type { IGetMeResp, IUserSchema } from "@/apis/users";
import Users from "@/apis/users";
import axiosInstance from "@/libs/axiosInstance";
import useAuthStore from "@/store/authStore";

import { useToast } from "../common/use-toast";

/**
 * Unified user type
 * - getMe() -> IGetMeResp['data']
 * - getUserById() -> IUserSchema
 */
type UserState = IGetMeResp["data"] | IUserSchema | null;

export const useMeSimple = (locale: string) => {
  const router = useRouter();
  const { toast } = useToast();

  const [me, setMe] = useState<UserState>(null);
  const [loading, setLoading] = useState(true);

  const usersApi = useMemo(() => new Users(axiosInstance), []);

  // =========================
  // Get logged-in user (ME)
  // =========================
  const fetchMe = useCallback(async () => {
    setLoading(true);
    try {
      const resp = await usersApi.getMe();
      const user = resp.data.data;

      setMe(user);
      useAuthStore.getState().setUserId(user.id);
      useAuthStore.getState().setAgencyBalance(user.agencyBalance);
    } catch (error: any) {
      console.error("Failed to fetch user data:", error);
      toast({
        variant: "error",
        type: "foreground",
        description: error?.message || "Error fetching user data.",
      });
      router.push(`/${locale}/sign-in`);
    } finally {
      setLoading(false);
    }
  }, [locale, router, toast, usersApi]);

  // =========================
  // Get user by ID (Admin)
  // =========================
  const getUserById = useCallback(
    async (userId?: string) => {
      if (!userId) return;

      setLoading(true);
      try {
        const resp = await usersApi.getUserById(userId);
        setMe(resp.data.data);
        return resp.data.data;
      } catch (error: any) {
        console.error("Failed to fetch user by id:", error);
        toast({
          variant: "error",
          description: error?.message || "Error fetching user data.",
        });
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [toast, usersApi]
  );

  // =========================
  // Initial load
  // =========================
  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      void fetchMe();
    } else {
      router.push(`/${locale}/sign-in`);
    }
  }, [fetchMe, locale, router]);

  return {
    me,
    loading,
    refetch: fetchMe,
    getUserById,
  };
};
