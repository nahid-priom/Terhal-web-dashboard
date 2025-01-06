'use client';

import Image from 'next/image';
import Link from 'next/link';

export default function LandingWrap({ locale }: { locale: string }) {
  const HERO_IMAGE = '/images/hero.svg';
  const Android_Icon = '/images/google-play.png';
  const Ios_Icon = '/images/apple-store.png';

  return (
    <>
      <div className="bg-gradient-to-b from-[#DDEDF0] to-[#FFFFFF]">
        <div className="container mx-auto py-20">
          <div className="flex items-center">
            <div className="w-1/2">
              <div className="flex w-[85%]">
                <div className="text-[72px] font-extrabold text-[#353535]">
                  Lets Make Your Best
                  <span className="text-[72px] font-extrabold text-[#5E9EA6]"> Trip Tour</span>
                </div>

              </div>

              <div className="text-sm text-[#888888]">
                Create your own customized offer and design a unique tour package by using the hotel and flight
                information we provide.
                Let us help you bring your travel ideas to life with ease!
              </div>
            </div>
            <div className="w-1/2">
              <div>
                <img src={HERO_IMAGE} alt="hero image" className="w-full" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto hidden py-20">
        <div className="mb-4 flex items-center justify-between">
          <div className="  text-3xl font-bold">Best Offer For You</div>
          <div className="  text-sm hover:cursor-pointer">See More</div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="w-full bg-red-50">01</div>
          <div className="w-full bg-red-50">02</div>
          <div className="w-full bg-red-50">03</div>
        </div>
      </div>

      <div className="w-full bg-[#E0F2F0] py-20">
        <div className="container mx-auto">
          <div className=" text-center text-3xl font-bold text-[353535]">
            Join us in App
          </div>

          <div className="mx-auto my-5 w-[70%] text-center text-base text-[#888888]">
            Lorem ipsum dolor sit amet consectetur. Mattis morbi amet proin nunc in elementum aenean rhoncus.Lorem ipsum dolor sit amet consectetur. Mattis morbi amet proin nunc in elementum aenean rhoncus.Lorem ipsum dolor sit amet consectetur.
          </div>

          <div className="flex items-center justify-center gap-3 ">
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
          <div className="flex pb-5">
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

              <ul>
                <li></li>
                <li></li>
                <li></li>
              </ul>

              <div>
                <div></div>
                <div></div>
                <div></div>
                <div></div>
              </div>
            </div>
            <div className=" flex w-1/2 flex-col items-end ">
              <div className=" w-1/3">
                <div className="flex justify-between  gap-4">
                  <div>
                    <div className="mb-5 text-base text-black">
                      Support
                    </div>

                    <ul>
                      <li className="text-sm text-black">Contact Us</li>
                      <li className="text-sm text-black">Privacy Policy</li>
                      <li className="text-sm text-black">Terms of service</li>
                    </ul>
                  </div>

                  <div>
                    <div className="mb-5 text-base text-black">
                      Company
                    </div>

                    <ul>
                      <li className="text-sm text-black">Features</li>
                      <li className="text-sm text-black">Why Terhal</li>
                      <li className="text-sm text-black">Blog</li>
                    </ul>
                  </div>
                </div>

                <div className="mt-3 w-full rounded-xl bg-[#5E9EA6] p-2 text-center text-sm text-white">
                  Try Terhal As Agency
                </div>
              </div>
            </div>
          </div>
          <div className="texxt-center  border-t border-[#EDEDED] p-2 text-center text-sm text-[#888888]">
            Terhal All rights reserved.
          </div>
        </div>
      </footer>
    </>
  );
}
