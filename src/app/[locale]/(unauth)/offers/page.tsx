import { unstable_setRequestLocale } from 'next-intl/server';

import OffersWrap from '@/components/unauth/common/OffersWrap';

const Offers = async (props: { params: Promise<{ locale: string }> }) => {
  unstable_setRequestLocale((await props.params).locale);
  return (
    <div className="container relative mx-auto pb-5">
      <OffersWrap locale={(await props.params).locale} />
    </div>
  );
};

export default Offers;
