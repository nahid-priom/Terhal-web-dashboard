import axiosInstance from "@/libs/axiosInstance";
import { useRouter } from "next/navigation";
import { useToast } from "../common/use-toast";
import { useState } from "react";
import {useTranslations} from "next-intl";

interface ILoginProps {
	username: string;
	password: string;
}

interface ILoginResp {
	accessToken: string;
	refreshToken: string;
	role: string;
}

export const useLogin = (locale: string) => {
	const router = useRouter();
	const { toast } = useToast();
	const [loading, setLoading] = useState(false);
	const r = useTranslations('RootLayout');

	const onLoginSubmit = async (data: Readonly<ILoginProps>) => {
		try {
			setLoading(true);
			const resp = await axiosInstance.post<ILoginResp>("/auth/login", data);
			localStorage.setItem("accessToken", resp.data.accessToken);
			localStorage.setItem("refreshToken", resp.data.refreshToken);
			localStorage.setItem("role", resp.data.role);
			router.push(`/${locale}/panel`);
			toast({
				variant: "success",
				description: r('welcome_to_panel'),
			});
		} catch (error: any) {
			console.error(error);
			toast({
				variant: "error",
				type: "foreground",
				description: error.message,
			});
		} finally {
			setLoading(false);
		}
	};

	return { onLoginSubmit, loading };
};
