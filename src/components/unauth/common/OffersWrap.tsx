"use client";
import { IOfferDetail } from "@/apis/offers";
import React, { useState } from "react";
import OfferCard from "./OfferCard";
import CategoryCard from "./CategoryCard";
// import { publicAxiosInstance } from "@/libs/axiosInstance";

const categoryList = [
	{ name: "beach", image: "/images/beach.svg", link: "/ar" },
	{ name: "nature", image: "/images/nature.svg", link: "/ar" },
	{ name: "culture", image: "/images/culture.svg", link: "/ar" },
];

export default function OffersWrap({
	offerList,
}: {
	offerList: IOfferDetail[];
}) {
	const [name, setName] = useState("");

	const [offersList, _] = useState(offerList);

	// const refreshList = async () => {
	// 	const offersService = new Offers(publicAxiosInstance);
	// 	try {
	// 		const resp = await offersService.getList({
	// 			pagination: { page: 1, take: 10 },
	// 			filters: [
	// 				{
	// 					field: "category",
	// 					operation: "equal",
	// 					value: name,
	// 				},
	// 			],
	// 		});
	// 		setOfferList(resp.data.data);
	// 	} catch (error) {
	// 		console.error(error);
	// 	}
	// };

	// useEffect(() => {
	// 	refreshList();
	// }, [name]);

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
				{offersList.map((itm) => (
					<OfferCard offer={itm} />
				))}
			</div>
		</div>
	);
}
