import { unstable_setRequestLocale } from 'next-intl/server';

export async function generateMetadata(props: { params: { locale: string } }) {
  // const t = await getTranslations({
  //   locale: props.params.locale,
  //   namespace: 'About',
  // });
  console.log(props.params.locale);

  return {
    title: 'Terhal',
    // title: props.params.locale,
    // title: t('meta_title'),
    // description: t('meta_description'),
  };
}

const PrivacyPolicy = (props: { params: { locale: string } }) => {
  unstable_setRequestLocale(props.params.locale);
  return (
    <div className="m-10 rounded-lg bg-[#F6F6F6] p-10 text-[#5D5D5D]">
      {props.params.locale === 'en' && (
        <div>
          <div className="flex  flex-col items-center justify-center bg-gray-100 p-5 font-sans">
            <h1 className="mb-5 text-2xl font-bold text-gray-800">Contact Us</h1>
            <p className=" text-center leading-relaxed text-gray-600">
              For any suggestions, feedback, or issues, please feel free to reach out via the email below:
            </p>
            <a
              href="mailto:theterhalapp@gmail.com"
              className="mt-4 font-semibold text-blue-500 hover:underline"
            >
              theterhalapp@gmail.com
            </a>
          </div>
        </div>
      )}

      {props.params.locale === 'ar' && (
        <div>
          <div className="flex  flex-col items-center justify-center bg-gray-100 p-5 font-sans">
            <h1 className="mb-5 text-2xl font-bold text-gray-800">سياسة الخصوصية</h1>
            <p className=" text-center leading-relaxed text-gray-600">
              لأي اقتراحات أو تعليقات أو مشكلات، فلا تتردد في التواصل معنا عبر البريد الإلكتروني أدناه:
            </p>
            <a
              href="mailto:theterhalapp@gmail.com"
              className="mt-4 font-semibold text-blue-500 hover:underline"
            >
              theterhalapp@gmail.com
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

export default PrivacyPolicy;
