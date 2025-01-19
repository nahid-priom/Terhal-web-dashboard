import { unstable_setRequestLocale } from 'next-intl/server';

import LandingWrap from '@/components/unauth/common/LandingWrap';

const Index = async (props: { params: { locale: string } }) => {
  unstable_setRequestLocale(props.params.locale);
  return (
    <div className="relative">
      <LandingWrap locale={props.params.locale} />
    </div>
  );
};

export default Index;
