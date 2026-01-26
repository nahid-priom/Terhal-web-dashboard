"use client";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { SortingState } from "@tanstack/react-table";
import { useTranslations } from "next-intl";

import { useNotifications } from "../hooks/notifications/useNotifications";
import BaseTable from "../panel/BaseTable";
import useNotificationColumns from "../hooks/notifications/useNotificationColumns";
import { Button } from "../common/button";
import { useNotificationAllAsSeen } from "../hooks/notifications/useNotinifactionAllAsSeen";
import { INotificationSchema, NotificationListDataSchema } from "@/apis/notifications";
import * as Dialog from '@radix-ui/react-dialog';
import { shortenId } from "@/utils/Helpers";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import useSocketStore from "@/store/useSocketStore";
import { useNotificationMarkAsSeen } from "../hooks/notifications/useNotificationMarkAsSeen";
import { useApproveStatusChange, useRejectStatusChange } from "../hooks/notifications/useApproveStatusChange";
import { useAgency } from "../hooks/agencies";
import { useNotificationsCount } from "../hooks/notifications/useNotificationsCount";
import { useToast } from "../hooks/common/use-toast";

interface NotificationsTableProps {
  locale: string;
}

export default function NotificationsTable({ locale }: NotificationsTableProps) {
  const t = useTranslations();
  const router = useRouter();
  const [pagination, setPagination] = useState({ page: 1, take: 10 });
  const [sorting, setSorting] = useState<SortingState>([]);
  const [selectedNotif, setSelectedNotif] = useState<INotificationSchema | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { notificationsCount, getNotificationsCount } = useNotificationsCount();
  const { toast } = useToast();
  const {
    setNewRequestHandler,
    setNewInvoiceHandler,
    setBookingStatusChangeRequest,
    setBookingStatusChangeRejected,
    //multi-listeners
    addNewNotificationHandler,
    removeNewNotificationHandler,
    addBookingStatusChangeApproved,
    removeBookingStatusChangeApproved,
  } = useSocketStore();

  const [totalUnSeen, setTotalUnSeen] = useState(0);
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    setRole(localStorage.getItem('role'));
  }, []);



  const { markAsSeen } = useNotificationMarkAsSeen();


  const [adminNotes, setAdminNotes] = useState("");
  const { mutateAsync: approveStatus, isPending: approving } = useApproveStatusChange();
  const { mutateAsync: rejectStatus, isPending: rejecting } = useRejectStatusChange();

  const [selectedAgencyId, setSelectedAgencyId] = useState<string | undefined>();
  const { data: agencyData } = useAgency(selectedAgencyId);
  // ---------- SOCKET HANDLERS ----------
  const refreshNotifications = useCallback(() => {
    getNotificationsCount();

  }, [getNotificationsCount]);

  useEffect(() => {
    if (role === 'agency' || role === 'admin') {
      getNotificationsCount();
    }
  }, [role, getNotificationsCount]);

  const handleNewRequest = useCallback(() => {
    refreshNotifications();
    getNotificationsCount();
    toast({ variant: 'success', title: t('translations.common.message.newRequest') });
  }, [refreshNotifications, toast, t]);

  const handleNewNotification = useCallback(() => {
    refreshNotifications();
    getNotificationsCount();
    toast({ variant: 'success', title: t('translations.common.message.newNotification') });
  }, [refreshNotifications, toast, t]);

  const handleBookingRequest = useCallback(() => {
    refreshNotifications();
    getNotificationsCount();
    toast({ variant: 'success', title: t('translations.common.message.bookingStatusChangeRequest') });
  }, [refreshNotifications, toast, t]);

  const handleBookingApproved = useCallback(() => {
    refreshNotifications();
    getNotificationsCount();
    toast({ variant: 'success', title: t('translations.common.message.bookingStatusChangeApproved') });
  }, [refreshNotifications, toast, t]);

  const handleBookingRejected = useCallback(() => {
    refreshNotifications();
    getNotificationsCount();
    toast({ variant: 'success', title: t('translations.common.message.bookingStatusChangeRejected') });
  }, [refreshNotifications, toast, t]);

  const handleNewInvoice = useCallback(() => {
    getNotificationsCount();
    toast({ variant: 'success', title: t('translations.common.message.newInvoice') });
  }, [getNotificationsCount, toast, t]);

  // ---------- COUNTS ----------
  useEffect(() => {
    if (role === 'agency' || role === 'admin') {
      getNotificationsCount();
    }
  }, [getNotificationsCount, role]);

  useEffect(() => {
    if ((role === 'agency' || role === 'admin') && notificationsCount?.data?.count !== undefined) {
      setTotalUnSeen(notificationsCount.data.count);
    }
  }, [notificationsCount, role]);

  // ---------- SOCKET REGISTRATION ----------
  useEffect(() => {
    if (role !== 'agency' && role !== 'admin') return;

    // ---------- single handlers ----------
    setNewRequestHandler(handleNewRequest);
    setNewInvoiceHandler(handleNewInvoice);
    setBookingStatusChangeRequest(handleBookingRequest);
    setBookingStatusChangeRejected(handleBookingRejected);

    // ---------- multi listeners ----------
    addNewNotificationHandler(handleNewNotification);
    addBookingStatusChangeApproved(handleBookingApproved);

    return () => {
      // cleanup
      removeNewNotificationHandler(handleNewNotification);
      removeBookingStatusChangeApproved(handleBookingApproved);
    };
  }, [
    role,

    // single
    setNewRequestHandler,
    setNewInvoiceHandler,
    setBookingStatusChangeRequest,
    setBookingStatusChangeRejected,

    // multi
    addNewNotificationHandler,
    removeNewNotificationHandler,
    addBookingStatusChangeApproved,
    removeBookingStatusChangeApproved,

    // handlers
    handleNewRequest,
    handleNewNotification,
    handleNewInvoice,
    handleBookingRequest,
    handleBookingApproved,
    handleBookingRejected,
  ]);


  // --- CLICK HANDLERS ---


  const handleNotificationClick = async (notif: any) => {
    if (!notif) return;

    // Mark as seen if unread
    if (!notif.status || notif.status !== 'SEEN') {
      await markAsSeen.mutateAsync(notif.id);
    }


    // ---------- REQUEST ----------
    if (notif.requestId) {
      router.push(`/${locale}/panel/requests/${notif.requestId}`);
      return;
    }

    // ---------- FALLBACK ----------
    setSelectedAgencyId(notif?.data?.agencyId);
    setSelectedNotif(notif);
    setIsDialogOpen(true);
  };

  const handleRowClick = (notification: INotificationSchema) => {
    setSelectedNotif(notification);
    setIsDialogOpen(true);
  };

  const apiSortBy = sorting?.[0]?.id;
  const apiSortOrder = sorting?.[0]?.desc ? "DESC" : "ASC";

  const { data: notificationsData, isLoading } = useNotifications({
    page: pagination.page,
    take: pagination.take,
    sortBy: apiSortBy,
    order: apiSortOrder,
  });

  const { markAllAsSeen } = useNotificationAllAsSeen();

  const handleMarkAllAsSeen = () => {
    markAllAsSeen.mutate();
  };

  const { columns } = useNotificationColumns({ locale, onRowClick: handleRowClick });

  const handleNextPage = () => {
    if (notificationsData?.meta?.hasNextPage) {
      setPagination((prev) => ({ ...prev, page: prev.page + 1 }));
    }
  };

  const handlePreviousPage = () => {
    if (notificationsData?.meta?.hasPreviousPage) {
      setPagination((prev) => ({ ...prev, page: prev.page - 1 }));
    }
  };

  /* ============================
     Notification Translator
  ============================ */
  const translatedNotif = useMemo(() => {
    if (!selectedNotif) return null;

    let title = selectedNotif.title ?? "";
    let message = selectedNotif.message ?? "";
    let reason: string | undefined;

    if (
      selectedNotif.type?.includes("BOOKING_STATUS") ||
      selectedNotif.data?.type?.includes("BOOKING_STATUS")
    ) {
      const match = message.match(/Reason\s*:\s*(.+)$/i);
      if (match) {
        reason = match[1];
        message = message.replace(match[0], "").trim();
      }
    }

    const offerMatch = message.match(/OFFER_CARD:([A-Za-z0-9]+)/);
    if (offerMatch) {
      message = message.replace(
        offerMatch[0],
        `OFFER_CARD:${shortenId(offerMatch[1] ?? "")}`
      );
    }

    const bookingMatch = message.match(/BOOKING_CARD:([a-fA-F0-9]+)/);
    if (bookingMatch) {
      message = message.replace(
        bookingMatch[0],
        `BOOKING_CARD:${shortenId(bookingMatch[1] ?? "")}`
      );
    }

    return {
      title,
      data: selectedNotif.data,
      message: message.replaceAll("$", "KWD"),
      reason,
    };
  }, [selectedNotif]);


  const notifNotBookingStatusReq = (selectedNotif?.data?.type !== "BOOKING_STATUS_CHANGE_REQUEST" && selectedNotif?.data?.type !== "BOOKING_STATUS_CHANGE_REJECTED" && selectedNotif?.data?.type !== "BOOKING_STATUS_CHANGE_APPROVED")

  const handleSortingChange = (
    updaterOrValue: SortingState | ((old: SortingState) => SortingState)
  ) => {
    setSorting((prevSorting) =>
      typeof updaterOrValue === "function"
        ? updaterOrValue(prevSorting)
        : updaterOrValue
    );
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  return (
    <div className="px-6 py-9">
      <div className="flex justify-end mb-4">
        <Button
          onClick={handleMarkAllAsSeen}
          disabled={markAllAsSeen.isPending}
          variant="outline"
        >
          {t("translations.components.table.fields.mark_all_as_seen")}
        </Button>
      </div>

      <BaseTable
        columns={columns}
        dateFilter={false}
        data={notificationsData?.data || []}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        locale={locale}
        meta={
          notificationsData?.meta || {
            page: 1,
            take: 10,
            itemCount: 0,
            pageCount: 0,
            hasPreviousPage: false,
            hasNextPage: false,
          }
        }
        loading={isLoading}
        onNextPage={handleNextPage}
        onPreviousPage={handlePreviousPage}

      />

      {/* ============================
          Dialog
      ============================ */}
      <Dialog.Root open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/30" />
          <Dialog.Content className="fixed z-50 left-1/2 top-1/2 w-[90%] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white px-5 pt-4 shadow-xl">
            <div className="flex justify-end">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                <X />
              </Button>
            </div>

            <Dialog.Title className="text-lg font-semibold mb-2">
              {translatedNotif?.title ||
                "_"}
            </Dialog.Title>

            <Dialog.Description className="text-sm text-gray-600 mb-4 flex flex-col justify-start gap-3">
              <div>
                {translatedNotif?.message ||
                  "_"}
              </div>
              <div className="text-sm text-gray-600 mb-4">
                {selectedNotif?.data?.type === 'BOOKING_STATUS_CHANGE_REQUEST' && (
                  <div className="space-y-2 mb-2">

                    <div className="text-md text-gray-700">
                      <span className="font-medium">Agency:</span>{' '}
                      {agencyData?.agencyName || '—'}
                    </div>

                    <div className="text-md text-gray-700 bg-blue-200/60 p-2 rounded-lg w-fit">
                      <Link
                        href={`/${locale}/panel/bookings/${selectedNotif?.data?.invoiceId ?? ""}`}

                        className="text-blue-600"
                      >
                        {t("translations.components.table.fields.booking_details")}
                      </Link>
                    </div>

                  </div>
                )}

                {selectedNotif?.createdAt && (
                  <div className="text-xs text-gray-400 mb-4">
                    {t('translations.components.table.fields.date')}:{' '}
                    {new Date(selectedNotif.createdAt).toLocaleString()}
                  </div>
                )}
                {selectedNotif?.data?.type === "BOOKING_STATUS_CHANGE_REQUEST" && (
                  <div className="mt-4">
                    {/* reason */}
                    {translatedNotif?.reason && (
                      <div className="text-sm text-gray-500">
                        <span className="font-medium">Reason:</span>{" "}
                        <p className="my-3 p-3 max-h-[200px] break-words overflow-y-auto">{translatedNotif.reason}</p>
                      </div>
                    )}
                    {/* Admin Notes Textarea */}
                    <label className="text-sm font-medium text-gray-700">
                      Admin Notes
                    </label>

                    <textarea
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      placeholder="Write admin notes..."
                      className="w-full border p-2 mt-1 rounded-lg text-sm focus:ring focus:ring-blue-300"
                      rows={4}
                    />

                    <div className="flex gap-3 mt-4">
                      <Button
                        variant="default"
                        className="w-full bg-primary-400 hover:bg-primary-200 text-white"
                        disabled={approving}
                        onClick={async () => {
                          try {
                            await approveStatus({
                              id: selectedNotif?.data?.requestId,
                              body: { adminNotes },
                            });
                            toast({ variant: "success", title: "Request Approved" });
                            setIsDialogOpen(false);
                            ;
                          } catch (error: any) {
                            toast({ variant: "error", description: error?.response?.data?.errors.join(", ") || "Approval failed" });
                          } finally {
                            setAdminNotes("");
                          }
                        }}
                      >
                        {approving ? "Approving..." : "Approve"}
                      </Button>

                      <Button
                        variant="default"
                        className="w-full bg-red-500 hover:bg-red-300 text-white"
                        disabled={rejecting}
                        onClick={async () => {
                          try {
                            await rejectStatus({
                              id: selectedNotif?.data?.requestId,
                              body: { adminNotes },
                            });
                            toast({ variant: "success", title: "Request Rejected" });

                            setIsDialogOpen(false);
                            ;
                          } catch (error: any) {
                            toast({ variant: "error", description: error?.response?.data?.errors.join(", ") || "Rejection failed" });
                          } finally {
                            setAdminNotes("");
                          }
                        }}
                      >
                        {rejecting ? "Rejecting..." : "Reject"}
                      </Button>
                    </div>

                  </div>
                )}

                {selectedNotif?.data?.requestId && notifNotBookingStatusReq && (
                  <div className="mt-3 flex flex-col gap-2">
                    <div className="text-sm font-medium text-gray-700">
                      Request ID: <span className="text-blue-600">{selectedNotif?.data?.requestId}</span>
                    </div>

                    <Button
                      onClick={() => {
                        setIsDialogOpen(false);
                        router.push(`/${locale}/panel/requests/${selectedNotif?.data?.requestId}`);
                      }}
                      variant="default"
                      className="w-full"
                    >
                      {t('translations.components.table.fields.view_request')}
                    </Button>
                  </div>
                )}
                {selectedNotif?.data?.type == 'NEW_INVOICE' && (
                  <div className="mt-3 flex flex-col gap-2">
                    <div className="text-sm font-medium text-gray-700">
                      Invoice ID: <span className="text-blue-600">{selectedNotif?.data?.message ?? ""}</span>
                    </div>

                    <Button
                      onClick={() => {
                        setIsDialogOpen(false);
                        router.push(`/${locale}/panel/invoices/${selectedNotif?.data?.message}`);
                      }}
                      variant="default"
                      className="w-full"
                    >
                      {t('translations.components.table.fields.invoice_details')}
                    </Button>
                  </div>
                )}
                {selectedNotif?.data?.type == 'NEW_AGENCY_OFFER' && (
                  <div className="mt-3 flex flex-col gap-2">
                    <div className="text-sm font-medium text-gray-700">
                      Offer ID: <span className="text-blue-600">{selectedNotif?.data?.offerId ?? ""}</span>
                    </div>

                    <Link
                      href={`/${locale}/panel/offers/${selectedNotif?.data?.offerId}`}
                      onClick={() => {
                        setIsDialogOpen(false);
                      }}
                      className="w-full bg-primary-300 hover:bg-primary-400 text-white text-center py-2 rounded-md"
                    >
                      {t('translations.components.table.fields.offer_detail')}
                    </Link>
                  </div>
                )}



              </div>
            </Dialog.Description>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
