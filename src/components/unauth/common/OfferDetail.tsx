'use client';
import Autoplay from 'embla-carousel-autoplay';
import {
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  MessageCircleMore,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import React from 'react';

import type { IOfferDetail } from '@/apis/offers';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/common/avatar';
import { CardContent } from '@/components/common/card';
import type {
  CarouselApi,
} from '@/components/common/carousel';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/common/carousel';
import { Share } from '@/components/icons';
import { dateFormatterWithMonth } from '@/utils/date';

export default function OfferDetail({ offer }: { offer: IOfferDetail }) {
  const [api, setApi] = React.useState<CarouselApi>();
  const [current, setCurrent] = React.useState(0);
  const [__, setCount] = React.useState(0);
  const t = useTranslations('Offer');

  const plugin = React.useRef(
    Autoplay({ delay: 2000, stopOnInteraction: true }),
  );

  React.useEffect(() => {
    if (!api) {
      return;
    }

    setCount(api.scrollSnapList().length);
    setCurrent(api.selectedScrollSnap() + 1);

    api.on('select', () => {
      setCurrent(api.selectedScrollSnap() + 1);
    });
  }, [api]);

  return (
    <div className="relative">
      <div className=" w-full overflow-hidden"></div>
      <div className="w-full  overflow-hidden rounded-md">
        <div className="mx-auto ">
          {offer.images.length > 0 && (
            <Carousel
              setApi={setApi}
              className="w-full"
              plugins={[plugin.current]}
              onMouseEnter={plugin.current.stop}
              onMouseLeave={plugin.current.reset}
            >
              <div className=" relative rounded-xl">
                <CarouselContent>
                  {offer.images.map((img, index) => (
                    <CarouselItem key={index}>
                      <CardContent className="flex items-center justify-center p-6">
                        <Image
                          src={img}
                          alt={offer.name}
                          width={800}
                          height={500}
                          unoptimized
                          className="h-fit max-h-[35vh] w-full object-contain"
                        />
                      </CardContent>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <div className="absolute left-0 top-0 size-full">
                  <div className="mx-4 flex items-center justify-between">
                    <Link href="/ar">
                      <div className="flex size-11 items-center justify-center rounded-full bg-[#00000066]">
                        <ChevronLeft className="text-white" />
                      </div>
                    </Link>
                    <div className="flex gap-3">
                      <div className="flex size-11 items-center justify-center rounded-full bg-[#00000066]">
                        <Share />
                      </div>
                      <div className="flex size-11 items-center justify-center rounded-full bg-[#00000066]">
                        <Heart className="text-white" />
                      </div>
                    </div>
                  </div>

                  <div className="absolute -bottom-[10%] flex w-full justify-center gap-2 rounded-full bg-transparent p-1">
                    <p className="rounded-full border-2 border-solid border-[#c7c7c7] bg-[#FFFFFFCC] px-3 py-2 text-[14px] font-medium text-[#353535]">
                      20%
                      {' '}
                      {t('discount')}
                    </p>
                  </div>
                </div>
              </div>
              <CarouselPrevious className="absolute left-3 rounded-md" />
              <CarouselNext className="absolute right-3 rounded-md" />
            </Carousel>
          )}
          <div className="text-muted-foreground py-2 text-center text-sm">
            <div className="text-muted-foreground py-2 text-center text-sm">
              <div className="flex w-full items-center justify-center">
                {offer.images.map((_, i) => (
                  <span
                    key={i}
                    className={`size-1 rounded-full border-2 border-solid border-7cb-200 p-1 ${i == current - 1 && 'bg-122-400'}`}
                  />
                ))}
              </div>
            </div>
          </div>
          <div className="my-4 space-y-4 px-3 lg:mx-10">
            <h4 className="text-xl font-medium text-[#3D3D3D] md:text-[36px] ">
              {offer.name}
            </h4>
            <div className="my-4 flex max-w-sm items-start justify-between gap-3 text-[14px] font-[400] text-[#5D5D5D]">
              <div className="flex items-center justify-start gap-3">
                <h4 className="text-[14px] font-normal">
                  {t('adult_type')}
                  {' '}
                  :
                  {' '}
                </h4>
                <h6 className="text-[15px] font-medium">
                  {' '}
                  {offer.price.adult}
                </h6>
              </div>
              <div>|</div>
              <div className="flex items-center justify-start gap-3">
                <h4 className="text-[14px] font-normal">
                  {t('children_type')}
                  {' '}
                  :
                  {' '}
                </h4>
                <h6 className="text-[15px] font-medium">
                  {offer.price.children}
                </h6>
              </div>
              <div>|</div>
              <div className="flex items-center justify-start gap-3">
                <h4 className="text-[14px] font-normal">
                  {t('infant_type')}
                  {' '}
                  :
                  {' '}
                </h4>
                <h6 className="text-[15px] font-medium">
                  {offer.price.infant}
                </h6>
              </div>
            </div>

            <div className="my-3 flex items-start justify-start gap-5">
              <div className="rounded-full">
                <div className="flex h-10 items-center justify-start gap-3 rounded-full border border-solid border-[#E7E7E7] bg-[#F6F6F6] px-6 text-[14px] font-[400] text-[#888888]">
                  <MapPin className="h-6" />
                  <p className="mt-4 text-[14px] font-normal text-[#3D3D3D]">
                    {offer.from}
                    {' '}
                    -
                    {offer.to}
                  </p>
                </div>
              </div>
              <div className="rounded-full">
                <div className="flex h-10 items-center justify-start gap-3 rounded-full border border-solid border-[#E7E7E7] bg-[#F6F6F6] px-6 text-[14px] font-[400] text-[#888888]">
                  <CalendarRange />
                  <p className="text-[14px] font-[400] text-[#888888]">
                    {dateFormatterWithMonth(offer.startDate as unknown as Date)}
                    {' '}
                    -
                    {' '}
                    {dateFormatterWithMonth(offer.endDate as unknown as Date)}
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="my-8 w-full border border-solid border-[#F6F6F6]"></div>
          <div className="my-4 space-y-4 px-3 lg:mx-10">
            <div className="flex items-start justify-between">
              <h4 className="text-lg font-medium text-[#3D3D3D]">{t('agency')}</h4>
              <Link href={`/ar/agency/${offer.agency.id}`}>
                <h4 className="flex items-center text-lg font-medium text-[#5F9AA5]">
                  {t('details')}
                  {/* <div className={locale === 'ar' ? 'rotate-180' : ''}> */}
                  <ChevronRight />
                  {/* </div> */}
                </h4>
              </Link>
            </div>
            <div className="flex items-center justify-between rounded-full border border-solid border-[#E7E7E7] bg-[#F6F6F6] px-5 py-1">
              <div className="flex flex-[4] items-center justify-start gap-2">
                <Avatar className="flex size-12 items-center justify-center overflow-hidden rounded-full ring-1 ">
                  <AvatarImage
                    className="rounded-full"
                    src={offer.agency.avatar ?? 'https://github.com/shadcn.png'}
                  />
                  <AvatarFallback>
                    {offer.agency?.agencyName?.substring(0, 1)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-[16px] font-[600] text-[#344054] md:text-lg">
                    {offer.agency.agencyName}
                  </p>
                  <p className="text-[14px] font-[400] text-[#475467]">
                    {offer.agency.email}
                  </p>
                </div>
              </div>
              <div className="size-fit rounded-full bg-[#5F9AA5] p-4 text-[#ffffff] ">
                <MessageCircleMore />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
