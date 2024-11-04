import axiosInstance from "@/libs/axiosInstance";
import { useToast } from "../common/use-toast";
import { useEffect, useState } from "react";

interface IMeResp {
	messageKey: string;
	data: {
		id: string;
		username: string;
		email: string;
		agencyName: string;
		role: string;
		status: string;
		avatar: string;
		createdAt: string;
	};
	message: string;
}

export const useGetMe = () => {
	const [me, setMe] = useState<IMeResp | undefined>(undefined);
	const { toast } = useToast();

	const getMe = async () => {
		try {
			const resp = await axiosInstance.get<IMeResp>("/users/me");
			setMe(resp.data);
		} catch (error: any) {
			console.error(error);
			toast({
				type: "foreground",
				description: error.message,
			});
		}
	};

	useEffect(() => {
		getMe();
	}, []);

	return { me };
};
