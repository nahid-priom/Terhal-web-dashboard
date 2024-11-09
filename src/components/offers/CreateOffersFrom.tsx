"use client";
import React, { useEffect, useState } from "react";
import { Label } from "../common/label";
import { Input } from "../common/input";
import { Button } from "../common/button";
import { Picture2, PlusOutline } from "../icons";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter } from "next/navigation";
import { useFileUpload } from "../hooks/files/useUpload";
import CreateOfferSchema from "@/validations/CreateOfferSchema";
import { useOffers } from "../hooks/offers/useOffers";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "../common/select";
import { Form, FormControl, FormField, FormItem } from "../common/form";
import DatePicker from "../common/DatePicker";
import Image from "next/image";
import { useAgency } from "../hooks/agencies/useAgency";
import { Avatar, AvatarFallback, AvatarImage } from "../common/avatar";

export default function CreateOfferForm() {
	const { loading, createOffer } = useOffers();
	const router = useRouter();
	const { uploadSingle } = useFileUpload();
	const [avatars, setAvatars] = useState<string[]>([]);
	const { getAgencies, agencies } = useAgency();
	const [images, setImages] = useState<string[]>([]);
	const [imageCounter, setImageCounter] = useState(4);

	const uploadFile = async (e: any) => {
		const formData = new FormData();
		formData.append("file", e.target.files[0]);

		const uploadResp = await uploadSingle(formData);
		setImages((pre) => [...pre, URL.createObjectURL(e.target.files[0])]);
		setAvatars((pre) => [...pre, uploadResp!.id]);
	};

	const form = useForm({
		resolver: yupResolver(CreateOfferSchema),
	});

	useEffect(() => {
		getAgencies({});
	}, []);

	// Handle form submission
	const onSubmit = async (data: any) => {
		const { destination, ...rest } = { ...data, images: avatars };

		const [from, to] = data.destination.split("/");
		console.log({ from, to, ...rest });
		await createOffer({ from, to, ...rest });
	};

	return (
		<div className='py-[40px] px-[26px]'>
			<Form {...form}>
				<form
					action=''
					className='lg:w-2/4 lg:min-w-[450px] w-full space-y-8'
					onSubmit={form.handleSubmit(onSubmit)}
				>
					<div className=''>
						<Label>Offer name*</Label>
						<Input
							error={form.formState.errors.name}
							{...form.register("name")}
							placeholder='Offer name'
							type='text'
						/>
					</div>
					<div className='flex justify-between flex-wrap sm:flex-nowrap w-full  items-center gap-3'>
						<div className='w-full sm:w-1/3'>
							<Label>Adult Price*</Label>
							<Input
								{...form.register("price.adult")}
								error={form.formState.errors.price?.adult}
								placeholder='price of adult'
								type='text'
							/>
						</div>
						<div className='w-full sm:w-1/3'>
							<Label>Children Price*</Label>
							<Input
								{...form.register("price.children")}
								error={form.formState.errors.price?.children}
								placeholder='price of children'
								type='text'
							/>
						</div>
						<div className='w-full sm:w-1/3'>
							<Label>Infant Price*</Label>
							<Input
								{...form.register("price.infant")}
								error={form.formState.errors.price?.infant}
								placeholder='username'
								type='text'
							/>
						</div>
					</div>

					{localStorage.getItem("role") == "admin" && (
						<div className=''>
							<Label>Agency</Label>
							<FormField
								control={form.control}
								name='agencyId'
								render={({ field }) => (
									<FormItem>
										<Select
											onValueChange={field.onChange}
											defaultValue={field.value}
										>
											<FormControl>
												<SelectTrigger className='h-12'>
													<SelectValue placeholder='Select Agency' />
												</SelectTrigger>
											</FormControl>
											<SelectContent className='bg-white '>
												{agencies.map((agency) => (
													<SelectItem key={agency.id} value={agency.id}>
														<div className='flex-[4] flex justify-start items-center gap-2'>
															<Avatar className='h-8 w-8 rounded-full items-center justify-center ring-1 overflow-hidden '>
																<AvatarImage
																	className='rounded-full'
																	src={agency.avatar ?? ""}
																/>
																<AvatarFallback>
																	{agency.username.substring(0, 1)}
																</AvatarFallback>
															</Avatar>
															<div>
																<p className='text-[16px] text-start font-[600] text-[#344054]'>
																	{agency?.username}
																</p>
																<p className='text-[14px] font-[400] text-[#475467]'>
																	{agency?.email}
																</p>
															</div>
														</div>
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</FormItem>
								)}
							/>
						</div>
					)}

					<div className=''>
						<Label>Destination</Label>
						<FormField
							control={form.control}
							name='destination'
							render={({ field }) => (
								<FormItem>
									<Select
										onValueChange={field.onChange}
										defaultValue={field.value}
									>
										<FormControl>
											<SelectTrigger>
												<SelectValue placeholder='Select Destination' />
											</SelectTrigger>
										</FormControl>
										<SelectContent className='bg-white'>
											<SelectItem value='Paris/Itily'>Paris-Itily</SelectItem>
											<SelectItem value='UK/USA'>UK-USA</SelectItem>
											<SelectItem value='LA/NY'>LA-NY</SelectItem>
											<SelectItem value='dubai/abu-dhabi'>
												Dubai Abu dhabi
											</SelectItem>
										</SelectContent>
									</Select>
								</FormItem>
							)}
						/>
					</div>
					<div className='flex justify-between flex-wrap sm:flex-nowrap items-center w-full gap-3'>
						<div className='flex flex-col gap-2 w-full sm:w-1/2'>
							<Label>Start Date*</Label>
							<DatePicker
								date={form.getValues("startDate") as any}
								name={"startDate"}
								setValue={form.setValue as any}
							/>
						</div>
						<div className='flex flex-col gap-2 w-full sm:w-1/2'>
							<Label>End Date*</Label>
							<DatePicker
								date={form.getValues("endDate") as any}
								name={"endDate"}
								setValue={form.setValue as any}
							/>
						</div>
					</div>

					<div className=''>
						<Label>Images*</Label>
						<div className='flex flex-row flex-wrap justify-start items-center gap-4 w-full'>
							{Array(imageCounter)
								.fill("")
								.map((_, i) => (
									<div
										key={i}
										className='h-[88px] w-[88px] rounded-[10px] border-[1px] border-solid border-[#E4E7EC] text-dark bg-[#F9FAFB] flex justify-center items-center '
									>
										<input
											onChange={(e) => uploadFile(e)}
											type='file'
											name='file-upload'
											hidden
											id={`image--${i}`}
											className='hidden'
											accept='image/png, image/jpeg'
										/>
										<label
											className='w-full h-full flex justify-center items-center'
											htmlFor={`image--${i}`}
										>
											{images[i] ? (
												<Image
													src={images[i]}
													alt=''
													width={20}
													height={20}
													unoptimized
													className='w-full h-full overflow-hidden object-contain'
												/>
											) : (
												<Picture2 />
											)}
										</label>
									</div>
								))}

							<div
								className='h-[88px] w-[88px] rounded-[10px] border-[1px] border-solid border-[#E4E7EC]  flex justify-center items-center'
								onClick={() => setImageCounter((pre) => pre + 1)}
							>
								<PlusOutline />
							</div>
						</div>
					</div>

					<div className='flex justify-end items-center gap-3'>
						<Button
							className='rounded-[12px] border-[1px] border-solid border-[#D0D5DD] font-[600] text-[16px] mt-[16px]'
							onClick={() => router.push("/ar/panel/offers")}
						>
							Cancel
						</Button>
						<Button
							disabled={loading}
							type='submit'
							className='rounded-[12px] bg-7cb-500 text-white font-[600] text-[16px] mt-[16px]'
						>
							Create
						</Button>
					</div>
				</form>
			</Form>
		</div>
	);
}
