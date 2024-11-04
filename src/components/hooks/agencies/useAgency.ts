import { useState } from "react";
import { useToast } from "../common/use-toast";
import axiosInstance from "@/libs/axiosInstance";

interface ICreateUserProps {
	firstName?: string;
	lastName?: string;
	username: string;
	email: string;
	agencyName?: string;
	role: "user" | "agency";
	password: string;
	status: "active" | "de-active";
	avatar?: string;
}

interface ICreateUserResp {
	messageKey: string;
	data: {
		id: string;
		firstName: string;
		lastName: string;
		username: string;
		email: string;
		agencyName: string;
		role: string;
		password: string;
		status: "active" | "de-active";
		avatar: string;
		isDeleted: boolean;
		createdAt: string;
		updatedAt: string;
	};
	message: string;
}

interface IGetUserByIdResp {
	messageKey: string;
	data: {
		id: string;
		username: string;
		email: string;
		agencyName: string;
		role: "user" | "agency";
		status: "active" | "de-active";
		createdAt: string;
	};
	message: string;
}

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
	const [agencies, setAgencies] = useState<IGetUserListResp["data"]>([]);
	const [agency, setAgency] = useState<IGetUserByIdResp | undefined>(undefined);

	const onCreateAgency = async (data: Readonly<ICreateUserProps>) => {
		try {
			setLoading(true);
			await axiosInstance.post<ICreateUserResp>("/users", data);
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
		take = 20,
		page = 1,
	}: {
		take?: number;
		page?: number;
	}) => {
		try {
			setLoading(true);
			const resp = await axiosInstance.get<IGetUserListResp>(
				"/users/agencies",
				{
					params: { page, take, sortBy: "createdAt", order: "DESC" },
				}
			);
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

	const getAgencyById = async (id: string) => {
		try {
			setLoading(true);
			const resp = await axiosInstance.get<IGetUserByIdResp>(`/users/${id}`);
			// toast({
			// 	description: "Agency is created.",
			// });
			setAgency(resp.data);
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
		agency,
		getAgencyById,
	};
};
