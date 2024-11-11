'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';

import type { IOfferDetail } from '@/apis/offers';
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
import { Picture2, PlusOutline } from '../icons';

export default function EditOfferForm({ offer }: { offer: IOfferDetail }) {
  const { loading, updateOffer } = useOffers();
  const router = useRouter();
  const { uploadSingle } = useFileUpload();
  const { getAgencies, agencies } = useAgency();
  const [avatars, setAvatars] = useState<string[]>([]);
  const [images, setImages] = useState<string[]>(offer.images ?? []);
  const [imageCounter, setImageCounter] = useState(4);

  const uploadFile = async (e: any) => {
    const formData = new FormData();
    formData.append('file', e.target.files[0]);

    const uploadResp = await uploadSingle(formData);
    setImages(pre => [...pre, uploadResp!.path]);
    setAvatars(pre => [...pre, uploadResp!.id]);
  };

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
      agencyId: offer.agency.id,
    },
  });

  // Handle form submission
  const onSubmit = async (data: any) => {
    const { destination, ...rest } = { ...data, images: avatars };

    const [from, to] = data.destination.split('/');
    await updateOffer(offer.id, { from, to, ...rest });
  };

  useEffect(() => {
    getAgencies({});
  }, []);

  return (
    <div className="px-[26px] py-[40px]">
      <Form {...form}>
        <form
          action=""
          className="w-full space-y-8 lg:w-2/4 lg:min-w-[450px]"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <div className="">
            <Label>Offer name*</Label>
            <Input
              error={form.formState.errors.name}
              {...form.register('name')}
              placeholder="Offer name"
              type="text"
            />
          </div>
          <div className="flex w-full flex-wrap items-center justify-between gap-3 sm:flex-nowrap">
            <div className="w-full sm:w-1/3">
              <Label>Adult Price*</Label>
              <Input
                {...form.register('price.adult')}
                error={form.formState.errors.price?.adult}
                placeholder="price of adult"
                type="text"
              />
            </div>
            <div className="w-full sm:w-1/3">
              <Label>Children Price*</Label>
              <Input
                {...form.register('price.children')}
                error={form.formState.errors.price?.children}
                placeholder="price of children"
                type="text"
              />
            </div>
            <div className="w-full sm:w-1/3">
              <Label>Infant Price*</Label>
              <Input
                {...form.register('price.infant')}
                error={form.formState.errors.price?.infant}
                placeholder="username"
                type="text"
              />
            </div>
          </div>
          {localStorage.getItem('role') === 'admin' && (
            <div className="">
              <Label>Agency</Label>
              <FormField
                control={form.control}
                name="agencyId"
                render={({ field }) => (
                  <FormItem>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="h-12">
                          <SelectValue placeholder="Select Agency" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-white ">
                        {agencies.map(agency => (
                          <SelectItem key={agency.id} value={agency.id}>
                            <div className="flex flex-[4] items-center justify-start gap-2">
                              <Avatar className="size-8 items-center justify-center overflow-hidden rounded-full ring-1 ">
                                <AvatarImage
                                  className="rounded-full"
                                  src={agency.avatar ?? ''}
                                />
                                <AvatarFallback>
                                  {agency.username.substring(0, 1)}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="text-start text-[16px] font-[600] text-[#344054]">
                                  {agency?.username}
                                </p>
                                <p className="text-[14px] font-[400] text-[#475467]">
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

          <div className="">
            <Label>Destination</Label>
            <FormField
              control={form.control}
              name="destination"
              render={({ field }) => (
                <FormItem>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select Destination" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="bg-white">
                      <SelectItem value="Paris/Itily">Paris-Itily</SelectItem>
                      <SelectItem value="UK/USA">UK-USA</SelectItem>
                      <SelectItem value="LA/NY">LA-NY</SelectItem>
                      <SelectItem value="dubai/abu-dhabi">
                        Dubai Abu dhabi
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
          </div>
          <div className="flex w-full flex-wrap items-center justify-between gap-3 space-y-3 sm:space-y-0 md:flex-nowrap">
            <div className="flex w-full flex-col gap-2 sm:w-1/2">
              <Label>Start Date*</Label>
              <DatePicker
                date={form.getValues('startDate') as any}
                name="startDate"
                setValue={form.setValue as any}
              />
            </div>
            <div className="flex w-full flex-col gap-2 sm:w-1/2">
              <Label>End Date*</Label>
              <DatePicker
                date={form.getValues('endDate') as any}
                name="endDate"
                setValue={form.setValue as any}
              />
            </div>
          </div>

          <div className="">
            <Label>Images*</Label>
            <div className="flex w-full flex-row flex-wrap items-center justify-start gap-4">
              {Array(imageCounter)
                .fill('')
                .map((_, i) => (
                  <div
                    key={i}
                    className="text-dark flex size-[88px] items-center justify-center rounded-[10px] border border-solid border-[#E4E7EC] bg-[#F9FAFB] "
                  >
                    <input
                      onChange={e => uploadFile(e)}
                      type="file"
                      name="file-upload"
                      hidden
                      id={`image--${i}`}
                      className="hidden"
                      accept="image/png, image/jpeg"
                    />
                    <label
                      className="flex size-full items-center justify-center"
                      htmlFor={`image--${i}`}
                    >
                      {images[i]
                        ? (
                            <Image
                              src={images[i]}
                              alt=""
                              width={20}
                              height={20}
                              unoptimized
                              className="size-full overflow-hidden object-contain"
                            />
                          )
                        : (
                            <Picture2 />
                          )}
                    </label>
                  </div>
                ))}

              <div
                className="flex size-[88px] items-center justify-center rounded-[10px] border  border-solid border-[#E4E7EC]"
                onClick={() => setImageCounter(pre => pre + 1)}
              >
                <PlusOutline />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
            <Button
              className="mt-[16px] rounded-[12px] border border-solid border-[#D0D5DD] text-[16px] font-[600]"
              onClick={() => router.push('/ar/panel/agencies')}
            >
              Cancel
            </Button>
            <Button
              disabled={loading}
              type="submit"
              className="mt-[16px] rounded-[12px] bg-7cb-500 text-[16px] font-[600] text-white"
            >
              Update
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
