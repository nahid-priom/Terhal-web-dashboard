import { unstable_setRequestLocale } from 'next-intl/server';

const TermsConditions = ({ params: { locale } }: { params: { locale: 'en' | 'ar' } }) => {
  unstable_setRequestLocale(locale);

  const content = {
    en: {
      title: 'Terms and Conditions',
      sections: [
        {
          heading: '1. Acceptance of Terms',
          content: 'By accessing or using Terhal, you agree to be bound by these Terms and Conditions. If you do not agree, you may not use our platform.',
        },
        {
          heading: '2. Eligibility',
          content: 'You must be at least 18 years old to use Terhal. By using our platform, you confirm that you meet this requirement.',
        },
        {
          heading: '3. User Responsibilities',
          content: 'You agree to:',
          list: [
            'Provide accurate and complete information.',
            'Use Terhal only for lawful purposes.',
            'Not engage in any activity that disrupts or interferes with our platform.',
          ],
        },
        {
          heading: '4. Offers and Customized Requests',
          content: '',
          list: [
            'Terhal acts as a platform to connect users with agencies offering services.',
            'We do not guarantee the quality, accuracy, or availability of any offers.',
            ' Customized requests are subject to agency approval and may incur additional fees.',
          ],
        },
        {
          heading: '5. Payments and Refunds',
          content: '',
          list: [
            'All payments are processed through secure third-party payment gateways. ',
            'Refund policies are determined by the individual agencies and are not the responsibility of Terhal.',
          ],
        },
        {
          heading: '6. Intellectual Property',
          content: 'All content on Terhal, including logos, text, and graphics, is the property of Terhal or its licensors and is protected by intellectual property laws.',
        },
        {
          heading: '7. Limitation of Liability',
          content: 'Terhal is not liable for any damages arising from:',
          list: [
            'Your use or inability to use our platform.',
            'Any transactions or interactions with agencies.',
            'Unauthorized access to or alteration of your information.',
          ],
        },
        {
          heading: '8. Termination',
          content: 'We reserve the right to terminate or suspend your access to Terhal at any time, without notice, for any reason.',
        },
        {
          heading: '9. Changes to Terms',
          content: 'We may update these Terms and Conditions from time to time. Continued use of Terhal after changes constitutes acceptance of the revised terms.',
        },
      ],
    },
    ar: {
      title: 'الشروط والأحكام',
      sections: [
        {
          heading: '1. قبول الشروط',
          content: 'من خلال الوصول إلى ترحال أو استخدامه، فإنك توافق على الالتزام بهذه الشروط والأحكام. إذا كنت لا توافق، فلا يجوز لك استخدام منصتنا.',
        },
        {
          heading: '2. الأهلية',
          content: 'يجب أن يكون عمرك 18 عامًا على الأقل حتى تتمكن من استخدام ترحال. باستخدام منصتنا، فإنك تؤكد أنك تستوفي هذا المطلب.',
        },
        {
          heading: '3. مسؤوليات المستخدم',
          content: 'أنت توافق على:',
          list: [
            'تقديم معلومات دقيقة وكاملة.',
            'استخدام ترحال فقط للأغراض المشروعة.',
            'عدم المشاركة في أي نشاط يعطل أو يتعارض مع منصتنا.',
          ],
        },
        {
          heading: '4. العروض والطلبات المخصصة',
          content: '',
          list: [
            'يعمل ترحال كمنصة لربط المستخدمين بالوكالات التي تقدم الخدمات.',
            'نحن لا نضمن جودة أو دقة أو توفر أي عروض.',
            'تخضع الطلبات المخصصة لموافقة الوكالة وقد تتطلب رسومًا إضافية.',
          ],
        },
        {
          heading: '5. المدفوعات والمبالغ المستردة',
          content: '',
          list: [
            ' يتم تحديد سياسات استرداد الأموال من قبل الوكالات الفردية وليست من مسؤولية ترحال.',
            'تتم معالجة جميع المدفوعات من خلال بوابات دفع آمنة تابعة لجهات خارجية.',
          ],
        },
        {
          heading: '6. الملكية الفكرية',
          content: 'جميع المحتوى الموجود على ترحال، بما في ذلك الشعارات والنصوص والرسومات، هو ملك لترحال أو المرخصين التابعين له ومحمي بموجب قوانين الملكية الفكرية.',
        },
        {
          heading: '7. حدود المسؤولية',
          content: 'ترحال ليست مسؤولة عن أي أضرار تنشأ عن:',
          list: [
            'استخدامك أو عدم قدرتك على استخدام منصتنا.',
            'أي معاملات أو تفاعلات مع الوكالات.',
            'الوصول غير المصرح به إلى المعلومات الخاصة بك أو تغييرها.',
          ],
        },
        {
          heading: '8. الإنهاء',
          content: 'نحن نحتفظ بالحق في إنهاء أو تعليق وصولك إلى ترحال في أي وقت، دون سابق إنذار، لأي سبب من الأسباب.',
        },
        {
          heading: '9. تغييرات على الشروط',
          content: 'قد نقوم بتحديث هذه الشروط والأحكام من وقت لآخر. استمرار استخدام ترحال بعد التغييرات يشكل قبولا للشروط المعدلة.',
        },
      ],
    },
  };

  const policy = content[locale] ?? content.en; // Ensures a fallback to English

  return (
    <div className="container mx-auto block w-full">
      <div className="my-10 rounded-lg bg-[#F6F6F6] p-10 text-[#5D5D5D]">
        <div className="text-3xl font-semibold">{policy.title}</div>
        <hr />
        <br />
        {policy.sections.map((section, index) => (
          <div className="mb-5" key={index}>
            <h2 className="font-bold">{section.heading}</h2>
            <div className="my-2 text-base font-bold">{section.content}</div>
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

export default TermsConditions;
