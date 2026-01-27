import { useQuery } from "@tanstack/react-query";
import Offers from "@/apis/offers";
import axiosInstance from "@/libs/axiosInstance";

const offersService = new Offers(axiosInstance);

interface UseOffersParams {
  page?: number;
  take?: number;
  searchTerm?: string;
  category?: string;
  categories?: string[];
  status?: string;
  fromDate?: Date | null;
  toDate?: Date | null;

  // NEW
  agencyId?: string;

  // legacy
  id?: string;
  offerId?: string;
}

export function useOffers(params: UseOffersParams) {
  const body: any = {
    pagination: {
      page: params.page ?? 1,
      take: params.take ?? 10,
    },
    filters: [],
  };

  if (params.searchTerm) {
    body.searchTerm = params.searchTerm;
  }

  if (params.id) {
    body.filters.push({ field: "id", operation: "equal", value: params.id });
  }

  if (params.offerId) {
    body.filters.push({ field: "offerId", operation: "equal", value: params.offerId });
  }

  if (params.categories?.length) {
    body.filters.push({
      field: "categories",
      operation: "equal",
      value: params.categories,
    });
  } else if (params.category) {
    body.filters.push({
      field: "categories",
      operation: "equal",
      value: [params.category],
    });
  }

  if (params.status) {
    body.filters.push({ field: "status", operation: "equal", value: params.status });
  }

  if (params.fromDate && params.toDate) {
    const start = new Date(params.fromDate);
    start.setHours(0, 0, 0, 0);

    const end = new Date(params.toDate);
    end.setHours(23, 59, 59, 999);

    body.filters.push({
      field: "startDate",
      operation: "range",
      value: [start.toISOString(), end.toISOString()],
    });
  }

  return useQuery({
    queryKey: ["offers", params.agencyId ?? "all", body],
    enabled: Boolean(params.agencyId ?? true),

    queryFn: async () => {
      try {
        //  NEW: agency offers endpoint
        if (params.agencyId) {
          const res = await axiosInstance.post(
            `/offers/agency/${params.agencyId}/list`,
            body
          );
          return res.data;
        }

        // fallback (old behavior)
        const res = await offersService.getList(body);
        return res.data;
      } catch (error) {
        console.error("Error fetching offers:", error);
        throw error;
      }
    },
  });
}
