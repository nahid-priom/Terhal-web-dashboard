'use client';

import 'moment/locale/ar';

import { useQueryClient } from '@tanstack/react-query';
import moment from 'moment';
import { useTranslations } from 'next-intl';
import React, { useEffect, useRef, useState } from 'react';
import { useInView } from 'react-intersection-observer';

import { Header } from '@/components/common/header';
import Message from '@/components/common/message';
import { StatusFilter } from '@/components/common/statusFilter';
import { useMe } from '@/components/hooks/auth/useMe';
import { useCreateMessage } from '@/components/hooks/message/useCreateMessage';
import { useMessageByGroup } from '@/components/hooks/message/useMessageByGroup';
import { useMessages } from '@/components/hooks/message/useMessages';
import { NoConversation, NoMessage, SendMessage } from '@/components/icons';

interface ChatPageProps {
  params: { locale: string };
}

export default function ChatPage({ params: { locale } }: ChatPageProps) {
  const t = useTranslations('translations');
  const queryClient = useQueryClient();
  const { mutate: createMessage } = useCreateMessage();

  // Local state for the input and selected conversation.
  const [input, setInput] = useState('');
  const [currentUserMessage, setCurrentUserMessage] = useState<string | undefined>(undefined);

  // Local state for paginating messages.
  const [page, setPage] = useState(1);
  const [allMessages, setAllMessages] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [loadedMessageIds, setLoadedMessageIds] = useState<Set<string>>(new Set());

  // *** Local filter by status ***
  // '' means "all", 'seen' and 'unseen' filter the conversation list.
  const [status, setStatus] = useState('');

  const messageContainerRef = useRef<HTMLDivElement>(null);
  const prevScrollHeightRef = useRef<number>(0);
  const { ref, inView } = useInView({ threshold: 0.1 });

  const { me } = useMe(locale);
  const currentUserId = me?.id;

  // Get conversation (group) list on the left side.
  const { data: messageData, refetch: refetchConversations } = useMessages({ page: 1, take: 10 });

  // Get messages for the active conversation.
  const { data: messagesData, isFetching, refetch } = useMessageByGroup({
    groupId: currentUserMessage || undefined,
    page,
    take: 15,
  });

  // Filter conversation list locally based on the status.
  const filteredGroups = messageData?.data.filter((message: any) => {
    // "unseen": at least one unread message
    if (status === 'unseen') {
      return message.unreadMessageCount > 0;
    }
    // "seen": all messages have been read (or no unread messages)
    if (status === 'seen') {
      return message.unreadMessageCount === 0;
    }
    // Default ("all"): return all groups.
    return true;
  });

  // Handle messages for the active conversation.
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

  // Infinite scroll: load older messages when the top is visible.
  useEffect(() => {
    if (inView && hasMore && !isFetching) {
      prevScrollHeightRef.current = messageContainerRef.current?.scrollHeight || 0;
      setPage(prev => prev + 1);
    }
  }, [inView, hasMore, isFetching]);

  // Scroll handling when messages update.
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

  // Set the active conversation if none is selected.
  useEffect(() => {
    if (!currentUserMessage && messageData?.data?.length) {
      const firstConversation = messageData.data[0]?.lastMessage?.group;
      if (firstConversation) {
        setCurrentUserMessage(firstConversation);
      }
    }
  }, [messageData, currentUserMessage]);

  const getCurrentUserMessages = (id: string) => {
    if (!id || currentUserMessage === id) {
      return;
    }
    setCurrentUserMessage(id);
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

  // Define options for the status filter.
  const statusOptions = [
    { label: t('pages.chat.all'), value: '' },
    { label: t('pages.chat.seen'), value: 'seen' },
    { label: t('pages.chat.unseen'), value: 'unseen' },
  ];

  // Set the locale for moment.
  moment.locale(locale === 'ar' ? 'ar' : 'en');

  return (
    <div className="flex h-[calc(100vh-83px)] w-full">
      {/* Left: Conversation (group) list */}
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

        {/* Status filter component */}
        <div className="my-4 px-6">
          <StatusFilter
            title={t('components.table.fields.filter_by_status')}
            status={status}
            setStatus={setStatus}
            options={statusOptions}
          />
        </div>

        <div className="h-[75vh] w-full overflow-auto px-6 py-[28px]">
          {filteredGroups && filteredGroups.length > 0
            ? (
                filteredGroups.map((message: any) => (
                  <Message
                    key={message.lastMessage.id}
                    sender={
                      message?.members[1].isDeleted
                        ? 'Deleted User'
                        : `${message?.members[1].firstName} ${message?.members[1].lastName}`
                    }
                    message={message?.lastMessage.content}
                    timestamp={moment(message.lastMessage.createdAt).fromNow()}
                    avatar={message?.members[1]?.avatar}
                    status={message?.members[1].isOnline}
                    onclick={() => getCurrentUserMessages(message.lastMessage.group)}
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
        </div>
      </div>

      {/* Right: Active conversation */}
      <div className="w-3/5">
        {allMessages.length > 0 ? (
          <div className="flex h-[calc(100vh-88px)] flex-col bg-[#F9FAFB]">
            {/* Conversation header */}
            <div className="flex items-center justify-between border-b border-[#F2F4F7] bg-white px-6 py-3">
              <div className="flex items-center gap-2">
                <img src={allMessages[0]?.user.avatar} alt="avatar" className="size-10 rounded-full" />
                <div className="text-lg font-semibold text-[#344054]">
                  {allMessages[0]?.user.firstName}
                  {' '}
                  {allMessages[0]?.user.lastName}
                </div>
              </div>
            </div>

            {/* Message list */}
            <div ref={messageContainerRef} className="flex-1 overflow-y-auto px-6 py-4">
              {hasMore && !isFetching && (
                <div ref={ref} className="text-center text-sm text-gray-500">
                  {t('pages.chat.loading_messages')}
                </div>
              )}

              {allMessages.map((message, index) => {
                const messageDate = moment(message.createdAt).format('YYYY-MM-DD');
                const prevMessageDate = index > 0 ? moment(allMessages[index - 1].createdAt).format('YYYY-MM-DD') : null;
                const showDateSeparator = messageDate !== prevMessageDate;

                return (
                  <React.Fragment key={message.id}>
                    {showDateSeparator && (
                      <div className="mb-3 text-center text-sm text-gray-500">
                        {moment(message.createdAt).format('LL')}
                      </div>
                    )}
                    <div className={`flex w-full ${message.user.id === currentUserId ? 'justify-end' : 'justify-start'}`}>
                      <div className={`mb-3 max-w-64 rounded-lg p-2 text-base font-normal ${
                        message.user.id === currentUserId ? 'bg-[#5E9EA6] text-white' : 'bg-[#F2F4F7] text-[#667085]'
                      }`}
                      >
                        {message.content}
                      </div>
                    </div>
                  </React.Fragment>
                );
              })}
            </div>

            {/* Message input */}
            <div className="flex w-full gap-3 bg-white px-6 py-4">
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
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
            <div className="text-base font-normal text-[#475467]">{t('pages.chat.no_conversation')}</div>
          </div>
        )}
      </div>
    </div>
  );
}
