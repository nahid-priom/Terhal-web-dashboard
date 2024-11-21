import { useRouter } from "next/navigation";
import { useToast } from "../common/use-toast";
import Auth from "@/apis/auth";
import { useEffect } from "react";
import axiosInstance from "@/libs/axiosInstance";

export const useRefreshToken = () => {
	const router = useRouter();
	const { toast } = useToast();
	const auth = new Auth(axiosInstance);

	const callRefreshToken = async () => {
		const refreshToken = localStorage.getItem("refreshToken");
		if (refreshToken) {
			try {
				const {
					data: { accessToken, refreshToken: newRefreshToken },
				} = await auth.revalidateToken(refreshToken);
				localStorage.setItem("accessToken", accessToken);
				localStorage.setItem("refreshToken", newRefreshToken);
			} catch (error: any) {
				router.push("/ar/sign-in");
				toast({
					type: "background",
					description: error.message,
				});
			} finally {
			}
		}
	};

	useEffect(() => {
		const timer = setInterval(
			() => {
				callRefreshToken();
			},
			2 * 60 * 1000
		);

		return () => clearInterval(timer);
	}, []);
};
