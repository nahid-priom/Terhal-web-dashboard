import Offers from "@/apis/offers";
import OfferCard from "@/components/unauth/common/OfferCard";
import { publicAxiosInstance } from "@/libs/axiosInstance";
import { unstable_setRequestLocale } from "next-intl/server";

export async function generateMetadata(props: { params: { locale: string } }) {
	// const t = await getTranslations({
	//   locale: props.params.locale,
	//   namespace: 'Index',
	// });
	// console.log(props.params.locale)

	return {
		title: props.params.locale,
		// title: t('meta_title'),
		// description: t('meta_description'),
	};
}

const Index = async (props: { params: { locale: string } }) => {
	unstable_setRequestLocale(props.params.locale);
	// const t = useTranslations('Index');
	const offers = new Offers(publicAxiosInstance);

	const resp = await offers.getList({ pagination: { page: 1, take: 10 } });
	const data = resp.data.data;

	return (
		<div className='flex gap-4 mt-3 justify-center flex-wrap items-start'>
			{data.map((itm) => (
				<OfferCard offer={itm} />
			))}
		</div>
	);
};

export default Index;
