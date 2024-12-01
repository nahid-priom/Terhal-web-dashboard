'use client';

import {Heart} from 'lucide-react';
import Image from 'next/image';
import {useTranslations} from 'next-intl';
import * as React from 'react';

import type {IOfferDetail} from '@/apis/offers';
import {Card, CardContent} from '@/components/common/card';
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
import {dateFormatterWithMonth} from '@/utils/date';
import { useRouter } from 'next/navigation';

export default function OfferCard({
                                      offer,
                                      locale,
                                  }: {
    offer: IOfferDetail;
    locale?: any;
}) {
    const router = useRouter();
    const [api, setApi] = React.useState<CarouselApi>();
    const [current, setCurrent] = React.useState(0);
    // const [__, setCount] = React.useState(0);

    // const plugin = React.useRef(
    //     Autoplay({delay: 2000, stopOnInteraction: true})
    // );
    const t = useTranslations('Offer');
    const DEFAULT_IMAGE = '/images/no-image-placeholder.jpg';
    React.useEffect(() => {
        if (!api) {
            return;
        }
        api.on('select', () => setCurrent(api.selectedScrollSnap()));
    }, [api]);

    const changeImage = (index: number) => {
        if (api) {
            api.scrollTo(index);
            setCurrent(index); // Update current index
        }
    };

    function showDetails() {
        // `/${locale}/offers/${offer.id}`
        router.push(`/${locale}/offers/${offer.id}`);
    }

    return (
        <div className="relative w-full p-2 md:w-1/2 lg:w-1/3 xl:w-1/4">
            <div className={'hover:cursor-pointer'} onClick={(e) => {
                e.stopPropagation();
                showDetails()
            }}>
                <div className="relative group"> {/* Add group class here */}
                    <div className="h-fit w-full overflow-hidden rounded-2xl shadow-md">
                        <Card className="mx-auto rounded-2xl">
                            {offer.images.length > 0 ? (
                                <Carousel
                                    setApi={setApi}
                                    className="w-full"
                                >
                                    <div className="relative rounded-2xl">
                                        <CarouselContent>
                                            {offer.images.map((img, index) => (
                                                <CarouselItem key={index}>
                                                    <CardContent
                                                        className="flex aspect-square items-center justify-center rounded-2xl p-1"
                                                    >
                                                        <Image
                                                            src={img || DEFAULT_IMAGE}
                                                            alt={offer.name}
                                                            width={100}
                                                            height={80}
                                                            unoptimized
                                                            className="size-full rounded-2xl object-cover"
                                                            onError={(e) => {
                                                                (e.target as HTMLImageElement).src = DEFAULT_IMAGE;
                                                            }}
                                                        />
                                                    </CardContent>
                                                </CarouselItem>
                                            ))}
                                        </CarouselContent>

                                        <div className="absolute left-0 top-0 size-full">
                                            <div className="mx-3 flex items-center justify-between">
                                                <div
                                                    className="my-3 flex rounded-full border-2 border-solid border-[#c7c7c7] bg-[#FFFFFFCC] px-2 py-1 text-xs font-medium text-[#353535] rtl:flex-row-reverse">
                                                    20% {t('discount')}
                                                </div>
                                                <div
                                                    className="flex size-8 items-center justify-center rounded-full bg-[#00000066] p-1.5">
                                                    <Heart className="text-white"/>
                                                </div>
                                            </div>
                                        </div>

                                        {offer.images.length > 1 && (
                                            <CarouselPrevious
                                                className="absolute left-3 z-10 hidden group-hover:flex rounded-md bg-white"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    api?.scrollPrev();
                                                }}
                                            />
                                        )}
                                        {offer.images.length > 1 && (
                                            <CarouselNext
                                                className="absolute right-3 z-10 hidden group-hover:flex rounded-md bg-white"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    api?.scrollNext();
                                                }}
                                            />
                                        )}
                                    </div>
                                </Carousel>
                            ) : (
                                <CardContent className="flex aspect-square w-full items-center justify-center p-1">
                                    <Image
                                        src={DEFAULT_IMAGE}
                                        alt={offer.name}
                                        width={100}
                                        height={100}
                                        unoptimized
                                        className="size-full rounded-2xl object-contain"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src = DEFAULT_IMAGE;
                                        }}
                                    />
                                </CardContent>
                            )}
                            <div className="my-3 flex items-start justify-between px-3">
                                <div className="space-y-1">
                                    <h4 className="text-sm font-medium text-[#3D3D3D] md:text-[14px]">
                                        {offer.name}
                                    </h4>
                                    <p className="text-xs font-[400] text-[#5D5D5D]">
                                        {offer.agency.agencyName}
                                    </p>
                                    <p className="text-sm font-[400] text-[#888888]">
                                        {dateFormatterWithMonth(offer.startDate as unknown as Date)} -{' '}
                                        {dateFormatterWithMonth(offer.endDate as unknown as Date)}
                                    </p>
                                </div>
                                <div
                                    className="my-0 rounded-full border-2 border-solid border-white bg-[rgba(255,255,255,0.8)] px-3 py-1 text-sm font-medium shadow-[1px_1px_4px_0px_rgba(0,0,0,0.2)] backdrop-blur-[20px]">
                                    KD {offer.price.adult}
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>

            {offer.images.length > 1 && (
                <div
                    className="text-muted-foreground absolute inset-x-0 top-[70%] m-auto flex w-fit items-center justify-center rounded-full border  border-white bg-[rgba(0,0,0,0.2)] p-2 py-1 text-center text-sm backdrop-blur-lg  2xl:top-3/4	">
                    <div className="flex justify-center gap-2">
                        {offer.images.map((_, index) => (
                            <button
                                key={index}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    changeImage(index);
                                }}
                                className={`carousel-dot size-2 rounded-full ${
                                    index === current ? 'bg-white' : 'bg-[rgba(255,255,255,0.5)]'
                                }`}
                            />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
