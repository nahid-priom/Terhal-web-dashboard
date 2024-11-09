import { useState } from "react";
import { useToast } from "../common/use-toast";
import Users, {
	IAgencySchema,
	ICreateUser,
	IGetAgencySchema,
} from "@/apis/users";
import axiosInstance from "@/libs/axiosInstance";

export interface UserListDataSchema {
	id: string;
	username: string;
	email: string;
	agencyName: string;
	role: string;
	status: string;
	avatar: string;
	createdAt: string;
	offerCount: number;
}

export interface IGetUserListResp {
	data: UserListDataSchema[];
}

export const useAgency = () => {
	const [loading, setLoading] = useState(false);
	const { toast } = useToast();
	const [agencies, setAgencies] = useState<IGetAgencySchema["data"]>([]);
	const [agency, setAgency] = useState<IAgencySchema | undefined>(undefined);
	const users = new Users(axiosInstance);

	const onCreateAgency = async (data: ICreateUser) => {
		try {
			setLoading(true);
			await users.createUser(data);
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

	const getAgencies = async ({
		page = 1,
		take = 10,
	}: {
		page?: number;
		take?: number;
	}) => {
		try {
			setLoading(true);
			const resp = await users.getUserList({
				pagination: { page, take },
				filters: [{ field: "role", operation: "equal", value: "agency" }],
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

	const getAgency = async (id: string) => {
		try {
			setLoading(true);
			const resp = await users.getUserList({
				pagination: { page: 1, take: 10 },
				filters: [{ field: "id", operation: "equal", value: id }],
			});
			// toast({
			// 	description: "Agency is created.",
			// });
			setAgency(resp.data.data[0]);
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

	const onUpdateAgency = async (id: string, data: Partial<ICreateUser>) => {
		try {
			setLoading(true);
			await users.updateAgency(id, data);
			toast({
				description: "Agency is updated.",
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

	const removeAgency = async (id: string) => {
		try {
			setLoading(true);
			await users.removeAgency(id);
			toast({
				description: "Agency is removed.",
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

	return {
		onCreateAgency,
		loading,
		getAgencies,
		agencies,
		removeAgency,
		onUpdateAgency,
		getAgency,
		agency,
	};
};
