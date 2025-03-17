"use client";

import React from "react";
import { motion } from "framer-motion";

interface OfferData {
  name: string;
  score: number;
}

const offers: OfferData[] = [
  { name: "Italy package", score: 28 },
  { name: "Dubai package", score: 40 },
  { name: "Italy package", score: 22 },
  { name: "Dubai package", score: 34 },
];

export function TopOffers() {
  const maxScore = Math.max(...offers.map((offer) => offer.score));

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm h-full border border-[#E4E7EC]">
      <h2 className="text-xl font-semibold mb-2">Top offers</h2>
      <p className="text-gray-500 text-sm mb-8">
        Here is an indicator of the rings considered for the top countries
      </p>

      <div className="space-y-6">
        {offers.map((offer, index) => (
          <div key={index} className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-700 font-medium">{offer.name}</span>
              <span className="font-semibold text-gray-900">{offer.score}</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(offer.score / maxScore) * 100}%` }}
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
