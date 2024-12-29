// import Link from 'next/link';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { unstable_setRequestLocale } from 'next-intl/server';

import { Button } from '@/components/common/button';
import LanguageSwitcher from '@/components/common/languageSwitcher';
import { Heart, Message, Profile, SearchStatus, Send } from '@/components/icons';

export default function Layout(props: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  unstable_setRequestLocale(props.params.locale);
  const t = useTranslations('RootLayout');

  return (
    <div>
      <div className="relative text-xl [&_p]:my-6">
        <div
          className="border-b-solid sticky top-0 z-30 flex h-[73px] items-center justify-between border-b border-b-[#E4E7EC] bg-white px-3"
        >
          <div className="flex items-center justify-start">
            <Link href={`/${props.params.locale}`}>
              <Image
                src="/images/logo.svg"
                width={200}
                height={100}
                alt="terhal-website"
                className="object-cover"
              />
            </Link>
          </div>
          <div className="flex items-center justify-between gap-3">
            <LanguageSwitcher locale={props.params.locale} />

            <div
              className="hidden h-10 w-fit items-center justify-center rounded-md border border-solid border-[#E4E7EC]"
            >
              <Button>Sign up</Button>
            </div>
            <div
              className="flex h-10 w-fit items-center justify-center rounded-md border border-solid border-[#E4E7EC] bg-7cb-500 text-white"
            >
              <Link href={`/${props.params.locale}/sign-in`}>
                <Button>
                  {t('sign_in_link')}
                </Button>
              </Link>
            </div>
          </div>
        </div>
        <div className="pb-[90px]">{props.children}</div>

        <div className="fixed inset-x-0 bottom-0 z-20   flex w-full items-center justify-center  bg-white">
          <div
            className=" flex grid w-full grid-cols-5   border border-[#F6F6F6]  bg-white p-4 shadow-[-3px_6px_12px_0px_rgba(0,0,0,0.05)] "
          >
            <div className="flex flex-col items-center justify-center gap-2 hover:cursor-pointer">
              <SearchStatus />
              <div className="text-xxs font-normal text-[#888888]">
                Explore
              </div>
            </div>
            <div className="flex flex-col items-center justify-center gap-2 hover:cursor-pointer">
              <Heart />
              <div className="text-xxs font-normal text-[#888888]">
                Wishlists
              </div>
            </div>
            <Link href={`/${props.params.locale}/request`}>
              <div className="flex flex-col items-center justify-center gap-2 hover:cursor-pointer">
                <Send />
                <div className="text-xxs font-normal text-[#888888]">
                  Request
                </div>
              </div>
            </Link>

            <div className="flex flex-col items-center justify-center gap-2 hover:cursor-pointer">
              <Message />
              <div className="text-xxs font-normal text-[#888888]">
                Messages
              </div>
            </div>
            <div className="flex flex-col items-center justify-center gap-2 hover:cursor-pointer">
              <Profile />
              <div className="text-xxs font-normal text-[#888888]">
                Profile
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
