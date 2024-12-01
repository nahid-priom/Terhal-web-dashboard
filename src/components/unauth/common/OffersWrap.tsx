'use client';
import React, { useEffect, useRef, useState } from 'react';

import { Skeleton } from '@/components/common/skeleton';
import { useCategories } from '@/components/hooks/categories/useCategories';
import { useOffers } from '@/components/hooks/offers/useOffers';

import CategoryCard from './CategoryCard';
import OfferCard from './OfferCard';

interface OffersWrapProps {
    agency?: string;
    locale?: string;
}

export default function OffersWrap({ agency, locale }: OffersWrapProps) {
    const { offers, getOffers, meta, loading } = useOffers();
    const { getCategories, categories, loading: categoryLoading } = useCategories();

    const observerRef = useRef<HTMLDivElement | null>(null);
    const [category, setCategory] = useState('');
    const [initialLoading, setInitialLoading] = useState(true);

    useEffect(() => {
        const fetchInitialData = async () => {
            await getOffers({ page: meta.page, take: meta.take, infinite: meta.page !== 1, category, agency });
            setInitialLoading(false);
        };
        getCategories();
        fetchInitialData();
    }, []);

    useEffect(() => {
        getOffers({ page: 1, take: meta.take, infinite: false, category, agency });
    }, [category]);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry && entry.isIntersecting && meta.hasNextPage) {
                    getOffers({ page: meta.page + 1, take: meta.take, infinite: true, category, agency });
                }
            },
            {
                root: null,
                rootMargin: '0px',
                threshold: 1.0,
            } as IntersectionObserverInit,
        );

        if (observerRef.current) {
            observer.observe(observerRef.current);
        }

        return () => {
            if (observerRef.current) {
                observer.unobserve(observerRef.current);
            }
        };
    }, [meta.hasNextPage, meta.page]);

    return (
        <div className="">
            {categoryLoading && (
                <div className="mx-4 mt-3 lg:mx-10">
                    <div className="grid grid-cols-4 gap-4 sm:grid-cols-6 lg:grid-cols-12">
                        {Array.from({ length: 4 }).map((_, index) => (
                            <Skeleton
                                key={`offer-skeleton-${index}`}
                                className="h-10 w-full rounded-xl bg-gray-200"
                            />
                        ))}
                    </div>
                </div>
            )}
            {!categoryLoading && categories.length > 0 && (
                <div className="mx-4 my-3 flex items-start justify-start gap-3 overflow-x-auto lg:mx-10">
                    <div key="all" onClick={() => setCategory('')}>
                        <CategoryCard
                            image=""
                            link=""
                            name="All"
                            active={category === ''}
                        />
                    </div>
                    {categories.map(cat => (
                        <div key={cat.nameEn} onClick={() => setCategory(cat.id)}>
                            <CategoryCard
                                image={cat.icon}
                                link={cat.nameEn}
                                name={cat.nameEn}
                                active={category === cat.id}
                            />
                        </div>
                    ))}
                </div>
            )}

            {loading && initialLoading && (
                <div className="mx-4 mt-3 lg:mx-10">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                        {Array.from({ length: 4 }).map((_, index) => (
                            <Skeleton
                                key={`offer-skeleton-${index}`}
                                className="h-[504px] w-full rounded-xl bg-gray-200"
                            />
                        ))}
                    </div>
                </div>
            )}
                <div className="mx-4 mt-3 flex flex-wrap items-start justify-start lg:mx-10">
                    {offers.length > 0 && offers.map(itm => (
                        <OfferCard offer={itm} locale={locale} />
                    ))}
                    {offers.length === 0 && !initialLoading && (
                        <div className="flex h-10 w-full items-center justify-center">
                            <p className="text-gray-500">No offers found</p>
                        </div>
                    )}
                </div>

            {!loading && meta.hasNextPage && (
                <div ref={observerRef} className="flex h-10 w-full items-center justify-center">
                    <p>Loading more offers...</p>
                </div>
            )}
        </div>
    );
}
