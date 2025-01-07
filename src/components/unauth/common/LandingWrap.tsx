'use client';

import { InstagramIcon, LinkedinIcon, MailIcon, PhoneIcon, PinIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';

import { useOffers } from '@/components/hooks/offers/useOffers';
import OfferCard from '@/components/unauth/common/OfferCard';

export default function LandingWrap({ locale }: { locale: string }) {
  const HERO_IMAGE = '/images/hero.svg';
  const Android_Icon = '/images/google-play.png';
  const Ios_Icon = '/images/apple-store.png';
  const { offers, getOffers, loading } = useOffers();
  const l = useTranslations('Landing');

  const topOffers = offers.slice(0, 4);

  useEffect(() => {
    getOffers({ page: 1, take: 4 });
  }, []);
  return (
    <>
      <div className="bg-gradient-to-b from-[#DDEDF0] to-[#FFFFFF]">
        <div className="container mx-auto px-5 py-20 lg:px-0">
          <div className="flex flex-col items-center lg:flex-row">
            <div className="w-full  lg:w-1/2">
              <div className="flex w-[85%] rtl:w-[75%]">
                <div className="text-4xl font-extrabold	 leading-none text-[#353535] lg:text-[72px]">
                  {l('titleLine1')}
                  <span className="text-4xl  font-extrabold	leading-none text-[#5E9EA6] lg:text-[72px]">
                    {' '}
                    {l('titleLine2')}
                  </span>
                </div>
              </div>

              <div className="mt-4 text-sm text-[#888888]">
                {l('description')}
              </div>
            </div>
            <div className="w-full  lg:w-1/2">
              <div>
                <img src={HERO_IMAGE} alt="hero image" className="w-full" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="offer-section relative overflow-hidden">
        <div className="container mx-auto px-5 py-20 lg:px-0">
          <div className="mb-4 flex items-center justify-between">
            <div className="text-3xl font-bold">{l('bestOffer')}</div>
            <div className="text-sm hover:cursor-pointer">
              <Link href={`${locale}/offers`}>
                {l('seeMore')}
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row">
            {loading
              ? (
                  Array.from({ length: 4 }).map((_, idx) => (
                    <div
                      key={`offer-skeleton-${idx}`}
                      className="h-[504px] w-full rounded-xl bg-gray-200"
                    />
                  ))
                )
              : (
                  topOffers.map(offer => (
                    <OfferCard key={offer.id} offer={offer} locale={locale} />
                  ))
                )}
          </div>
        </div>
      </div>
      <div className="w-full bg-[#E0F2F0] py-20">
        <div className="container mx-auto">
          <div className="text-center text-3xl font-bold text-[#353535]">
            {l('joinUs')}
          </div>

          <div className="mx-auto my-5 w-[70%] text-center text-base text-[#888888]">
            Lorem ipsum dolor sit amet consectetur. Mattis morbi amet proin nunc in elementum aenean rhoncus.
          </div>

          <div className="flex flex-col items-center justify-center gap-3 lg:flex-row ">
            <div className="w-[220px]">
              <img src={Android_Icon} alt="android icon" className="w-full" />
            </div>
            <div className="w-[220px]">
              <img src={Ios_Icon} alt="ios icon" className="w-full" />
            </div>
          </div>
        </div>
      </div>

      <footer>
        <div className="container mx-auto pt-20">
          <div className="flex flex-col px-5 pb-5 lg:flex-row lg:px-0">
            <div className="w-1/2">
              <Link href={`/${locale}`}>
                <Image
                  src="/images/logo.svg"
                  width={200}
                  height={100}
                  alt="terhal-website"
                  className="object-cover"
                />
              </Link>

              <div className=" mt-5 flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <MailIcon />
                  <span className="text-sm text-black ">
                    emailexample@gmail.com
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <PhoneIcon />
                  <span className="text-sm text-black ">
                    +965 555 55555
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <PinIcon />
                  <span className="text-sm text-black ">
                    {l('country')}
                  </span>
                </div>
              </div>

              <div className="my-3 flex gap-3">
                <div>
                  <InstagramIcon />
                </div>
                <div>
                  <LinkedinIcon />
                </div>
              </div>
            </div>
            <div className="flex w-1/2 flex-col lg:items-end">
              <div className="w-full lg:w-1/3">
                <div className="flex justify-between gap-4">
                  <div>
                    <div className="mb-5 text-base text-black">{l('support.title')}</div>
                    <ul>
                      <li className="mb-3 text-sm text-black">{l('support.contactUs')}</li>
                      <li className="mb-3 text-sm text-black">{l('support.privacyPolicy')}</li>
                      <li className="mb-3 text-sm text-black">{l('support.termsOfService')}</li>
                    </ul>
                  </div>
                  <div>
                    <div className="mb-5 text-base text-black">{l('company.title')}</div>
                    <ul>
                      <li className="mb-3 text-sm text-black">{l('company.features')}</li>
                      <li className="mb-3 text-sm text-black">{l('company.whyTerhal')}</li>
                      <li className="mb-3 text-sm text-black">{l('company.blog')}</li>
                    </ul>
                  </div>
                </div>

                <div className="mt-3 w-full rounded-xl bg-[#5E9EA6] p-2 text-center text-sm text-white">
                  {l('company.tryAsAgency')}
                </div>
              </div>
            </div>
          </div>
          <div className="texxt-center border-t border-[#EDEDED] p-2 text-center text-sm text-[#888888]">
            {l('footer')}
          </div>
        </div>
      </footer>
    </>
  );
}
