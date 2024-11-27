'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import { Check } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React, { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';

import type { ICategory } from '@/apis/categories';
import type { IOfferDetail } from '@/apis/offers';
import { Button } from '@/components/common/button';
import { Checkbox } from '@/components/common/checkbox';
import FloatingDatePicker from '@/components/common/floatingDatePicker';
import { FloatingInput } from '@/components/common/floatingInput';
import { Spinner } from '@/components/common/loading';
import { TrashIcon } from '@/components/icons/Icons';
import CreateOfferSchema from '@/validations/CreateOfferSchema';

import { Avatar, AvatarFallback, AvatarImage } from '../common/avatar';
import {
  Dialog,
  DialogContent,
  DialogPortal,
} from '../common/dialog';
import { Form, FormControl, FormField, FormItem } from '../common/form';
import { Input } from '../common/input';
import { Label } from '../common/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../common/select';
import { useAgency } from '../hooks/agencies/useAgency';
import { useCategories } from '../hooks/categories/useCategories';
import { useFileUpload } from '../hooks/files/useUpload';
import { useOffers } from '../hooks/offers/useOffers';
import { Departure, Plus, PlusOutline, Return, Search } from '../icons';

export default function EditOfferForm({ offer }: { offer: IOfferDetail }) {
  const { loading, updateOffer } = useOffers();
  const router = useRouter();
  const { loading: uploadLoading, uploadSingle } = useFileUpload();
  const { getAgencies, agencies } = useAgency();
  const { getCategories, categories } = useCategories();

  const [images, setImages] = useState<string[]>(offer.images ?? []);
  const [imagesId, setImagesId] = useState<string[]>(offer.imagesId ?? []);
  const [role, setRole] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm({
    resolver: yupResolver(CreateOfferSchema),
    defaultValues: {
      endDate: offer?.endDate,
      name: offer?.name,
      price: {
        adult: offer?.price.adult,
        children: offer?.price.children,
        infant: offer?.price.infant,
      },
      status: offer?.status,
      startDate: offer?.startDate,
      destination: `${offer.from}/${offer.to}`,
      agency: offer.agency.id,
      category: offer.category.id,
    },
  });

  useEffect(() => {
    const storedRole = localStorage.getItem('role');
    setRole(storedRole || 'agency');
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
      setImagesId(prev => [...prev, uploadResp!.id]);
    }
  };

  const handleContainerClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const onSubmit = async (data: any) => {
    const { destination, ...rest } = { ...data, images: imagesId };
    const [from, to] = data.destination.split('/');
    await updateOffer(offer.id, { from, to, ...rest });
    router.push('/ar/panel/offers');
  };

  const handleDelete = (image: any) => {
    setImages(prevImages => prevImages.filter(img => img !== image));
  };
  const a = useTranslations('Actions');
  const t = useTranslations('Offer');

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] px-6 pb-6 pt-8">
      <Form {...form}>
        <form
          className="w-full space-y-8"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-4">
            <div>{t('edit_offer')}</div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex items-center justify-between gap-2 rounded-[12px]"
                onClick={() => router.push('/ar/panel/offers')}
              >
                <p>{a('cancel')}</p>
              </Button>
              <Button
                disabled={loading}
                type="submit"
                className="  rounded-xl bg-[#5E9EA6] px-4 text-base font-[600] text-white"
              >
                <Check />
                <p>{a('save')}</p>
              </Button>
            </div>
          </div>

          <div>
            <div
              className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
            >
              Offer name
            </div>
            <div className="w-full">
              <div className="flex flex-wrap gap-4">
                <div className="w-full lg:w-1/4">
                  <FloatingInputField
                    label="Offer name"
                    placeholder=" "
                    form={form}
                    name="name"
                  />
                </div>
              </div>
            </div>
          </div>

          <div>
            <div
              className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
            >
              Offer Price
            </div>

            <div className="w-full">
              <div className="flex flex-wrap gap-4">
                <div className="w-full md:w-1/4">
                  <FloatingInputField
                    label="Offer price for adult"
                    placeholder=" "
                    form={form}
                    name="price.adult"
                  />
                </div>
                <div className="w-full md:w-1/4">
                  <FloatingInputField
                    label="Offer price for children"
                    placeholder=" "
                    form={form}
                    name="price.children"
                  />
                </div>
                <div className="w-full md:w-1/4">
                  <FloatingInputField
                    label="Offer price for infant"
                    placeholder=" "
                    form={form}
                    name="price.infant"
                  />
                </div>
              </div>
            </div>
          </div>

          {role === 'admin' && (
            <div>
              <div
                className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
              >
                Agency
              </div>

              <div className="w-full">
                <div className="flex flex-wrap gap-4">
                  <div className="w-full lg:w-1/4">
                    <AgencySelect form={form} agencies={agencies} />

                  </div>
                </div>
              </div>
            </div>
          )}

          <div>
            <div
              className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
            >
              Category
            </div>
            <div className="w-full">
              <div className="flex flex-wrap gap-4">
                <div className="w-full lg:w-1/4">
                  <CategorySelect form={form} categories={categories} />
                </div>
              </div>
            </div>
          </div>
          <div>
            <div
              className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
            >
              Travel destination
            </div>
            <div className="w-full">
              <div className="flex flex-wrap gap-4">
                <div className="w-full lg:w-1/4">
                  <DestinationFromSelect form={form} />
                </div>
                <div className="w-full lg:w-1/4">
                  <DestinationToSelect form={form} />
                </div>
              </div>
            </div>
          </div>
          <div>
            <div
              className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
            >
              Travel date
            </div>
            <div className="w-full">
              <div className="flex flex-wrap gap-4">
                <div className="w-full lg:w-1/4">
                  <DatePickerField label="Start Date*" name="startDate" form={form} />
                </div>
                <div className="w-full lg:w-1/4">
                  <DatePickerField label="End Date*" name="endDate" form={form} />
                </div>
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
              loading={uploadLoading}
              onUpload={uploadFile}
              onContainerClick={handleContainerClick}
              fileInputRef={fileInputRef}
              onDelete={handleDelete}
            />
          </div>
          <div>
            <div
              className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
            >
              Package type
            </div>
            <div className="w-full">
              <div className="flex flex-wrap gap-4">
                <div className="w-full lg:w-1/4">
                  <PackageSelect form={form} />
                </div>
              </div>
            </div>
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

              <div className="mb-4 w-full">
                <InputField
                  label="Hotel name"
                  icon={Search}
                  iconClassName="left-4  flex items-center justify-center h-full top-0 bottom-0"
                  placeholder=" "
                  form={form}
                  name="hotelName"
                />
              </div>
              <div className="w-full">
                <RoomTypeSelect form={form} />
              </div>
            </div>
          </div>

          <div>
            <div
              className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
            >
              Flight
            </div>

            <div
              className="mb-5 flex w-full  items-center space-x-2 rounded-md border border-[#DEEBED] bg-[#F9FAFB] p-3 text-sm font-normal lg:w-1/2"
            >
              <Checkbox name="withoutHotel" />
              <Label className="text-sm font-normal text-[#344054]">
                when you choose this, your travel package will be without airplane ticket
              </Label>
            </div>
            <div>

              <div className="mb-3 flex w-1/2	items-center gap-2 rounded-lg bg-[#F9FAFB] p-3">
                <Departure />
                <div className="text-2xl font-semibold	text-[#497D83]	 ">
                  Departure
                </div>
              </div>

              <div className="w-full">
                <div className="flex w-full flex-wrap gap-4">
                  <div className="w-full lg:w-1/5">
                    <InputField
                      label="Airline company"
                      placeholder=" "
                      icon={Search}
                      iconClassName="left-4  flex items-center justify-center h-full top-0 bottom-0"
                      form={form}
                      name="airLineName"
                    />
                  </div>

                  <div className="w-full lg:w-[14%]">
                    <FlightTypeSelect form={form} />
                  </div>
                  <div className="w-full lg:w-[14%]">
                    <KQTypeSelect form={form} />
                  </div>
                </div>
              </div>

              <div className="my-3	text-lg font-medium leading-6 text-black">
                From where
              </div>

              <div className="w-full">
                <div className="flex flex-wrap gap-4">
                  <div className="w-full lg:w-1/5">
                    <DestinationSelect form={form} />
                  </div>
                  <div className="w-full lg:w-1/5">
                    <DatePickerField label="Date*" name="date" form={form} />
                  </div>
                  <div className="w-full lg:w-[8%]">
                    <HoursSelect form={form} />
                  </div>
                </div>
              </div>

              <div className="mb-3  mt-5	text-lg font-medium leading-6 text-black">
                To where
              </div>

              <div className="w-full">
                <div className="flex flex-wrap gap-4">
                  <div className="w-full lg:w-1/5">
                    <DestinationSelect form={form} />
                  </div>
                  <div className="w-full lg:w-1/5">
                    <DatePickerField label="Date*" name="date" form={form} />
                  </div>
                  <div className="w-full lg:w-[8%]">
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

                <div className="text-base	 font-normal	 text-[#667085]">
                  If there are additional flight stop, please add them.
                </div>
              </div>
            </div>

            <div className="mb-3 flex w-1/2	items-center gap-2 rounded-lg bg-[#F9FAFB] p-3">
              <Return />
              <div className="text-2xl font-semibold	text-[#497D83]	 ">
                Return
              </div>
            </div>

            <div className="w-full">
              <div className="flex flex-wrap gap-4">
                <div className="w-full lg:w-1/5">
                  <InputField
                    label="Airline company"
                    icon={Search}
                    iconClassName="left-4  flex items-center justify-center h-full top-0 bottom-0"
                    placeholder=" "
                    form={form}
                    name="airLineName"
                  />
                </div>
                <div className="w-full lg:w-[14%]">
                  <FlightTypeSelect form={form} />

                </div>
                <div className="w-full lg:w-[14%]">
                  <KQTypeSelect form={form} />
                </div>
              </div>
            </div>

            <div className="my-3	text-lg font-medium leading-6 text-black">
              From where
            </div>

            <div className="w-full">
              <div className="flex flex-wrap gap-4">
                <div className="w-full lg:w-1/5">
                  <DestinationSelect form={form} />
                </div>
                <div className="w-full lg:w-1/5">
                  <DatePickerField label="Date*" name="date" form={form} />
                </div>
                <div className="w-full lg:w-[8%]">
                  <HoursSelect form={form} />
                </div>
              </div>
            </div>

            <div className="mb-3  mt-5	text-lg font-medium leading-6 text-black">
              To where
            </div>

            <div className="w-full">
              <div className="flex flex-wrap gap-4">
                <div className="w-full lg:w-1/5">
                  <DestinationSelect form={form} />
                </div>
                <div className="w-full lg:w-1/5">
                  <DatePickerField label="Date*" name="date" form={form} />
                </div>
                <div className="w-full lg:w-[8%]">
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

              <div className="text-base	 font-normal	text-[#667085]">
                If there are additional flight stop, please add them.
              </div>
            </div>
          </div>

          {/* <div className="flex items-center justify-end gap-3"> */}
          {/*  <Button */}
          {/*    className="mt-[16px] rounded-[12px] border border-solid border-[#D0D5DD] text-[16px] font-[600]" */}
          {/*    onClick={() => router.push('/ar/panel/offers')} */}
          {/*  > */}
          {/*    Cancel */}
          {/*  </Button> */}
          {/*  <Button */}
          {/*    disabled={loading} */}
          {/*    type="submit" */}
          {/*    className="mt-[16px] rounded-[12px] bg-[#7CB500] text-[16px] font-[600] text-white" */}
          {/*  > */}
          {/*    Create */}
          {/*  </Button> */}
          {/* </div> */}
        </form>
      </Form>
    </div>
  );
}

