'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';

import type { ICategory } from '@/apis/categories';
import { Checkbox } from '@/components/common/checkbox';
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
import { Departure, Plus, PlusOutline, Return } from '../icons';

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
    <div className="rounded-2xl border border-[#F2F4F7]	bg-[#FCFCFD]">
      <div className="flex items-center justify-between border-b	border-[#F2F4F7] px-6 py-3">
        <div>Create Offer</div>
        <Button
          disabled={loading}
          type="submit"
          className=" w-[160px] rounded-xl bg-[#5E9EA6] px-4	text-base font-[600] text-white"
        >
          Create
        </Button>
      </div>
      <div className="px-6 pb-6 pt-8">
        <Form {...form}>
          <form
            className="w-full space-y-8"
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <div>
              <div
                className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
              >
                Offer name
              </div>
              <div className="w-full lg:w-1/4">
                <InputField
                  label="Offer name*"
                  placeholder="Offer name"
                  form={form}
                  name="name"
                />
              </div>
            </div>

            <div>
              <div
                className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
              >
                Offer Price
              </div>
              <div className="w-full lg:w-3/4 lg:min-w-[450px]">

                <div className="flex w-full flex-wrap items-center justify-between gap-3 sm:flex-nowrap">
                  <InputField
                    label="Adult Price*"
                    placeholder="price of adult"
                    form={form}
                    name="price.adult"
                  />
                  <InputField
                    label="Children Price*"
                    placeholder="price of children"
                    form={form}
                    name="price.children"
                  />
                  <InputField
                    label="Infant Price*"
                    placeholder="price of infant"
                    form={form}
                    name="price.infant"
                  />
                </div>
              </div>
            </div>

            {role === 'admin' && <AgencySelect form={form} agencies={agencies} />}
            <CategorySelect form={form} categories={categories} />

            <DestinationSelect form={form} />

            <div>
              <div
                className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
              >
                Travel date
              </div>
              <div className="w-full lg:w-2/4 lg:min-w-[450px]">
                <div className="flex w-full flex-wrap items-center justify-between gap-3 sm:flex-nowrap">
                  <DatePickerField label="Start Date*" name="startDate" form={form} />
                  <DatePickerField label="End Date*" name="endDate" form={form} />
                </div>
              </div>
            </div>

            <div>
              <div
                className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
              >
                Images
              </div>
              <ImageUploadSection
                images={images}
                onUpload={uploadFile}
                onContainerClick={handleContainerClick}
                fileInputRef={fileInputRef}
              />
            </div>
            <div>
              <div
                className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
              >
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
              <div
                className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
              >
                Hotel
              </div>

              <div className="w-full lg:w-2/4 lg:min-w-[450px]">
                <div
                  className="mb-5 flex items-center space-x-2 rounded-md border border-[#DEEBED] bg-[#F9FAFB] p-3 text-sm font-normal"
                >
                  <Checkbox name="withoutHotel" />
                  <Label className="text-sm font-normal text-[#344054]">
                    This package will be without hotel
                  </Label>
                </div>

                <InputField
                  label="Hotel name*"
                  placeholder="Hotel name"
                  form={form}
                  name="hotelName"
                />

                <RoomTypeSelect form={form} />
              </div>
            </div>

            <div>
              <div
                className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
              >
                Flight
              </div>

              <div className="w-full lg:w-2/4 lg:min-w-[450px]">

                <div
                  className="mb-5  flex items-center space-x-2 rounded-md border border-[#DEEBED] bg-[#F9FAFB] p-3 text-sm font-normal"
                >
                  <Checkbox name="withoutHotel" />
                  <Label className="text-sm font-normal text-[#344054]">
                    when you choose this, your travel package will be without airplane ticket
                  </Label>
                </div>
                <div>

                  <div className="mb-3 flex	items-center gap-2 rounded-lg bg-[#F9FAFB] p-3">
                    <Departure />
                    <div className="text-2xl font-semibold	text-[#497D83]	 ">
                      Departure
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="w-1/3">
                      <InputField
                        label="Airline company*"
                        placeholder="Airline compay name"
                        form={form}
                        name="airLineName"
                      />

                    </div>
                    <div className="flex w-2/3 gap-3">
                      <div className="w-1/2">
                        <FlightTypeSelect form={form} />
                      </div>
                      <div className="w-1/2">
                        <KQTypeSelect form={form} />
                      </div>
                    </div>
                  </div>

                  <div className="my-3	text-lg font-medium leading-6 text-black">
                    From where
                  </div>

                  <div className="flex gap-3">
                    <div className="w-1/3">
                      <DestinationSelect form={form} />
                    </div>
                    <div className="flex w-2/3 gap-3">
                      <div className="w-2/3	">
                        <DatePickerField label="Date*" name="date" form={form} />
                      </div>
                      <div className="w-1/3	">
                        <HoursSelect form={form} />
                      </div>
                    </div>
                  </div>

                  <div className="my-3	text-lg font-medium leading-6 text-black">
                    To where
                  </div>

                  <div className="flex gap-3">
                    <div className="w-1/3">
                      <DestinationSelect form={form} />
                    </div>
                    <div className="flex w-2/3 gap-3">
                      <div className="w-2/3	">
                        <DatePickerField label="Date*" name="date" form={form} />
                      </div>
                      <div className="w-1/3	">
                        <HoursSelect form={form} />
                      </div>
                    </div>
                  </div>

                  <div
                    className="my-5 flex	w-fit	flex-col items-center justify-center gap-3 rounded-xl bg-[#F2F4F7] p-3		"
                  >
                    <div
                      className="flex size-8	items-center	 justify-center rounded-lg bg-[#DEEBED]"
                    >
                      <Plus />
                    </div>

                    <div className="text-base	 font-medium text-[#667085]">
                      If there are additional flight stop, please add them.
                    </div>
                  </div>
                </div>
              </div>

              <div className="w-full lg:w-2/4 lg:min-w-[450px]">
                <div className="mb-3 flex	items-center gap-2 rounded-lg bg-[#F9FAFB] p-3">
                  <Return />
                  <div className="text-2xl font-semibold	text-[#497D83]	 ">
                    Return
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-1/3">
                    <InputField
                      label="Airline company*"
                      placeholder="Airline compay name"
                      form={form}
                      name="airLineName"
                    />

                  </div>
                  <div className="flex w-2/3 gap-3">
                    <div className="w-1/2">
                      <FlightTypeSelect form={form} />
                    </div>
                    <div className="w-1/2">
                      <KQTypeSelect form={form} />
                    </div>
                  </div>
                </div>

                <div className="my-3	text-lg font-medium leading-6 text-black">
                  From where
                </div>

                <div className="flex gap-3">
                  <div className="w-1/3">
                    <DestinationSelect form={form} />
                  </div>
                  <div className="flex w-2/3 gap-3">
                    <div className="w-2/3	">
                      <DatePickerField label="Date*" name="date" form={form} />
                    </div>
                    <div className="w-1/3	">
                      <HoursSelect form={form} />
                    </div>
                  </div>
                </div>

                <div className="my-3	text-lg font-medium leading-6 text-black">
                  To where
                </div>

                <div className="flex gap-3">
                  <div className="w-1/3">
                    <DestinationSelect form={form} />
                  </div>
                  <div className="flex w-2/3 gap-3">
                    <div className="w-2/3	">
                      <DatePickerField label="Date*" name="date" form={form} />
                    </div>
                    <div className="w-1/3	">
                      <HoursSelect form={form} />
                    </div>
                  </div>
                </div>

                <div
                  className="my-5 flex	w-fit	flex-col items-center justify-center gap-3 rounded-xl bg-[#F2F4F7] p-3		"
                >
                  <div
                    className="flex size-8	items-center	 justify-center rounded-lg bg-[#DEEBED]"
                  >
                    <Plus />
                  </div>

                  <div className="text-base	 font-medium text-[#667085]">
                    If there are additional flight stop, please add them.
                  </div>
                </div>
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

