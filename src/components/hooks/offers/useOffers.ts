import { useQuery } from '@tanstack/react-query';
import Offers from '@/apis/offers';
import axiosInstance from '@/libs/axiosInstance';

const offersService = new Offers(axiosInstance);

export function useOffers(params: {
  page?: number;
  id?: string;
  offerId?: string;
  take?: number;
  searchTerm?: string;
  category?: string;
  categories?: string[];
  agency?: string;
  status?: string;
  fromDate?: Date | null;
  toDate?: Date | null;
}) {
  const body: any = {
    pagination: { page: params.page || 1, take: params.take || 10 },
    filters: [],
  };

  if (params.searchTerm) {
    body.searchTerm = params.searchTerm;
  }
 if (params.id ) {
    body.filters.push({ field: 'id', operation: 'equal', value: params.id });
  }
 if (params.offerId ) {
    body.filters.push({ field: 'offerId', operation: 'equal', value: params.offerId });
  }
  if (params.categories && params.categories.length > 0) {
    body.filters.push({ field: 'categories', operation: 'equal', value: params.categories });
  } else if (params.category) {
    body.filters.push({ field: 'categories', operation: 'equal', value: [params.category] });
  }

  if (params.agency) {
    body.filters.push({ field: 'agency', operation: 'equal', value: params.agency });
  }

  if (params.status) {
    body.filters.push({ field: 'status', operation: 'equal', value: params.status });
  }

  if (params.fromDate && params.toDate) {
    const startOfDay = new Date(params.fromDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(params.toDate);
    endOfDay.setHours(23, 59, 59, 999);

    const formatDateToLocalISOString = (date: Date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');
      const ms = String(date.getMilliseconds()).padStart(3, '0');

      return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}.${ms}`;
    };

    body.filters.push({
      field: 'startDate',
      operation: 'range',
      value: [formatDateToLocalISOString(startOfDay), formatDateToLocalISOString(endOfDay)],
    });
  }

  return useQuery({
    queryKey: ['offers', JSON.stringify(params)],
    queryFn: async () => {
      try {
        const res = await offersService.getList(body);
        const data = res.data;

      //  if (
      //   Array.isArray(data?.data) &&
      //   data.data.length === 0 &&
      //   params.searchTerm &&
      //   /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/.test(params.searchTerm)
      // ) {
      //     try {
      //       const singleOffer = await axiosInstance.get(
      //         `https://develop-api.terhal.app/offers/${params.searchTerm}`
      //       );
      //       if (singleOffer?.data) {
      //        return {
      //       data: [singleOffer.data],
      //       meta: {
      //         page: 1,
      //         pageCount: 1,
      //         hasNextPage: false,
      //         hasPreviousPage: false,
      //       },
      //     };

      //       }
      //     } catch (err) {
      //       console.warn('Offer not found by ID:', err);
      //     }
      //   }

        return data;
      } catch (err) {
        console.error('Error fetching offers:', err);
        throw err;
      }
    },
  });
}
