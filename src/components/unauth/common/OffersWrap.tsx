'use client';
import React, { useEffect, useRef, useState } from 'react';
import { useCategories } from '@/components/hooks/categories/useCategories';
import { useOffers } from '@/components/hooks/offers/useOffers';
import CategoryCard from './CategoryCard';
import OfferCard from './OfferCard';
import {Skeleton} from "@/components/common/skeleton";
export default function OffersWrap({ agency }: { agency?: string }) {
  const { offers, getOffers, meta,loading } = useOffers();
  const { getCategories, categories } = useCategories();

  const observerRef = useRef<HTMLDivElement | null>(null);
  const [category, setCategory] = useState('');

  useEffect(() => {
    getOffers({ page: meta.page, take: meta.take, infinite: meta.page !== 1, category, agency });
    getCategories();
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
        threshold: 1.0, // Single number is valid
      } as IntersectionObserverInit, // Explicit cast to ensure correct type
    );

    if (observerRef.current) {
      observer.observe(observerRef.current);
    }

    return () => {
      // eslint-disable-next-line style/max-statements-per-line
      if (observerRef.current) { observer.unobserve(observerRef.current); }
    };
  }, [meta.hasNextPage, meta.page]);

  return (
    <div className="">
      <div className="my-3 overflow-x-auto flex items-start justify-start gap-3 lg:mx-10">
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

      {loading && (
          <div className={'flex justify-center h-full items-center'}>
            <Skeleton className="rounded-xl text-sm p-2 text-white  bg-red-400">
              Loading ...
            </Skeleton>
          </div>
      )}

      <div className="mt-3 flex flex-wrap items-start justify-center gap-4">
        {offers.length > 0 && offers.map(itm => (
          <OfferCard offer={itm} />
        ))}


        {offers.length <= 0 && (
            <div  className="flex h-10 w-full items-center justify-center">
              <p>Data not-found</p>
            </div>
        )}
      </div>

      {meta.hasNextPage && (
        <div ref={observerRef} className="flex h-10 w-full items-center justify-center">
          <p>Loading more offers...</p>
        </div>
      )}
    </div>
  );
}
