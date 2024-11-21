"use client";
import React from "react";
import { Input } from "../common/input";
import Link from "next/link";
import { Button } from "../common/button";
import { Checkbox } from "../common/checkbox";
import { Label } from "../common/label";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import LoginSchema from "@/validations/loginSchema";
import { useAuth } from "../hooks/auth/‍useAuth";

export default function LoginForm() {
	const { loading, loginSubmit } = useAuth();
	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm({
		resolver: yupResolver(LoginSchema),
	});

	// Handle form submission
	const onSubmit = async (data: any) => {
		await loginSubmit(data);
	};

	return (
		<div className='flex flex-col justify-center w-full  mx-[56px] '>
			<div className='text-center'>
				<h1 className='text-[30px]  font-[600]'>Log in to your account</h1>
				<p className='font-[400] text-[16px]'>
					Welcome back! Please enter your details.
				</p>
			</div>
			<div className='mt-[24px]'>
				<form
					onSubmit={handleSubmit(onSubmit)}
					className='flex flex-col justify-center items-start gap-[20px]'
				>
					<div className='flex items-start flex-col gap-[4px] w-full'>
						<Label>Username</Label>
						<Input
							{...register("username")}
							error={errors.username}
							className='w-full'
						/>
					</div>
					<div className='flex items-start flex-col gap-[4px] w-full'>
						<Label>Password</Label>
						<Input
							{...register("password")}
							type='password'
							error={errors.password}
						/>
					</div>
					<div className='flex w-full justify-between items-center mt-[32px]'>
						<div className='flex items-center space-x-2'>
							<Checkbox name='rememberMe' />
							<Label className='text-[#344054] text-[14px] font-[500] mt-[3px]'>
								Remember me for 30 days
							</Label>
						</div>
						<Link
							href='/forget-password'
							className='text-7cb-500 font-[600]  text-[14px]'
						>
							Forget Password
						</Link>
					</div>
					<Button
						disabled={loading}
						type='submit'
						className='w-full rounded-[12px] bg-7cb-500 text-white font-[600] text-[16px] mt-[16px]'
					>
						Sign In
					</Button>
				</form>
			</div>
		</div>
	);
}
