import React from 'react';
import AirlineDetail from "@/components/unauth/common/AirlineDetial";
export default async function OfferDetailPage({
  params: { airlineId },
}: {
  params: { airlineId: string };
}) {
  return <AirlineDetail airlineId={airlineId} />;
}
