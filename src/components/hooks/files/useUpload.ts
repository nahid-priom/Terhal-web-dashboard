import { useState } from "react";
import { useToast } from "../common/use-toast";
import File from "@/apis/file";
import axiosInstance from "@/libs/axiosInstance";

export const useFileUpload = () => {
	const { toast } = useToast();

	const file = new File(axiosInstance);
	const [loading, setLoading] = useState(false);
	const uploadSingle = async (formData: FormData) => {
		try {
			setLoading(true);
			const resp = await file.upload(formData);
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
			return null;
		} finally {
			setLoading(false);
		}
	};

	const getFile = async (id: string) => {
		try {
			setLoading(true);
			const resp = await file.get(id);
			return resp.data;
		} catch (error: any) {
			console.error(error);
			toast({
				type: "foreground",
				description: error.message,
			});
			return null;
		} finally {
			setLoading(false);
		}
	};

	return { loading, uploadSingle, getFile };
};
