"use client";
import React, {useEffect, useRef, useState} from "react";
import OfferCard from "./OfferCard";
import CategoryCard from "./CategoryCard";
import {useOffers} from "@/components/hooks/offers/useOffers";
// import { publicAxiosInstance } from "@/libs/axiosInstance";

const categoryList = [
	{ name: "beach", image: "/images/beach.svg", link: "/ar" },
	{ name: "nature", image: "/images/nature.svg", link: "/ar" },
	{ name: "culture", image: "/images/culture.svg", link: "/ar" },
];

export default function OffersWrap() {

	const { offers, getOffers, meta } = useOffers();
	const observerRef = useRef<HTMLDivElement | null>(null);
	const [name, setName] = useState("");

	useEffect(() => {
		getOffers({ page: meta.page, take: meta.take,infinite:meta.page!==1 });
	}, []);
	useEffect(() => {
		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry && entry.isIntersecting && meta.hasNextPage) {
					getOffers({ page: meta.page + 1, take: meta.take ,infinite:true});
				}
			},
			{
				root: null,
				rootMargin: "0px",
				threshold: 1.0, // Single number is valid
			} as IntersectionObserverInit // Explicit cast to ensure correct type
		);

		if (observerRef.current) {
			observer.observe(observerRef.current);
		}

		return () => {
			if (observerRef.current) observer.unobserve(observerRef.current);
		};
	}, [meta.hasNextPage, meta.page]);


	return (
		<div className=''>
			<div className='my-3 flex justify-start lg:mx-10 items-start gap-3'>
				{categoryList.map((cat) => (
					<div key={cat.name} onClick={() => setName(cat.name)}>
						<CategoryCard
							image={cat.image}
							link={cat.link}
							name={cat.name}
							active={name == cat.name}
						/>
					</div>
				))}
			</div>
			<div className='flex gap-4 mt-3 justify-center flex-wrap items-start'>
				{offers.map((itm) => (
					<OfferCard offer={itm} />
				))}
			</div>
			{meta.hasNextPage && (
				<div ref={observerRef} className="w-full h-10 flex justify-center items-center">
					<p>Loading more offers...</p>
				</div>
			)}
		</div>
	);
}
