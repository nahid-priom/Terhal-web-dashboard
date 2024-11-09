"use client";
import React, { useState } from "react";
import { Label } from "../common/label";
import { Input } from "../common/input";
import { Button } from "../common/button";
import { Camera, Eye } from "../icons";
import Image from "next/image";
import { useAgency } from "../hooks/agencies/useAgency";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import CreateAgencySchema from "@/validations/CreateAgencySchema";
import { useRouter } from "next/navigation";
import { useFileUpload } from "../hooks/files/useUpload";
import { IAgencySchema } from "@/apis/users";

export default function UpdateAgenciesForm({
	agency,
}: {
	agency?: IAgencySchema;
}) {
	const { loading, onCreateAgency } = useAgency();
	const router = useRouter();
	const { uploadSingle } = useFileUpload();
	const [image, setImage] = useState(agency?.avatar ?? "");
	const [avatar, setAvatar] = useState("");

	const uploadFile = async (e: any) => {
		const formData = new FormData();
		formData.append("file", e.target.files[0]);
		setImage(URL.createObjectURL(e.target.files[0]));
		const uploadResp = await uploadSingle(formData);

		setAvatar(uploadResp!.path);
	};

	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm({
		resolver: yupResolver(CreateAgencySchema),
		defaultValues: {
			agencyName: agency?.agencyName,
			avatar: agency?.avatar,
			email: agency?.email,
			username: agency?.username,
		},
	});

	// Handle form submission
	const onSubmit = async (data: any) => {
		const _data = { ...data, avatar, firstName: "", lastName: "" };
		await onCreateAgency(_data);
	};

	return (
		<div className='py-[40px] px-[26px]'>
			<form
				action=''
				className='space-y-4 lg:w-1/3 lg:min-w-[450px] w-full'
				onSubmit={handleSubmit(onSubmit)}
			>
				<div className='relative w-[120px] h-[120px]'>
					<Image
						src={image ? image : "/images/upload.svg"}
						alt='upload'
						height={100}
						width={100}
						className='w-full h-full rounded-full object-contain'
					/>
					<input
						onChange={(e) => uploadFile(e)}
						type='file'
						name='file-upload'
						hidden
						id='image'
						className='hidden'
						size={500000}
						accept='image/png, image/jpeg'
					/>
					<Label
						className='absolute bg-7cb-500 py-1 px-1 rounded-full right-1 bottom-2 cursor-pointer'
						htmlFor='image'
					>
						<Camera />
					</Label>
				</div>
				<div className=''>
					<Label>Travel agency name*</Label>
					<Input
						error={errors.agencyName}
						{...register("agencyName")}
						placeholder='Company name'
						type='text'
					/>
				</div>
				<div className=''>
					<Label>Username*</Label>
					<Input
						{...register("username")}
						error={errors.username}
						placeholder='username'
						type='text'
					/>
				</div>
				<div className=''>
					<Label>Email*</Label>
					<Input
						{...register("email")}
						error={errors.email}
						placeholder='exp: company@gmail.com'
						type='email'
					/>
				</div>
				<div className=''>
					<Label>Password*</Label>
					<Input
						{...register("password")}
						error={errors.password}
						type='password'
						placeholder='password'
						Icon={Eye}
					/>
				</div>
				<div className='flex justify-end items-center gap-3'>
					<Button
						className='rounded-[12px] border-[1px] border-solid border-[#D0D5DD] font-[600] text-[16px] mt-[16px]'
						onClick={() => router.push("/ar/panel/agencies")}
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
		</div>
	);
}
