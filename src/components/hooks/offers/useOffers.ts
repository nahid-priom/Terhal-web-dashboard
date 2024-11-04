import { useState } from "react";
import { useToast } from "../common/use-toast";
import axiosInstance from "@/libs/axiosInstance";

interface CreateOfferSchema {
	name: string;
	price: {
		adult: number;
		children: number;
		infant: number;
	};
	from: string;
	to: string;
	startDate: string;
	endDate: string;
	images: string[];
	imagesId: string[];
	status: "active" | "deactive";

	createdAt?: string;
}

export interface OfferSchema {
	id: string;
	name: string;
	price: {
		adult: number;
		children: number;
		infant: number;
		_id: string;
	};
	from: string;
	to: string;
	startDate: string;
	endDate: string;
	images: string[];
	imagesId: string[];
	agency: {
		username: string;
		email: string;
		role: string;
		status: string;
		createdAt: string;
	};
	status: string;
	createdAt?: string;
}

export const useOffers = () => {
	const [loading, setLoading] = useState(false);
	const { toast } = useToast();
	const [offers, setOffers] = useState<OfferSchema[]>([]);
	const [offer, setOffer] = useState<OfferSchema | null>(null);

	const createOffer = async (data: CreateOfferSchema) => {
		try {
			setLoading(true);
			await axiosInstance.post<OfferSchema>("/offers", data);
			toast({
				description: "Offer is created.",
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

	const updateOffer = async (id: string, data: Partial<CreateOfferSchema>) => {
		try {
			setLoading(true);
			await axiosInstance.patch(`/offers/${id}`, data);
			toast({
				description: "Offer updated.",
			});
			await getOfferById(id);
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

	const getOfferById = async (offerId: string) => {
		try {
			setLoading(true);
			const resp = await axiosInstance.get<OfferSchema>(`/offers/${offerId}`);
			// toast({
			// 	description: "Agency is created.",
			// });
			setOffer(resp.data);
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

	const deleteOffer = async (offerId: string) => {
		try {
			setLoading(true);
			await axiosInstance.delete(`/offers/${offerId}`);
			toast({
				description: "Offer removed.",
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

	const getOffers = async ({
		page = 1,
		take = 10,
	}: {
		page?: number;
		take?: number;
	}) => {
		try {
			setLoading(true);
			const resp = await axiosInstance.get<{ data: OfferSchema[] }>(
				"/offers/agencies",
				{
					params: { page, take },
				}
			);
			// toast({
			// 	description: "Agency is created.",
			// });
			setOffers(resp.data.data);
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
		createOffer,
		loading,
		getOffers,
		offers,
		getOfferById,
		offer,
		deleteOffer,
		updateOffer,
	};
};
