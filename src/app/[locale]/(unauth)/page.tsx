import { unstable_setRequestLocale } from 'next-intl/server';

import LandingWrap from '@/components/unauth/common/LandingWrap';

export async function generateMetadata(props: { params: { locale: string } }) {
  // const t = await getTranslations({
  //   locale: props.params.locale,
  //   namespace: 'Index',
  // });
  console.log(props.params.locale);
  return {
    title: 'Terhal',
    // title: props.params.locale,
    // title: t('meta_title'),
    // description: t('meta_description'),
  };
}

const Index = async (props: { params: { locale: string } }) => {
  unstable_setRequestLocale(props.params.locale);
  return (
    <div className="relative">
      <LandingWrap locale={props.params.locale} />
      {/* <OffersWrap locale={props.params.locale} /> */}
    </div>
  );
};

export default Index;
