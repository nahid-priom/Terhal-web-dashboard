'use client';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';

import { Header } from '@/components/common/header';
import Message from '@/components/common/message';
import { DotsVertical, NoConversation, NoMessage, SendMessage } from '@/components/icons';
import { TrashIcon } from '@/components/icons/Icons';

interface chatPageProps {
  params: {
    locale: string;
  };
}

export default function NewChatPage({ params: { locale } }: chatPageProps) {
  const t = useTranslations('translations');
  // const messagesStatus = [
  //   { key: 'all', label: 'All' },
  //   { key: 'active', label: 'Active' },
  //   { key: 'deactive', label: 'Deactive' },
  // ];
  //
  // const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');

  const noConversation = false;
  const noMessage = true;
  const sendMessage = () => {
    if (input.trim()) {
      // setMessages(prev => [...prev, input]);
      setInput('');
    }
  };

  return (
    <>
      <div className="flex h-[calc(100vh-83px)] w-full">
        <div className="w-2/5">
          <Header
            title={t('components.table.fields.messages')}
            locale={locale}
            backLink={`/${locale}/panel/chat`}
            type="back"
            className="border-b border-[#F2F4F7] bg-white"
          />

          {noMessage ? (
            <div className="flex size-full flex-col items-center justify-center gap-2 p-5">
              <NoMessage />
              <div className="text-2xl font-semibold text-[#1A1A1E]">
                No messages
              </div>
              <div className="text-center text-base  font-normal text-[#344054]">
                Lorem ipsum dolor sit amet consectetur.Lorem ipsum dolor sit amet consectetur.
              </div>
            </div>
          ) : (
            <div className="w-full px-6 py-[28px]">
              <div className="flex items-center justify-between py-3">
                {/* <SelectOption */}
                {/*  name="messages" */}
                {/*  label="" */}
                {/*  options={messagesStatus} */}
                {/*  displayValue={status => locale === 'ar' ? status.label : status.label} */}
                {/*  valueKey="key" */}
                {/* /> */}
                <div className="flex size-12 items-center justify-center rounded-xl bg-[#F9FAFB]">
                  <TrashIcon />
                </div>
              </div>
              <div>
                <Message
                  sender="Pegasus agency"
                  message="The amount for 4 people will be calculated and told to you"
                  timestamp="10:30 AM"
                  status={true}
                />
                <Message
                  sender="Pegasus agency"
                  message="The amount for 4 people will be calculated and told to you"
                  timestamp="10:30 AM"
                  status={true}
                />
                <Message
                  sender="Pegasus agency"
                  message="The amount for 4 people will be calculated and told to you"
                  timestamp="10:30 AM"
                  status={true}
                />
              </div>
            </div>
          )}
        </div>
        <div className="w-3/5">
          {noConversation
            ? (
                <>
                  <div className="flex items-center justify-between  border-b border-[#F2F4F7] bg-white px-6 py-3">
                    <div className="flex items-center gap-2">
                      <div className="size-10 rounded-full bg-gray-800"></div>
                      <div className="text-lg font-semibold text-[#344054]">
                        Jane Doe
                      </div>
                    </div>
                    <div>
                      <DotsVertical />
                    </div>
                  </div>

                  <div className="size-full bg-[#F9FAFB]">
                    <div className="flex size-full flex-col justify-between">
                      <div className="flex h-full flex-col justify-end overflow-y-auto p-6">
                        <div className="my-6 text-center text-sm font-normal text-[#667085]">
                          Monday, 2 septemper
                        </div>
                        <div className="sender flex w-full justify-start">
                          <div
                            className=" mb-3 w-fit max-w-64 rounded-lg bg-[#F2F4F7] p-2 text-base font-normal text-[#667085]"
                          >
                            How much will be the total amount for a travel package for 4 people?
                          </div>
                        </div>
                        <div className="sender flex w-full justify-start">
                          <div
                            className=" mb-3 w-fit max-w-64 rounded-lg bg-[#F2F4F7] p-2 text-base font-normal text-[#667085]"
                          >
                            Please let me know!
                          </div>
                        </div>

                        <div className="receiver flex w-full justify-end">
                          <div
                            className=" mb-3 w-fit max-w-64 rounded-lg bg-[#5E9EA6] p-2 text-base font-normal text-white"
                          >
                            The amount for 4 people will be calculated and told to you
                          </div>
                        </div>
                      </div>
                      <div className="flex w-full gap-3 bg-white px-6">
                        <input
                          type="text"
                          value={input}
                          onChange={e => setInput(e.target.value)}
                          placeholder="Type your message..."
                          className="h-full flex-1 py-4 text-sm font-normal  text-[#667085] focus:outline-none"
                        />
                        <button
                          onClick={sendMessage}
                          className=" bg-white py-4"
                        >
                          <SendMessage />
                        </button>
                      </div>
                    </div>
                  </div>
                </>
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
