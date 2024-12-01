import { useRouter } from "next/navigation";
import { useToast } from "../common/use-toast";
import { useState } from "react";
import Auth, { ILogin } from "@/apis/auth";
import axiosInstance from "@/libs/axiosInstance";

export const useAuth = () => {
	const router = useRouter();
	const { toast } = useToast();
	const [loading, setLoading] = useState(false);
	const auth = new Auth(axiosInstance);

	const loginSubmit = async (data: Readonly<ILogin>, locale?: string) => {
		try {
			setLoading(true);
			const resp = await auth.login(data);
			localStorage.setItem("accessToken", resp.data.accessToken);
			localStorage.setItem("refreshToken", resp.data.refreshToken);
			localStorage.setItem("role", resp.data.role);
			router.push(`/${locale}/panel`);
			toast({
				description: "Welcome to panel",
			});
		} catch (error: any) {
			console.error(error);
			toast({
				type: "foreground",
				description: error.message,
			});
		} finally {
			setLoading(false);
		}
	};

	return { loginSubmit, loading };
};
