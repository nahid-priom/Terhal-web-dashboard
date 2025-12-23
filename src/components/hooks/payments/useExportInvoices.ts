import { useMutation } from '@tanstack/react-query';

import Invoices from '@/apis/invoices';
import { toast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';

const invoicesService = new Invoices(axiosInstance);

interface ExportInvoicesParams {
  searchTerm?: string;
  status?: string;
  agencyId?: string;
  id?: string;
  invoiceId?: string;
  sortBy?: string;
  order?: 'ASC' | 'DESC';
}

export function useExportInvoices() {

  return useMutation({
    mutationFn: async (params: ExportInvoicesParams) => {
      const body: any = {
        filters: [],
        sort: params.sortBy ? { sortBy: params.sortBy, order: params.order || 'ASC' } : undefined,
      };

      if (params.searchTerm) {
        body.searchTerm = params.searchTerm;
      }

      if (params.status) {
        body.filters.push({ field: 'status', operation: 'equal', value: params.status });
      }

      if (params.agencyId) {
        body.filters.push({ field: 'agency', operation: 'equal', value: params.agencyId });
      }
      if (params.invoiceId) {
        body.filters.push({ field: 'invoiceId', operation: 'equal', value: params.invoiceId });
      }
      if (params.id) {
        body.filters.push({ field: 'id', operation: 'equal', value: params.id });
      }

      const response = await invoicesService.exportExcel(body);
      return response.data;
    },
    onSuccess: (data) => {
      // Create a blob URL and trigger download
      const blob = new Blob([data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoices_${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast({
        variant: 'success',
        description: 'Export completed successfully',
      });
    },
    onError: (error: any) => {
      toast({
        variant: 'error',
        description: error?.response?.data?.message || error.message || 'Export failed',
      });
    },
  });
} 


interface DownloadInvoicePdfParams {
  invoiceId: string; // the invoice id you want to download
}

export function useDownloadInvoicePdf() {
  return useMutation({
    mutationFn: async ({ invoiceId }: DownloadInvoicePdfParams) => {
      // Call backend endpoint to get PDF
      const response = await axiosInstance.get(`/invoices/${invoiceId}/receipt/pdf`, {
        responseType: 'blob', // important to get binary data
      });

      return response.data;
    },
    onSuccess: (data: Blob) => {
      // Create a blob URL and trigger download
      const url = window.URL.createObjectURL(new Blob([data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoice_${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast({
        variant: 'success',
        description: 'PDF downloaded successfully',
      });
    },
    onError: (error: any) => {
      toast({
        variant: 'error',
        description: error?.response?.data?.message || error.message || 'Failed to download PDF',
      });
    },
  });
}