// Helper Components (Reused from CreateOfferForm)

interface FloatingInputFieldProps {
  label: string;
  form: any;
  name: string;
  placeholder: string;
}

function FloatingInputField({
  label,
  form,
  name,
  placeholder,
}: FloatingInputFieldProps) {
  return (
    <div className="w-full">
      <FloatingInput
        type="text"
        label={label}
        placeholder={placeholder}
        error={form.formState.errors[name]}
        {...form.register(name)}
      />
    </div>
  );
}

interface InputFieldProps {
  label: string;
  form: any;
  name: string;
  placeholder: string;
  icon?: string;
  iconClassName?: string;
}

function InputField({
  label,
  form,
  name,
  placeholder,
  icon,
  iconClassName,
}: InputFieldProps) {
  return (
    <div className="w-full">
      <Label className="mb-3 ml-0 block text-sm font-medium text-[#344054]">{label}</Label>
      <Input
        type="text"
        placeholder={placeholder}
        Icon={icon}
        IconClassName={iconClassName}
        className={`${icon ? 'pl-10' : ''}`}
        error={form.formState.errors[name]}
        {...form.register(name)}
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
      <FormField
        control={form.control}
        name="agency"
        render={({ field }) => (
          <FormItem>
            <Label className="ml-0 text-sm font-medium text-[#344054]">Agency</Label>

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
      <FormField
        control={form.control}
        name="category"
        render={({ field }) => (
          <FormItem>
            <Label className="ml-0 text-sm font-medium text-[#344054]">Category</Label>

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
    <div className="w-full">
      <FormField
        control={form.control}
        name="destination"
        render={({ field }) => (
          <FormItem>
            <Label className="ml-0 text-sm font-medium text-[#344054]">From where</Label>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue />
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

function DestinationFromSelect({ form }: DestinationSelectProps) {
  return (
    <div className="w-full">
      <FormField
        control={form.control}
        name="destination"
        render={({ field }) => (
          <FormItem>
            <Label className="ml-0 text-sm font-medium text-[#344054]">From where</Label>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue />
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

function DestinationToSelect({ form }: DestinationSelectProps) {
  return (
    <div className="w-full">
      <FormField
        control={form.control}
        name="destination"
        render={({ field }) => (
          <FormItem>
            <Label className="ml-0 text-sm font-medium text-[#344054]">To where</Label>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue />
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

interface PackageSelectProps {
  form: any;
}

function PackageSelect({ form }: PackageSelectProps) {
  return (
    <div>
      <FormField
        control={form.control}
        name="package"
        render={({ field }) => (
          <FormItem>
            <Label className="ml-0 text-sm font-medium text-[#344054]">Type of package </Label>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder=" " />
                </SelectTrigger>
              </FormControl>
              <SelectContent className="bg-white">
                <SelectItem value="VIP">VIP</SelectItem>
                <SelectItem value="Normal">Full</SelectItem>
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
      <FormField
        control={form.control}
        name="roomType"
        render={({ field }) => (
          <FormItem>
            <Label className="ml-0 text-sm font-medium text-[#344054]">Type of room</Label>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder=" " />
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
      <FormField
        control={form.control}
        name="flightType"
        render={({ field }) => (
          <FormItem>
            <Label className="ml-0 text-sm font-medium text-[#344054]">Flight type</Label>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder=" " />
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
      <FormField
        control={form.control}
        name="luggagekq"
        render={({ field }) => (
          <FormItem>
            <Label className="ml-0 text-sm font-medium text-[#344054]">Luggage kq</Label>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="" />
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

interface HoursSelectProps {
  form: any;
}

function HoursSelect({ form }: HoursSelectProps) {
  return (
    <div>
      <FormField
        control={form.control}
        name="hours"
        render={({ field }) => (
          <FormItem>
            <Label className="ml-0 text-sm font-medium text-[#344054]">Hours</Label>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="" />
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

interface DatePickerFieldProps {
  label: string;
  name: string;
  form: any;
}
function DatePickerField({ label, name, form }: DatePickerFieldProps) {
  return (
    <div className="flex w-full flex-col gap-2">
      <label className="text-sm font-medium">{label}</label>
      <FloatingDatePicker
        date={form.getValues(name) as Date}
        name={name}
        setValue={(name: string, date: Date) => form.setValue(name, date)}
      />
    </div>
  );
}

interface ImageUploadSectionProps {
  images: string[];
  loading: boolean;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onContainerClick: () => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
  onDelete: (image: string) => void;
}

function ImageUploadSection({ images, onUpload, onContainerClick, fileInputRef, loading, onDelete }: ImageUploadSectionProps) {
  const [selectedImage, setSelectedImage] = useState(null);

  const handleCardClick = (image: any) => {
    setSelectedImage(image);
  };

  const closeModal = () => {
    setSelectedImage(null);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4">
        {images.map((image: any, i) => (
          <div
            key={i}
            className="text-dark relative flex size-[88px] cursor-pointer items-center justify-center rounded-[10px] border border-solid border-[#E4E7EC] bg-[#F9FAFB]"
          >
            <Image
              src={image}
              alt={`Image ${i + 1}`}
              width={100}
              height={100}
              unoptimized
              className="size-full rounded-[10px] object-cover"
              onClick={() => handleCardClick(image)}
            />
            <div className="absolute right-1 top-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(image);
                }}
                className=" flex size-6 items-center justify-center rounded-full bg-gray-300 p-1.5 	 text-white"
              >
                <TrashIcon borderColor="#000" />
              </button>
            </div>
          </div>
        ))}
        <div
          className="flex size-[88px] items-center justify-center rounded-[10px] border border-solid border-[#E4E7EC]"
          onClick={onContainerClick}
        >
          <input ref={fileInputRef} onChange={onUpload} type="file" hidden accept="image/png, image/jpeg" />
          {!loading && (<PlusOutline />)}
          {loading && (<Spinner />)}
        </div>

        {/* Modal for Selected Image */}
        <Dialog open={!!selectedImage} onOpenChange={closeModal}>
          <DialogPortal>
            <DialogContent className=" max-w-full bg-white">
              {selectedImage && (
                <div className="flex items-center  justify-center">
                  <Image
                    src={selectedImage}
                    alt="Selected Image"
                    width={1500}
                    height={1500}
                    unoptimized
                    className="object-cover"
                  />
                </div>
              )}
            </DialogContent>
          </DialogPortal>
        </Dialog>
      </div>
    </div>
  );
}
