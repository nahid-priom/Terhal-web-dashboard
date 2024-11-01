import React from "react";
import { Button } from "../common/button";
import { Edit, PlusOutline } from "../icons";
import { TrashIcon } from "../icons/Icons";
import { Switch } from "../common/switch";
import OfferInfoCard from "./OfferInfoCard";
import Image from "next/image";

export default function OfferDetails() {
	return (
		<div className='py-[20px] px-[24px]  '>
			<div className='bg-[#FCFCFD] rounded-t-[16px] border-[1px] border-solid border-[#F2F4F7] '>
				<div className='flex flex-col lg:flex-row gap-4 my-2 justify-between items-center h-fit px-[24px]'>
					<p className='text-[18px] font-semibold flex-[3]'>
						Italy tour package
					</p>
					<div className='flex flex-row justify-center flex-wrap items-center gap-3'>
						<Button
							variant='outline'
							className='flex justify-between items-center gap-2 rounded-[12px]'
						>
							<Edit />
							<p>Edit</p>
						</Button>
						<Button
							variant='outline'
							className='flex justify-between items-center gap-2 rounded-[12px] bg-[#FEF3F2] text-[#F04438] border-[1px] border-[#F04438]'
						>
							<TrashIcon borderColor='#F04438' />
							<p className='mt-1'>Delete</p>
						</Button>

						<Button
							variant='outline'
							className='flex justify-between bg-[#F9FAFB] items-center gap-2 rounded-[12px]'
						>
							<p>De-active</p>
							<Switch />
						</Button>
					</div>
				</div>
				<hr className='w-full bg-[#F2F4F7]' />
				<div className='px-[24px] py-[24px] w-full'>
					<div className='w-full space-y-4'>
						<p className='text-[16px] font-medium'>Offer name</p>
						<hr className='w-full bg-[#F2F4F7]' />
						<div className='min-w-[100px] w-1/4'>
							<OfferInfoCard
								title='Offer name'
								message='Montenegro Tour package'
							/>
						</div>
					</div>
				</div>

				<div className='px-[24px] py-[24px] w-full'>
					<div className='w-full space-y-4'>
						<p className='text-[16px] font-medium'>Offer Price</p>
						<hr className='w-full bg-[#F2F4F7]' />
						<div className='flex flex-col lg:flex-row justify-start items-center gap-4 w-full'>
							<div className=''>
								<OfferInfoCard title='Offer price for adult' message='348$' />
							</div>
							<div className=''>
								<OfferInfoCard
									title='Offer price for children'
									message='348$'
								/>
							</div>
							<div className=' '>
								<OfferInfoCard title='Offer price for infant' message='348$' />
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
								<OfferInfoCard title='From where' message='Kuwait' />
							</div>
							<div className=''>
								<OfferInfoCard title='To where' message='Italy' />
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
								<OfferInfoCard title='Start date' message='10 august,2024' />
							</div>
							<div className=''>
								<OfferInfoCard title='End date' message='14 august,2024' />
							</div>
						</div>
					</div>
				</div>

				<div className='px-[24px] py-[24px] w-full'>
					<div className='w-full space-y-4'>
						<p className='text-[16px] font-medium'>Images</p>
						<hr className='w-full bg-[#F2F4F7]' />
						<div className='flex flex-row flex-wrap justify-start items-center gap-4 w-full'>
							<div className='h-[88px] w-[88px] rounded-[10px] border-[1px] border-solid border-[#E4E7EC] '>
								<Image src='' alt='' width={20} height={20} />
							</div>

							<div className='h-[88px] w-[88px] rounded-[10px] border-[1px] border-solid border-[#E4E7EC] '>
								<Image src='' alt='' width={20} height={20} />
							</div>

							<div className='h-[88px] w-[88px] rounded-[10px] border-[1px] border-solid border-[#E4E7EC] '>
								<Image src='' alt='' width={20} height={20} />
							</div>

							<div className='h-[88px] w-[88px] rounded-[10px] border-[1px] border-solid border-[#E4E7EC]  flex justify-center items-center'>
								99
							</div>
							<div className='h-[88px] w-[88px] rounded-[10px] border-[1px] border-solid border-[#E4E7EC]  flex justify-center items-center'>
								<PlusOutline />
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
