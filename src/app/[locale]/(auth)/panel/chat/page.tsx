'use client';

import moment from 'moment';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';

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

  const [currentUserMessage, setCurrentUserMessage] = useState<any>();
  // const sendMessage = () => {
  //   if (input.trim()) {
  //     // setMessages(prev => [...prev, input]);
  //     setInput('');
  //   }
  // };
  const [pagination, setPagination] = useState({ page: 1, take: 10 });

  setPagination({ page: 1, take: 10 });
  const { data: messageData } = useMessages({
    page: pagination.page,
    take: pagination.take,
  });

  const formatTimestamp = (timestamp: string) => {
    const date = moment(timestamp);

    if (date.isSame(moment(), 'day')) {
      return date.format('HH:mm');
    }
    else if (date.isSame(moment().subtract(1, 'day'), 'day')) {
      return 'Yesterday';
    }
    else {
      return date.fromNow();
    }
  };

  const getCurrentUserMessages = (id: string) => {
    if (!id) {
      return;
    }
    setCurrentUserMessage(id);
  };

  const { data: messages } = useMessageByGroup({
    groupId: currentUserMessage || undefined,
    page: 1,
    take: 10,
  });

  const { me } = useMe(locale);

  const currentUserId = me?.id;

  const sendMessages = () => {
    if (!input.trim() || !currentUserMessage) {
      return;
    }

    createMessage(
      {
        content: input.trim(),
        group: currentUserMessage,
      },
      {
        onSuccess: () => {
          setInput('');
        },
      },
    );
  };
  return (
    <>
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
                  <div>
                    {messageData?.data.map(message => (
                      <Message
                        sender={`${message?.members[1].firstName} ${message?.members[1].lastName}`}
                        message={message?.lastMessage.content}
                        timestamp={formatTimestamp(message.lastMessage.createdAt)}
                        avatar={message?.members[1]?.avatar}
                        status={true}
                        onclick={() => getCurrentUserMessages(message.lastMessage.group)}
                      />
                    ))}
                  </div>
                </div>
              )
            : (
                <div className="flex size-full flex-col items-center justify-center gap-2 p-5">
                  <NoMessage />
                  <div className="text-2xl font-semibold text-[#1A1A1E]">
                    No messages
                  </div>
                  <div className="text-center text-base  font-normal text-[#344054]">
                    Lorem ipsum dolor sit amet consectetur.Lorem ipsum dolor sit amet consectetur.
                  </div>
                </div>
              )}
        </div>
        <div className="w-3/5">
          {messages && messages?.data?.length > 0
            ? (
                <div className="h-[calc(100vh-150px)]">
                  <div className="flex items-center justify-between  border-b border-[#F2F4F7] bg-white px-6 py-3">
                    <div className="flex items-center gap-2">
                      <div className="size-10 rounded-full bg-gray-800">
                        <img src={messages?.data[0]?.user.avatar} alt="avatar" className="size-full rounded-full" />
                      </div>
                      <div className="text-lg font-semibold text-[#344054]">
                        {messages?.data[0]?.user.firstName}
                        {' '}
                        {messages?.data[0]?.user.lastName}
                      </div>
                    </div>
                    <div>
                      <DotsVertical />
                    </div>
                  </div>

                  <div className="size-full bg-[#F9FAFB]">
                    <div className="flex size-full flex-col justify-between">
                      <div className="flex h-full flex-col justify-end overflow-y-auto p-6 ">
                        {/* <div className="my-6 text-center text-sm font-normal text-[#667085]"> */}
                        {/*  Monday, 2 septemper */}
                        {/* </div> */}

                        {messages.data.map((message) => {
                          const isSentByCurrentUser = message.user.id === currentUserId;

                          return (
                            <div
                              key={message.id}
                              className={`flex w-full ${isSentByCurrentUser ? 'justify-end' : 'justify-start'}`}
                            >
                              <div
                                className={`mb-3 max-w-64 rounded-lg p-2 text-base font-normal 
                ${isSentByCurrentUser ? 'bg-[#5E9EA6] text-white' : 'bg-[#F2F4F7] text-[#667085]'}`}
                              >
                                {message.content}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <div className="flex w-full gap-3 bg-white px-6">
                        <input
                          type="text"
                          value={input}
                          onChange={e => setInput(e.target.value)}
                          placeholder="Type your message..."
                          className="h-full flex-1 py-4 text-sm font-normal  text-[#667085] focus:outline-none"
                        />

                        <button onClick={sendMessages} className="bg-white py-4">
                          <SendMessage />
                        </button>

                      </div>
                    </div>
                  </div>
                </div>
              )
            : (
                <div className="flex h-full flex-col items-center justify-center bg-[#F9FAFB]">
                  <NoConversation />

                  <div className="text-base font-normal text-[#475467]">
                    No conversation started
                  </div>
                </div>
              )}
        </div>
      </div>
    </>
  );
}
