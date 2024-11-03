"use client";
import React, { useEffect, useState } from "react";
import { Button } from "../common/button";
import { Edit, PlusOutline } from "../icons";
import { TrashIcon } from "../icons/Icons";
import { Switch } from "../common/switch";
import OfferInfoCard from "./OfferInfoCard";
import Image from "next/image";
import { useOffers } from "../hooks/offers/useOffers";
import { dateWithMonthFormatter } from "@/utils/date";
import { useFileUpload } from "../hooks/files/useUpload";
import {
	Dialog,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
	DialogContent,
	DialogClose,
} from "../common/dialog";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function OfferDetails({
	offerId,
	locale,
}: {
	offerId: string;
	locale: string;
}) {
	const { offer, getOfferById, deleteOffer, loading, updateOffer } =
		useOffers();
	const { getFile } = useFileUpload();
	const [images, setImages] = useState<string[]>([]);
	const router = useRouter();

	useEffect(() => {
		getOfferById(offerId);
	}, []);

	const getImageLinks = async () => {
		if (offer) {
			const resps = await Promise.all(
				offer?.images.map(async (imgId) => await getFile(imgId))
			);
			setImages(resps);
			console.log(resps);
		}
	};

	useEffect(() => {
		getImageLinks();
	}, [offer]);

	return (
		<Dialog>
			<div className='py-[20px] px-[24px]  '>
				<div className='bg-[#FCFCFD] rounded-t-[16px] border-[1px] border-solid border-[#F2F4F7] '>
					<div className='flex flex-col lg:flex-row gap-4 my-2 justify-between items-center h-fit px-[24px]'>
						<p className='text-[18px] font-semibold flex-[3]'>
							{offer?.name ?? ""}
						</p>
						<div className='flex flex-row justify-center flex-wrap items-center gap-3'>
							<Link href={`/${locale}/panel/offers/${offerId}/edit`}>
								<Button
									variant='outline'
									className='flex justify-between items-center gap-2 rounded-[12px]'
								>
									<Edit />
									<p>Edit</p>
								</Button>
							</Link>
							<DialogTrigger>
								<Button
									disabled={loading}
									variant='outline'
									className='flex justify-between items-center gap-2 rounded-[12px] bg-[#FEF3F2] text-[#F04438] border-[1px] border-[#F04438]'
								>
									<TrashIcon borderColor='#F04438' />
									<p className='mt-1'>Delete</p>
								</Button>
							</DialogTrigger>

							<Button
								variant='outline'
								className='flex justify-between bg-[#F9FAFB] items-center gap-2 rounded-[12px]'
							>
								<p>{offer?.status}</p>
								<Switch
									checked={offer?.status == "active"}
									onCheckedChange={() =>
										updateOffer(offer?.id!, {
											status:
												offer?.status == "active" ? "de-active" : "active",
										})
									}
								/>
							</Button>
						</div>
					</div>
					<hr className='w-full bg-[#F2F4F7]' />
					<div className='px-[24px] py-[24px] w-full'>
						<div className='w-full space-y-4'>
							<p className='text-[16px] font-medium'>Offer name</p>
							<hr className='w-full bg-[#F2F4F7]' />
							<div className='min-w-[100px] w-1/4'>
								<OfferInfoCard title='Offer name' message={offer?.name ?? ""} />
							</div>
						</div>
					</div>

					<div className='px-[24px] py-[24px] w-full'>
						<div className='w-full space-y-4'>
							<p className='text-[16px] font-medium'>Offer Price</p>
							<hr className='w-full bg-[#F2F4F7]' />
							<div className='flex flex-col lg:flex-row justify-start items-center gap-4 w-full'>
								<div className=''>
									<OfferInfoCard
										title='Offer price for adult'
										message={`${offer?.price.adult}$`}
									/>
								</div>
								<div className=''>
									<OfferInfoCard
										title='Offer price for children'
										message={`${offer?.price.children}$`}
									/>
								</div>
								<div className=' '>
									<OfferInfoCard
										title='Offer price for infant'
										message={`${offer?.price.infant}$`}
									/>
								</div>
							</div>
						</div>
					</div>

					<div className='px-[24px] py-[24px] w-full'>
						<div className='w-full space-y-4'>
							<p className='text-[16px] font-medium'>Travel destination</p>
							<hr className='w-full bg-[#F2F4F7]' />
							<div className='flex flex-col lg:flex-row justify-start items-center gap-4 w-full'>
								<div className=' '>
									<OfferInfoCard
										title='From where'
										message={offer?.from ?? ""}
									/>
								</div>
								<div className=''>
									<OfferInfoCard title='To where' message={offer?.to ?? ""} />
								</div>
							</div>
						</div>
					</div>

					<div className='px-[24px] py-[24px] w-full'>
						<div className='w-full space-y-4'>
							<p className='text-[16px] font-medium'>Travel date</p>
							<hr className='w-full bg-[#F2F4F7]' />
							<div className='flex flex-col lg:flex-row justify-start items-center gap-4 w-full'>
								<div className=''>
									<OfferInfoCard
										title='Start date'
										message={dateWithMonthFormatter(
											(offer?.startDate ??
												new Date().toString()) as unknown as Date
										)}
									/>
								</div>
								<div className=''>
									<OfferInfoCard
										title='End date'
										message={dateWithMonthFormatter(
											(offer?.endDate ??
												new Date().toString()) as unknown as Date
										)}
									/>
								</div>
							</div>
						</div>
					</div>

					<div className='px-[24px] py-[24px] w-full'>
						<div className='w-full space-y-4'>
							<p className='text-[16px] font-medium'>Images</p>
							<hr className='w-full bg-[#F2F4F7]' />
							<div className='flex flex-row flex-wrap justify-start items-center gap-4 w-full'>
								{images.map((image) => (
									<div className='h-[88px] w-[88px] rounded-[10px] border-[1px] border-solid border-[#E4E7EC] '>
										<Image
											src={image ? image : ""}
											alt=''
											width={20}
											height={20}
										/>
									</div>
								))}

								<div className='h-[88px] w-[88px] rounded-[10px] border-[1px] border-solid border-[#E4E7EC]  flex justify-center items-center'>
									{images.length}
								</div>
								<div className='h-[88px] w-[88px] rounded-[10px] border-[1px] border-solid border-[#E4E7EC]  flex justify-center items-center'>
									<PlusOutline />
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>

			<DialogContent className='bg-white'>
				<DialogHeader>
					<DialogTitle className='font-[600] text-[18px]'>
						Are you sure to delete this offer?
					</DialogTitle>
					<DialogDescription className='w-full'>
						<p className='font-[400] text-[14px]'>
							If you delete this offer, you will not be able to get it back
						</p>
						<div className='mt-[24px] w-full space-y-3'>
							<DialogClose className='w-full'>
								<Button
									onClick={() => {
										deleteOffer(offer?.id!);
										router.push("/ar/panel/offers");
									}}
									variant='outline'
									className='flex w-full text-center justify-center items-center gap-2 rounded-[12px] bg-[#FEF3F2] text-[#F04438] border-[1px] border-[#F04438]'
								>
									Delete
								</Button>
							</DialogClose>
							<DialogClose className='w-full'>
								<Button
									variant='outline'
									className='flex w-full text-center justify-center bg-[#F9FAFB] items-center gap-2 rounded-[12px]'
								>
									Cancel
								</Button>
							</DialogClose>
						</div>
					</DialogDescription>
				</DialogHeader>
			</DialogContent>
		</Dialog>
	);
}
