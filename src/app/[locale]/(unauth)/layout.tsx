// import Link from 'next/link';
// import { useTranslations } from 'next-intl';
import { unstable_setRequestLocale } from "next-intl/server";

export default function Layout(props: {
	children: React.ReactNode;
	params: { locale: string };
}) {
	unstable_setRequestLocale(props.params.locale);
	// const t = useTranslations('RootLayout');

	return (
		<>
			<div className='py-5 text-xl [&_p]:my-6'>{props.children}</div>
		</>
	);
}
