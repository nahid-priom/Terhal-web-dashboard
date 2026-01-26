'use client';
import * as Dialog from '@radix-ui/react-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@radix-ui/react-dropdown-menu';
import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useRef, useState } from 'react';

import { NotificationListDataSchema } from '@/apis/notifications';
import { useToast } from '@/components/hooks/common/use-toast';
import { Bell } from '@/components/icons';
import { cn } from '@/libs/utils';
import useSocketStore from '@/store/useSocketStore';
import { Button } from '../common/button';
import { useNotificationMarkAsSeen } from '../hooks/notifications/useNotificationMarkAsSeen';
import { useNotificationsDropDown } from '../hooks/notifications/useNotifications';
import { useNotificationsCount } from '../hooks/notifications/useNotificationsCount';
import { useNotificationAllAsSeen } from '../hooks/notifications/useNotinifactionAllAsSeen';
import { Spinner } from './loading';
import { useRouter } from 'next/navigation';
import { useApproveStatusChange, useRejectStatusChange } from '../hooks/notifications/useApproveStatusChange';
import { shortenId } from '@/utils/Helpers';
import { useAgency } from '../hooks/agencies';
import Link from 'next/link';

export default function NotificationLink({ locale }: { locale: string }) {
  const { notificationsCount, getNotificationsCount } = useNotificationsCount();
  const { toast } = useToast();
  const t = useTranslations("translations");
  const {
    setNewRequestHandler,
    setNewInvoiceHandler,
    setBookingStatusChangeRequest,
    setBookingStatusChangeRejected,
    // multi-listeners
    addNewNotificationHandler,
    removeNewNotificationHandler,
    addBookingStatusChangeApproved,
    removeBookingStatusChangeApproved,
  } = useSocketStore();

  const router = useRouter();
  const [totalUnSeen, setTotalUnSeen] = useState(0);
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    setRole(localStorage.getItem("role"));
  }, []);

  // useInfiniteQuery version of notifications hook
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    refetch,
  } = useNotificationsDropDown(10);

  const { markAllAsSeen } = useNotificationAllAsSeen();
  const { markAsSeen } = useNotificationMarkAsSeen();

  // local dialog state
  const [selectedNotif, setSelectedNotif] = useState<any>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const [adminNotes, setAdminNotes] = useState("");
  const { mutateAsync: approveStatus, isPending: approving } =
    useApproveStatusChange();
  const { mutateAsync: rejectStatus, isPending: rejecting } =
    useRejectStatusChange();

  const [selectedAgencyId, setSelectedAgencyId] = useState<string | undefined>();
  const { data: agencyData } = useAgency(selectedAgencyId);

  // ---------- SOCKET HELPERS ----------
  const refreshNotifications = useCallback(() => {
    getNotificationsCount();
    refetch();
  }, [getNotificationsCount, refetch]);

  useEffect(() => {
    if (role === "agency" || role === "admin") {
      getNotificationsCount();
    }
  }, [role, getNotificationsCount]);

  // ---------- HANDLERS ----------
  const handleNewRequest = useCallback(() => {
    refreshNotifications();
    toast({ variant: "success", title: t("common.message.newRequest") });
  }, [refreshNotifications, toast, t]);

  const handleBookingRequest = useCallback(() => {
    refreshNotifications();
    toast({
      variant: "success",
      title: t("common.message.bookingStatusChangeRequest"),
    });
  }, [refreshNotifications, toast, t]);

  const handleBookingApproved = useCallback(() => {
    refreshNotifications();
    toast({
      variant: "success",
      title: t("common.message.bookingStatusChangeApproved"),
    });
  }, [refreshNotifications, toast, t]);

  const handleBookingRejected = useCallback(() => {
    refreshNotifications();
    toast({
      variant: "success",
      title: t("common.message.bookingStatusChangeRejected"),
    });
  }, [refreshNotifications, toast, t]);

  const handleNewRequestPayment = useCallback(() => {
    refreshNotifications();
    toast({
      variant: "success",
      title: t("common.message.newRequestPayment"),
    });
  }, [refreshNotifications, toast, t]);

  const handleNewOfferPayment = useCallback(() => {
    refreshNotifications();
    toast({
      variant: "success",
      title: t("common.message.newOfferPayment"),
    });
  }, [refreshNotifications, toast, t]);

  const handleNewInvoice = useCallback(
    (notification: any) => {
      switch (notification?.derivedType) {
        case "NEW_REQUEST_PAYMENT":
          handleNewRequestPayment();
          break;
        case "NEW_OFFER_PAYMENT":
          handleNewOfferPayment();
          break;
        default:
          refreshNotifications();
          toast({
            variant: "success",
            title: t("common.message.newInvoice"),
          });
      }
    },
    [
      refreshNotifications,
      toast,
      t,
      handleNewRequestPayment,
      handleNewOfferPayment,
    ]
  );

  const handleNewNotification = useCallback(
    (notification: any) => {
      refreshNotifications();
      getNotificationsCount();

      switch (notification?.derivedType) {
        case "NEW_REQUEST_PAYMENT":
          handleNewRequestPayment();
          break;
        case "NEW_OFFER_PAYMENT":
          handleNewOfferPayment();
          break;
        default:
          toast({
            variant: "success",
            title: t("common.message.newNotification"),
          });
      }
    },
    [
      refreshNotifications,
      getNotificationsCount,
      toast,
      t,
      handleNewRequestPayment,
      handleNewOfferPayment,
    ]
  );

  // ---------- COUNTS ----------
  useEffect(() => {
    if (role === "agency" || role === "admin") {
      getNotificationsCount();
    }
  }, [getNotificationsCount, role]);

  useEffect(() => {
    if (
      (role === "agency" || role === "admin") &&
      notificationsCount?.data?.count !== undefined
    ) {
      setTotalUnSeen(notificationsCount.data.count);
    }
  }, [notificationsCount, role]);

  // ---------- SOCKET REGISTRATION ----------
  useEffect(() => {
    if (role !== "agency" && role !== "admin") return;

    // single
    setNewRequestHandler(handleNewRequest);
    setNewInvoiceHandler(handleNewInvoice);
    setBookingStatusChangeRequest(handleBookingRequest);
    setBookingStatusChangeRejected(handleBookingRejected);

    // multi
    addNewNotificationHandler(handleNewNotification);
    addBookingStatusChangeApproved(handleBookingApproved);

    return () => {
      removeNewNotificationHandler(handleNewNotification);
      removeBookingStatusChangeApproved(handleBookingApproved);
    };
  }, [
    role,
    setNewRequestHandler,
    setNewInvoiceHandler,
    setBookingStatusChangeRequest,
    setBookingStatusChangeRejected,
    addNewNotificationHandler,
    removeNewNotificationHandler,
    addBookingStatusChangeApproved,
    removeBookingStatusChangeApproved,
    handleNewRequest,
    handleNewInvoice,
    handleBookingRequest,
    handleBookingApproved,
    handleBookingRejected,
    handleNewNotification,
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
    refetch();
  };
  const renderOfferAction = (notif: any) => {
    if (notif?.data?.type !== 'NEW_AGENCY_OFFER') return null;

    const offerId = notif?.data?.offerId;
    if (!offerId) return null;

    return (
      <Link
        href={`/${locale}/panel/offers/${offerId}`}
        className="mt-2 inline-flex items-center rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
      >
        View Offer {offerId}
      </Link>
    );
  };


  const handleMarkAllAsSeen = () => {
    markAllAsSeen.mutate();
  };

  // if ((role !== 'agency' && role !== 'admin')) return null;

  // flatten all pages into one array
  const notifications = data?.pages.flatMap((page) => (page as any)?.data) || [];



  const renderMessagePart = (part: string, i: number) => {
    // OFFER detection
    const offerMatch = part.match(/OFFER_CARD:([A-Za-z0-9]+)/);
    if (offerMatch) {
      const id = offerMatch[1] ?? "";
      return (
        <span key={`offer-${i}`} className="inline-flex items-center gap-1">
          <span className="font-semibold">Offer ID:</span>
          <span
            title={id}
            data-real-id={id}
            onCopy={(e) => {
              e.preventDefault();
              navigator.clipboard.writeText(id);
            }}
            onClick={() => router.push(`/${locale}/panel/offers/${id}`)}
            className="text-blue-600 cursor-pointer hover:text-blue-800"
          >
            {shortenId(id)}
          </span>
        </span>
      );
    }

    // BOOKING detection
    const bookingMatch = part.match(/BOOKING_CARD:([a-fA-F0-9]+)/);
    if (bookingMatch) {
      const id = bookingMatch[1] ?? "";
      return (
        <span key={`booking-${i}`} className="inline-flex items-center gap-1">
          <span className="font-semibold">Booking ID:</span>
          <span
            title={id}
            data-real-id={id}
            onCopy={(e) => {
              e.preventDefault();
              navigator.clipboard.writeText(id);
            }}
            onClick={() => router.push(`/${locale}/panel/bookings/${id}`)}
            className="text-blue-600 cursor-pointer hover:text-blue-800"
          >
            {shortenId(id)}
          </span>
        </span>
      );
    }

    // INVOICE detection
    const invoiceMatch =
      part.match(/Invoice\s+Id\s*:\s*([a-fA-F0-9]+)/i) ||
      part.match(/Invoice\s+id\s+([a-fA-F0-9]+)/i) ||
      part.match(/INVOICE_CARD:([a-fA-F0-9]+)/) ||
      part.match(/Invoice_Id\s+([a-fA-F0-9]+)/i);

    if (invoiceMatch) {
      const id = invoiceMatch[1] ?? "";
      return (
        <span key={`invoice-${i}`} className="inline-flex items-center gap-1">
          <span className="font-semibold">Invoice ID:</span>
          <span
            title={id}
            data-real-id={id}
            onCopy={(e) => {
              e.preventDefault();
              navigator.clipboard.writeText(id);
            }}
            onClick={() => router.push(`/${locale}/panel/invoices/${id}`)}
            className="text-blue-600 cursor-pointer hover:text-blue-800"
          >
            {shortenId(id)}
          </span>
        </span>
      );
    }

    // Mongo ID detection
    const mongoMatch = part.match(/\b[a-fA-F0-9]+\b/);
    if (mongoMatch) {
      const id = mongoMatch[0];
      return (
        <span key={`mongo-${i}`} className="inline-flex items-center gap-1">
          <span className="font-semibold">Request ID:</span>
          <span
            title={id}
            data-real-id={id}
            onCopy={(e) => {
              e.preventDefault();
              navigator.clipboard.writeText(id);
            }}
            onClick={() => router.push(`/${locale}/panel/requests/${id}`)}
            className="text-blue-600 cursor-pointer hover:text-blue-800"
          >
            {shortenId(id)}
          </span>
        </span>
      );
    }

    // Bold text (**text**)
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={`bold-${i}`}>{part.slice(2, -2)}</strong>;
    }

    return <span key={`text-${i}`}>{part}</span>;
  };

  // --- SCROLL HANDLER (infinite scroll) ---
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container || !hasNextPage || isFetchingNextPage) return;

    const nearBottom =
      container.scrollTop + container.clientHeight >= container.scrollHeight - 50;
    if (nearBottom) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);


  function translateNotification(
    notif: NotificationListDataSchema,
    locale: string
  ): { title: string; message: string; reason?: string } {

    if (!notif) {
      return { title: "", message: "" };
    }

    let title = notif?.title || "";
    let message = notif?.message || "";
    let type = notif?.type || "";
    let reason: string | undefined;

    // ============================================
    // Booking status change → extract reason
    // ============================================
    if ((notif?.type && notif?.type?.includes('BOOKING_STATUS')) || (notif?.data?.type && notif?.data?.type?.includes('BOOKING_STATUS'))) {
      const reasonMatch = message.match(/Reason\s*:\s*(.+)$/i) ?? "";
      if (reasonMatch) {
        reason = reasonMatch[1]?.trim();
        message = message.replace(reasonMatch[0], "").trim();
      }
    }

    // ============================================
    // Offer ID
    // ============================================
    const offerMatch = message.match(/OFFER_CARD:([A-Za-z0-9]+)/) ?? "";
    if (offerMatch) {
      message = message.replace(
        offerMatch[0],
        `OFFER_CARD:${shortenId(offerMatch[1] ?? "")}`
      );
    }

    // ============================================
    // Booking ID
    // ============================================
    const bookingMatch = message.match(/BOOKING_CARD:([a-fA-F0-9]+)/);
    if (bookingMatch) {
      message = message.replace(
        bookingMatch[0],
        `BOOKING_CARD:${shortenId(bookingMatch[1] ?? "")}`
      );
    }

    // ============================================
    // Invoice ID
    // ============================================
    const invoiceMatch =
      message.match(/Invoice\s*Id\s*:\s*([a-fA-F0-9]+)/i) ||
      message.match(/INVOICE_CARD:([a-fA-F0-9]+)/);

    if (invoiceMatch) {
      message = `Invoice Id: ${shortenId(invoiceMatch[1] ?? "")}`;
    }

    return {
      title,
      message: message.replaceAll("$", "KWD"),
      reason,
    };
  }

  const notifNotBookingStatusReq = (selectedNotif?.data?.type !== "BOOKING_STATUS_CHANGE_REQUEST" && selectedNotif?.data?.type !== "BOOKING_STATUS_CHANGE_REJECTED" && selectedNotif?.data?.type !== "BOOKING_STATUS_CHANGE_APPROVED")
  return (
    <>
      {/* Dropdown Menu */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="relative flex size-10 min-w-10 max-w-10 items-center justify-center rounded-full border border-solid border-[#E4E7EC] hover:bg-gray-50 transition">
            {totalUnSeen > 0 && (
              <div className="absolute right-[-3px] top-[-9px] flex size-6 items-center justify-center rounded-full border border-[#F9FAFB] bg-[#B3261E] px-2 py-1 text-xxs text-white">
                {totalUnSeen}
              </div>
            )}
            <Bell />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          className="w-80 rounded-xl shadow-md border border-gray-200 bg-white p-3 h-80 overflow-y-auto"
        >
          <DropdownMenuLabel className="flex justify-between items-center">
            <span className="font-semibold text-gray-800">
              {t('components.table.fields.notifications')}
            </span>
            {notifications?.length > 0 && (
              <Button

                onClick={handleMarkAllAsSeen}
                disabled={markAllAsSeen.isPending}
                variant="outline"
                className="h-6 px-2 text-xs"
              >
                {t('components.table.fields.mark_all_as_seen')}
              </Button>
            )}
          </DropdownMenuLabel>

          <DropdownMenuSeparator />

          {isLoading ? (
            <p className="p-3 text-sm text-gray-500 text-center">
              <Spinner />
            </p>
          ) : notifications?.length === 0 ? (
            <p className="p-3 text-sm text-gray-500 text-center h-full w-full flex justify-center items-center">
              {t('components.table.fields.no_notifications')}
            </p>
          ) : (
            <>
              {(notifications?.length || 0) > 0 && notifications?.map((notif) => {

                if (!notif?.createdAt) return null;
                const date = new Date(notif?.createdAt);
                const formattedDate = date?.toLocaleString(locale, {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: true,
                });

                const { title, message } = translateNotification(notif, locale);

                return (
                  <div
                    key={notif?.id}
                    onClick={() => handleNotificationClick(notif)}
                    className={cn(
                      "cursor-pointer p-4 rounded-lg mb-2 transition-colors break-words",
                      notif?.status === "SEEN"
                        ? ""
                        : "bg-blue-50 hover:bg-blue-100"
                    )}
                  >
                    <p className="font-medium text-gray-900">{title}</p>
                    <p className="font-normal text-sm text-gray-900">{message}</p>


                    {notif?.data?.requestId && notifNotBookingStatusReq && (
                      <p className="text-xs text-blue-600 font-medium mt-1 underline">
                        Request Details
                      </p>
                    )}

                    <p className="text-xs text-gray-400">{formattedDate}</p>
                  </div>
                );
              })}



              {hasNextPage && (
                <div className="flex justify-center mt-2">
                  <Button
                    onClick={() => fetchNextPage()}
                    disabled={isFetchingNextPage}
                    variant="outline"
                    className="text-sm"
                  >
                    {isFetchingNextPage
                      ? t('components.table.fields.loading')
                      : t('components.table.fields.load_more')}
                  </Button>
                </div>
              )}
            </>
          )}
        </DropdownMenuContent>

      </DropdownMenu>

      {/* Notification Details Dialog */}
      <Dialog.Root open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed z-[60] inset-0 bg-black/30 backdrop-blur-sm" />
          <Dialog.Content className="fixed left-1/2 top-1/2 w-[90%] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-6 shadow-xl focus:outline-none z-[70] max-h-[90%]">
            <div className="flex justify-end">
              <Button
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                className="text-sm"
              >
                <X />
              </Button>
            </div>
            <Dialog.Title className="text-lg font-semibold text-gray-900 mb-2">
              {translateNotification(selectedNotif, locale)?.title || t('components.table.fields.untitled')}
            </Dialog.Title>
            <Dialog.Description className="text-sm text-gray-600 mb-4 capitalize">
              {translateNotification(selectedNotif, locale)?.message || t('components.table.fields.no_content')}
            </Dialog.Description>
            {translateNotification(selectedNotif, locale)?.reason && (
              <div className="flex justify-start gap-2 flex-col items-start my-3">
                <p className="text-md font-semibold text-gray-700 capitalize mb-1">
                  Reason:
                </p>
                <p className="text-sm text-gray-500 max-h-[200px] overflow-y-auto leading-relaxed break-words border rounded-md p-3">
                  {translateNotification(selectedNotif, locale)?.reason}
                </p>
              </div>
            )}

            {selectedNotif?.data?.type === 'BOOKING_STATUS_CHANGE_REQUEST' && (
              <div className="space-y-2 mb-2">

                <p className="text-md text-gray-700">
                  <span className="font-medium">Agency:</span>{' '}
                  {agencyData?.agencyName || '—'}
                </p>

                <p className="text-md text-gray-700 bg-blue-200/60 p-2 rounded-lg w-fit">
                  <Link
                    href={`/${locale}/panel/bookings/${selectedNotif?.data?.invoiceId ?? ""}`}

                    className="text-blue-600"
                  >
                    {t("components.table.fields.booking_details")}
                  </Link>
                </p>

              </div>
            )}

            {selectedNotif?.createdAt && (
              <p className="text-xs text-gray-400 mb-4">
                {t('components.table.fields.date')}:{' '}
                {new Date(selectedNotif.createdAt).toLocaleString()}
              </p>
            )}
            {selectedNotif?.data?.type === "BOOKING_STATUS_CHANGE_REQUEST" && (
              <div className="mt-4">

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
                        refetch();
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
                        refetch();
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
                <p className="text-sm font-medium text-gray-700">
                  Request ID: <span className="text-blue-600">{selectedNotif?.data?.requestId}</span>
                </p>

                <Button
                  onClick={() => {
                    setIsDialogOpen(false);
                    router.push(`/${locale}/panel/requests/${selectedNotif?.data?.requestId}`);
                  }}
                  variant="default"
                  className="w-full"
                >
                  {t('components.table.fields.view_request')}
                </Button>
              </div>
            )}
            {selectedNotif?.data?.type == 'NEW_INVOICE' && (
              <div className="mt-3 flex flex-col gap-2">
                <p className="text-sm font-medium text-gray-700">
                  Invoice ID: <span className="text-blue-600">{selectedNotif?.data?.message ?? ""}</span>
                </p>

                <Button
                  onClick={() => {
                    setIsDialogOpen(false);
                    router.push(`/${locale}/panel/invoices/${selectedNotif?.data?.message}`);
                  }}
                  variant="default"
                  className="w-full"
                >
                  {t('components.table.fields.invoice_details')}
                </Button>
              </div>
            )}
            {selectedNotif?.data?.type == 'NEW_AGENCY_OFFER' && (
              <div className="mt-3 flex flex-col gap-2">
                <p className="text-sm font-medium text-gray-700">
                  Offer ID: <span className="text-blue-600">{selectedNotif?.data?.offerId ?? ""}</span>
                </p>

                <Link
                  href={`/${locale}/panel/offers/${selectedNotif?.data?.offerId}`}
                  onClick={() => {
                    setIsDialogOpen(false);
                  }}
                  className="w-full bg-primary-300 hover:bg-primary-400 text-white text-center py-2 rounded-md"
                >
                  {t('components.table.fields.offer_detail')}
                </Link>
              </div>
            )}

          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
