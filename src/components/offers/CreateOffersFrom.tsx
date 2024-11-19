'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';

import type { ICategory } from '@/apis/categories';
import { useCategories } from '@/components/hooks/categories/useCategories';
import CreateOfferSchema from '@/validations/CreateOfferSchema';

import { Avatar, AvatarFallback, AvatarImage } from '../common/avatar';
import { Button } from '../common/button';
import DatePicker from '../common/DatePicker';
import { Form, FormControl, FormField, FormItem } from '../common/form';
import { Input } from '../common/input';
import { Label } from '../common/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../common/select';
import { useAgency } from '../hooks/agencies/useAgency';
import { useFileUpload } from '../hooks/files/useUpload';
import { useOffers } from '../hooks/offers/useOffers';
import { PlusOutline } from '../icons';

export default function CreateOfferForm() {
  const { loading, createOffer } = useOffers();
  const router = useRouter();
  const { uploadSingle } = useFileUpload();
  const { getAgencies, agencies } = useAgency();
  const { getCategories, categories } = useCategories();

  const [avatars, setAvatars] = useState<string[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [role, setRole] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm({
    resolver: yupResolver(CreateOfferSchema),
  });

  useEffect(() => {
    // Fetch the role and agencies once on mount
    const storedRole = localStorage.getItem('role');
    setRole(storedRole || 'agency'); // Fallback role if `role` is not set
    getAgencies({});
    getCategories();
  }, []);

  const uploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const formData = new FormData();
      formData.append('file', file);

      const uploadResp = await uploadSingle(formData);
      setImages(prev => [...prev, URL.createObjectURL(file)]);
      setAvatars(prev => [...prev, uploadResp!.id]);
    }
  };

  const handleContainerClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const onSubmit = async (data: any) => {
    const { destination, ...rest } = { ...data, images: avatars };
    const [from, to] = data.destination.split('/');
    await createOffer({ from, to, ...rest });
    router.push('/ar/panel/offers');
  };

  return (
    <div className="px-[26px] py-[40px]">
      <Form {...form}>
        <form
          className="w-full space-y-8 lg:w-2/4 lg:min-w-[450px]"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <InputField
            label="Offer name*"
            placeholder="Offer name"
            form={form}
            name="name"
          />

          <div className="flex w-full flex-wrap items-center justify-between gap-3 sm:flex-nowrap">
            <InputField label="Adult Price*" placeholder="price of adult" form={form} name="price.adult" />
            <InputField label="Children Price*" placeholder="price of children" form={form} name="price.children" />
            <InputField label="Infant Price*" placeholder="price of infant" form={form} name="price.infant" />
          </div>

          {role === 'admin' && <AgencySelect form={form} agencies={agencies} />}
          <CategorySelect form={form} categories={categories} />

          <DestinationSelect form={form} />

          <div className="flex w-full flex-wrap items-center justify-between gap-3 sm:flex-nowrap">
            <DatePickerField label="Start Date*" name="startDate" form={form} />
            <DatePickerField label="End Date*" name="endDate" form={form} />
          </div>

          <ImageUploadSection images={images} onUpload={uploadFile} onContainerClick={handleContainerClick} fileInputRef={fileInputRef} />

          <div>
            <div className={'text-base font-medium leading-6 my-4 pb-4 text-[#1A1A1E] border-b border-[#E4E7EC]'}>
              Package type
            </div>

            <InputField
                label="package*"
                placeholder="package name"
                form={form}
                name="package"
            />
          </div>
          <div>
            <div className={'text-base font-medium leading-6 my-4 pb-4 text-[#1A1A1E] border-b border-[#E4E7EC]'}>
              Hotel
            </div>
          </div>

          <div>
            <div className={'text-base font-medium leading-6 my-4 pb-4 text-[#1A1A1E] border-b border-[#E4E7EC]'}>
              Flight
            </div>

            <div className={'border border-[#DEEBED] bg-[#F9FAFB] p-3 text-sm font-normal rounded-md'}>
              when you choose this, your travel package will be without airplane ticket
            </div>
          </div>
          <div className="flex items-center justify-end gap-3">
            <Button
              className="mt-[16px] rounded-[12px] border border-solid border-[#D0D5DD] text-[16px] font-[600]"
              onClick={() => router.push('/ar/panel/offers')}
            >
              Cancel
            </Button>
            <Button
              disabled={loading}
              type="submit"
              className="mt-[16px] rounded-[12px] bg-[#7CB500] text-[16px] font-[600] text-white"
            >
              Create
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

// Helper Components

interface InputFieldProps {
  label: string;
  form: any;
  name: string;
  placeholder: string;
}

function InputField({ label, form, name, placeholder }: InputFieldProps) {
  return (
    <div className="w-full">
      <Label>{label}</Label>
      <Input
        {...form.register(name)}
        error={form.formState.errors[name]}
        placeholder={placeholder}
        type="text"
      />
    </div>
  );
}

interface AgencySelectProps {
  form: any;
  agencies: { id: string; username: string; avatar: string | null; email: string }[];
}

function AgencySelect({ form, agencies }: AgencySelectProps) {
  return (
    <div>
      <Label>Agency</Label>
      <FormField
        control={form.control}
        name="agency"
        render={({ field }) => (
          <FormItem>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger className="h-12">
                  <SelectValue placeholder="Select Agency" />
                </SelectTrigger>
              </FormControl>
              <SelectContent className="bg-white">
                {agencies.map(agency => (
                  <SelectItem key={agency.id} value={agency.id}>
                    <div className="flex items-center gap-2">
                      <Avatar className="size-8 items-center justify-center overflow-hidden rounded-full ring-1">
                        <AvatarImage className="rounded-full" src={agency.avatar ?? ''} />
                        <AvatarFallback>{agency.username[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-[16px] font-[600] text-[#344054]">{agency.username}</p>
                        <p className="text-[14px] font-[400] text-[#475467]">{agency.email}</p>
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
  );
}

interface CategorySelectProps {
  form: any;
  categories: ICategory[];
}

function CategorySelect({ form, categories }: CategorySelectProps) {
  return (
    <div>
      <Label>Category</Label>
      <FormField
        control={form.control}
        name="category"
        render={({ field }) => (
          <FormItem>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger className="h-12">
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
              </FormControl>
              <SelectContent className="bg-white">
                {categories.map(category => (
                  <SelectItem key={category.id} value={category.id}>
                    <div className="flex items-center gap-2">
                      <div>
                        <p className="text-[16px] font-[600] text-[#344054]">{category.nameEn}</p>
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
  );
}

interface DestinationSelectProps {
  form: any;
}

function DestinationSelect({ form }: DestinationSelectProps) {
  return (
    <div>
      <Label>Destination</Label>
      <FormField
        control={form.control}
        name="destination"
        render={({ field }) => (
          <FormItem>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Select Destination" />
                </SelectTrigger>
              </FormControl>
              <SelectContent className="bg-white">
                <SelectItem value="Paris/Itily">Paris-Itily</SelectItem>
                <SelectItem value="UK/USA">UK-USA</SelectItem>
                <SelectItem value="LA/NY">LA-NY</SelectItem>
                <SelectItem value="dubai/abu-dhabi">Dubai Abu Dhabi</SelectItem>
              </SelectContent>
            </Select>
          </FormItem>
        )}
      />
    </div>
  );
}

interface DatePickerFieldProps {
  label: string;
  name: string;
  form: any;
}

function DatePickerField({ label, name, form }: DatePickerFieldProps) {
  return (
    <div className="flex w-full flex-col gap-2">
      <Label>{label}</Label>
      <DatePicker
        date={form.getValues(name) as Date}
        name={name}
        setValue={(name: string, date: Date) => form.setValue(name, date)}
      />
    </div>
  );
}

interface ImageUploadSectionProps {
  images: string[];
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onContainerClick: () => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
}

function ImageUploadSection({ images, onUpload, onContainerClick, fileInputRef }: ImageUploadSectionProps) {
  return (
    <div>
      <Label>Images*</Label>
      <div className="flex flex-wrap items-center gap-4">
        {images.map((image: string, i: number) => (
          <div key={i} className="text-dark flex size-[88px] items-center justify-center rounded-[10px] border border-solid border-[#E4E7EC] bg-[#F9FAFB]">
            <Image src={image} alt="" width={20} height={20} unoptimized className="object-contain" />
          </div>
        ))}
        <div className="flex size-[88px] items-center justify-center rounded-[10px] border border-solid border-[#E4E7EC]" onClick={onContainerClick}>
          <input ref={fileInputRef} onChange={onUpload} type="file" hidden accept="image/png, image/jpeg" />
          <PlusOutline />
        </div>
      </div>
    </div>
  );
}
