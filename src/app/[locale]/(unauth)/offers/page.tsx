import { unstable_setRequestLocale } from 'next-intl/server';

import OffersWrap from '@/components/unauth/common/OffersWrap';

const Offers = async (props: { params: { locale: string } }) => {
  unstable_setRequestLocale(props.params.locale);
  return (
    <div className="container relative mx-auto pb-5">
      <OffersWrap locale={props.params.locale} />
    </div>
  );
};

export default Offers;
