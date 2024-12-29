import { unstable_setRequestLocale } from 'next-intl/server';
import React from 'react';

import RequestDetail from '@/components/unauth/common/RequestDetail';

const Request = (props: { params: { locale: string } }) => {
  unstable_setRequestLocale(props.params.locale);
  return (
    <div>
      <RequestDetail locale={props.params.locale} />
    </div>
  );
};

export default Request;
