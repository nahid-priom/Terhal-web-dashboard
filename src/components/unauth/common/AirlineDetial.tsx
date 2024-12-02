'use client';

import {useRouter} from 'next/navigation';
import React from 'react';

import {Airplane, AirplaneOutline, CloseCircle, Left, Share, TickCircle} from '@/components/icons';

export default function AirlineDetail({airlineId}: { airlineId: string }) {
    console.log('airlineId', airlineId);
    const router = useRouter();

    return (
        <div className=" relative">
            <div
                className="w-full border-b  border-[#F6F6F6] bg-cover bg-center "
            >
                <div className="flex h-full items-start justify-between p-5">
                    <div
                        className="flex size-11 items-center justify-center rounded-full border-2 border-[rgba(255,255,255,0.2)] bg-[rgba(0,0,0,0.4)] p-2 backdrop-blur-[20px]"
                    >
                        <div className="text-white rtl:rotate-180" onClick={() => router.back()}>
                            <Left/>
                        </div>
                    </div>
                    <div
                        className="flex size-11 items-center justify-center rounded-full border-2 border-[rgba(255,255,255,0.2)] bg-[rgba(0,0,0,0.4)] p-2 backdrop-blur-[20px]"
                    >
                        <div className="text-white">
                            <Share/>
                        </div>
                    </div>
                </div>
            </div>

            <div className="px-4 py-6">
                <div className="mb-3 text-lg font-medium text-[#3D3D3D]">
                    Departure Flight
                </div>

                <div
                    className="rounded-2xl mb-3 border border-[#E7E7E7] p-1 shadow-[-3px_6px_12px_0px_rgba(0,0,0,0.05)]">
                    <div className="mb-2 rounded-2xl border border-[#E7E7E7] bg-[#F6F6F6] p-4">
                        <div className="flex items-center gap-2">
                            <div className="size-[33px] rounded-full">
                                <img
                                    className="size-full rounded-full"
                                    src=""
                                    alt=""
                                />
                            </div>
                            <div>
                                <div className="text-sm font-medium text-[#353535]">Kuwait airways</div>
                                <div className="text-xs font-normal text-[#5D5D5D]">
                                    1
                                    {' '}
                                    layovers
                                </div>
                            </div>
                        </div>

                        <div className="my-4 h-px w-full bg-[#E7E7E7]"></div>

                        <div className="flex w-full items-center">
                            <div className="w-1/3">
                                <div className="text-xs font-normal text-[#888888]">From</div>
                                <div className="text-base font-medium text-[#353535]">Kuwait</div>
                            </div>

                            <div className="relative w-2/3">
                                <div className="pseudo-lines relative mx-auto my-2 block w-fit before:absolute before:right-[30px] before:top-[11px] before:h-px before:w-[100px] before:border before:border-dashed before:border-[#5F9AA5] before:content-['']
                        after:absolute after:left-[30px] after:top-[11px] after:h-px after:w-[100px] after:border after:border-dashed after:border-[#5F9AA5] after:content-['']"
                                >
                                    <Airplane/>
                                </div>
                                <div className="text-center text-sm font-normal text-[#888888]">
                                    6h 30m
                                </div>
                            </div>

                            <div className="w-1/3">
                                <div className="text-xs font-normal text-[#888888]">To</div>
                                <div
                                    className="text-base font-medium text-[#353535]"
                                >
                                    Istanbul
                                </div>
                            </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between rounded-lg bg-white px-4 py-3">
                            <div>
                                <div className="text-xs font-normal text-[#888888]">Flight type</div>
                                <div className="text-sm font-medium text-[#353535]">Premium Economy Class</div>
                            </div>
                            <div className="mx-4 h-6 w-px bg-[#E7E7E7]"></div>
                            <div>
                                <div className="text-xs font-normal text-[#888888]">Baggage</div>
                                <div className="text-sm font-medium text-[#353535]">30 kq</div>
                            </div>
                        </div>
                    </div>

                    <div className={'py-4 px-3'}>
                        <div>
                            <div className={'mb-3'}>
                                <div className={'text-xs font-normal text-[#888888]'}>Oct 20, 2024</div>
                                <div className={'text-lg font-medium text-[#353535]'}>5:00 PM</div>
                                <div className={'text-sm font-normal text-[#888888]'}>Kuwait International Airport (KWI)
                                </div>
                            </div>

                            <div className={''}>
                                <div className={'text-xs font-normal text-[#888888]'}>Oct 20, 2024</div>
                                <div className={'text-lg font-medium text-[#353535]'}>7:00 PM</div>
                                <div className={'text-sm font-normal text-[#888888]'}>Dubai International Airport (DXB)
                                </div>
                            </div>
                        </div>

                        <div className={'bg-[#F6F6F6] rounded-full py-2 px-4 flex items-center justify-between my-6'}>
                            <div className={'flex items-center gap-2'}>
                                <AirplaneOutline/>
                                <div className={'text-sm font-normal'}>
                                    Layover in
                                </div>
                                <div className={'text-sm font-medium'}>
                                    Dubai
                                </div>
                            </div>
                            <div
                                className="rounded-full w-fit border-2 border-white px-4 py-2 text-xs font-medium text-[#353535] shadow-[1px_1px_4px_0px_rgba(0,0,0,0.2)] backdrop-blur-[20px]">
                                1h 30m
                            </div>
                        </div>

                        <div>
                            <div className={'mb-3'}>
                                <div className={'text-xs font-normal text-[#888888]'}>Oct 20, 2024</div>
                                <div className={'text-lg font-medium text-[#353535]'}>5:00 PM</div>
                                <div className={'text-sm font-normal text-[#888888]'}>Kuwait International Airport (KWI)
                                </div>
                            </div>

                            <div className={''}>
                                <div className={'text-xs font-normal text-[#888888]'}>Oct 20, 2024</div>
                                <div className={'text-lg font-medium text-[#353535]'}>7:00 PM</div>
                                <div className={'text-sm font-normal text-[#888888]'}>Dubai International Airport (DXB)
                                </div>
                            </div>
                        </div>

                        <div className={'bg-[#F6F6F6] rounded-xl p-3   mt-6 flex flex-col space-y-2'}>
                            <div className={'flex items-center gap-2'}>
                                <TickCircle/>
                                <div className={'text-sm font-normal text-[#353535]'}>
                                    Carry on 1x10 kg
                                </div>
                            </div>
                            <div className={'flex items-center gap-2'}>
                                <CloseCircle/>
                                <div className={'text-sm font-normal text-[#353535]'}>
                                    Baggage include
                                </div>
                            </div>
                            <div className={'flex items-center gap-2'}>
                                <TickCircle/>
                                <div className={'text-sm font-normal text-[#353535]'}>
                                    Carry on 1x10 kg
                                </div>
                            </div>
                            <div className={'flex items-center gap-2'}>
                                <TickCircle/>
                                <div className={'text-sm font-normal text-[#353535]'}>
                                    Carry on 1x10 kg
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

            </div>

            <div className="px-4 py-6">
                <div className="mb-3 text-lg font-medium text-[#3D3D3D]">
                    Inbound Flight
                </div>

                <div
                    className="rounded-2xl mb-3 border border-[#E7E7E7] p-1 shadow-[-3px_6px_12px_0px_rgba(0,0,0,0.05)]">
                    <div className="mb-2 rounded-2xl border border-[#E7E7E7] bg-[#F6F6F6] p-4">
                        <div className="flex items-center gap-2">
                            <div className="size-[33px] rounded-full">
                                <img
                                    className="size-full rounded-full"
                                    src=""
                                    alt=""
                                />
                            </div>
                            <div>
                                <div className="text-sm font-medium text-[#353535]">Kuwait airways</div>
                                <div className="text-xs font-normal text-[#5D5D5D]">
                                    1
                                    {' '}
                                    layovers
                                </div>
                            </div>
                        </div>

                        <div className="my-4 h-px w-full bg-[#E7E7E7]"></div>

                        <div className="flex w-full items-center">
                            <div className="w-1/3">
                                <div className="text-xs font-normal text-[#888888]">From</div>
                                <div className="text-base font-medium text-[#353535]">Kuwait</div>
                            </div>

                            <div className="relative w-2/3">
                                <div className="pseudo-lines relative mx-auto my-2 block w-fit before:absolute before:right-[30px] before:top-[11px] before:h-px before:w-[100px] before:border before:border-dashed before:border-[#5F9AA5] before:content-['']
                        after:absolute after:left-[30px] after:top-[11px] after:h-px after:w-[100px] after:border after:border-dashed after:border-[#5F9AA5] after:content-['']"
                                >
                                    <Airplane/>
                                </div>
                                <div className="text-center text-sm font-normal text-[#888888]">
                                    6h 30m
                                </div>
                            </div>

                            <div className="w-1/3">
                                <div className="text-xs font-normal text-[#888888]">To</div>
                                <div
                                    className="text-base font-medium text-[#353535]"
                                >
                                    Istanbul
                                </div>
                            </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between rounded-lg bg-white px-4 py-3">
                            <div>
                                <div className="text-xs font-normal text-[#888888]">Flight type</div>
                                <div className="text-sm font-medium text-[#353535]">Premium Economy Class</div>
                            </div>
                            <div className="mx-4 h-6 w-px bg-[#E7E7E7]"></div>
                            <div>
                                <div className="text-xs font-normal text-[#888888]">Baggage</div>
                                <div className="text-sm font-medium text-[#353535]">30 kq</div>
                            </div>
                        </div>
                    </div>

                    <div className={'py-4 px-3'}>
                        <div>
                            <div className={'mb-3'}>
                                <div className={'text-xs font-normal text-[#888888]'}>Oct 20, 2024</div>
                                <div className={'text-lg font-medium text-[#353535]'}>5:00 PM</div>
                                <div className={'text-sm font-normal text-[#888888]'}>Kuwait International Airport (KWI)
                                </div>
                            </div>

                            <div className={''}>
                                <div className={'text-xs font-normal text-[#888888]'}>Oct 20, 2024</div>
                                <div className={'text-lg font-medium text-[#353535]'}>7:00 PM</div>
                                <div className={'text-sm font-normal text-[#888888]'}>Dubai International Airport (DXB)
                                </div>
                            </div>
                        </div>

                        <div className={'bg-[#F6F6F6] rounded-full py-2 px-4 flex items-center justify-between my-6'}>
                            <div className={'flex items-center gap-2'}>
                                <AirplaneOutline/>
                                <div className={'text-sm font-normal'}>
                                    Layover in
                                </div>
                                <div className={'text-sm font-medium'}>
                                    Dubai
                                </div>
                            </div>
                            <div
                                className="rounded-full w-fit border-2 border-white px-4 py-2 text-xs font-medium text-[#353535] shadow-[1px_1px_4px_0px_rgba(0,0,0,0.2)] backdrop-blur-[20px]">
                                1h 30m
                            </div>
                        </div>

                        <div>
                            <div className={'mb-3'}>
                                <div className={'text-xs font-normal text-[#888888]'}>Oct 20, 2024</div>
                                <div className={'text-lg font-medium text-[#353535]'}>5:00 PM</div>
                                <div className={'text-sm font-normal text-[#888888]'}>Kuwait International Airport (KWI)
                                </div>
                            </div>

                            <div className={''}>
                                <div className={'text-xs font-normal text-[#888888]'}>Oct 20, 2024</div>
                                <div className={'text-lg font-medium text-[#353535]'}>7:00 PM</div>
                                <div className={'text-sm font-normal text-[#888888]'}>Dubai International Airport (DXB)
                                </div>
                            </div>
                        </div>

                        <div className={'bg-[#F6F6F6] rounded-xl p-3   mt-6 flex flex-col space-y-2'}>
                            <div className={'flex items-center gap-2'}>
                                <TickCircle/>
                                <div className={'text-sm font-normal text-[#353535]'}>
                                    Carry on 1x10 kg
                                </div>
                            </div>
                            <div className={'flex items-center gap-2'}>
                                <CloseCircle/>
                                <div className={'text-sm font-normal text-[#353535]'}>
                                    Baggage include
                                </div>
                            </div>
                            <div className={'flex items-center gap-2'}>
                                <TickCircle/>
                                <div className={'text-sm font-normal text-[#353535]'}>
                                    Carry on 1x10 kg
                                </div>
                            </div>
                            <div className={'flex items-center gap-2'}>
                                <TickCircle/>
                                <div className={'text-sm font-normal text-[#353535]'}>
                                    Carry on 1x10 kg
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

            </div>
        </div>
    );
}
