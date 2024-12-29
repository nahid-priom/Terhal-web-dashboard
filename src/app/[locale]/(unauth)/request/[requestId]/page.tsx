import React from 'react';

import RequestDetails from '@/components/unauth/common/RequestDetails';

export default async function RequestDetailPage({
  params: { requestId, locale },
}: {
  params: { requestId: string; locale: string };
}) {
  console.log(requestId);
  // const offers = new Offers(publicAxiosInstance);
  //
  // try {
  //   const resp = await offers.getDetail(requestId);
  //   const data = extractData(resp);
  //   return <RequestDetails request={data} locale={locale} />;
  // }
  // catch (error: any) {
  //   console.error('Error fetching request details:', error);
  //   return (
  //     <div>
  //       Error loading request details. Please try again later.
  //     </div>
  //   );
  // }
  return (
    <div>
      <RequestDetails request="" locale={locale} />
    </div>
  );
}
