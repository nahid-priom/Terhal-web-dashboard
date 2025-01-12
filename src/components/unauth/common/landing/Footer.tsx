import { InstagramIcon, LinkedinIcon, MailIcon, PhoneIcon, PinIcon } from 'lucide-react';
import Link from 'next/link';

export default function Footer({ locale, l }: { locale: string; l: any }) {
  return (
    <footer>
      <div className="container mx-auto pt-20">
        <div className="flex flex-col px-5 pb-5 lg:flex-row lg:px-0">
          <div className="w-1/2">
            <Link href={`/${locale}`}>
              <img
                src="/images/logo.svg"
                alt="logo"
                className="object-cover"
                width={200}
                height={100}
              />
            </Link>
            <div className="mt-5 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <MailIcon />
                <span className="text-sm text-black">emailexample@gmail.com</span>
              </div>
              <div className="flex items-center gap-2">
                <PhoneIcon />
                <span className="text-sm text-black">+965 555 55555</span>
              </div>
              <div className="flex items-center gap-2">
                <PinIcon />
                <span className="text-sm text-black">{l('country')}</span>
              </div>
            </div>
            <div className="my-3 flex gap-3">
              <InstagramIcon />
              <LinkedinIcon />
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
        <div className="border-t border-[#EDEDED] p-2 text-center text-sm text-[#888888]">
          {l('footer')}
        </div>
      </div>
    </footer>
  );
}
