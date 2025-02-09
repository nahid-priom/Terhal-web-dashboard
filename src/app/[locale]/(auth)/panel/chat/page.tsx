'use client';

import moment from 'moment';
import { useTranslations } from 'next-intl';
import React, { useEffect, useRef, useState } from 'react';
import { useInView } from 'react-intersection-observer';

import { Header } from '@/components/common/header';
import Message from '@/components/common/message';
import { useMe } from '@/components/hooks/auth/useMe';
import { useCreateMessage } from '@/components/hooks/message/useCreateMessage';
import { useMessageByGroup } from '@/components/hooks/message/useMessageByGroup';
import { useMessages } from '@/components/hooks/message/useMessages';
import { DotsVertical, NoConversation, NoMessage, SendMessage } from '@/components/icons';

interface ChatPageProps {
  params: { locale: string };
}

export default function AgenciesListPage({ params: { locale } }: ChatPageProps) {
  const t = useTranslations('translations');
  const { mutate: createMessage } = useCreateMessage();

  const [input, setInput] = useState('');
  const [currentUserMessage, setCurrentUserMessage] = useState<string | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [allMessages, setAllMessages] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);

  const messageContainerRef = useRef<HTMLDivElement>(null);
  const prevScrollHeightRef = useRef<number>(0);
  const { ref, inView } = useInView({ threshold: 0.1 });

  const { me } = useMe(locale);
  const currentUserId = me?.id;

  const { data: messageData } = useMessages({ page: 1, take: 15 });

  const { data: messagesData, isFetching } = useMessageByGroup({
    groupId: currentUserMessage || undefined,
    page,
    take: 15,
  });

  // Reverse messages and load older messages at the top
  useEffect(() => {
    if (messagesData?.data) {
      setAllMessages(prev => [...messagesData.data.reverse(), ...prev]);
      setHasMore(messagesData.data.length === 15);
    }
  }, [messagesData]);

  // Load older messages when scrolled to the top
  useEffect(() => {
    if (inView && hasMore && !isFetching) {
      prevScrollHeightRef.current = messageContainerRef.current?.scrollHeight || 0;
      setPage(prev => prev + 1);
    }
  }, [inView, hasMore, isFetching]);

  // Maintain scroll position when loading older messages
  useEffect(() => {
    if (messageContainerRef.current) {
      if (page === 1) {
        messageContainerRef.current.scrollTop = messageContainerRef.current.scrollHeight;
      }
      else {
        const diff = messageContainerRef.current.scrollHeight - prevScrollHeightRef.current;
        messageContainerRef.current.scrollTop += diff;
      }
    }
  }, [allMessages]);

  const getCurrentUserMessages = (id: string) => {
    if (!id) { return; }
    setCurrentUserMessage(id);
    setPage(1);
    setAllMessages([]);
  };

  const sendMessages = () => {
    if (!input.trim() || !currentUserMessage) { return; }

    createMessage(
      { content: input.trim(), group: currentUserMessage },
      {
        onSuccess: () => {
          setInput('');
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

  useEffect(() => {
    const handleScroll = () => {
      if (!messageContainerRef.current || isFetching || !hasMore) { return; }

      if (messageContainerRef.current.scrollTop < 200) { // Trigger when close to top
        prevScrollHeightRef.current = messageContainerRef.current.scrollHeight;
        setPage(prev => prev + 1);
      }
    };

    messageContainerRef.current?.addEventListener('scroll', handleScroll);
    return () => messageContainerRef.current?.removeEventListener('scroll', handleScroll);
  }, [isFetching, hasMore]);

  return (
    <div className="flex h-[calc(100vh-83px)] w-full">
      <div className="w-2/5">
        <Header
          title={t('components.table.fields.messages')}
          locale={locale}
          className="border-b border-[#F2F4F7] bg-white"
        />

        {messageData && messageData?.data.length > 0
          ? (
              <div className="w-full px-6 py-[28px]">
                {messageData?.data.map(message => (
                  <Message
                    key={message.lastMessage.id}
                    sender={`${message?.members[1].firstName} ${message?.members[1].lastName}`}
                    message={message?.lastMessage.content}
                    timestamp={moment(message.lastMessage.createdAt).fromNow()}
                    avatar={message?.members[1]?.avatar}
                    status={true}
                    onclick={() => getCurrentUserMessages(message.lastMessage.group)}
                  />
                ))}
              </div>
            )
          : (
              <div className="flex size-full flex-col items-center justify-center gap-2 p-5">
                <NoMessage />
                <div className="text-2xl font-semibold text-[#1A1A1E]">No messages</div>
                <div className="text-center text-base font-normal text-[#344054]">
                  Lorem ipsum dolor sit amet consectetur.
                </div>
              </div>
            )}
      </div>

      <div className="w-3/5">
        {allMessages.length > 0
          ? (
              <div className="flex h-[calc(100vh-88px)] flex-col bg-[#F9FAFB]">
                <div className="flex items-center justify-between border-b border-[#F2F4F7] bg-white px-6 py-3">
                  <div className="flex items-center gap-2">
                    <img src={allMessages[0]?.user.avatar} alt="avatar" className="size-10 rounded-full" />
                    <div className="text-lg font-semibold text-[#344054]">
                      {allMessages[0]?.user.firstName}
                      {' '}
                      {allMessages[0]?.user.lastName}
                    </div>
                  </div>
                  <DotsVertical />
                </div>

                <div ref={messageContainerRef} className="flex-1 overflow-y-auto px-6 py-4">
                  {hasMore && !isFetching && (
                    <div ref={ref} className="text-center text-sm text-gray-500">
                      Loading more messages...
                    </div>
                  )}
                  {[...allMessages].reverse().map((message) => {
                    const isSentByCurrentUser = message.user.id === currentUserId;
                    return (
                      <div
                        key={message.id}
                        className={`flex w-full ${isSentByCurrentUser ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`mb-3 max-w-64 rounded-lg p-2 text-base font-normal ${
                            isSentByCurrentUser ? 'bg-[#5E9EA6] text-white' : 'bg-[#F2F4F7] text-[#667085]'
                          }`}
                        >
                          {message.content}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex w-full gap-3 bg-white px-6 py-4">
                  <input
                    type="text"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    placeholder="Type your message..."
                    className="h-full flex-1 py-4 text-sm font-normal text-[#667085] focus:outline-none"
                  />
                  <button onClick={sendMessages} className="bg-white py-4">
                    <SendMessage />
                  </button>
                </div>
              </div>
            )
          : (
              <div className="flex h-full flex-col items-center justify-center bg-[#F9FAFB]">
                <NoConversation />
                <div className="text-base font-normal text-[#475467]">No conversation started</div>
              </div>
            )}
      </div>
    </div>
  );
}
