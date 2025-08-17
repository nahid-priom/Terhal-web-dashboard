import { unstable_setRequestLocale } from 'next-intl/server';

export async function generateMetadata(props: { params: Promise<{ locale: string }> }) {
  const params = await props.params;

  const {
    locale
  } = params;

  console.log(locale);
  return {
    title: 'Terhal',
  };
}

const Features = async (props: { params: Promise<{ locale: 'en' | 'ar' }> }) => {
  const params = await props.params;

  const {
    locale
  } = params;

  unstable_setRequestLocale(locale);

  const policies: Record<'en' | 'ar', {
    title: string;
    sections: { heading: string; list?: string[] }[];
  }> = {
    en: {
      title: 'Features',
      sections: [
        {
          heading: 'Terhal is packed with features designed to make your experience seamless and rewarding:',
          list: [
            'Offer Marketplace: Browse a variety of pre-designed offers from trusted agencies.',
            'Custom Request: Need something specific? Request a tailored offer in just a few clicks.',
            'Easy Comparison: Compare offers to find the best fit.',
            'Secure Transactions: Enjoy a safe and reliable process from start to finish.',
            'Real-Time Updates: Stay informed with instant notifications about your requests.',
            'User Reviews: Read feedback from other users to make informed decisions.',
          ],
        },
      ],
    },
    ar: {
      title: 'ميزات ترحال',
      sections: [
        {
          heading: 'ترحال مليء بالميزات المصممة لجعل تجربتك سلسة ومفيدة:\n',
          list: [
            'سوق العروض: تصفح مجموعة متنوعة من العروض الجاهزة من وكالات موثوقة.',
            'طلب مخصص: هل تحتاج إلى شيء محدد؟ اطلب عرضًا مخصصًا ببضع نقرات.\n',
            'مقارنة سهلة: قارن بين العروض بسهولة لتجد الأفضل.\n',
            'معاملات آمنة: استمتع بعملية آمنة وموثوقة من البداية إلى النهاية.\n',
            'تحديثات فورية: ابقَ على اطلاع مع إشعارات فورية حول طلباتك.\n',
            'تقييمات المستخدمين: اقرأ تعليقات المستخدمين الآخرين لاتخاذ قرارات مدروسة.\n',
          ],
        },
      ],
    },
  };

  const policy = policies[locale] ?? policies.en; // Ensure fallback to English

  return (
    <div className="container mx-auto block w-full">
      <div className="my-10 rounded-lg bg-[#F6F6F6] p-10 text-[#5D5D5D]">
        <div className="text-3xl font-semibold">{policy.title}</div>
        <div className="my-4 h-px w-full bg-gray-500"></div>
        {policy.sections.map((section, index) => (
          <div className="mb-5" key={index}>
            <h2 className="font-bold">{section.heading}</h2>
            {section.list && (
              <ul className="list-inside list-disc">
                {section.list.map((item, i) => (
                  <li className="text-md" key={i}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Features;
