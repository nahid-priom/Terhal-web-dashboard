import { useQuery } from '@tanstack/react-query';

import Offers from '@/apis/offers';
import axiosInstance from '@/libs/axiosInstance';

const offersService = new Offers(axiosInstance);

export function useOffers(params: {
  page?: number;
  take?: number;
  searchTerm?: string;
  category?: string; // deprecated, kept for backward compatibility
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
  // Support legacy single category and new multi-categories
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
    queryKey: ['offers', body],
    queryFn: () => offersService.getList(body).then(res => res.data),
  });
}
