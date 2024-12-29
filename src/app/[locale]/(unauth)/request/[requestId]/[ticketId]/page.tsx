import React from 'react';

import TicketDetail from '@/components/unauth/common/TicketDetail';

export default async function TicketDetailPage({
  params: { ticketId, locale },
}: {
  params: { ticketId: string; locale: string };
}) {
  console.log(ticketId);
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
      <TicketDetail request="" locale={locale} />
    </div>
  );
}
