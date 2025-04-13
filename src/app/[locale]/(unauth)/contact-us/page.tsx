import { unstable_setRequestLocale } from 'next-intl/server';
import ContactForm from './ContactForm';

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

const ContactUs = (props: { params: { locale: string } }) => {
  unstable_setRequestLocale(props.params.locale);

  return (
    <div className="m-10 rounded-lg bg-[#F6F6F6] p-10 text-[#5D5D5D]">
      {props.params.locale === 'en' && (
        <div>
          <div className="flex flex-col items-center justify-center bg-gray-100 p-5 font-sans">
            <h1 className="mb-5 text-2xl font-bold text-gray-800">Contact Us</h1>
            <p className="text-center leading-relaxed text-gray-600 mb-8">
              For any suggestions, feedback, or issues, please feel free to reach out via the form below:
            </p>
            <ContactForm locale={props.params.locale} />

          </div>
        </div>
      )}

      {props.params.locale === 'ar' && (
        <div>
          <div className="flex flex-col items-center justify-center bg-gray-100 p-5 font-sans">
            <h1 className="mb-5 text-2xl font-bold text-gray-800">اتصل بنا</h1>
            <p className="text-center leading-relaxed text-gray-600 mb-8">
              لأي اقتراحات أو تعليقات أو مشكلات، فلا تتردد في التواصل معنا عبر النموذج أدناه:
            </p>
            <ContactForm locale={props.params.locale} />

          </div>
        </div>
      )}
    </div>
  );
};

export default ContactUs;
