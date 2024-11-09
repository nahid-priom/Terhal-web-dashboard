import { cn } from "@/libs/utils";
import Image from "next/image";
import Link from "next/link";
import React from "react";

export default function CategoryCard({
	image,
	link,
	name,
	active,
}: {
	image: string;
	name: string;
	link: string;
	active?: boolean;
}) {
	return (
		<Link href={link}>
			<div
				className={cn(
					`rounded-full bg-[#F6F6F6] text-[#5D5D5D] pl-3 pr-6 h-10  flex justify-between items-center gap-3`,
					active && "bg-[#5F9AA5] text-white"
				)}
			>
				<Image
					src={image}
					alt='cat'
					width={100}
					height={100}
					className='rounded-full w-8 h-8 object-contain bg-white'
				/>
				<p className={`font-normal text-[16px] `}>{name}</p>
			</div>
		</Link>
	);
}
