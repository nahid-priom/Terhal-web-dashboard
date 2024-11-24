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
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from '../common/dialog';
import { Switch } from '../common/switch';
import { useOffers } from '../hooks/offers/useOffers';
import { Departure, Edit, Return } from '../icons';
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
  const [selectedImage, setSelectedImage] = useState(null);

  const handleCardClick = (image: any) => {
    setSelectedImage(image);
  };

  const closeModal = () => {
    setSelectedImage(null);
  };
  useEffect(() => {
    const storedRole = localStorage.getItem('role');
    setRole(storedRole || 'agency');
    getOfferById(offerId);
  }, []);

  return (
    <Dialog>
      <div className="rounded-2xl border border-[#F2F4F7]	bg-[#FCFCFD]">
        <div className="flex items-center justify-between border-b	border-[#F2F4F7] px-6 py-3">
          <div>
            {' '}
            {offer?.name ?? ''}
          </div>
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

        <div className="px-6 pb-6 pt-8">
          <div className="mb-4 w-full space-y-4">
            <p className="text-base font-medium text-[#1A1A1E]">Offer name</p>
            <hr className="w-full bg-[#F2F4F7]" />
            <div className="w-full min-w-[100px] lg:w-1/4">
              <OfferInfoCard title="Offer name" message={offer?.name ?? ''} />
            </div>
          </div>
          {role === 'admin'
            ? (
                <div className="mb-4 w-full space-y-4">
                  <p className="text-[16px] font-medium">Agency</p>
                  <hr className="w-full bg-[#F2F4F7]" />
                  <div className="w-full min-w-[100px] lg:w-1/4">
                    <OfferInfoCard title="Agency name" message={offer?.agency?.agencyName ?? ''} />
                  </div>
                </div>
              )
            : null}

          <div className="mb-4 w-full space-y-4">
            <p className="text-[16px] font-medium">Category</p>
            <hr className="w-full bg-[#F2F4F7]" />
            <div className="w-full min-w-[100px] lg:w-1/4">
              <OfferInfoCard title="Category" message={offer?.category?.nameEn ?? ''} />
            </div>
          </div>
          <div className="mb-4 w-full space-y-4">
            <p className="text-[16px] font-medium">Offer Price</p>
            <hr className="w-full bg-[#F2F4F7]" />
            <div className="flex w-full flex-col items-center justify-start gap-4 lg:flex-row">
              <div className="w-full lg:w-1/4">
                <OfferInfoCard
                  title="Offer price for adult"
                  message={`${offer?.price.adult}$`}
                />
              </div>
              <div className="w-full lg:w-1/4">
                <OfferInfoCard
                  title="Offer price for children"
                  message={`${offer?.price.children}$`}
                />
              </div>
              <div className="w-full lg:w-1/4">
                <OfferInfoCard
                  title="Offer price for infant"
                  message={`${offer?.price.infant}$`}
                />
              </div>
            </div>
          </div>

          <div className="mb-4 w-full space-y-4">
            <p className="text-[16px] font-medium">Travel destination</p>
            <hr className="w-full bg-[#F2F4F7]" />
            <div className="flex w-full flex-col items-center justify-start gap-4 lg:flex-row">
              <div className="w-full lg:w-1/4">
                <OfferInfoCard
                  title="From where"
                  message={offer?.from ?? ''}
                />
              </div>
              <div className="w-full lg:w-1/4">
                <OfferInfoCard title="To where" message={offer?.to ?? ''} />
              </div>
            </div>
          </div>

          <div className="mb-4 w-full space-y-4">
            <p className="text-[16px] font-medium">Travel date</p>
            <hr className="w-full bg-[#F2F4F7]" />
            <div className="flex w-full flex-col items-center justify-start gap-4 lg:flex-row">
              <div className="w-full lg:w-1/4">
                <OfferInfoCard
                  title="Start date"
                  message={dateWithMonthFormatter(
                    (offer?.startDate
                      ?? new Date().toString()) as unknown as Date,
                  )}
                />
              </div>
              <div className="w-full lg:w-1/4">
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

          <div className="mb-4 w-full space-y-4">
            <p className="text-[16px] font-medium">Images</p>
            <hr className="w-full bg-[#F2F4F7]" />
            <div className="flex w-full flex-row flex-wrap items-center justify-start gap-4">
              {offer?.images.map((image: any, i) => (
                <div
                  key={i}
                  onClick={() => handleCardClick(image)}
                  className="text-dark flex size-[88px] cursor-pointer items-center justify-center rounded-[10px] border border-solid border-[#E4E7EC] bg-[#F9FAFB]"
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

              <Dialog open={!!selectedImage} onOpenChange={closeModal}>
                <DialogPortal>
                  <DialogContent className="bg-white">
                    {selectedImage && (
                      <div className="flex items-center justify-center">
                        <Image
                          src={selectedImage}
                          alt="Selected Image"
                          width={700}
                          height={700}
                          unoptimized
                          className="object-cover"
                        />
                      </div>
                    )}
                  </DialogContent>
                </DialogPortal>
              </Dialog>
              {/* <div */}
              {/*  className="flex size-[88px] items-center justify-center rounded-[10px] border  border-solid border-[#E4E7EC]" */}
              {/* > */}
              {/*  {offer?.images.length} */}
              {/* </div> */}
            </div>
          </div>

          <div className="mb-4 w-full space-y-4">
            <p className="text-base font-medium text-[#1A1A1E]">Package type</p>
            <hr className="w-full bg-[#F2F4F7]" />
            <div className="w-full min-w-[100px] lg:w-1/4">
              <OfferInfoCard title="package" message="Full package" />
            </div>
          </div>

          <div>
            <div
              className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
            >
              Hotel
            </div>

            {/* <div */}
            {/*  className="mb-5 flex w-1/2 items-center space-x-2 rounded-md border border-[#DEEBED] bg-[#F9FAFB] p-3 text-sm font-normal" */}
            {/* > */}
            {/*  <Checkbox name="withoutHotel" disabled checked /> */}
            {/*  <Label className="text-sm font-normal text-[#344054]"> */}
            {/*    This package will be without hotel */}
            {/*  </Label> */}
            {/* </div> */}

            <div className="mb-4 w-full lg:w-1/2">
              <OfferInfoCard title="Hotel name" message="Hilton hotel" />
            </div>
            <div className="w-full lg:w-1/2">
              <OfferInfoCard title="Type of room" message="Room type" />
            </div>
          </div>

          <div>
            <div
              className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium leading-6 text-[#1A1A1E]"
            >
              Flight
            </div>

            {/* <div */}
            {/*  className="mb-5 flex w-full items-center space-x-2 rounded-md border border-[#DEEBED] bg-[#F9FAFB] p-3 text-sm font-normal lg:w-1/2" */}
            {/* > */}
            {/*  <Checkbox name="withoutHotel" disabled checked /> */}
            {/*  <Label className="text-sm font-normal text-[#344054]"> */}
            {/*    when you choose this, your travel package will be without airplane ticket */}
            {/*  </Label> */}
            {/* </div> */}

            <div className="mb-3 flex w-full items-center	gap-2 rounded-lg bg-[#F9FAFB] p-3 lg:w-1/2">
              <Departure />
              <div className="text-2xl font-semibold	text-[#497D83]	 ">
                Departure
              </div>
            </div>

            <div className="w-full">
              <div className="flex w-full flex-col items-center justify-start gap-4 lg:flex-row ">
                <div className="w-full lg:w-1/5">
                  <OfferInfoCard title="Airline company" message="Airline compay name" />
                </div>

                <div className="w-full lg:w-[14%]">
                  <OfferInfoCard title="Flight type" message="Econom" />
                </div>
                <div className="w-full lg:w-[14%]">
                  <OfferInfoCard title="Luggage kq" message="KQ" />
                </div>
              </div>
            </div>

            <div className="mb-3 mt-6	text-lg font-medium leading-6 text-black">
              From where
            </div>

            <div className="w-full">
              <div className="flex w-full flex-col items-center justify-start gap-4 lg:flex-row">
                <div className="w-full lg:w-1/5">
                  <OfferInfoCard title="Destination" message="choose destination" />
                </div>
                <div className="w-full lg:w-1/5">
                  <OfferInfoCard title="Date" message="2024/12/12" />
                </div>
                <div className="w-full lg:w-[8%]">
                  <OfferInfoCard title="Hours" message="12:30" />
                </div>
              </div>
            </div>

            <div className="mb-3 mt-6	text-lg font-medium leading-6 text-black">
              To where
            </div>

            <div className="w-full">
              <div className="flex w-full flex-col items-center justify-start gap-4 lg:flex-row">
                <div className="w-full lg:w-1/5">
                  <OfferInfoCard title="Destination" message="choose destination" />
                </div>
                <div className="w-full lg:w-1/5">
                  <OfferInfoCard title="Date" message="2024/12/12" />
                </div>
                <div className="w-full lg:w-[8%]">
                  <OfferInfoCard title="Hours" message="12:30" />
                </div>
              </div>
            </div>

            <div className="mb-3 mt-6 flex	items-center gap-2 rounded-lg bg-[#F9FAFB] p-3">
              <Return />
              <div className="text-2xl font-semibold	text-[#497D83]	 ">
                Return
              </div>
            </div>

            <div className="w-full">
              <div className="flex w-full flex-col items-center justify-start gap-4 lg:flex-row">
                <div className="w-full lg:w-1/5">
                  <OfferInfoCard title="Airline company" message="Airline compay name" />
                </div>

                <div className="w-full lg:w-[14%]">
                  <OfferInfoCard title="Flight type" message="Econom" />
                </div>
                <div className="w-full lg:w-[14%]">
                  <OfferInfoCard title="Luggage kq" message="KQ" />
                </div>
              </div>
            </div>
            <div className="mb-3 mt-6	text-lg font-medium leading-6 text-black">
              From where
            </div>

            <div className="w-full">
              <div className="flex w-full flex-col items-center justify-start gap-4 lg:flex-row">
                <div className="w-full lg:w-1/5">
                  <OfferInfoCard title="Destination" message="choose destination" />
                </div>
                <div className="w-full lg:w-1/5">
                  <OfferInfoCard title="Date" message="2024/12/12" />
                </div>
                <div className="w-full lg:w-[8%]">
                  <OfferInfoCard title="Hours" message="12:30" />
                </div>
              </div>
            </div>

            <div className="mb-3 mt-6	text-lg font-medium leading-6 text-black">
              To where
            </div>

            <div className="w-full">
              <div className="flex w-full flex-col items-center justify-start gap-4 lg:flex-row">
                <div className="w-full lg:w-1/5">
                  <OfferInfoCard title="Destination" message="choose destination" />
                </div>
                <div className="w-full lg:w-1/5">
                  <OfferInfoCard title="Date" message="2024/12/12" />
                </div>
                <div className="w-full lg:w-[8%]">
                  <OfferInfoCard title="Hours" message="12:30" />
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
