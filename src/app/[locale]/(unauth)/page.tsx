import OffersWrap from "@/components/unauth/common/OffersWrap";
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

	return (
		<div className=''>
			<OffersWrap />
		</div>
	);
};

export default Index;
