import { useState } from "react";
import { useToast } from "../common/use-toast";
import axiosInstance from "@/libs/axiosInstance";

export const useAgency = () => {
	const [loading, setLoading] = useState(false);
	const { toast } = useToast();
	const [agencies, setAgencies] = useState<[]>([]);

	const onCreateAgency = async (data: any) => {
		try {
			setLoading(true);
			await axiosInstance.post("/users", data);
			toast({
				description: "Agency is created.",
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

	const getAgencies = async () => {
		try {
			setLoading(true);
			const resp = await axiosInstance.get("/users/agencies", {
				params: { page: 1, take: 10 },
			});
			// toast({
			// 	description: "Agency is created.",
			// });
			setAgencies(resp.data.data);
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

	return { onCreateAgency, loading, getAgencies, agencies };
};
