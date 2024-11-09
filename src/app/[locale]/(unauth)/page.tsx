import Offers from "@/apis/offers";
import OffersWrap from "@/components/unauth/common/OffersWrap";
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
		<div className=''>
			<OffersWrap offerList={data} />
		</div>
	);
};

export default Index;
