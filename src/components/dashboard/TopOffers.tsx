"use client";

import React from "react";
import { motion } from "framer-motion";
import { useTopViewedOffers } from "../hooks/statistics/useTopViewedOffers";

interface OfferData {
  offerId: string;
  offerName: string;
  viewCount: number;
}

export function TopOffers() {
  const { topViewedOffers } = useTopViewedOffers();

  const maxScore = topViewedOffers?.length
    ? Math.max(...topViewedOffers.map((offer: OfferData) => offer?.viewCount))
    : 0;

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm h-full border border-[#E4E7EC]">
      <h2 className="text-xl font-semibold mb-2">Top offers</h2>
      <p className="text-gray-500 text-sm mb-8">
        Here is an indicator of the rings considered for the top countries
      </p>

      <div className="space-y-6">
        {topViewedOffers?.map((offer: OfferData, index: number) => (
          <div key={index} className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-700 font-medium">
                {offer.offerName}
              </span>
              <span className="font-semibold text-gray-900">
                {offer.viewCount}
              </span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(offer.viewCount / maxScore) * 100}%` }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                className="h-full bg-teal-500 rounded-full"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
