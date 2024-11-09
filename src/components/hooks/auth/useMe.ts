import Users, { IGetMeResp } from "@/apis/users";
import { useEffect, useState } from "react";
import { useToast } from "../common/use-toast";
import { useRouter } from "next/navigation";
import axiosInstance from "@/libs/axiosInstance";

export const useMe = () => {
	const router = useRouter();
	const { toast } = useToast();
	const [me, setMe] = useState<IGetMeResp["data"] | null>(null);
	const users = new Users(axiosInstance);
	const getMe = async () => {
		try {
			const resp = await users.getMe();
			setMe(resp.data.data);
		} catch (error: any) {
			console.error(error);
			toast({
				type: "foreground",
				description: error.message,
			});
			router.push("/ar/sign-in");
		} finally {
		}
	};

	useEffect(() => {
		getMe();
	}, []);

	return me;
};
