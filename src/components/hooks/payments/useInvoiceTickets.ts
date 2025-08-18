import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { IInvoiceTicket, IInvoiceTicketInput } from '@/apis/invoices';
import Invoices from '@/apis/invoices';
import axiosInstance from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils';

const invoicesService = new Invoices(axiosInstance);

function normalizeTicketsPayload(input: any): IInvoiceTicket[] {
  // Resolve candidates from several possible response shapes
  const root = (input as any)?.data ?? input;
  const candidates = Array.isArray(root)
    ? root
    : Array.isArray(root?.tickets)
    ? root.tickets
    : Array.isArray(root?.data?.tickets)
    ? root.data.tickets
    : Array.isArray(root?.data)
    ? root.data
    : [];

  if (!Array.isArray(candidates)) return [];

  return (candidates as any[])
    .map((item) => {
      const fileMeta = (item as any)?.file ?? (item as any)?.fileMeta;
      const resolvedFileId = (item as any)?.fileId ?? fileMeta?.id ?? (item as any)?.id;
      const ticket: IInvoiceTicket = {
        fileId: resolvedFileId,
        description: (item as any)?.description ?? '',
        id: (item as any)?.id ?? (item as any)?._id,
        file: fileMeta
          ? {
              id: fileMeta.id ?? resolvedFileId,
              originalName: fileMeta.originalName,
              mimeType: fileMeta.mimeType,
              size: fileMeta.size,
              filePath: fileMeta.filePath,
            }
          : undefined,
        createdAt: (item as any)?.createdAt,
        updatedAt: (item as any)?.updatedAt,
      };
      return ticket;
    })
    .filter((t) => Boolean(t.fileId));
}

export function useInvoiceTickets(invoiceId: string) {
  return useQuery<IInvoiceTicket[], Error, IInvoiceTicket[], readonly [string, string]>({
    queryKey: ['invoice-tickets', invoiceId],
    queryFn: async () => {
      const resp = await invoicesService.listTickets(invoiceId);
      // First attempt the common wrapper extraction
      try {
        const extracted = extractData<any>(resp);
        return normalizeTicketsPayload(extracted);
      } catch (_) {
        // Robust fallback normalizer over raw axios response
        return normalizeTicketsPayload(resp as any);
      }
    },
    enabled: !!invoiceId,
  });
}

export function useAppendInvoiceTickets(invoiceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (tickets: IInvoiceTicketInput[]) => invoicesService.appendTickets(invoiceId, tickets),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['invoice-tickets', invoiceId] });
    },
  });
}

export function useSetInvoiceTickets(invoiceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (tickets: IInvoiceTicketInput[]) => invoicesService.setTickets(invoiceId, tickets),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['invoice-tickets', invoiceId] });
    },
  });
}

export function useEditInvoiceTicket(invoiceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (params: { fileId: string; payload: Partial<IInvoiceTicketInput> & { fileId?: string } }) =>
      invoicesService.editTicket(invoiceId, params.fileId, params.payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['invoice-tickets', invoiceId] });
    },
  });
}

export function useRemoveInvoiceTicket(invoiceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (fileId: string) => invoicesService.removeTicket(invoiceId, fileId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['invoice-tickets', invoiceId] });
    },
  });
}


