'use client';

import 'moment/locale/ar';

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
  const { mutate: createMessage } = useCreateMessage();

  const [input, setInput] = useState('');
  const [currentUserMessage, setCurrentUserMessage] = useState<string | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [allMessages, setAllMessages] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [loadedMessageIds, setLoadedMessageIds] = useState(new Set());
  const [status, setStatus] = useState('');

  const messageContainerRef = useRef<HTMLDivElement>(null);
  const prevScrollHeightRef = useRef<number>(0);
  const { ref, inView } = useInView({ threshold: 0.1 });

  const { me } = useMe(locale);
  const currentUserId = me?.id;

  const { data: messageData } = useMessages({ page: 1, take: 15 });

  const { data: messagesData, isFetching, refetch } = useMessageByGroup({
    groupId: currentUserMessage || undefined,
    page,
    take: 15,
  });

  useEffect(() => {
    if (messagesData?.data) {
      const fetchedMessages = [...messagesData.data].reverse();
      const newMessages = fetchedMessages.filter(msg => !loadedMessageIds.has(msg.id));

      if (newMessages.length > 0) {
        setAllMessages(prev => [...newMessages, ...prev]);
        setLoadedMessageIds(prev => new Set([...prev, ...newMessages.map(msg => msg.id)]));

        setHasMore(messagesData.meta?.take ? newMessages.length === messagesData.meta.take : false);
      }
    }
  }, [messagesData, page]);

  useEffect(() => {
    if (inView && hasMore && !isFetching) {
      prevScrollHeightRef.current = messageContainerRef.current?.scrollHeight || 0;

      setPage((prev) => {
        return prev + 1;
      });
    }
  }, [inView, hasMore, isFetching]);

  useEffect(() => {
    if (!messageContainerRef.current) { return; }

    if (page === 1) {
      messageContainerRef.current.scrollTop = messageContainerRef.current.scrollHeight;
    }
    else {
      const diff = messageContainerRef.current.scrollHeight - prevScrollHeightRef.current;
      messageContainerRef.current.scrollTop += diff;
    }
  }, [allMessages, page]);

  const getCurrentUserMessages = (id: string) => {
    if (!id || currentUserMessage === id) { return; }

    setCurrentUserMessage(id);
    setPage(1);
    setAllMessages([]);
    setLoadedMessageIds(new Set());
  };

  const sendMessages = () => {
    if (!input.trim() || !currentUserMessage) { return; }

    createMessage(
      { content: input.trim(), group: currentUserMessage },
      {
        onSuccess: () => {
          setInput('');
          refetch();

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
    { label: `${t('pages.chat.all')}`, value: '' },
    { label: `${t('pages.chat.seen')}`, value: 'seen' },
    { label: `${t('pages.chat.unseen')}`, value: 'unseen' },
  ];

  const filteredGroups = messageData?.data.filter((message: any) => {
    if (status === 'unseen') {
      return message.unreadMessageCount > 0;
    }
    else if (status === 'seen') {
      return message.unreadMessageCount === 0;
    }
    return true; // Show all if no specific status is selected
  });

  moment.locale(locale === 'ar' ? 'ar' : 'en');

  useEffect(() => {
    if (!currentUserMessage && messageData?.data?.length) {
      const firstConversation = messageData.data[0]?.lastMessage?.group;
      if (firstConversation) {
        setCurrentUserMessage(firstConversation);
      }
    }
  }, [messageData, currentUserMessage]);

  return (
    <div className="flex h-[calc(100vh-83px)] w-full">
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
                    sender={message?.members[1].isDeleted ? 'Deleted User' : message?.members[1].firstName + message?.members[1].lastName}
                    message={message?.lastMessage.content}
                    timestamp={moment(message.lastMessage.createdAt).fromNow()}
                    avatar={message?.members[1]?.avatar}
                    status={message?.members[1].isOnline}
                    onclick={() => getCurrentUserMessages(message.lastMessage.group)}
                  />
                ))
              )
            : (
                <div className="flex size-full flex-col items-center justify-center gap-2 p-5">
                  <NoMessage />
                  <div className="text-2xl font-semibold text-[#1A1A1E]">{t('pages.chat.no_messages')}</div>
                </div>
              )}
        </div>
      </div>

      <div className="w-3/5">
        {allMessages.length > 0 ? (
          <div className="flex h-[calc(100vh-88px)] flex-col bg-[#F9FAFB]">
            {/* Header */}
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

            {/* Chat messages */}
            <div ref={messageContainerRef} className="flex-1 overflow-y-auto px-6 py-4">
              {hasMore && !isFetching && (
                <div ref={ref} className="text-center text-sm text-gray-500">{t('pages.chat.loading_messages')}</div>
              )}

              {allMessages.map(message => (
                <div key={message.id} className={`flex w-full ${message.user.id === currentUserId ? 'justify-end' : 'justify-start'}`}>
                  <div className={`mb-3 max-w-64 rounded-lg p-2 text-base font-normal ${message.user.id === currentUserId ? 'bg-[#5E9EA6] text-white' : 'bg-[#F2F4F7] text-[#667085]'}`}>
                    {message.content}
                  </div>
                </div>
              ))}
            </div>

            {/* Message input */}
            <div className="flex w-full gap-3 bg-white px-6 py-4">
              <input type="text" value={input} onChange={e => setInput(e.target.value)} placeholder={t('pages.chat.start_conversation')} className="h-full flex-1 text-sm text-[#667085] focus:outline-none" />
              <button onClick={sendMessages} className="bg-white py-4 rtl:rotate-180"><SendMessage /></button>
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
