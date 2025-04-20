import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "../common/use-toast";

interface UpdateEsimStatusParams {
    id: string;
    status: "REQUESTED" | "PENDING" | "PAID";
}

// Mock API function - replace with your actual API call
const updateEsimStatusApi = async ({ id, status }: UpdateEsimStatusParams) => {
    // This is a placeholder. Replace with your actual API call
    const response = await fetch(`/api/esim/${id}/status`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
    });

    if (!response.ok) {
        throw new Error("Failed to update eSIM status");
    }

    return response.json();
};

export const useUpdateEsimStatus = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: updateEsimStatusApi,
        onSuccess: () => {
            toast({
                variant: "success",
                description: "eSIM status updated successfully",
            });
            // Invalidate and refetch relevant queries
            queryClient.invalidateQueries({ queryKey: ["esims"] });
        },
        onError: (error) => {
            toast({
                variant: "error",
                description: `Failed to update eSIM status: ${error.message}`,
            });
        },
    });
}; 