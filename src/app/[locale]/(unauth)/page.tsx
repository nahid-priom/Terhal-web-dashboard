import { unstable_setRequestLocale } from 'next-intl/server';

import LandingWrap from '@/components/unauth/common/LandingWrap';

const Index = async (props: { params: Promise<{ locale: string }> }) => {
  unstable_setRequestLocale((await props.params).locale);
  return (
    <div className="relative">
      <LandingWrap locale={(await props.params).locale} />
    </div>
  );
};

export default Index;
