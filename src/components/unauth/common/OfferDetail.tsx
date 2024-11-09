"use client";
import { IOfferDetail } from "@/apis/offers";
import { CardContent } from "@/components/common/card";
import {
	Carousel,
	CarouselApi,
	CarouselContent,
	CarouselItem,
	CarouselNext,
	CarouselPrevious,
} from "@/components/common/carousel";
import { dateFormatterWithMonth } from "@/utils/date";
import {
	CalendarRange,
	ChevronLeft,
	ChevronRight,
	Heart,
	MapPin,
	MessageCircleMore,
} from "lucide-react";
import Image from "next/image";
import React from "react";
import Autoplay from "embla-carousel-autoplay";
import Link from "next/link";
import {
	Avatar,
	AvatarFallback,
	AvatarImage,
} from "@/components/common/avatar";
import { Share } from "@/components/icons";

export default function OfferDetail({ offer }: { offer: IOfferDetail }) {
	const [api, setApi] = React.useState<CarouselApi>();
	const [current, setCurrent] = React.useState(0);
	const [__, setCount] = React.useState(0);

	console.log(offer);

	const plugin = React.useRef(
		Autoplay({ delay: 2000, stopOnInteraction: true })
	);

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
		<div className='relative'>
			<div className=' overflow-hidden w-full'></div>
			<div className='w-full  rounded-md overflow-hidden'>
				<div className='mx-auto '>
					{offer.images.length > 0 && (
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
											<CardContent className='flex items-center justify-center p-6'>
												<Image
													src={img}
													alt={offer.name}
													width={800}
													height={500}
													unoptimized
													className='h-fit max-h-[35vh] w-full object-contain'
												/>
											</CardContent>
										</CarouselItem>
									))}
								</CarouselContent>
								<div className='absolute w-full h-full top-0 left-0'>
									<div className='flex justify-between items-center mx-4'>
										<Link href='/ar'>
											<div className='rounded-full h-11 w-11 bg-[#00000066] flex justify-center items-center'>
												<ChevronLeft className='text-white' />
											</div>
										</Link>
										<div className='flex gap-3'>
											<div className='rounded-full h-11 w-11 bg-[#00000066] flex justify-center items-center'>
												<Share />
											</div>
											<div className='rounded-full h-11 w-11 bg-[#00000066] flex justify-center items-center'>
												<Heart className='text-white' />
											</div>
										</div>
									</div>

									<div className='flex gap-2 rounded-full bg-transparent p-1 absolute -bottom-[10%] w-full justify-center'>
										<p className='bg-[#FFFFFFCC] border-[2px] px-3 py-2 rounded-full border-[#c7c7c7] border-solid text-[#353535] text-[14px] font-medium'>
											20% Discount
										</p>
									</div>
								</div>
							</div>
							<CarouselPrevious className='absolute left-3 rounded-md' />
							<CarouselNext className='absolute right-3 rounded-md' />
						</Carousel>
					)}
					<div className='py-2 text-center text-sm text-muted-foreground'>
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
					</div>
					<div className='my-4 px-3 lg:mx-10 space-y-4'>
						<h4 className='text-[20px] md:text-[36px] font-medium text-[#3D3D3D] '>
							{offer.name}
						</h4>
						<div className='flex justify-between items-start text-[#5D5D5D] gap-3 font-[400] text-[14px] max-w-sm my-4'>
							<div className='flex justify-start items-center gap-3'>
								<h4 className='text-[14px] font-normal'>Adult:</h4>
								<h6 className='text-[15px] font-medium'>{offer.price.adult}</h6>
							</div>
							<div>|</div>
							<div className='flex justify-start items-center gap-3'>
								<h4 className='text-[14px] font-normal'>Children:</h4>
								<h6 className='text-[15px] font-medium'>
									{offer.price.children}
								</h6>
							</div>
							<div>|</div>
							<div className='flex justify-start items-center gap-3'>
								<h4 className='text-[14px] font-normal'>Infant:</h4>
								<h6 className='text-[15px] font-medium'>
									{offer.price.infant}
								</h6>
							</div>
						</div>

						<div className='my-3 flex justify-start items-start gap-5'>
							<div className='rounded-full'>
								<div className='text-[#888888] bg-[#F6F6F6] border-[1px] border-solid border-[#E7E7E7] text-[14px] font-[400] flex justify-start items-center px-6 h-10 rounded-full gap-3'>
									<MapPin className='h-6' />
									<p className='text-[#3D3D3D] font-normal text-[14px] mt-4'>
										{offer.from} - {offer.to}
									</p>
								</div>
							</div>
							<div className='rounded-full'>
								<div className='text-[#888888] bg-[#F6F6F6] border-[1px] border-solid border-[#E7E7E7] text-[14px] font-[400] flex justify-start items-center px-6 h-10 rounded-full gap-3'>
									<CalendarRange />
									<p className='text-[#888888] text-[14px] font-[400]'>
										{dateFormatterWithMonth(offer.startDate as unknown as Date)}{" "}
										- {dateFormatterWithMonth(offer.endDate as unknown as Date)}
									</p>
								</div>
							</div>
						</div>
					</div>
					<div className='w-full border-[1px] border-solid border-[#F6F6F6] my-8'></div>
					<div className='my-4 px-3 lg:mx-10 space-y-4'>
						<div className='flex justify-between items-start'>
							<h4 className='font-medium text-[18px] text-[#3D3D3D]'>Agency</h4>
							<Link href={`/ar/agencies/${offer.agency.id}`}>
								<h4 className='font-medium text-[18px] text-[#5F9AA5] flex items-center'>
									Details
									<ChevronRight />
								</h4>
							</Link>
						</div>
						<div className='rounded-full flex justify-between items-center py-1 px-5 bg-[#F6F6F6] border-[1px] border-solid border-[#E7E7E7]'>
							<div className='flex-[4] flex justify-start items-center gap-2'>
								<Avatar className='h-12 w-12 rounded-full items-center justify-center flex ring-1 overflow-hidden '>
									<AvatarImage
										className='rounded-full'
										src={offer.agency.avatar ?? "https://github.com/shadcn.png"}
									/>
									<AvatarFallback>
										{offer.agency?.agencyName?.substring(0, 1)}
									</AvatarFallback>
								</Avatar>
								<div>
									<p className='text-[16px] md:text-[18px] font-[600] text-[#344054]'>
										{offer.agency.agencyName}
									</p>
									<p className='text-[14px] font-[400] text-[#475467]'>
										{offer.agency.email}
									</p>
								</div>
							</div>
							<div className='text-[#ffffff] w-fit h-fit py-4 px-4 rounded-full bg-[#5F9AA5] '>
								<MessageCircleMore />
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
