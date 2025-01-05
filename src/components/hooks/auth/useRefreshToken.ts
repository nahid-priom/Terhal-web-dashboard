// import axiosInstance from "@/libs/axiosInstance";
// import { useRouter } from "next/navigation";
// import { useToast } from "../common/use-toast";
// import { useEffect, useState } from "react";

// interface IGetTokens {
// 	accessToken: string;
// 	refreshToken: string;
// }

export const useRefreshToken = (locale: string) => {
  console.log(locale);
  // const [token, setToken] = useState(localStorage.getItem("refreshToken"));
  // const refreshToken = localStorage.getItem("refreshToken");
  // const router = useRouter();
  // const { toast } = useToast();
  // const getNewTokens = async () => {
  // 	try {
  // 		const resp = await axiosInstance.post<IGetTokens>("/(center)/refresh", {
  // 			refreshToken,
  // 		});
  // 		localStorage.setItem("accessToken", resp.data.accessToken);
  // 		localStorage.setItem("refreshToken", resp.data.refreshToken);
  // 		setToken(resp.data.refreshToken);
  // 	} catch (error: any) {
  // 		localStorage.removeItem("accessToken");
  // 		localStorage.removeItem("refreshToken");
  // 		setToken(null);
  // 		router.push(`/${locale}/sign-in`);
  // 		console.error(error);
  // 		toast({
  // 			type: "foreground",
  // 			description: error.message,
  // 		});
  // 	}
  // };
  // useEffect(() => {
  // 	const timer = setInterval(
  // 		() => {
  // 			if (refreshToken) {
  // 				getNewTokens();
  // 			}
  // 		},
  // 		2 * 60 * 1000
  // 	);
  // 	return () => clearInterval(timer);
  // }, [token]);
};
