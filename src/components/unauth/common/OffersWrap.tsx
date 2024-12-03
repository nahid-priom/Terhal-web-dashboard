'use client';
import React, { useEffect, useRef, useState } from 'react';

import { Skeleton } from '@/components/common/skeleton';
import { useCategories } from '@/components/hooks/categories/useCategories';
import { useOffers } from '@/components/hooks/offers/useOffers';

import CategoryCard from './CategoryCard';
import OfferCard from './OfferCard';
import {useTranslations} from "next-intl";

interface OffersWrapProps {
    agency?: string;
    locale?: string;
}

export default function OffersWrap({ agency, locale }: OffersWrapProps) {
    const { offers, getOffers, meta, loading: globalLoading } = useOffers();
    const { getCategories, categories, loading: categoryLoading } = useCategories();

    const observerRef = useRef<HTMLDivElement | null>(null);
    const [category, setCategory] = useState('');
    const [initialLoading, setInitialLoading] = useState(true);
    const [isFetchingMore, setIsFetchingMore] = useState(false);
    const a = useTranslations('Actions');

    // Fetch initial data (categories and first page of offers)
    useEffect(() => {
        const fetchInitialData = async () => {
            setInitialLoading(true);
            await getOffers({ page: 1, take: meta.take, infinite: false, category, agency });
            setInitialLoading(false);
        };
        getCategories();
        fetchInitialData();
    }, []);

    // Fetch offers when the category changes
    useEffect(() => {
        const fetchCategoryData = async () => {
            setInitialLoading(true);
            await getOffers({ page: 1, take: meta.take, infinite: false, category, agency });
            setInitialLoading(false);
        };
        fetchCategoryData();
    }, [category]);

    // Implement "Load More" with IntersectionObserver
    useEffect(() => {
        const observer = new IntersectionObserver(
            async ([entry]) => {
                if (entry && entry.isIntersecting && meta.hasNextPage && !isFetchingMore) {
                    setIsFetchingMore(true);
                    await getOffers({ page: meta.page + 1, take: meta.take, infinite: true, category, agency });
                    setIsFetchingMore(false);
                }
            },
            {
                root: null,
                rootMargin: '200px',
                threshold: 0.1,
            }
        );

        if (observerRef.current) {
            observer.observe(observerRef.current);
        }

        return () => {
            if (observerRef.current) {
                observer.unobserve(observerRef.current);
            }
        };
    }, [meta.hasNextPage, meta.page, isFetchingMore]);

    return (
        <div className="">
            {/* Categories Loading Skeleton */}
            {categoryLoading && (
                <div className="mx-4 mt-3 lg:mx-10">
                    <div className="grid grid-cols-4 gap-4 sm:grid-cols-6 lg:grid-cols-12">
                        {Array.from({ length: 4 }).map((_, index) => (
                            <Skeleton
                                key={`category-skeleton-${index}`}
                                className="h-10 w-full rounded-xl bg-gray-200"
                            />
                        ))}
                    </div>
                </div>
            )}
            {/* Categories */}
            {!categoryLoading && categories.length > 0 && (
                <div className="mx-4 my-3 flex items-start justify-start gap-3 overflow-x-auto lg:mx-10">
                    <div key="all" onClick={() => setCategory('')}>
                        <CategoryCard
                            image=""
                            link=""
                            name={a('all')}
                            active={category === ''}
                        />
                    </div>
                    {categories.map((cat) => (
                        <div key={cat.nameEn} onClick={() => setCategory(cat.id)}>
                            <CategoryCard
                                image={cat.icon}
                                link={locale === 'ar' ? cat.nameAr : cat.nameEn}
                                name={locale === 'ar' ? cat.nameAr : cat.nameEn}
                                active={category === cat.id}
                            />
                        </div>
                    ))}
                </div>
            )}

            {/* Offers Loading Skeleton */}
            {initialLoading && (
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

            {/* Offers List */}
            <div className="mx-4 mt-3 flex flex-wrap items-start justify-start lg:mx-10">
                {!initialLoading &&
                    offers.map((itm) => (
                        <OfferCard key={itm.id} offer={itm} locale={locale} />
                    ))}
                {!initialLoading && offers.length === 0 && (
                    <div className="flex h-10 w-full items-center justify-center">
                        <p className="text-gray-500">{a('no_data_found')}</p>
                    </div>
                )}
            </div>

            {/* Load More Observer */}
            {!globalLoading && meta.hasNextPage && (
                <div ref={observerRef} className="flex h-10 w-full items-center justify-center">
                    <p>{isFetchingMore ? a('loading_more') : a('scroll_to_load_more')}</p>
                </div>
            )}
        </div>
    );
}
