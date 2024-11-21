// import Link from 'next/link';
// import { useTranslations } from 'next-intl';
import { Button } from "@/components/common/button";
import { unstable_setRequestLocale } from "next-intl/server";
import Image from "next/image";
import Link from "next/link";

export default function Layout(props: {
	children: React.ReactNode;
	params: { locale: string };
}) {
	unstable_setRequestLocale(props.params.locale);
	// const t = useTranslations('RootLayout');

	return (
		<>
			<div className=' text-xl [&_p]:my-6'>
				<div className='flex sticky top-0 justify-between items-center px-3 h-[73px] border-b-[1px] border-b-solid border-b-[#E4E7EC] bg-white z-30'>
					<div className='flex justify-start items-center'>
						<Image
							src={"/images/logo.svg"}
							width={200}
							height={100}
							alt='terhal-website'
							className='object-cover'
						/>
					</div>
					<div className='flex justify-between items-center gap-3'>
						<div className='rounded-md border-[1px] border-solid border-[#E4E7EC] w-fit h-10 flex justify-center items-center'>
							<Button>Sign up</Button>
						</div>
						<div className='rounded-md border-[1px] border-solid border-[#E4E7EC] bg-7cb-500 text-white w-fit h-10 flex justify-center items-center'>
							<Link href={"/ar/sign-in"}>
								<Button>Sign in</Button>
							</Link>
						</div>
					</div>
				</div>
				<div className='my-3'>{props.children}</div>
			</div>
		</>
	);
}