function InputField({
  label,
  form,
  name,
  placeholder,
}: InputFieldProps) {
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
                      <Avatar
                        className="size-8 items-center justify-center overflow-hidden rounded-full ring-1"
                      >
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

interface RoomTypeSelectProps {
  form: any;
}

function RoomTypeSelect({ form }: RoomTypeSelectProps) {
  return (
    <div>
      <Label>Type of room</Label>
      <FormField
        control={form.control}
        name="roomType"
        render={({ field }) => (
          <FormItem>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Select Room Type" />
                </SelectTrigger>
              </FormControl>
              <SelectContent className="bg-white">
                <SelectItem value="VIP">VIP</SelectItem>
                <SelectItem value="Normal">Normal</SelectItem>
              </SelectContent>
            </Select>
          </FormItem>
        )}
      />
    </div>
  );
}

interface FlightTypeSelectProps {
  form: any;
}

function FlightTypeSelect({ form }: FlightTypeSelectProps) {
  return (
    <div>
      <Label>Flight type</Label>
      <FormField
        control={form.control}
        name="flightType"
        render={({ field }) => (
          <FormItem>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Select Flight Type" />
                </SelectTrigger>
              </FormControl>
              <SelectContent className="bg-white">
                <SelectItem value="Economic">Economic</SelectItem>
                <SelectItem value="BusinessClass">Business class</SelectItem>
              </SelectContent>
            </Select>
          </FormItem>
        )}
      />
    </div>
  );
}

interface KQTypeSelectProps {
  form: any;
}

function KQTypeSelect({ form }: KQTypeSelectProps) {
  return (
    <div>
      <Label>Luggage kq</Label>
      <FormField
        control={form.control}
        name="luggagekq"
        render={({ field }) => (
          <FormItem>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Select Luggage kq" />
                </SelectTrigger>
              </FormControl>
              <SelectContent className="bg-white">
                <SelectItem value="Economic">Economic</SelectItem>
                <SelectItem value="BusinessClass">Business class</SelectItem>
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

interface HoursSelectProps {
  form: any;
}

function HoursSelect({ form }: HoursSelectProps) {
  return (
    <div>
      <Label>Hours</Label>
      <FormField
        control={form.control}
        name="hours"
        render={({ field }) => (
          <FormItem>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Hours" />
                </SelectTrigger>
              </FormControl>
              <SelectContent className="bg-white">
                <SelectItem value="1">1 A.M</SelectItem>
                <SelectItem value="2">2 A.M</SelectItem>
                <SelectItem value="3">3 A.M</SelectItem>
                <SelectItem value="4">4 A.M</SelectItem>
              </SelectContent>
            </Select>
          </FormItem>
        )}
      />
    </div>
  );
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
          <div
            key={i}
            className="text-dark flex size-[88px] items-center justify-center rounded-[10px] border border-solid border-[#E4E7EC] bg-[#F9FAFB]"
          >
            <Image src={image} alt="" width={20} height={20} unoptimized className="object-contain" />
          </div>
        ))}
        <div
          className="flex size-[88px] items-center justify-center rounded-[10px] border border-solid border-[#E4E7EC]"
          onClick={onContainerClick}
        >
          <input ref={fileInputRef} onChange={onUpload} type="file" hidden accept="image/png, image/jpeg" />
          <PlusOutline />
        </div>
      </div>
    </div>
  );
}
