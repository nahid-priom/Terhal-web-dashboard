'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';

import { dateWithMonthFormatter } from '@/utils/date';

import { Button } from '../common/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../common/dialog';
import { Switch } from '../common/switch';
import { useOffers } from '../hooks/offers/useOffers';
import { Edit, PlusOutline } from '../icons';
import { TrashIcon } from '../icons/Icons';
import OfferInfoCard from './OfferInfoCard';

export default function OfferDetails({
  offerId,
  locale,
}: {
  offerId: string;
  locale: string;
}) {
  const { offer, getOfferById, deleteOffer, loading, updateOffer } = useOffers();
  const router = useRouter();
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const storedRole = localStorage.getItem('role');
    setRole(storedRole || 'agency');
    getOfferById(offerId);
  }, []);

  return (
    <Dialog>
      <div className="px-[24px] py-[20px]  ">
        <div className="rounded-t-[16px] border border-solid border-[#F2F4F7] bg-[#FCFCFD] ">
          <div className="my-2 flex h-fit flex-col items-center justify-between gap-4 px-[24px] lg:flex-row">
            <p className="flex-[3] text-lg font-semibold">
              {offer?.name ?? ''}
            </p>
            <div className="flex flex-row flex-wrap items-center justify-center gap-3">
              <Link href={`/${locale}/panel/offers/${offerId}/edit`}>
                <Button
                  variant="outline"
                  className="flex items-center justify-between gap-2 rounded-[12px]"
                >
                  <Edit />
                  <p>Edit</p>
                </Button>
              </Link>
              <DialogTrigger>
                <Button
                  disabled={loading}
                  variant="outline"
                  className="flex items-center justify-between gap-2 rounded-[12px] border border-[#F04438] bg-[#FEF3F2] text-[#F04438]"
                >
                  <TrashIcon borderColor="#F04438" />
                  <p className="mt-1">Delete</p>
                </Button>
              </DialogTrigger>

              <Button
                variant="outline"
                className="flex items-center justify-between gap-2 rounded-[12px] bg-[#F9FAFB]"
              >
                <p>{offer?.status}</p>
                <Switch
                  checked={offer?.status === 'active'}
                  onCheckedChange={async () => {
                    await updateOffer(offerId, {
                      status: offer?.status === 'active' ? 'deactive' : 'active',
                    });

                    await getOfferById(offerId);
                  }}
                />
              </Button>
            </div>
          </div>
          <hr className="w-full bg-[#F2F4F7]" />
          <div className="w-full p-[24px]">
            <div className="w-full space-y-4">
              <p className="text-[16px] font-medium">Offer name</p>
              <hr className="w-full bg-[#F2F4F7]" />
              <div className="w-1/4 min-w-[100px]">
                <OfferInfoCard title="Offer name" message={offer?.name ?? ''} />
              </div>
            </div>
          </div>
          {role === 'admin'
            ? (
                <div className="w-full p-[24px]">
                  <div className="w-full space-y-4">
                    <p className="text-[16px] font-medium">Agency</p>
                    <hr className="w-full bg-[#F2F4F7]" />
                    <div className="w-1/4 min-w-[100px]">
                      <OfferInfoCard title="Agency name" message={offer?.agency?.agencyName ?? ''} />
                    </div>
                  </div>
                </div>
              )
            : null}

          <div className="w-full p-[24px]">
            <div className="w-full space-y-4">
              <p className="text-[16px] font-medium">Category</p>
              <hr className="w-full bg-[#F2F4F7]" />
              <div className="w-1/4 min-w-[100px]">
                <OfferInfoCard title="Category" message={offer?.category?.nameEn ?? ''} />
              </div>
            </div>
          </div>
          <div className="w-full p-[24px]">
            <div className="w-full space-y-4">
              <p className="text-[16px] font-medium">Offer Price</p>
              <hr className="w-full bg-[#F2F4F7]" />
              <div className="flex w-full flex-col items-center justify-start gap-4 lg:flex-row">
                <div className="">
                  <OfferInfoCard
                    title="Offer price for adult"
                    message={`${offer?.price.adult}$`}
                  />
                </div>
                <div className="">
                  <OfferInfoCard
                    title="Offer price for children"
                    message={`${offer?.price.children}$`}
                  />
                </div>
                <div className=" ">
                  <OfferInfoCard
                    title="Offer price for infant"
                    message={`${offer?.price.infant}$`}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="w-full p-[24px]">
            <div className="w-full space-y-4">
              <p className="text-[16px] font-medium">Travel destination</p>
              <hr className="w-full bg-[#F2F4F7]" />
              <div className="flex w-full flex-col items-center justify-start gap-4 lg:flex-row">
                <div className=" ">
                  <OfferInfoCard
                    title="From where"
                    message={offer?.from ?? ''}
                  />
                </div>
                <div className="">
                  <OfferInfoCard title="To where" message={offer?.to ?? ''} />
                </div>
              </div>
            </div>
          </div>

          <div className="w-full p-[24px]">
            <div className="w-full space-y-4">
              <p className="text-[16px] font-medium">Travel date</p>
              <hr className="w-full bg-[#F2F4F7]" />
              <div className="flex w-full flex-col items-center justify-start gap-4 lg:flex-row">
                <div className="">
                  <OfferInfoCard
                    title="Start date"
                    message={dateWithMonthFormatter(
                      (offer?.startDate
                        ?? new Date().toString()) as unknown as Date,
                    )}
                  />
                </div>
                <div className="">
                  <OfferInfoCard
                    title="End date"
                    message={dateWithMonthFormatter(
                      (offer?.endDate
                        ?? new Date().toString()) as unknown as Date,
                    )}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="w-full p-[24px]">
            <div className="w-full space-y-4">
              <p className="text-[16px] font-medium">Images</p>
              <hr className="w-full bg-[#F2F4F7]" />
              <div className="flex w-full flex-row flex-wrap items-center justify-start gap-4">
                {offer?.images.map(image => (
                  <div
                    key={image}
                    className="size-[88px] rounded-[10px] border border-solid border-[#E4E7EC] "
                  >
                    <Image
                      src={image || ''}
                      alt={offer?.name}
                      width={100}
                      height={100}
                      className="size-full object-contain"
                      unoptimized
                    />
                  </div>
                ))}

                <div
                  className="flex size-[88px] items-center justify-center rounded-[10px] border  border-solid border-[#E4E7EC]"
                >
                  {offer?.images.length}
                </div>
                <div
                  className="flex size-[88px] items-center justify-center rounded-[10px] border  border-solid border-[#E4E7EC]"
                >
                  <PlusOutline />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <DialogContent className="bg-white">
        <DialogHeader>
          <DialogTitle className="text-lg font-[600]">
            Are you sure to delete this offer?
          </DialogTitle>
          <DialogDescription className="w-full">
            <p className="text-[14px] font-[400]">
              If you delete this offer, you will not be able to get it back
            </p>
            <div className="mt-[24px] w-full space-y-3">
              <DialogClose className="w-full">
                <Button
                  onClick={() => {
                    deleteOffer(offerId);
                    router.push('/ar/panel/offers');
                  }}
                  variant="outline"
                  className="flex w-full items-center justify-center gap-2 rounded-[12px] border border-[#F04438] bg-[#FEF3F2] text-center text-[#F04438]"
                >
                  Delete
                </Button>
              </DialogClose>
              <DialogClose className="w-full">
                <Button
                  variant="outline"
                  className="flex w-full items-center justify-center gap-2 rounded-[12px] bg-[#F9FAFB] text-center"
                >
                  Cancel
                </Button>
              </DialogClose>
            </div>
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
