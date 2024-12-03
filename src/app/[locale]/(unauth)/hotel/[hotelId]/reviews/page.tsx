import React from 'react';
import { publicAxiosInstance } from '@/libs/axiosInstance';
import Hotels from "@/apis/hotel";
import ReviewDetail from "@/components/unauth/common/ReviewDetail";

export default async function ReviewsDetailPage({
                                                  params: { hotelId, locale },
                                              }: {
    params: { hotelId: string;locale: string };
}) {
    const hotels = new Hotels(publicAxiosInstance);
    const resp = await hotels.getReviewsDetail(hotelId);
    const data = resp.data;

    console.log('review-----', data)
    return <ReviewDetail review={data} locale={locale} />;
}
