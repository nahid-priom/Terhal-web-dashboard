import type { ColumnDef } from '@tanstack/react-table';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useState } from 'react';

import type { IInvoice } from '@/apis/invoices';
import { Eye, Ticket } from '@/components/icons';
import { dateWithMonthFormatterLocale } from '@/utils/locale-date';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@radix-ui/react-dropdown-menu';
import { ArrowDownNarrowWide, ChevronDown, MoreVertical, RotateCcw } from 'lucide-react';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/common/dialog';
import axiosInstance from '@/libs/axiosInstance';
import { toast } from '../common/use-toast';
import { shortenId } from '@/utils/Helpers';
import { useRestoreInvoice } from './useInvoices';

// Define Payment Status Enum
enum PaymentStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
}

// Function to get localized status text based on the locale
const getLocalizedStatus = (status: PaymentStatus, locale: string) => {
  const statusTranslations: Record<string, Record<PaymentStatus, string>> = {
    en: {
      PENDING: 'Pending',
      PAID: 'Paid',
      CANCELLED: 'Cancelled',
      REFUNDED: 'Refunded',
    },
    ar: {
      PENDING: 'معلق',
      PAID: 'مدفوع',
      CANCELLED: 'ملغي',
      REFUNDED: 'مسترد',
    },
  };

  return statusTranslations[locale]?.[status] || status;
};

// Function to get status styles
const getStatusStyles = (status: PaymentStatus) => {
  switch (status) {
    case PaymentStatus.PENDING:
      return { bg: 'bg-yellow-100', text: 'text-yellow-800' };
    case PaymentStatus.PAID:
      return { bg: 'bg-green-100', text: 'text-green-800' };
    case PaymentStatus.CANCELLED:
      return { bg: 'bg-red-100', text: 'text-red-800' };
    case PaymentStatus.REFUNDED:
      return { bg: 'bg-blue-100', text: 'text-blue-800' };
    default:
      return { bg: 'bg-gray-100', text: 'text-gray-800' };
  }
};


