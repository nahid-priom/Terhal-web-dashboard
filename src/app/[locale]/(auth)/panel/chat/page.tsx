'use client';

import 'moment/locale/ar';

import * as AlertDialog from '@radix-ui/react-alert-dialog';
import { useQueryClient } from '@tanstack/react-query';
import moment from 'moment';
import { useTranslations } from 'next-intl';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useInView } from 'react-intersection-observer';

import { Header } from '@/components/common/header';
import Message from '@/components/common/message';
import { StatusFilter } from '@/components/common/statusFilter';
import { useMe } from '@/components/hooks/auth/useMe';
import { useCreateMessage } from '@/components/hooks/message/useCreateMessage';
import { useMessageByGroup } from '@/components/hooks/message/useMessageByGroup';
import { useMessages } from '@/components/hooks/message/useMessages';
import { useRemoveGroup } from '@/components/hooks/message/useRemoveGroup';
import { useRemoveGroupMessage } from '@/components/hooks/message/useRemoveGroupMessage';
import { Delete, NoConversation, NoMessage, SendMessage } from '@/components/icons';
import useSocketStore from '@/store/useSocketStore';

interface ChatPageProps {
  params: { locale: string };
}

export default function ChatPage({ params: { locale } }: ChatPageProps) {
  const t = useTranslations('translations');
  const queryClient = useQueryClient();
  const { mutate: createMessage } = useCreateMessage();

  const [members, setMembers] = useState<any[]>([]);
  const { setMessageHandler, setGroupHandler, setDeleteGroupHandler, setDeleteGroupMessageHandler, setUserStatusChangedHandler } = useSocketStore(); // Get store functions
  const [deleteGroupId, setDeleteGroupId] = useState<string | null>(null);
  const { mutate: removeGroupMessage } = useRemoveGroupMessage();
  const [userStatus, setUserStatus] = useState<Record<string, boolean>>({});

  // ---------------------- Right Column State (Messages) ----------------------
  const [input, setInput] = useState('');
  const [currentUserMessage, setCurrentUserMessage] = useState<string | undefined>(undefined);

  const [page, setPage] = useState(1);
  const [allMessages, setAllMessages] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [loadedMessageIds, setLoadedMessageIds] = useState<Set<string>>(new Set());
  const { mutate: removeGroup } = useRemoveGroup();

  // ---------------------- Left Column State (Conversations) ----------------------
  const [conversationPage, setConversationPage] = useState(1);
  const [leftConversations, setLeftConversations] = useState<any[]>([]);
  const [loadedConversationIds, setLoadedConversationIds] = useState<Set<string>>(new Set());
  const [hasMoreConversations, setHasMoreConversations] = useState(true);
  // Status filter for conversation list
  const [status, setStatus] = useState('');

  // ---------------------- Left Column: Use Messages Hook ----------------------
  // Pass conversationPage to your hook; adjust as needed
  const {
    data: messageData,
    isFetching: isFetchingConversations,
    refetch: refetchConversations,
  } = useMessages({ page: conversationPage, take: 10, status });

  useEffect(() => {
    if (messageData?.data) {
      if (conversationPage === 1) {
        setLeftConversations(messageData.data);
        setLoadedConversationIds(new Set(messageData.data.map((msg: any) => msg.id)));
      }
      else {
        const newConversations = messageData.data.filter(
          (msg: any) => !loadedConversationIds.has(msg.id),
        );
        if (newConversations.length > 0) {
          setLeftConversations(prev => [...prev, ...newConversations]);
          setLoadedConversationIds(
            new Set([...Array.from(loadedConversationIds), ...newConversations.map((msg: any) => msg.id)]),
          );
        }
      }
      // Assume if the returned count equals the take value there might be more.
      setHasMoreConversations(messageData.data.length === 10);
    }
  }, [messageData, conversationPage]);

  // Filter the left conversations by status
  const filteredGroups = leftConversations.filter((message: any) => {
    if (status === 'unseen') {
      return message.unreadMessageCount > 0;
    }
    if (status === 'seen') {
      return message.unreadMessageCount === 0;
    }
    return true;
  });

  // ---------------------- Left Column: Intersection Observer Setup ----------------------
  const leftScrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [leftContainer, setLeftContainer] = useState<HTMLDivElement | null>(null);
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
      setConversationPage(prev => prev + 1);
    }
  }, [leftInView, hasMoreConversations, isFetchingConversations]);

  // ---------------------- Right Column: Intersection Observer Setup ----------------------
  const messageContainerRef = useRef<HTMLDivElement | null>(null);
  const [scrollContainer, setScrollContainer] = useState<HTMLDivElement | null>(null);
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

  const { me } = useMe(locale);
  const currentUserId = me?.id;

  const { data: messagesData, isFetching, refetch } = useMessageByGroup({
    groupId: currentUserMessage || undefined,
    page,
    take: 15,
  });

  useEffect(() => {
    if (messagesData?.data) {
      const fetchedMessages = [...messagesData.data].reverse();
      if (page === 1) {
        setAllMessages(fetchedMessages);
        setLoadedMessageIds(new Set(fetchedMessages.map(msg => msg.id)));
      }
      else {
        const newMessages = fetchedMessages.filter(msg => !loadedMessageIds.has(msg.id));
        if (newMessages.length > 0) {
          setAllMessages(prev => [...newMessages, ...prev]);
          setLoadedMessageIds(prev => new Set([...prev, ...newMessages.map(msg => msg.id)]));
        }
      }
      setHasMore(messagesData.meta?.take ? fetchedMessages.length === messagesData.meta.take : false);
    }
  }, [messagesData, page]);

  useEffect(() => {
    if (inView && hasMore && !isFetching) {
      prevScrollHeightRef.current = messageContainerRef.current?.scrollHeight || 0;
      setPage(prev => prev + 1);
    }
  }, [inView, hasMore, isFetching]);

  useEffect(() => {
    if (!messageContainerRef.current) {
      return;
    }
    if (page === 1) {
      messageContainerRef.current.scrollTop = messageContainerRef.current.scrollHeight;
    }
    else {
      const diff = messageContainerRef.current.scrollHeight - prevScrollHeightRef.current;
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
    setCurrentUserMessage(data.lastMessage.group);
    setMembers(data.members);
    if (!data.lastMessage.group || currentUserMessage === data.lastMessage.group) {
      return;
    }
    setPage(1);
    setAllMessages([]);
    setLoadedMessageIds(new Set());
  };

  const sendMessages = () => {
    if (!input.trim() || !currentUserMessage) {
      return;
    }
    createMessage(
      { content: input.trim(), group: currentUserMessage },
      {
        onSuccess: () => {
          setInput('');
          refetch();
          queryClient.invalidateQueries({ queryKey: ['messages'] });
          refetchConversations();
          // Scroll to bottom after sending a message.
          setTimeout(() => {
            messageContainerRef.current?.scrollTo({
              top: messageContainerRef.current.scrollHeight,
              behavior: 'smooth',
            });
          }, 100);
        },
      },
    );
  };

  const statusOptions = [
    { label: t('pages.chat.all'), value: '' },
    { label: t('pages.chat.seen'), value: 'seen' },
    { label: t('pages.chat.unseen'), value: 'unseen' },
  ];

  moment.locale(locale === 'ar' ? 'ar' : 'en');

  // Updated message handler using useCallback to capture currentUserMessage
  const handleNewMessage = useCallback(
    (newMessage: any) => {
      // If the open chat is the same as the new message's group, append the new message to the messages list
      if (newMessage.group.id === currentUserMessage) {
        setAllMessages(prevMessages => [...prevMessages, newMessage]);
      }
    },
    [currentUserMessage],
  );

  // Register the updated message handler so that it always uses the latest currentUserMessage
  useEffect(() => {
    setMessageHandler(handleNewMessage);
  }, [handleNewMessage, setMessageHandler]);

  const handelGroupMessage = useCallback(
    (group: any) => {
      setLeftConversations((prevConversations) => {
        return prevConversations.map(conv =>
          conv.lastMessage.group === group.id ? group : conv,
        );
      });
    },
    [],
  );

  useEffect(() => {
    setGroupHandler(handelGroupMessage);
  }, [handelGroupMessage, setGroupHandler]);

  const handleDeleteConversation = () => {
    if (!deleteGroupId) {
      return;
    }

    removeGroup(deleteGroupId, {
      onSuccess: () => {
        setLeftConversations(prev => prev.filter(conv => conv.lastMessage.group !== deleteGroupId));

        // Ensure state resets correctly
        if (currentUserMessage === deleteGroupId) {
          setCurrentUserMessage(undefined);
          setAllMessages([]);
          setPage(1);
          setLoadedMessageIds(new Set());
        }

        setDeleteGroupId(null);
      },
    });
  };

  useEffect(() => {
    const handleDeleteGroup = (groupDelete: any) => {
      setLeftConversations(prev => prev.filter(conv => conv.lastMessage.group !== groupDelete.id));

      if (currentUserMessage === groupDelete.id) {
        setCurrentUserMessage(undefined);
        setAllMessages([]);
        setPage(1);
        setLoadedMessageIds(new Set());
      }
    };

    setDeleteGroupHandler(handleDeleteGroup);
  }, [currentUserMessage, setDeleteGroupHandler]);

  const handleDeleteMessage = (messageId: string) => {
    removeGroupMessage(messageId, {
      onSuccess: () => {
        setAllMessages(prev => prev.filter(msg => msg.id !== messageId));

        // Emit socket event to notify others of the deletion
        useSocketStore.getState().socket?.emit('deleteMessage', { messageId });
      },
    });
  };

  useEffect(() => {
    const handleDeleteGroupMessage = (deletedMessage: any) => {
      setAllMessages(prev => prev.filter(msg => msg.id !== deletedMessage.id));
    };

    setDeleteGroupMessageHandler(handleDeleteGroupMessage);
  }, [setDeleteGroupMessageHandler]);

  useEffect(() => {
    const handleUserStatusChanged = (status: { user: string; isConnected: boolean }) => {
      setUserStatus(prevStatus => ({
        ...prevStatus,
        [status.user]: status.isConnected, // Update user status in state
      }));
    };

    setUserStatusChangedHandler(handleUserStatusChanged);
  }, [setUserStatusChangedHandler]);

  return (
    <div className="flex h-[calc(100vh-83px)] w-full">
      {/* ---------------------- Left Column: Conversation List ---------------------- */}
      <div className="w-2/5">
        <Header
          title={t('components.table.fields.messages')}
          locale={locale}
          className="border-b border-[#F2F4F7] bg-white"
          type={currentUserMessage ? 'back' : undefined}
          onButtonClick={() => {
            setCurrentUserMessage(undefined);
            setAllMessages([]);
            setPage(1);
            setLoadedMessageIds(new Set());
          }}
        />

        <div className="my-4 flex items-center justify-between px-6">
          <StatusFilter
            title={t('components.table.fields.filter_by_status')}
            status={status}
            setStatus={setStatus}
            options={statusOptions}
          />

          {currentUserMessage && (
            <AlertDialog.Root>
              <AlertDialog.Trigger asChild>
                <div
                  className="flex size-12 items-center justify-center rounded-lg bg-[#F9FAFB] hover:cursor-pointer"
                  onClick={() => setDeleteGroupId(currentUserMessage)}
                >
                  <Delete />
                </div>
              </AlertDialog.Trigger>

              <AlertDialog.Portal>
                <AlertDialog.Overlay className="fixed inset-0 z-40 bg-black/50" />
                <AlertDialog.Content className="fixed left-1/2 top-1/2 z-50 w-[450px] -translate-x-1/2 -translate-y-1/2 rounded-lg bg-white p-6 shadow-lg">
                  <AlertDialog.Title className="text-lg font-semibold text-gray-800">
                    Confirm Deletion
                  </AlertDialog.Title>
                  <AlertDialog.Description className="mt-2 text-sm text-gray-600">
                    Are you sure you want to delete this conversation? This action cannot be undone.
                  </AlertDialog.Description>

                  <div className="mt-4 flex justify-end gap-2">
                    <AlertDialog.Cancel asChild>
                      <button className="rounded-md bg-gray-200 px-4 py-2 text-gray-600 hover:bg-gray-300">
                        Cancel
                      </button>
                    </AlertDialog.Cancel>
                    <AlertDialog.Action asChild>
                      <button
                        onClick={handleDeleteConversation}
                        className="rounded-md bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </AlertDialog.Action>
                  </div>
                </AlertDialog.Content>
              </AlertDialog.Portal>
            </AlertDialog.Root>
          )}

        </div>

        {/* The conversation list container uses its own ref and observer */}
        <div ref={setLeftContainerRef} className="h-[75vh] w-full overflow-auto px-6 py-[28px]">
          {filteredGroups && filteredGroups.length > 0
            ? (
                filteredGroups.map((message: any) => (
                  <Message
                    key={message?.lastMessage?.id}
                    sender={
                      message?.members[1]?.isDeleted
                        ? 'Deleted User'
                        : `${message?.members[1]?.firstName} ${message?.members[1]?.lastName}`
                    }
                    message={
                      message?.lastMessage?.user?.id === me?.id
                        ? `you: ${message?.lastMessage?.content}`
                        : message?.lastMessage?.content
                    }
                    timestamp={moment(message?.lastMessage?.createdAt).fromNow()}
                    avatar={message?.members[1]?.avatar}
                    status={!!userStatus[message?.members[1]?.id]} // Add status dynamically
                    onclick={() => getCurrentUserMessages(message)}
                    unreadMessageCount={message?.unreadMessageCount}
                    isActive={currentUserMessage === message?.lastMessage?.group} // Highlight active conversation
                  />

                ))
              )
            : (
                <div className="flex h-full flex-col items-center justify-center gap-2 p-5">
                  <NoMessage />
                  <div className="text-2xl font-semibold text-[#1A1A1E]">
                    {t('pages.chat.no_messages')}
                  </div>
                </div>
              )}
          {hasMoreConversations && !isFetchingConversations && (
            <div ref={leftLoadingRef} className="text-center text-sm text-gray-500">
              {t('pages.chat.loading_messages')}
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
                <img src={members[1]?.avatar} alt="avatar" className="size-10 rounded-full" />
                <div className="text-lg font-semibold text-[#344054]">
                  {members[1]?.firstName}
                  {' '}
                  {members[1]?.lastName}
                </div>
              </div>
            </div>

            {/* The messages container uses its own ref and observer */}
            <div ref={setMessageContainer} className="flex-1 overflow-y-auto px-6 py-4">
              {hasMore && !isFetching && (
                <div ref={loadingRef} className="text-center text-sm text-gray-500">
                  {t('pages.chat.loading_messages')}
                </div>
              )}
              {allMessages.map((message, index) => {
                const messageDate = moment(message.createdAt).format('YYYY-MM-DD');
                const prevMessageDate
                        = index > 0 ? moment(allMessages[index - 1].createdAt).format('YYYY-MM-DD') : null;
                const showDateSeparator = messageDate !== prevMessageDate;
                return (
                  <React.Fragment key={message.id}>
                    {showDateSeparator && (
                      <div className="mb-3 text-center text-sm text-gray-500">
                        {moment(message.createdAt).format('LL')}
                      </div>
                    )}
                    <div
                      className={`flex w-full ${
                        message.user.id === currentUserId ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      <div
                        className={`messageBox relative mb-3 min-w-20 max-w-64 break-words rounded-lg p-2  text-base font-normal ${
                          message.user.id === currentUserId
                            ? 'bg-[#5E9EA6] text-white'
                            : 'bg-[#F2F4F7] text-[#667085]'
                        }`}
                      >
                        <div>
                          {message.content}
                        </div>

                        <div className={`mt-2 text-xxs ltr:text-right rtl:text-left ${message.user.id === currentUserId
                          ? ' text-white'
                          : ' text-[#969696]'}`}
                        >
                          {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>

                        {message.user.id === currentUserId && (
                          <div
                            className="deleteMessage absolute bottom-0 right-0 flex h-full items-end bg-[#ffffff66] p-1 hover:cursor-pointer"
                            onClick={() => handleDeleteMessage(message.id)}
                          >
                            <Delete />
                          </div>
                        )}

                      </div>

                    </div>
                  </React.Fragment>
                );
              })}
            </div>

            <div className="flex w-full gap-3 bg-white px-6 py-4">
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    // Prevents sending when pressing Shift+Enter
                    e.preventDefault();
                    // Prevents line breaks in the input field
                    sendMessages();
                  }
                }}
                placeholder={t('pages.chat.start_conversation')}
                className="h-full flex-1 text-sm text-[#667085] focus:outline-none"
              />
              <button onClick={sendMessages} className="bg-white py-4 rtl:rotate-180">
                <SendMessage />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center bg-[#F9FAFB]">
            <NoConversation />
            <div className="text-base font-normal text-[#475467]">
              {t('pages.chat.no_conversation')}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
