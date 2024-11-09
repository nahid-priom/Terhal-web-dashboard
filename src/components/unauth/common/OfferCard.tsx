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
import { dateFormatter } from "@/utils/date";
import { Heart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import * as React from "react";

export default function OfferCard({ offer }: { offer: IOfferDetail }) {
	const [api, setApi] = React.useState<CarouselApi>();
	const [_, setCurrent] = React.useState(0);
	const [__, setCount] = React.useState(0);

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
				<div className='w-60 md:w-[450px] h-fit mx-3 rounded-md overflow-hidden'>
					<Card className='mx-auto '>
						{offer.images.length > 0 && (
							<Carousel setApi={setApi} className='w-full '>
								<CarouselContent>
									{offer.images.map((img, index) => (
										<CarouselItem key={index}>
											<div className=' relative rounded-xl'>
												<CardContent className='flex aspect-square items-center justify-center p-6'>
													<Image
														src={img}
														alt={offer.name}
														width={100}
														height={100}
														unoptimized
														className='h-full w-full object-contain'
													/>
												</CardContent>

												<div className='absolute w-full h-full top-0 left-0'>
													<div className='flex justify-between items-center mx-4'>
														<div className='flex gap-2 rounded-full bg-white p-1'>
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
										</CarouselItem>
									))}
								</CarouselContent>
								<CarouselPrevious className='absolute left-3 rounded-md' />
								<CarouselNext className='absolute right-3 rounded-md' />
							</Carousel>
						)}
						<div className='py-2 text-center text-sm text-muted-foreground'>
							{/* Slide {current} of {count} */}
						</div>
						<div className='my-4 px-3 space-y-2'>
							<h4 className='text-[16px] font-medium text-[#3D3D3D]'>
								{offer.name}
							</h4>
							<p className='text-[#5D5D5D] font-[400] text-[14px]'>
								{offer.agency.agencyName}
							</p>
							<p className='text-[#888888] text-[14px] font-[400]'>
								{dateFormatter(offer.startDate as unknown as Date)} -{" "}
								{dateFormatter(offer.endDate as unknown as Date)}
							</p>
						</div>
					</Card>
				</div>
			</div>
		</Link>
	);
}
