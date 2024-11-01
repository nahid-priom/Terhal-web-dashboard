import { useState } from "react";
import { useToast } from "../common/use-toast";
import axiosInstance from "@/libs/axiosInstance";

export const useFileUpload = () => {
	const { toast } = useToast();
	const [loading, setLoading] = useState(false);
	const uploadSingle = async (formData: FormData) => {
		try {
			setLoading(true);
			const resp = await axiosInstance.post("/files/upload", formData, {
				headers: {
					"Content-Type": "multipart/form-data",
				},
			});
			toast({
				description: "File has been uploaded",
			});
			return resp.data;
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

	const getFile = async (id: string) => {
		try {
			setLoading(true);
			const resp = await axiosInstance.get(`/files/${id}`);
			return resp.data;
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

	return { loading, uploadSingle, getFile };
};