export default function useColumnBooking(locale: string) {
  const getInitialRole = () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('role') || 'agency';
    }
    return 'agency';
  };
  const restoreMutation = useRestoreInvoice();

  const [role, setRole] = useState<string>(getInitialRole());

  useEffect(() => {
    const storedRole = localStorage.getItem("role") || "agency";
    setRole(storedRole);
  }, []);

  const t = useTranslations('translations');
  const isAccountant = typeof window !== 'undefined' && localStorage.getItem('role') === 'accountant';

  const columns = useMemo(
    () =>
      [
        {
          accessorKey: 'invoiceId',
          header: t('components.table.fields.bookingID'),
          cell: ({ row }) => {
            const realId = row.original.invoiceId;
            const id = row.original.id;
            return (
              <span
                className="font-normal text-sm text-gray-600 select-text"
                data-real-id={realId}
                onCopy={(e) => {
                  e.preventDefault();
                  navigator.clipboard.writeText(realId ?? id);
                }}
              >
                {realId ?? shortenId(id)}
              </span>
            );
          }
        },
        {
          accessorKey: 'amount',
          header: t('components.table.fields.amount'),
          cell: ({ row }) => (
            <>
              {row?.original?.amount}
              {' '}
              {row?.original?.currency}
            </>
          ),
        },
        {
          accessorKey: 'discountAmount',
          header: t('components.table.fields.discountAmount'),
          cell: ({ row }) => (
            <>
              {row?.original?.discountAmount}
              {' '}
              {row?.original?.currency}
            </>
          ),
        },
        {
          accessorKey: 'finalAmount',
          header: t('components.table.fields.finalAmount'),
          cell: ({ row }) => (
            <>
              {row?.original?.finalAmount}
              {' '}
              {row?.original?.currency}
            </>
          ),
        },
        {
          accessorKey: 'customer',
          header: t('components.table.fields.customer'),
          cell: ({ row }) => {
            const status = row.original.status as PaymentStatus;
            return (
              <>
                {row?.original?.user?.firstName}
                {' '}
                {row?.original?.user?.lastName}
              </>
            );
          },
          enableSorting: false,
        },
        {
          accessorKey: 'agency',
          header: t('components.table.fields.agency'),
          cell: ({ row }) => <>{row?.original?.agency?.agencyName}</>,
          enableSorting: false,
        },
        {
          accessorKey: 'createdAt',
          header: t('components.table.fields.date'),
          cell: ({ row }) => (
            <div>{dateWithMonthFormatterLocale(row?.original?.createdAt as unknown as Date, locale)}</div>
          ),
        },
        {
          accessorKey: 'offer',
          header: t('pages.offer.title'),
          cell: ({ row }) =>
            <Link href={row?.original?.request?.id ? `/${locale}/panel/requests/${row?.original?.request?.id}` : `/${locale}/panel/offers/${row?.original?.offer?.id}`} className='flex flex-wrap justify-start items-center gap-2 hover:underline'>
              {row?.original?.request?.id ? 'Request' : row?.original?.offer?.name} {" - "}
              {row?.original?.request?.id ? row?.original?.request?.requestId ?? row?.original?.request?.id.splice(8) : row?.original?.offer?.offerId}
            </Link>,
          enableSorting: false,
        },
        {
          accessorKey: "status",
          header: t("components.table.fields.status"),
          cell: ({ row }) => {
            const status = row.original.status as PaymentStatus;
            const { bg, text } = getStatusStyles(status);
            const localizedStatus = getLocalizedStatus(status, locale);
            const bookingId = row.original.id;

            const [open, setOpen] = useState(false);
            const [newStatus, setNewStatus] = useState(status);
            const [reason, setReason] = useState("");

            const handleSubmit = async () => {
              if (!reason || !newStatus) {
                toast({
                  description: "Please provide both status and reason.",
                  variant: "error",
                });
                return
              };
              try {
                await axiosInstance.post(`/invoices/${bookingId}/status-change-request`, {
                  requestedStatus: newStatus,
                  reason,
                });
                toast({
                  description: "Status update request submitted successfully.",
                  variant: "success",
                });
                setOpen(false);
              } catch (err: any) {
                toast({
                  description: err?.response?.data?.errors?.join(", ") || err?.response?.data?.message || "Failed to submit status update request.",
                  variant: "error",
                });
                console.error("Status update failed", err?.response?.data?.errors?.join(", ") || err?.response?.data?.message);
              }
            };

            return (
              <>
                <div className="flex justify-start items-center gap-1">
                  <span
                    className={`rounded-full px-3 py-2 text-sm font-medium ${bg} ${text}`}
                  >
                    {localizedStatus}
                  </span>

                  {/* Down Arrow that opens modal */}
                  {role === 'agency' && <MoreVertical
                    className="cursor-pointer"
                    onClick={() => setOpen(true)}
                  />}
                </div>

                {/* Modal */}
                {role === 'agency' && <Dialog open={open} onOpenChange={setOpen}>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle className='text-primary-400 font-normal'>Update Payment Status</DialogTitle>
                    </DialogHeader>

                    <div className="flex flex-col gap-4">

                      {/* Status Dropdown */}
                      <div className='w-full'>
                        <label className="block mb-2 font-medium">Status</label>

                        <DropdownMenu >
                          <DropdownMenuTrigger asChild>
                            <button
                              className="w-full border rounded p-2 flex justify-between items-center text-left"
                            >
                              {newStatus
                                ? newStatus.replace("_", " ").toLowerCase().replace(/\b\w/g, c => c.toUpperCase())
                                : "Select Status"}
                              <ChevronDown className="h-4 w-4 opacity-60" />
                            </button>
                          </DropdownMenuTrigger>

                          <DropdownMenuContent className="w-[var(--radix-dropdown-menu-trigger-width)] min-w-[var(--radix-dropdown-menu-trigger-width)] bg-white shadow-md rounded-md p-1"
                            align="start">
                            {[
                              { value: "PAID", label: "Paid" },
                              { value: "CANCELLED", label: "Cancelled" },
                              { value: "PENDING", label: "Pending" },
                              { value: "PARTIALLY_PAID", label: "Partially Paid" },
                              { value: "REFUNDED", label: "Refunded" },
                            ].map((status) => (
                              <DropdownMenuItem
                                key={status.value}
                                asChild
                              >
                                <button
                                  className="flex w-full px-2 py-2 text-sm rounded-sm cursor-pointer hover:bg-gray-100"
                                  onClick={() => setNewStatus(status.value as PaymentStatus)}
                                >
                                  {status.label}
                                </button>
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>


                      {/* Reason Input */}
                      <div>
                        <label className="block mb-2 font-medium">Reason</label>
                        <textarea
                          className="w-full border rounded p-2"
                          rows={3}
                          value={reason}
                          onChange={(e) => setReason(e.target.value)}
                          placeholder="Describe why you're updating the status..."
                        />
                      </div>
                    </div>

                    <DialogFooter>
                      <button
                        className="px-4 py-2 bg-gray-200 rounded"
                        onClick={() => setOpen(false)}
                      >
                        Cancel
                      </button>
                      <button
                        className="px-4 py-2  text-white rounded bg-primary-300 hover:bg-primary-200"
                        onClick={handleSubmit}
                      >
                        Submit
                      </button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>}
              </>
            );
          },
        }
        ,
        {
          accessorKey: 'actions',
          header: '',
          cell: ({ row }) => {
            const isDeleted = row?.original?.isDeleted ?? false;
            if (isDeleted) {
              return null;
            }
            return (
              <div className="flex items-center gap-3">
                {(row.original.status === PaymentStatus.PAID || row.original.status === PaymentStatus.REFUNDED) && (
                  <Link href={`/${locale}/panel/bookings/${row.original.id}`}>
                    <Eye />
                  </Link>
                )}
                {row.original.status === PaymentStatus.PAID && !isAccountant && (
                  <Link href={`/${locale}/panel/bookings/${row.original.id}/tickets`}>
                    <Ticket />
                  </Link>
                )}

              </div >
            );
          },
          enableSorting: false,
        },
        {
          accessorKey: 'restore',
          header: '',
          cell: ({ row }) => {
            const isDeleted = row.original.isDeleted;

            if (!isDeleted) return null;

            return (
              <button
                onClick={() => restoreMutation.mutate(row.original.id)}
                disabled={restoreMutation.isPending}
                className="text-primary-400 hover:text-primary-300 disabled:opacity-50"
                title="Restore booking"
              >
                <RotateCcw size={18} />
              </button>
            );
          },
          enableSorting: false,
        },

      ] as ColumnDef<IInvoice>[],
    [locale],
  );

  return columns;
}
