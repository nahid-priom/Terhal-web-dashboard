"use client";

import { IOfferDetail } from "@/apis/offers";
import { Card, CardContent } from "@/components/common/card";
import {
	Carousel,
	CarouselApi,
	CarouselContent,
	CarouselItem,
	CarouselNext,
	CarouselPrevious,
} from "@/components/common/carousel";
import { dateFormatterWithMonth } from "@/utils/date";
import { Heart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import * as React from "react";
import Autoplay from "embla-carousel-autoplay";

export default function OfferCard({
	offer,
	hasNext,
	hasPrevious,
}: {
	offer: IOfferDetail;
	hasNext?: boolean;
	hasPrevious?: boolean;
}) {
	const [api, setApi] = React.useState<CarouselApi>();
	const [current, setCurrent] = React.useState(0);
	const [__, setCount] = React.useState(0);

	const plugin = React.useRef(
		Autoplay({ delay: 2000, stopOnInteraction: true })
	);

	const DEFAULT_IMAGE = '/images/image-not-available.png';
	React.useEffect(() => {
		if (!api) {
			return;
		}

		setCount(api.scrollSnapList().length);
		setCurrent(api.selectedScrollSnap() + 1);

		api.on("select", () => {
			setCurrent(api.selectedScrollSnap() + 1);
		});
	}, [api]);
	return (
		<Link href={`/ar/offers/${offer.id}`}>
			<div className='relative'>
				<div className=' overflow-hidden'></div>
				<div className='w-60 md:w-[350px] h-fit mx-3 rounded-2xl overflow-hidden shadow-md'>
					<Card className='mx-auto '>
						{offer.images.length > 0 ? (
							<Carousel
								setApi={setApi}
								className='w-full'
								plugins={[plugin.current]}
								onMouseEnter={plugin.current.stop}
								onMouseLeave={plugin.current.reset}
							>
								<div className=' relative rounded-xl'>

									<CarouselContent>
										{offer.images.map((img, index) => (
											<CarouselItem key={index}>
												<CardContent className='flex aspect-square items-center justify-center p-0'>
													<Image
														src={img || DEFAULT_IMAGE}
														alt={offer.name}
														width={100}
														height={80}
														unoptimized
														className='h-full w-full object-cover rounded-2xl'
														onError={(e) => {
															(e.target as HTMLImageElement).src = DEFAULT_IMAGE; // Fallback if image fails to load
														}}
													/>
												</CardContent>
											</CarouselItem>
										))}
									</CarouselContent>

									<div className='absolute w-full h-full top-0 left-0'>
										<div className='flex justify-between items-center mx-4'>
											<div className='flex gap-2 p-1'>
												<p className='bg-[#FFFFFFCC] border-[2px] px-3 py-2 rounded-full border-[#c7c7c7] border-solid text-[#353535] text-[14px] font-medium'>
													20% Discount
												</p>
											</div>
											<div className='rounded-full h-11 w-11 bg-[#00000066] flex justify-center items-center'>
												<Heart className='text-white' />
											</div>
										</div>
									</div>
								</div>
								{hasPrevious && (
									<CarouselPrevious className='absolute left-3 rounded-md' />
								)}
								{hasNext && (
									<CarouselNext className='absolute right-3 rounded-md' />
								)}
							</Carousel>
						):
							<CardContent className='w-full flex aspect-square items-center justify-center p-0'>
								<Image
									src={DEFAULT_IMAGE}
									alt={offer.name}
									width={100}
									height={100}
									unoptimized
									className='h-full w-full object-contain rounded-2xl'
									onError={(e) => {
										(e.target as HTMLImageElement).src = DEFAULT_IMAGE; // Fallback if image fails to load
									}}
								/>
							</CardContent>}
						<div className='py-2 text-center text-sm text-muted-foreground'>
							<div className='flex w-full justify-center items-center'>
								{offer.images.map((_, i) => (
									<span
										key={i}
										className={`w-1 h-1 rounded-full border-2 border-solid border-7cb-200 p-1 ${i == current - 1 && "bg-122-400"}`}
									/>
								))}
							</div>
						</div>
						<div className='flex justify-between items-start my-4 px-4'>
							<div className=' space-y-1'>
								<h4 className='text-[16px] md:text-[18px] font-medium text-[#3D3D3D]'>
									{offer.name}
								</h4>
								<p className='text-[#5D5D5D] font-[400] text-[14px]'>
									{offer.agency.agencyName}
								</p>
								<p className='text-[#888888] text-[14px] font-[400] '>
									{dateFormatterWithMonth(offer.startDate as unknown as Date)} -{" "}
									{dateFormatterWithMonth(offer.endDate as unknown as Date)}
								</p>
							</div>
								<div className='font-medium text-[16px] py-1 px-3  my-0 border-[2px] border-solid border-[#cecece] bg-[#FFFFFFCC] rounded-full'>
									{offer.price.adult}
								</div>
						</div>
					</Card>
				</div>
			</div>
		</Link>
	);
}
