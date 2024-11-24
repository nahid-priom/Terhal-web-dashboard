'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import Link from 'next/link';
import React from 'react';
import { useForm } from 'react-hook-form';

import LoginSchema from '@/validations/loginSchema';

import { Button } from '../common/button';
import { Checkbox } from '../common/checkbox';
import { Input } from '../common/input';
import { Label } from '../common/label';
import { useAuth } from '../hooks/auth/‍useAuth';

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
    <div className="mx-7 flex w-full flex-col justify-center  md:mx-[56px] ">
      <div className="text-center">
        <h1 className="text-[30px]  font-[600]">Log in to your account</h1>
        <p className="text-[16px] font-[400]">
          Welcome back! Please enter your details.
        </p>
      </div>
      <div className="mt-[24px]">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col items-start justify-center gap-[20px]"
        >
          <div className="flex w-full flex-col items-start gap-[4px]">
            <Label>Username</Label>
            <Input
              {...register('username')}
              error={errors.username}
              className="w-full"
            />
          </div>
          <div className="flex w-full flex-col items-start gap-[4px]">
            <Label>Password</Label>
            <Input
              {...register('password')}
              type="password"
              error={errors.password}
            />
          </div>
          <div className="mt-[32px] flex w-full items-center justify-between">
            <div className="flex items-center space-x-2">
              <Checkbox name="rememberMe" />
              <Label className="mt-[3px] text-[14px] font-[500] text-[#344054]">
                Remember me for 30 days
              </Label>
            </div>
            <Link
              href="/forget-password"
              className="text-[14px] font-[600]  text-7cb-500"
            >
              Forget Password
            </Link>
          </div>
          <Button
            disabled={loading}
            type="submit"
            className="mt-[16px] w-full rounded-[12px] bg-7cb-500 text-[16px] font-[600] text-white"
          >
            Sign In
          </Button>
        </form>
      </div>
    </div>
  );
}
