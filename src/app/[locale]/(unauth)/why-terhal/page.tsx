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

const WhyTerhal = (props: { params: { locale: string } }) => {
  unstable_setRequestLocale(props.params.locale);
  // const t = useTranslations('About');

  return (
    <div className="container mx-auto block w-full">
      <div className="my-10 rounded-lg bg-[#F6F6F6] p-10 text-[#5D5D5D]">
        {props.params.locale === 'en' && (
          <div>
            <h1>Why Terhal :</h1>

            <ul className="list-inside list-disc">
              <li>
                Terhal is your one-stop platform for discovering and customizing offers from trusted
                agencies.
                Whether you’re looking for a quick solution or a tailored deal, Terhal connects you with
                the best
                options. Here’s why users love us:
              </li>
              <li>
                Wide Range of Offers: Access hundreds of pre-designed offers from top agencies.
              </li>
              <li>
                Customization: Request personalized offers that fit your unique needs.
              </li>
              <li>
                User-Friendly: Simple, intuitive, and designed with you in mind.
              </li>
              <li>
                Trusted Agencies: We partner only with reliable and verified providers.
              </li>
              <li>
                Seamless Experience: From discovery to delivery, Terhal makes it easy.
              </li>
            </ul>

          </div>
        )}

        {props.params.locale === 'ar' && (
          <div>
            <h1>لماذا ترحال؟</h1>

            <ul className="list-inside list-disc">
              <li>
                ترحال هو منصتك الشاملة لاكتشاف وتخصيص العروض من الوكالات الموثوقة. سواء كنت تبحث عن حل
                سريع أو عرض
                مخصص، ترحال يوصلك بأفضل الخيارات. إليك لماذا يحب المستخدمون ترحال:

              </li>
              <li>
                مجموعة واسعة من العروض: تصفح مئات العروض الجاهزة من أفضل الوكالات.

              </li>
              <li>
                التخصيص: اطلب عروضًا مخصصة تناسب احتياجاتك الفريدة.

              </li>

              <li>
                سهولة الاستخدام: واجهة بسيطة وبديهية مصممة لك.

              </li>
              <li>
                وكالات موثوقة: نتعاون فقط مع مزودين موثوقين ومتحقق منهم.

              </li>
              <li>
                تجربة سلسة: من الاكتشاف إلى التسليم، ترحال يجعل العملية سهلة.

              </li>
            </ul>

          </div>
        )}
      </div>
    </div>
  );
};

export default WhyTerhal;
