'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';

import CreateAgencySchema from '@/validations/CreateAgencySchema';

import { Button } from '../common/button';
import { Input } from '../common/input';
import { Label } from '../common/label';
import { useAgency } from '../hooks/agencies/useAgency';
import { useFileUpload } from '../hooks/files/useUpload';
import { Camera, Eye, EyeOff } from '../icons'; // Assuming EyeOff icon is available

export default function CreateAgenciesForm() {
  const { loading, onCreateAgency } = useAgency();
  const router = useRouter();
  const { uploadSingle } = useFileUpload();
  const [image, setImage] = useState('');
  const [avatar, setAvatar] = useState('');
  const [showPassword, setShowPassword] = useState(false); // State to toggle password visibility

  const uploadFile = async (e: any) => {
    const formData = new FormData();
    formData.append('file', e.target.files[0]);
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
  });

  // Handle form submission
  const onSubmit = async (data: any) => {
    const _data = { ...data, avatar, firstName: '', lastName: '' };
    await onCreateAgency(_data);
  };

  return (
    <div className="px-[26px] py-[40px]">
      <form
        action=""
        className="w-full space-y-4 lg:w-1/3 lg:min-w-[450px]"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="relative mb-6 size-[120px]">
          <Image
            src={image || '/images/upload.svg'}
            alt="upload"
            height={100}
            width={100}
            className="size-full rounded-full object-cover"
          />
          <input
            onChange={e => uploadFile(e)}
            type="file"
            name="file-upload"
            hidden
            id="image"
            className="hidden"
            size={500000}
            accept="image/png, image/jpeg"
          />
          <Label
            className="absolute bottom-2 right-1 cursor-pointer rounded-full bg-7cb-500 p-1"
            htmlFor="image"
          >
            <Camera />
          </Label>
        </div>

        <div className="mb-4">
          <Label>Travel agency name*</Label>
          <Input
            error={errors.agencyName}
            {...register('agencyName')}
            placeholder="Company name"
            type="text"
          />
        </div>

        <div className="mb-4">
          <Label>Username*</Label>
          <Input
            {...register('username')}
            error={errors.username}
            placeholder="username"
            type="text"
          />
        </div>

        <div className="mb-4">
          <Label>Email*</Label>
          <Input
            {...register('email')}
            error={errors.email}
            placeholder="exp: company@gmail.com"
            type="email"
          />
        </div>

        <div className="relative mb-4">
          <Label>Password*</Label>
          <Input
            {...register('password')}
            error={errors.password}
            type={showPassword ? 'text' : 'password'}
            placeholder="password"
          />
          <span
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-10 cursor-pointer text-gray-600"
          >
            {showPassword ? <EyeOff /> : <Eye />}
          </span>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <Button
            className="rounded-[12px] border border-solid border-[#D0D5DD] text-[16px] font-[600]"
            onClick={() => router.push('/ar/panel/agencies')}
          >
            Cancel
          </Button>
          <Button
            disabled={loading}
            type="submit"
            className="rounded-[12px] bg-7cb-500 text-[16px] font-[600] text-white"
          >
            Create
          </Button>
        </div>
      </form>
    </div>
  );
}
