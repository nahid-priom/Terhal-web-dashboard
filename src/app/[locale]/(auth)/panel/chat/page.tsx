"use client";

import "moment/locale/ar";

import { X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import moment from "moment";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState, use, Fragment } from "react";
import { useInView } from "react-intersection-observer";

import { Dialog, DialogContent } from "@/components/common/dialog";
import { Header } from "@/components/common/header";
import { Spinner } from "@/components/common/loading";
import Message from "@/components/common/message";
import { StatusFilter } from "@/components/common/statusFilter";
import { useMe } from "@/components/hooks/auth/useMe";
import { toast } from "@/components/hooks/common/use-toast";
import { useFileUpload } from "@/components/hooks/files/useUpload";
import { useCreateMessage } from "@/components/hooks/message/useCreateMessage";
import { useMessageByGroup } from "@/components/hooks/message/useMessageByGroup";
import { useMessages } from "@/components/hooks/message/useMessages";
import {
  AttachFile,
  NoConversation,
  NoMessage,
  SendMessage,
} from "@/components/icons";
import useSocketStore from "@/store/useSocketStore";
import { useRouter } from "next/navigation";
import { shortenId } from "@/utils/Helpers";

interface ChatPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ agencyId?: string }>;
}

export default function ChatPage(props: ChatPageProps) {
  const searchParams = use(props.searchParams);
  const router = useRouter()
  const {
    agencyId
  } = searchParams;

  const params = use(props.params);

  const {
    locale
  } = params;

  const t = useTranslations("translations");
  const queryClient = useQueryClient();
  const { mutate: createMessage } = useCreateMessage();
  const { me } = useMe(locale);
  const currentUserId = me?.id;

  const [members, setMembers] = useState<any[]>([]);
  const [nameFilter, setNameFilter] = useState("");

  const {
    setMessageHandler,
    setGroupHandler,
    setDeleteGroupHandler,
    setUserStatusChangedHandler,
  } = useSocketStore(); // Get store functions

  const [userStatus, setUserStatus] = useState<Record<string, boolean>>({});
  const [mediaFiles, setMediaFiles] = useState<
    { id: string; filePath: string; mimeType: string }[]
  >([]);
  const { uploadSingle } = useFileUpload();
  const [uploading, setUploading] = useState(false);
  const [isFiltering, setIsFiltering] = useState(false);
  const [agencyID, setAgencyId] = useState<string | undefined>(undefined);

  // Set currentUserMessage to agencyId if it exists in query params

  useEffect(() => {
    if (agencyId) {
      setAgencyId(agencyId);
      // You might want to fetch agency details here if needed
    }
  }, [agencyId]);

  const uploadFile = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) {
        const files = Array.from(e.target.files);
        setUploading(true); // Start loading state

        for (const file of files) {
          if (file.size >= 1048576) {
            toast({ description: t("common.message.file_size_exceeds") });
            continue;
          }

          const formData = new FormData();
          formData.append("file", file);

          try {
            const uploadResp = await uploadSingle(formData);

            if (uploadResp?.id) {
              setMediaFiles((prev) => [
                ...prev,
                {
                  id: uploadResp.id,
                  filePath: URL.createObjectURL(file), // Show local preview before sending
                  mimeType: file.type,
                },
              ]);
            }
          } catch (error: any) {
            console.error("Upload error:", error);
            toast({ description: t("common.message.file_uploaded") });
          }
        }

        setUploading(false); // Stop loading state
      }
    },
    [toast, t, uploadSingle]
  );

  const removeFile = (fileId: string) => {
    setMediaFiles((prev) => prev.filter((file) => file.id !== fileId));
  };

  const ALLOWED_MIME_TYPES = {
    images: [
      "image/jpg",
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "image/bmp",
      "image/tiff",
      "image/svg+xml",
    ],
    videos: [
      "video/mp4",
      "video/mpeg",
      "video/ogg",
      "video/webm",
      "video/3gpp",
      "video/quicktime",
      "video/x-msvideo",
    ],
    audio: ["audio/mpeg", "audio/wav", "audio/ogg", "audio/webm", "audio/aac"],
    documents: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-powerpoint",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "text/plain",
      "text/csv",
    ],
    compressed: [
      "application/zip",
      "application/x-7z-compressed",
      "application/x-rar-compressed",
    ],
  };

  const [selectedMedia, setSelectedMedia] = useState<{
    url: string;
    type: string;
  } | null>(null);
  const [isMediaDialogOpen, setIsMediaDialogOpen] = useState(false);

  const openMediaDialog = (mediaUrl: string, mimeType: string) => {
    setSelectedMedia({ url: mediaUrl, type: mimeType });
    setIsMediaDialogOpen(true);
  };

  // ---------------------- Right Column State (Messages) ----------------------
  const [input, setInput] = useState("");
  const [currentUserMessage, setCurrentUserMessage] = useState<
    string | undefined
  >(undefined);

  const [page, setPage] = useState(1);
  const [allMessages, setAllMessages] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [loadedMessageIds, setLoadedMessageIds] = useState<Set<string>>(
    new Set()
  );

  // ---------------------- Left Column State (Conversations) ----------------------
  const [conversationPage, setConversationPage] = useState(1);
  const [leftConversations, setLeftConversations] = useState<any[]>([]);
  const [loadedConversationIds, setLoadedConversationIds] = useState<
    Set<string>
  >(new Set());
  const [hasMoreConversations, setHasMoreConversations] = useState(true);
  // Status filter for conversation list
  const [status, setStatus] = useState("");
  const activeGroupRef = useRef<string | undefined>(undefined);

  // ---------------------- Left Column: Use Messages Hook ----------------------


  const {
    data: messageData,
    isFetching: isFetchingConversations,
    refetch: refetchConversations,
  } = useMessages({
    page: conversationPage,
    take: 10,
    status,
    userId: me?.role === "admin" ? agencyID : undefined,
  });

  useEffect(() => {
    if (messageData?.data) {
      if (conversationPage === 1) {
        setLeftConversations(messageData.data);
        setLoadedConversationIds(
          new Set(messageData.data.map((msg: any) => msg.id))
        );
      } else {
        const newConversations = messageData.data.filter(
          (msg: any) => !loadedConversationIds.has(msg.id)
        );
        if (newConversations.length > 0) {
          setLeftConversations((prev) => [...prev, ...newConversations]);
          setLoadedConversationIds(
            new Set([
              ...Array.from(loadedConversationIds),
              ...newConversations.map((msg: any) => msg.id),
            ])
          );
        }
      }
      // Assume if the returned count equals the take value there might be more.
      setHasMoreConversations(messageData.data.length === 10);
    }
  }, [messageData, conversationPage]);

  // Filter the left conversations by status
  const filteredGroups = leftConversations.filter((message: any) => {
    const normalizeText = (text: string) => {
      return text
        .toLowerCase()
        .normalize("NFKD") // توحيد شكل الحروف
        .replace(/[\u064B-\u0652]/g, "") // إزالة التشكيل
        .replace(/[أإآ]/g, "ا") // توحيد الألف
        .replace(/ى/g, "ي") // توحيد الألف المقصورة
        .replace(/ؤ/g, "و")
        .replace(/ئ/g, "ي")
        .trim();
    };

    const getName = (m: any) => {
      const userMember =
        m?.members?.find((mem: any) => mem.role === "user") || m?.members?.[0];
      return normalizeText(
        `${userMember?.firstName || ""} ${userMember?.lastName || ""}`
      );
    };

    const normalizedFilter = normalizeText(nameFilter);

    const matchesStatus =
      status === "unseen"
        ? message.unreadMessageCount > 0
        : status === "seen"
          ? message.unreadMessageCount === 0
          : true;

    const matchesName = getName(message).includes(normalizedFilter);

    return matchesStatus && matchesName;
  });

  // ---------------------- Left Column: Intersection Observer Setup ----------------------
  const leftScrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [leftContainer, setLeftContainer] = useState<HTMLDivElement | null>(
    null
  );
  // Use a callback ref to set the left container element
  const setLeftContainerRef = (el: HTMLDivElement | null) => {
    leftScrollContainerRef.current = el;
    if (el) {
      setLeftContainer(el);
    }
  };

  const { ref: leftLoadingRef, inView: leftInView } = useInView({
    threshold: 0.1,
    root: leftContainer,
  });

  useEffect(() => {
    if (leftInView && hasMoreConversations && !isFetchingConversations) {
      setConversationPage((prev) => prev + 1);
    }
  }, [leftInView, hasMoreConversations, isFetchingConversations]);

  // ---------------------- Right Column: Intersection Observer Setup ----------------------
  const messageContainerRef = useRef<HTMLDivElement | null>(null);
  const [scrollContainer, setScrollContainer] = useState<HTMLDivElement | null>(
    null
  );
  const setMessageContainer = (el: HTMLDivElement | null) => {
    messageContainerRef.current = el;
    if (el) {
      setScrollContainer(el);
    }
  };

  const prevScrollHeightRef = useRef<number>(0);
  const { ref: loadingRef, inView } = useInView({
    threshold: 0.1,
    root: scrollContainer,
  });

  const {
    data: messagesData,
    isFetching,
    refetch,
  } = useMessageByGroup({
    groupId: currentUserMessage || undefined,
    page,
    take: 15,
    userId: me?.role === "admin" ? agencyID : undefined,
  });

  useEffect(() => {
    if (messagesData?.data) {
      const fetchedMessages = [...messagesData.data].reverse();
      if (page === 1) {
        setAllMessages(fetchedMessages);
        setLoadedMessageIds(new Set(fetchedMessages.map((msg) => msg.id)));
      } else {
        const newMessages = fetchedMessages.filter(
          (msg) => !loadedMessageIds.has(msg.id)
        );
        if (newMessages.length > 0) {
          setAllMessages((prev) => [...newMessages, ...prev]);
          setLoadedMessageIds(
            (prev) => new Set([...prev, ...newMessages.map((msg) => msg.id)])
          );
        }
      }
      setHasMore(
        messagesData.meta?.take
          ? fetchedMessages.length === messagesData.meta.take
          : false
      );
    }
  }, [messagesData, page]);

  useEffect(() => {
    if (inView && hasMore && !isFetching) {
      prevScrollHeightRef.current =
        messageContainerRef.current?.scrollHeight || 0;
      setPage((prev) => prev + 1);
    }
  }, [inView, hasMore, isFetching]);

  useEffect(() => {
    if (!messageContainerRef.current) {
      return;
    }
    if (page === 1) {
      messageContainerRef.current.scrollTop =
        messageContainerRef.current.scrollHeight;
    } else {
      const diff =
        messageContainerRef.current.scrollHeight - prevScrollHeightRef.current;
      messageContainerRef.current.scrollTop += diff;
    }
  }, [allMessages, page]);

  // When no conversation is selected, pick the first one from leftConversations
  useEffect(() => {
    if (!currentUserMessage && leftConversations.length > 0) {
      const firstConversation = leftConversations[0]?.lastMessage?.group;
      if (firstConversation) {
        // Optionally, you can set the first conversation as active here.
        // setCurrentUserMessage(firstConversation);
        // setMembers(leftConversations[0]?.members);
      }
    }
  }, [leftConversations, currentUserMessage]);

  const getCurrentUserMessages = (data: any) => {
    const groupId = data.lastMessage.group;

    if (!groupId) return;

    const isSameGroup = activeGroupRef.current === groupId;

    // ✅ 1. Update ref immediately (sync)
    activeGroupRef.current = groupId;

    // ✅ 2. Set active conversation
    setCurrentUserMessage(groupId);
    setMembers(data.members);

    // ✅ 3. Optimistically clear unread count (ALWAYS on first click)
    setLeftConversations((prev) =>
      prev.map((conv) =>
        conv.lastMessage.group === groupId
          ? { ...conv, unreadMessageCount: 0 }
          : conv
      )
    );

    // ✅ 4. Only reset messages if switching conversations
    if (isSameGroup) return;

    setPage(1);
    setAllMessages([]);
    setLoadedMessageIds(new Set());

    refetch();
    refetchConversations();
  };


  const scrollToBottom = () => {
    setTimeout(() => {
      messageContainerRef.current?.scrollTo({
        top: messageContainerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }, 100);
  };
  const sendMessages = () => {
    if ((!input.trim() && mediaFiles.length === 0) || !currentUserMessage) {
      return;
    }

    const sendFileMessage = (fileId: string) => {
      createMessage(
        {
          content: "",
          group: currentUserMessage as string,
          mediaFiles: [fileId],
        },
        {
          onSuccess: () => {
            refetch();
            queryClient.invalidateQueries({ queryKey: ["messages"] });
            refetchConversations();
            scrollToBottom();
          },
        }
      );
    };

    // Send the text message if there is input
    if (input.trim()) {
      createMessage(
        {
          content: input.trim(),
          group: currentUserMessage as string,
          mediaFiles: [],
        },
        {
          onSuccess: () => {
            setInput("");
            refetch();
            queryClient.invalidateQueries({ queryKey: ["messages"] });
            refetchConversations();
            scrollToBottom();
          },
        }
      );
    }

    // Send each media file as a separate message
    mediaFiles.forEach((file) => sendFileMessage(file.id));

    // Clear mediaFiles state after sending
    setMediaFiles([]);
  };

  const statusOptions = [
    { label: t("pages.chat.all"), value: "" },
    { label: t("pages.chat.seen"), value: "seen" },
    { label: t("pages.chat.unseen"), value: "unseen" },
  ];

  moment.locale(locale === "ar" ? "ar" : "en");

  // Updated message handler using useCallback to capture currentUserMessage
  const handleNewMessage = useCallback(
    (newMessage: any) => {
      // If the open chat is the same as the new message's group, append the new message to the messages list
      if (newMessage.group === currentUserMessage) {
        setAllMessages((prevMessages) => [...prevMessages, newMessage]);
      }
    },
    [currentUserMessage]
  );

  // Register the updated message handler so that it always uses the latest currentUserMessage
  useEffect(() => {
    setMessageHandler(handleNewMessage);
  }, [handleNewMessage, setMessageHandler]);

  const handelGroupMessage = useCallback(
    (group: any) => {
      setLeftConversations((prev) =>
        prev.map((conv) => {
          if (conv.lastMessage.group !== group.id) return conv;

          return {
            ...group,
            unreadMessageCount:
              currentUserMessage === group.id
                ? 0
                : group.unreadMessageCount,
          };
        })
      );
    },
    [currentUserMessage]
  );

  useEffect(() => {
    setGroupHandler(handelGroupMessage);
  }, [handelGroupMessage, setGroupHandler]);

  useEffect(() => {
    const handleDeleteGroup = (groupDelete: any) => {
      setLeftConversations((prev) =>
        prev.filter((conv) => conv.lastMessage.group !== groupDelete.id)
      );

      if (currentUserMessage === groupDelete.id) {
        setCurrentUserMessage(undefined);
        setAllMessages([]);
        setPage(1);
        setLoadedMessageIds(new Set());
      }
    };

    setDeleteGroupHandler(handleDeleteGroup);
  }, [currentUserMessage, setDeleteGroupHandler]);

  useEffect(() => {
    const handleUserStatusChanged = (status: {
      user: string;
      isConnected: boolean;
    }) => {
      setUserStatus((prevStatus) => ({
        ...prevStatus,
        [status.user]: status.isConnected, // Update user status in state
      }));
    };

    setUserStatusChangedHandler(handleUserStatusChanged);
  }, [setUserStatusChangedHandler]);

  useEffect(() => {
    setIsFiltering(true); // Start loading
    refetchConversations().finally(() => setIsFiltering(false)); // Stop loading when done
  }, [status, refetchConversations]);



  return (
    <div className="flex h-[calc(100vh-83px)] w-full">
      {/* ---------------------- Left Column: Conversation List ---------------------- */}
      <div className="w-2/5">
        {me?.role === 'admin' && (
          <Header
            title={t("components.table.fields.messages")}
            locale={locale}
            className="border-b border-[#F2F4F7] bg-white"
            type={'back'}
            onButtonClick={() => {
              if (currentUserMessage) {
                // If in a conversation, go back to conversation list
                setCurrentUserMessage(undefined);
                setAllMessages([]);
                setPage(1);
                setLoadedMessageIds(new Set());
              } else {
                // If no conversation is selected, go to agencies page
                window.location.href = `/${locale}/panel/agencies`;
              }
            }}
          />
        )}

        {me?.role === 'agency' && (
          <Header
            title={t("components.table.fields.messages")}
            locale={locale}
            className="border-b border-[#F2F4F7] bg-white"
            type={currentUserMessage ? "back" : undefined}
            onButtonClick={() => {
              setCurrentUserMessage(undefined);
              setAllMessages([]);
              setPage(1);
              setLoadedMessageIds(new Set());
            }}
          />
        )}

        <div className="my-4 flex flex-col justify-start items-start gap-2 px-6">
          <StatusFilter
            title={t("components.table.fields.filter_by_status")}
            status={status}
            setStatus={setStatus}
            options={statusOptions}
          />
          {/* Name Filter */}
          <div className="w-full">
            <input
              type="text"
              placeholder={t("pages.chat.search_by_name") || "Search by name..."}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#5E9EA6] focus:outline-none"
              value={nameFilter}
              onChange={(e) => setNameFilter(e.target.value)}
            />
          </div>

        </div>

        {/* The conversation list container uses its own ref and observer */}
        <div
          ref={setLeftContainerRef}
          className="h-[75vh] w-full overflow-auto px-6 py-[28px]"
        >
          {isFiltering ? (
            <div>
              <Spinner />
            </div>
          ) : (
            <div>
              {filteredGroups && filteredGroups.length > 0 ? (
                filteredGroups.map((message: any) => (
                  <Message
                    key={message?.lastMessage?.id}
                    sender={
                      (() => {
                        // Check if first member is a user
                        if (message?.members[0]?.role === "user") {
                          return message?.members[0]?.isDeleted
                            ? "Deleted User"
                            : message?.members[0]?.firstName && message?.members[0]?.lastName
                              ? `${message?.members[0]?.firstName} ${message?.members[0]?.lastName}`
                              : "No Name";
                        }
                        // If first member is not a user, check the second member
                        else if (message?.members[1]?.role === "user") {
                          return message?.members[1]?.isDeleted
                            ? "Deleted User"
                            : message?.members[1]?.firstName && message?.members[1]?.lastName
                              ? `${message?.members[1]?.firstName} ${message?.members[1]?.lastName}`
                              : "No Name";
                        }
                        // Fallback to the second member if no user role found
                        return message?.members[1]?.isDeleted
                          ? "Deleted User"
                          : message?.members[1]?.firstName && message?.members[1]?.lastName
                            ? `${message?.members[1]?.firstName} ${message?.members[1]?.lastName}`
                            : "No Name";
                      })()
                    }
                    message={
                      message?.lastMessage?.user?.id === me?.id
                        ? `you: ${message?.lastMessage?.content?.replace(/\*\*/g, '')}`
                        : (
                          <span className="whitespace-pre-line">
                            {message?.lastMessage?.content
                              ?.replace(/<br\/>/g, "\n")
                              .split(/(\*\*.*?\*\*)/)
                              .map((part: string, i: number) => {

                                // === OFFER_CARD DETECTION ===
                                const offerMatch = part.match(/OFFER_CARD:([A-Za-z0-9]+)/);
                                if (offerMatch) {
                                  const id = offerMatch[1] ?? '';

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

                                        className="text-blue-600 cursor-pointer hover:text-blue-800"
                                      >
                                        {shortenId(id)}
                                      </span>
                                    </span>
                                  );
                                }
                                // BOOKING detection
                                const bookingMatch = part.match(/BOOKING_CARD:([a-fA-F0-9]{24})/);
                                if (bookingMatch) {
                                  const id = bookingMatch[1] ?? '';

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

                                        className="text-blue-600 cursor-pointer hover:text-blue-800"
                                      >
                                        {shortenId(id)}
                                      </span>
                                    </span>
                                  );
                                }

                                // === MONGO ID DETECTION ===
                                const mongoMatch = part.match(/\b[a-fA-F0-9]{24}\b/);
                                if (mongoMatch) {
                                  const mongoId = mongoMatch[0];

                                  return (
                                    <span key={`mongo-${i}`} className="inline-flex items-center gap-1 w-fit">
                                      <span className="font-semibold">Request ID:</span>

                                      <span
                                        title={mongoId}
                                        data-real-id={mongoId}
                                        onCopy={(e) => {
                                          e.preventDefault();
                                          navigator.clipboard.writeText(mongoId);
                                        }}

                                        className="text-blue-600 cursor-pointer hover:text-blue-800"
                                      >
                                        {shortenId(mongoId)}
                                      </span>
                                    </span>
                                  );
                                }

                                // === BOLD TEXT (**text**) ===
                                if (part.startsWith("**") && part.endsWith("**")) {
                                  return (
                                    <strong key={`bold-${i}`}>
                                      {part.slice(2, -2)}
                                    </strong>
                                  );
                                }

                                // === NORMAL TEXT ===
                                return <span key={`text-${i}`}>{part}</span>;
                              })}
                          </span>
                        )
                    }

                    timestamp={moment(
                      message?.lastMessage?.createdAt
                    ).fromNow()}
                    avatar={
                      (() => {
                        // Check if first member is a user
                        if (message?.members[0]?.role === "user") {
                          return message?.members[0]?.avatar ? message?.members[0]?.avatar?.filePath : "";
                        }
                        // If first member is not a user, check the second member
                        else if (message?.members[1]?.role === "user") {
                          return message?.members[0]?.avatar ? message?.members[1]?.avatar?.filePath : "";
                        }
                        // Fallback to the second member if no user role found
                        return message?.members[0]?.avatar ? message?.members[1]?.avatar?.filePath : "";
                      })()
                    }
                    status={
                      (() => {
                        // Check if first member is a user
                        if (message?.members[0]?.role === "user") {
                          return !!userStatus[message?.members[0]?.id];
                        }
                        // If first member is not a user, check the second member
                        else if (message?.members[1]?.role === "user") {
                          return !!userStatus[message?.members[1]?.id];
                        }
                        // Fallback to the second member if no user role found
                        return !!userStatus[message?.members[1]?.id];
                      })()
                    }
                    onclick={() => {
                      getCurrentUserMessages(message)
                    }}
                    unreadMessageCount={currentUserMessage === message?.lastMessage?.group ? 0 : message?.unreadMessageCount}
                    isActive={
                      currentUserMessage === message?.lastMessage?.group
                    } // Highlight active conversation
                    role={me?.role}
                  />
                ))
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 p-5">
                  <NoMessage />
                  <div className="text-2xl font-semibold text-[#1A1A1E]">
                    {t("pages.chat.no_messages")}
                  </div>
                </div>
              )}
              {hasMoreConversations && !isFetchingConversations && (
                <div
                  ref={leftLoadingRef}
                  className="text-center text-sm text-gray-500"
                >
                  {t("pages.chat.loading_messages")}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      {/* ---------------------- Right Column: Active Conversation ---------------------- */}
      <div className="w-3/5">
        {allMessages.length > 0 ? (
          <div className="flex h-[calc(100vh-88px)] flex-col bg-[#F9FAFB]">
            <div className="flex items-center justify-between border-b border-[#F2F4F7] bg-white px-6 py-3">
              <div className="flex items-center gap-2">
                <img
                  src={
                    (() => {
                      // Check if first member is a user
                      if (members[0]?.role === "user") {
                        return members[0]?.avatar ? members[0]?.avatar?.filePath : "/images/no-image-placeholder.jpg";
                      }
                      // If first member is not a user, check the second member
                      else if (members[1]?.role === "user") {
                        return members[1]?.avatar ? members[1]?.avatar?.filePath : "/images/no-image-placeholder.jpg";
                      }
                      // Fallback to the second member if no user role found
                      return members[1]?.avatar ? members[1]?.avatar?.filePath : "/images/no-image-placeholder.jpg";
                    })()
                  }
                  alt="avatar"
                  className="size-10 rounded-full"
                />
                <div className="text-lg font-semibold text-[#344054]">
                  {
                    (() => {
                      // Check if first member is a user
                      if (members[0]?.role === "user") {
                        return members[0]?.firstName && members[0]?.lastName
                          ? `${members[0]?.firstName} ${members[0]?.lastName}`
                          : "No Name";
                      }
                      // If first member is not a user, check the second member
                      else if (members[1]?.role === "user") {
                        return members[1]?.firstName && members[1]?.lastName
                          ? `${members[1]?.firstName} ${members[1]?.lastName}`
                          : "No Name";
                      }
                      // Fallback to the second member if no user role found
                      return members[1]?.firstName && members[1]?.lastName
                        ? `${members[1]?.firstName} ${members[1]?.lastName}`
                        : "No Name";
                    })()
                  }
                </div>
              </div>
            </div>

            {/* The messages container uses its own ref and observer */}
            <div
              ref={setMessageContainer}
              className="flex-1 overflow-y-auto px-6 py-4"
            >
              {hasMore && !isFetching && (
                <div
                  ref={loadingRef}
                  className="text-center text-sm text-gray-500"
                >
                  {t("pages.chat.loading_messages")}
                </div>
              )}
              {allMessages.map((message, index) => {
                // Detect OFFER_CARD:<id> inside message

                const offerMatch = typeof message?.content == 'string' ? message?.content?.match(/OFFER_CARD:([A-Za-z0-9]+)/) : false;
                const offerId = offerMatch ? offerMatch[1] : null;

                // Handle click : redirect to request Id
                const handleClick = () => {
                  if (offerId) {
                    router.push(`/${locale}/panel/requests/${offerId}`);
                    return;
                  }


                };
                const messageDate = moment(message.createdAt).format(
                  "YYYY-MM-DD"
                );
                const prevMessageDate =
                  index > 0
                    ? moment(allMessages[index - 1].createdAt).format(
                      "YYYY-MM-DD"
                    )
                    : null;
                const showDateSeparator = messageDate !== prevMessageDate;
                return (
                  <React.Fragment key={message.id}>
                    {showDateSeparator && (
                      <div className="mb-3 text-center text-sm text-gray-500">
                        {moment(message.createdAt).format("LL")}
                      </div>
                    )}
                    <div
                      className={`flex w-full ${message.user.id === currentUserId || agencyID === message.user.id
                        ? "justify-end"
                        : "justify-start"
                        }`}
                    >
                      <div
                        className={`messageBox relative mb-3 min-w-20 max-w-[400px] break-words rounded-lg p-2  text-base font-normal ${message.user.id === currentUserId || agencyID === message.user.id
                          ? "bg-[#5E9EA6] text-white"
                          : "bg-[#F2F4F7] text-[#667085]"
                          }`}
                      >
                        {me?.role === "admin" && (
                          <div className="text-xxs border-b border-gray-200 pb-1 mb-1">
                            {message?.user?.role === "agency"
                              ? message?.user?.agencyName || "No Agency Name"
                              : (message?.user?.firstName && message?.user?.lastName)
                                ? `${message?.user?.firstName} ${message?.user?.lastName}`
                                : "No Name"}
                          </div>
                        )}

                        <div className="whitespace-pre-line">
                          {message?.content
                            ?.replace(/<br\/>/g, "\n")
                            .split(/(\*\*.*?\*\*)/)
                            .map((part: string, i: number) => {
                              // OFFER_CARD detection
                              const offerMatch = part.match(/OFFER_CARD:([A-Za-z0-9]+)/);

                              if (offerMatch) {
                                const id = offerMatch[1] ?? '';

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
                                      onClick={() =>
                                        router.push(`/${locale}/panel/offers/${id}`)
                                      }
                                      className="text-blue-600 cursor-pointer hover:text-blue-800"
                                    >
                                      {shortenId(id)}
                                    </span>
                                  </span>
                                );
                              }
                              // BOOKING detection
                              const bookingMatch = part.match(/BOOKING_CARD:([a-fA-F0-9]{24})/);
                              if (bookingMatch) {
                                const id = bookingMatch[1];
                                const realId = id ?? "";

                                return (
                                  <span key={`booking-${i}`} className="inline-flex items-center gap-1">
                                    <span
                                      className="font-semibold"
                                    >
                                      Booking ID:
                                    </span>
                                    <span

                                      title={`${id}`}
                                      data-real-id={realId}
                                      onCopy={(e) => {
                                        e.preventDefault();
                                        navigator.clipboard.writeText(realId);
                                      }}
                                      onClick={(e) => router.push(`/${locale}/panel/bookings/${e.currentTarget.title}`)}
                                      className="text-blue-600  cursor-pointer hover:text-blue-800"
                                    >
                                      {shortenId(realId)}
                                    </span>
                                  </span>
                                );
                              };
                              // INVOICE detection (formats: INVOICE_CARD:<id>  OR  "Invoice id <id>")
                              const invoiceMatch =
                                part.match(/Invoice\s+Id\s*:\s*([a-fA-F0-9]{24})/i) ||
                                part.match(/Invoice\s+id\s+([a-fA-F0-9]{24})/i) ||
                                part.match(/INVOICE_CARD:([a-fA-F0-9]{24})/) ||
                                part.match(/Invoice_Id\s+([a-fA-F0-9]{24})/i);


                              if (invoiceMatch) {
                                const inVoiceId = invoiceMatch[1] ?? "";

                                return (
                                  <span key={`invoice-${i}`} className="inline-flex items-center gap-1">
                                    <span className="font-semibold">Invoice ID:</span>

                                    <span
                                      title={inVoiceId}
                                      data-real-id={inVoiceId}
                                      onCopy={(e) => {
                                        e.preventDefault();
                                        navigator.clipboard.writeText(inVoiceId);
                                      }}
                                      onClick={() =>
                                        router.push(`/${locale}/panel/invoices/${inVoiceId}`)
                                      }
                                      className="text-blue-600 cursor-pointer hover:text-blue-800"
                                    >
                                      {shortenId(inVoiceId)}
                                    </span>
                                  </span>
                                );
                              }
                              //  MONGO ID DETECTION (24 hex chars)
                              const mongoMatch = part.match(/\b[a-fA-F0-9]{24}\b/);
                              if (mongoMatch) {
                                const mongoId = mongoMatch[0];

                                return (
                                  <span key={`mongo-${i}`} className="inline-flex items-center gap-1 w-fit">
                                    <span className="font-semibold">Request ID:</span>

                                    <span
                                      title={mongoId}
                                      data-real-id={mongoId}
                                      onCopy={(e) => {
                                        e.preventDefault();
                                        navigator.clipboard.writeText(mongoId);
                                      }}
                                      onClick={() =>
                                        router.push(`/${locale}/panel/requests/${mongoId}`)
                                      }
                                      className="text-blue-600 cursor-pointer hover:text-blue-800"
                                    >
                                      {shortenId(mongoId)}
                                    </span>
                                  </span>
                                );
                              }

                              // Bold text (**example**)
                              if (part.startsWith("**") && part.endsWith("**")) {
                                return (
                                  <strong key={`bold-${i}`}>
                                    {part.slice(2, -2)}
                                  </strong>
                                );
                              }

                              // Normal text
                              return <span key={`text-${i}`}>{part}</span>;
                            })}
                        </div>




                        {message.mediaFiles?.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-2">
                            {message.mediaFiles.map((item: any) => {
                              const { mimeType, filePath } = item;

                              if (
                                ALLOWED_MIME_TYPES.images.includes(mimeType)
                              ) {
                                return (
                                  <div>
                                    <img
                                      key={filePath}
                                      src={filePath}
                                      alt="Uploaded file"
                                      className="size-20 rounded object-cover"
                                      onClick={() =>
                                        openMediaDialog(filePath, mimeType)
                                      }
                                    />
                                    <Dialog
                                      open={isMediaDialogOpen}
                                      onOpenChange={setIsMediaDialogOpen}
                                    >
                                      <DialogContent className="fixed left-1/2 top-1/2 z-50 w-auto max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-lg bg-white p-4 shadow-lg">
                                        {selectedMedia &&
                                          (selectedMedia.type.startsWith(
                                            "image/"
                                          ) ? (
                                            <img
                                              src={selectedMedia.url}
                                              alt="Full view"
                                              className="max-h-[80vh] max-w-full rounded-lg"
                                            />
                                          ) : selectedMedia.type.startsWith(
                                            "video/"
                                          ) ? (
                                            <video
                                              controls
                                              className="max-h-[80vh] max-w-full rounded-lg"
                                            >
                                              <source
                                                src={selectedMedia.url}
                                                type={selectedMedia.type}
                                              />
                                            </video>
                                          ) : null)}
                                      </DialogContent>
                                    </Dialog>
                                  </div>
                                );
                              } else if (
                                ALLOWED_MIME_TYPES.videos.includes(mimeType)
                              ) {
                                return (
                                  <div>
                                    <video
                                      key={filePath}
                                      controls
                                      className="size-40 rounded object-cover"
                                      onClick={() =>
                                        openMediaDialog(filePath, mimeType)
                                      }
                                    >
                                      <source src={filePath} type={mimeType} />
                                    </video>
                                    <Dialog
                                      open={isMediaDialogOpen}
                                      onOpenChange={setIsMediaDialogOpen}
                                    >
                                      <DialogContent className="fixed left-1/2 top-1/2 z-50 w-auto max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-lg bg-white p-4 shadow-lg">
                                        {selectedMedia &&
                                          (selectedMedia.type.startsWith(
                                            "image/"
                                          ) ? (
                                            <img
                                              src={selectedMedia.url}
                                              alt="Full view"
                                              className="max-h-[80vh] max-w-full rounded-lg"
                                            />
                                          ) : selectedMedia.type.startsWith(
                                            "video/"
                                          ) ? (
                                            <video
                                              controls
                                              className="max-h-[80vh] max-w-full rounded-lg"
                                            >
                                              <source
                                                src={selectedMedia.url}
                                                type={selectedMedia.type}
                                              />
                                            </video>
                                          ) : null)}
                                      </DialogContent>
                                    </Dialog>
                                  </div>
                                );
                              } else if (
                                ALLOWED_MIME_TYPES.videos.includes(mimeType)
                              ) {
                                // Show Videos
                                return (
                                  <video
                                    key={filePath}
                                    controls
                                    className="size-40 rounded object-cover"
                                  >
                                    <source src={filePath} type={mimeType} />
                                    Your browser does not support the video tag.
                                  </video>
                                );
                              } else if (
                                ALLOWED_MIME_TYPES.audio.includes(mimeType)
                              ) {
                                // Show Audio Files
                                return (
                                  <audio className="mt-2 w-[800px] shadow-md rounded-xl bg-gray-100  border     focus:outline-none"
                                    key={filePath}
                                    controls

                                  >
                                    <source src={filePath} type={mimeType} className="bg-gray-100" />
                                    Your browser does not support the audio
                                    element.
                                  </audio>
                                );
                              } else if (
                                ALLOWED_MIME_TYPES.documents.includes(mimeType)
                              ) {
                                // Show Documents & Text Files
                                return (
                                  <a
                                    key={filePath}
                                    href={filePath}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center rounded-md border bg-gray-100 p-2 hover:bg-gray-200"
                                  >
                                    📄 {filePath.split("/").pop()}
                                  </a>
                                );
                              } else if (
                                ALLOWED_MIME_TYPES.compressed.includes(mimeType)
                              ) {
                                // Show Compressed Files
                                return (
                                  <a
                                    key={filePath}
                                    href={filePath}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center rounded-md border bg-gray-100 p-2 hover:bg-gray-200"
                                  >
                                    📦 {filePath.split("/").pop()}
                                  </a>
                                );
                              } else {
                                // Show Unsupported File Types
                                return (
                                  <a
                                    key={filePath}
                                    href={filePath}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center rounded-md border bg-red-100 p-2 text-red-600 hover:bg-red-200"
                                  >
                                    ❌ Unsupported File:{" "}
                                    {filePath.split("/").pop()}
                                  </a>
                                );
                              }
                            })}
                          </div>
                        )}

                        <div
                          className={`mt-2 text-xxs ltr:text-right rtl:text-left ${message.user.id === currentUserId || agencyID === message.user.id
                            ? " text-white"
                            : " text-[#969696]"
                            }`}
                        >
                          {new Date(message.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>
                    </div>
                  </React.Fragment>
                );
              })}
            </div>

            {/* File Previews Section (Inserted Above Input Box) */}
            {mediaFiles.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2 bg-gray-50 p-2">
                {mediaFiles.map(({ id, filePath, mimeType }) => (
                  <div key={id} className="relative flex flex-col items-center">
                    {/* Display Images */}
                    {mimeType.startsWith("image/") && (
                      <img
                        src={filePath}
                        alt="Preview"
                        className="size-20 cursor-pointer rounded object-cover transition duration-200 hover:opacity-75"
                      />
                    )}

                    {/* Display Videos */}
                    {mimeType.startsWith("video/") && (
                      <video controls className="size-40 rounded">
                        <source src={filePath} type={mimeType} />
                      </video>
                    )}

                    {/* Display Audio */}
                    {mimeType.startsWith("audio/") && (
                      <audio controls className="mt-2">
                        <source src={filePath} type={mimeType} />
                      </audio>
                    )}

                    {/* Display Documents */}
                    {mimeType.includes("pdf") ||
                      mimeType.includes("msword") ||
                      mimeType.includes("spreadsheet") ||
                      mimeType.includes("presentation") ||
                      mimeType.includes("text") ? (
                      <a
                        href={filePath}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center rounded-md border bg-gray-100 p-2 hover:bg-gray-200"
                      >
                        📄 {filePath.split("/").pop()}
                      </a>
                    ) : null}

                    {/* Display ZIP & Compressed Files */}
                    {mimeType.includes("zip") ||
                      mimeType.includes("x-7z-compressed") ||
                      mimeType.includes("x-rar-compressed") ? (
                      <a
                        href={filePath}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center rounded-md border bg-blue-100 p-2 hover:bg-blue-200"
                      >
                        📦 {filePath.split("/").pop()}
                      </a>
                    ) : null}

                    {/* Delete Button */}
                    <button
                      onClick={() => removeFile(id)}
                      className="absolute right-0 top-0 rounded-full bg-red-500 p-1 text-white"
                    >
                      <X />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex w-full gap-3 bg-white">
              {/* Message Input Section */}
              {/* px-6 py-4 */}
              <div className="flex w-full gap-3 bg-white px-6 py-4">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault(); // Prevents Shift+Enter from sending
                      sendMessages();
                    }
                  }}
                  placeholder={t("pages.chat.start_conversation")}
                  className="h-full flex-1 text-sm text-[#667085] focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-transparent"
                  rows={1}
                  disabled={me?.role === "admin"}
                />

                <div className="flex items-center gap-2">
                  <label
                    htmlFor="fileUpload"
                    className={`flex size-8 items-center justify-center rounded-md ${me?.role === "admin"
                      ? "cursor-not-allowed opacity-50"
                      : "hover:cursor-pointer hover:bg-gray-50"
                      }`}
                  >
                    <AttachFile />
                  </label>
                  <input
                    type="file"
                    id="fileUpload"
                    multiple
                    className="hidden"
                    onChange={uploadFile}
                    disabled={me?.role === "admin"}
                  />
                  <button
                    onClick={sendMessages}
                    className="bg-white py-4 rtl:rotate-180"
                    disabled={uploading || me?.role === "admin"}
                  >
                    {uploading ? <Spinner /> : <SendMessage />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center bg-[#F9FAFB]">
            <NoConversation />
            <div className="text-base font-normal text-[#475467]">
              {t("pages.chat.no_conversation")}
            </div>
          </div>
        )}
      </div>
    </div >
  );
}
