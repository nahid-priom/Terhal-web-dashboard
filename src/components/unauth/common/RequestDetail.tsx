'use client';

import { useTranslations } from 'next-intl';
import React, { useState } from 'react';

import { AddRequestNoData, FromTo, Plus } from '@/components/icons';

export default function RequestDetail({
  locale,
}: {
  locale: any;
}) {
  const [data] = useState(true);
  const t = useTranslations('Request');

  console.log(locale);
  return (
    <>
      {data
        ? (
            <>
              <div className="relative p-4">
                <div className=" text-[32px] font-normal text-[#353535]">
                  {t('requests')}
                </div>

                <div className="my-6 flex gap-3">
                  <div className="rounded-full bg-[#5F9AA5] px-4 py-3 text-sm font-normal text-white">
                    {t('active_request')}
                  </div>

                  <div className="rounded-full bg-[#F6F6F6] px-4 py-3 text-sm font-normal text-[#5D5D5D]">
                    {t('close_request')}
                  </div>
                </div>

                <div
                  className="rounded-2xl border border-[#F6F6F6] bg-white px-2 pb-2 pt-4 shadow-[-3px_6px_12px_0px_rgba(0,0,0,0.05)]"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <div>1 Aug</div>
                    <div className="rounded-full border border-[#5F9AA5] bg-[#F2F9F9] px-4 py-2 text-sm text-[#5F9AA5]">
                      20
                      {' '}
                      {t('responses')}
                    </div>
                  </div>

                  <div className="w-full rounded-xl border border-[#E7E7E7] bg-[#F6F6F6] p-4">
                    <div className="flex items-center  justify-between gap-3">
                      <div>
                        <div className="text-sm font-normal text-[#888888]">
                          {' '}
                          {t('from')}
                        </div>
                        <div className="text-base text-[#353535]">Kuwait</div>
                      </div>
                      <div>
                        <FromTo />
                      </div>
                      <div>
                        <div className="text-sm font-normal text-[#888888]">
                          {' '}
                          {t('to')}
                        </div>
                        <div className="text-base text-[#353535]">Istanbul</div>
                      </div>
                    </div>
                    <div className="my-4 h-px w-full bg-[#E7E7E7]"></div>
                    <div className="flex justify-between">
                      <div>
                        <div className="text-sm font-normal text-[#888888]">
                          {' '}
                          {t('numberOfTravelers')}
                        </div>
                        <div className="text-base text-[#353535]">6 travelers</div>
                      </div>
                      <div>
                        <div className="text-sm font-normal text-[#888888]">
                          {' '}
                          {t('booking_type')}
                        </div>
                        <div className="text-base text-[#353535]">Full package</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="fixed inset-x-0  bottom-[100px]  z-30 flex justify-center">
                  <div
                    className="flex w-fit items-center gap-3 rounded-full border-2 border-[#BFDDE2] bg-[#5F9AA5] px-4 py-3 text-center text-base font-medium text-white shadow-[0px_4px_12px_0px_rgba(0,0,0,0.1)]"
                  >
                    <Plus />
                    {t('send_new_request')}
                  </div>
                </div>
              </div>
            </>
          )
        : (
            <>

              <div className="flex h-[80vh] flex-col items-center justify-center">
                <AddRequestNoData />

                <div className="mb-2 text-4xl font-normal text-[#353535]">
                  {t('no_requests_yet')}
                </div>

                <div className="mb-8 text-sm font-normal text-[#888888]">
                  {t('no_requests_description')}
                </div>

                <div
                  className="flex w-fit items-center gap-3 rounded-full border-2 border-[#BFDDE2] bg-[#5F9AA5] px-4 py-3 text-center text-base font-medium text-white shadow-[0px_4px_12px_0px_rgba(0,0,0,0.1)]"
                >
                  <Plus />
                  {t('send_new_request')}
                </div>
              </div>
            </>
          )}
    </>
  );
};
