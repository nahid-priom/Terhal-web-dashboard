'use client';

import React from "react";
import ReviewCard from "@/components/unauth/common/ReviewCard";
import {Left} from "@/components/icons";
import {useRouter} from "next/navigation";
import ReactStars from "react-stars";

export default function ReviewDetail({ review, locale }: { review: any; locale: string }) {
    console.log('++++++',review)
    console.log(locale)
    const router = useRouter();

    return(
        <div className={'relative'}>
            <div
                className="w-full border-b  border-[#F6F6F6] bg-cover bg-center "
            >
                <div className="flex h-full items-start justify-between p-5">
                    <div
                        className="flex size-11 items-center justify-center rounded-full border-2 border-[rgba(255,255,255,0.2)] bg-[rgba(0,0,0,0.4)] p-2 backdrop-blur-[20px]"
                    >
                        <div className="text-white rtl:rotate-180" onClick={() => router.back()}>
                            <Left />
                        </div>
                    </div>

                    <div className={'text-lg font-medium text-[#353535]'}>
                        Reviews
                    </div>
                </div>
            </div>

            <div className={'p-5'}>
                <div className={'border rounded-xl border-[#F6F6F6] p-4 bg-[#F9F9F9]'}>
                    <div className={'flex items-center gap-2'}>
                        <div className={'text-2xl font-bold text-[#353535]'}>{review?.rating}</div>
                        <ReactStars
                            count={5}
                            value={review?.rating}
                            size={16}
                            color1="#b5b4b4"
                            color2="#F3B81F"
                            edit={false}
                        />
                    </div>
                    <div className={'text-lg font-medium text-[#888888] '}>
                        <span className={'text-xs font-normal text-[#888888] ml-2'}>(Reviews)</span>
                    </div>

                    <div>
                        <div></div>
                        <div></div>
                        <div></div>
                    </div>
                </div>
            </div>
            <div className={'w-full p-5'}>
                {review?.map((item: any, index: any) => (
                    <div className={'mb-3'} key={index}>
                        <ReviewCard data={item}/>
                    </div>
                ))}
            </div>

        </div>
    )
}