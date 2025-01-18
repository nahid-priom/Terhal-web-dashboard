// import Link from 'next/link';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { unstable_setRequestLocale } from 'next-intl/server';

import { Button } from '@/components/common/button';
import LanguageSwitcher from '@/components/common/languageSwitcher';

export default function Layout(props: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  unstable_setRequestLocale(props.params.locale);
  const t = useTranslations('translations');

  return (
    <div>
      <div className="relative px-5 text-xl lg:px-0 [&_p]:my-6">
        <div
          className="border-b-solid sticky top-0 z-30  h-[73px]  border-b border-b-[#E4E7EC] bg-white"
        >
          <div className="container mx-auto flex size-full items-center justify-between">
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
                    {t('rootLayout.sign_in_link')}
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
        <div>{props.children}</div>
      </div>
    </div>
  );
}
