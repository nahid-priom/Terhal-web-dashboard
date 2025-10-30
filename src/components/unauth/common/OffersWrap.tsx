'use client';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

import { Skeleton } from '@/components/common/skeleton';
import { useCategories } from '@/components/hooks/categories/useCategories';
import { usePublicOffers } from '@/components/hooks/offers/usePublicOffer';

import { ICountry } from '@/apis/countries';
import { useCountriesList } from '@/components/hooks/countries/useCountries';
import { cn } from '@/libs/utils';
import { DropdownMenu, DropdownMenuTrigger } from '@radix-ui/react-dropdown-menu';
import { EarthIcon } from 'lucide-react';
import CategoryCard from './CategoryCard';
import { CountriesDropdownList } from './CountriesDropDownMenu';
import OfferCard from './OfferCard';

interface OffersWrapProps {
  agency?: string;
  locale?: string;
}

export default function OffersWrap({ agency, locale }: OffersWrapProps) {
  const { offers, getOffers, meta, loading: globalLoading } = usePublicOffers();


  const { getCategories, categories, loading: categoryLoading } = useCategories();

  const { data: countries } = useCountriesList();
  const [selectedCountry, setSelectedCountry] = useState<ICountry | null>(null);

  const observerRef = useRef<HTMLDivElement | null>(null);
  const [category, setCategory] = useState('');
  const [initialLoading, setInitialLoading] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);

  const t = useTranslations('translations');



  // Fetch initial data (categories and first page of offers)
  useEffect(() => {
    const fetchInitialData = async () => {
      setInitialLoading(true);
      await getOffers({ page: 1, take: meta.take, infinite: false, category, agency, status: 'active' });
      setInitialLoading(false);
    };
    getCategories();
    fetchInitialData();
  }, []);

  // Fetch offers when the category changes
  useEffect(() => {
    const fetchCategoryData = async () => {
      setInitialLoading(true);
      await getOffers({ page: 1, take: meta.take, infinite: false, category, agency, status: 'active' });
      setInitialLoading(false);
    };
    fetchCategoryData();
  }, [category]);

  // Fetch offers when the country changes
  useEffect(() => {
    const fetchCountryData = async () => {
      setInitialLoading(true);
      await getOffers({ page: 1, take: meta.take, infinite: false, country: selectedCountry?.id ?? "", agency, status: 'active' });
      setInitialLoading(false);
    };
    setCategory('')
    fetchCountryData();
  }, [selectedCountry]);

  // Implement "Load More" with IntersectionObserver
  useEffect(() => {
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (entry && entry.isIntersecting && meta.hasNextPage && !isFetchingMore) {
          setIsFetchingMore(true);
          await getOffers({ page: meta.page + 1, take: meta.take, infinite: true, category, agency, status: 'active' });
          setIsFetchingMore(false);
        }
      },
      {
        root: null,
        rootMargin: '200px',
        threshold: 0.1,
      },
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
        <div className=" mt-3 ">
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
        <div className=" my-3 flex items-start justify-start gap-3 overflow-x-auto ">
          <div key="all" onClick={() => setCategory('')}>
            <CategoryCard
              image=""
              link=""
              name={t('components.table.fields.all')}
              active={category === '' && selectedCountry == null}
            />
          </div>
          {categories?.map(cat => (
            <div key={cat.nameEn} onClick={() => {
              setSelectedCountry(null)
              setCategory(cat.id)
            }}>
              <CategoryCard
                image={cat.icon}
                link={locale === 'ar' ? cat.nameAr : cat.nameEn}
                name={locale === 'ar' ? cat.nameAr : cat.nameEn}
                active={category === cat.id}
              />
            </div>
          ))}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <div
                className={cn(
                  `rounded-full w-max border border-[#FFFFFF] min-w-16 md:max-w-full justify-center px-1.5 py-1 h-11 flex items-center gap-2 cursor-pointer transition-colors duration-150`,
                  selectedCountry
                    ? "bg-[#5F9AA5] text-white"
                    : "bg-[#F6F6F6] text-[#5D5D5D]"
                )}
              >
                <EarthIcon />
                <div className="text-[16px] font-normal">
                  {selectedCountry
                    ? locale === "en"
                      ? selectedCountry.label
                      : selectedCountry.labelAr
                    : t("common.buttons.select_country")}
                </div>
              </div>
            </DropdownMenuTrigger>

            <CountriesDropdownList
              locale={locale ?? 'en'}
              t={t}
              countries={countries || []}
              selectedCountry={selectedCountry}
              onSelectCountry={setSelectedCountry}
            />
          </DropdownMenu>
        </div>
      )}

      {/* Offers Loading Skeleton */}
      {initialLoading && (
        <div className=" mt-3 ">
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
      <div className="mt-3 flex flex-wrap items-start justify-start ">
        {!initialLoading &&
          offers
            .filter(itm => {

              if (!itm.endDate || itm.endDate == null) return;
              //display the available offers only
              return new Date(itm.endDate).getTime() >= new Date().getTime();
            })
            .map(itm => (
              <OfferCard key={itm.id} offer={itm} locale={locale} />
            ))}

        {!initialLoading &&
          offers.filter(itm => !itm.endDate || new Date(itm.endDate) >= new Date()).length === 0 && (
            <div className="flex h-10 w-full items-center justify-center">
              <p className="text-gray-500">{t('components.table.emptyMessage')}</p>
            </div>
          )}
      </div>

      {/* Load More Observer */}
      {!globalLoading && meta.hasNextPage && (
        <div ref={observerRef} className="flex h-10 w-full items-center justify-center">
          <p>{isFetchingMore ? t('common.buttons.loading_more') : t('common.buttons.scroll_to_load_more')}</p>
        </div>
      )}
    </div>
  );
}
