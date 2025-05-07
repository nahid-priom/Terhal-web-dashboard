import React, { useEffect, useState } from 'react';
import { Progress } from '@radix-ui/react-progress';
import { useTranslations } from 'next-intl';

import Hotels from '@/apis/hotel';
import { publicAxiosInstance } from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils';

interface ReviewScores {
    id: string;
    overall: number;
    cleanliness: number;
    comfort: number;
    location: number;
    facilities: number;
    staff: number;
    valueForMoney: number;
    sleepQuality: number;
    service: number;
    createdAt: string;
    updatedAt: string;
}

interface ReviewResponse {
    scores: ReviewScores;
    totalReviews: number;
}

interface HotelReviewScoresProps {
    hotelId: string;
}

export default function HotelReviewScores({ hotelId }: HotelReviewScoresProps) {
    const t = useTranslations('translations');
    const [scores, setScores] = useState<ReviewScores | null>(null);
    const [totalReviews, setTotalReviews] = useState<number>(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchReviewScores = async () => {
            try {
                const hotels = new Hotels(publicAxiosInstance);
                const resp = await hotels.getReviewScores(hotelId);
                const data = extractData(resp) as ReviewResponse;
                console.log('--------------------', data);
                setScores(data.scores);
                setTotalReviews(data.totalReviews);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'An error occurred');
            } finally {
                setLoading(false);
            }
        };

        fetchReviewScores();
    }, [hotelId]);

    if (loading) {
        return <div className="p-4 text-center">Loading review scores...</div>;
    }

    if (error) {
        return <div className="p-4 text-center text-red-500">{error}</div>;
    }

    if (!scores) {
        return <div className="p-4 text-center">No review scores available</div>;
    }

    const scoreItems = [
        { label: t('components.table.fields.cleanliness'), value: scores.cleanliness },
        { label: t('components.table.fields.comfort'), value: scores.comfort },
        { label: t('components.table.fields.location'), value: scores.location },
        { label: t('components.table.fields.facilities'), value: scores.facilities },
        { label: t('components.table.fields.staff'), value: scores.staff },
        { label: t('components.table.fields.value_for_money'), value: scores.valueForMoney },
        { label: t('components.table.fields.sleep_quality'), value: scores.sleepQuality },
        { label: t('components.table.fields.service'), value: scores.service },
    ];

    return (
        <div className="rounded-xl border border-[#F6F6F6] bg-[#F9F9F9] p-4">
            <div className="mb-4">
                <div className="text-2xl font-bold text-[#353535]">{scores.overall.toFixed(1)}</div>
                <div className="text-sm text-[#888888]">
                    {totalReviews} {t('components.table.fields.reviews')}
                </div>
            </div>

            <div className="space-y-3">
                {scoreItems.map((item) => (
                    <div key={item.label} className="flex items-center gap-2">
                        <div className="w-[30%] text-sm font-normal text-[#3D3D3D]">
                            {item.label}
                        </div>
                        <div className="flex-1">
                            <Progress
                                value={item.value * 10}
                                className="h-2 bg-[#E7E7E7] rounded-full overflow-hidden"
                            >
                                <div
                                    className="h-full bg-[#F3B81F] transition-all duration-300"
                                    style={{ width: `${item.value * 10}%` }}
                                />
                            </Progress>
                        </div>
                        <div className="w-[15%] text-sm font-normal text-[#5D5D5D] text-right">
                            {item.value.toFixed(1)}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
} 