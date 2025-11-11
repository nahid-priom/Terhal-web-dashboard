import { useMutation } from "@tanstack/react-query";
import axiosInstance from "@/libs/axiosInstance";

export function useConfirmOffer() {
    return useMutation({
        mutationFn: async (id: string) => {
            const res = await axiosInstance.patch(`/offers/${id}/confirm`);
            return res.data;
        },
    });
}
