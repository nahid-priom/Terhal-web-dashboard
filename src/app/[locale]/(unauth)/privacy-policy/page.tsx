import { unstable_setRequestLocale } from 'next-intl/server';

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }) {
  console.log(locale);
  return {
    title: 'Terhal',
  };
}

const PrivacyPolicy = ({ params: { locale } }: { params: { locale: 'en' | 'ar' } }) => {
  unstable_setRequestLocale(locale);

  const policies: Record<'en' | 'ar', {
    title: string;
    effectiveDate: string;
    sections: { heading: string; content: string; list?: string[] }[];
  }> = {
    en: {
      title: 'Privacy Policy',
      effectiveDate: 'Effective Date: Dec 24, 2024',
      sections: [
        {
          heading: '1. Introduction',
          content: 'At Terhal, your privacy is our priority. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our platform, including our website and mobile application. By using Terhal, you agree to the terms outlined in this policy.',
        },
        {
          heading: '2. Information We Collect',
          content: 'We may collect the following types of information:',
          list: [
            'Personal Information: Name, email address, phone number, and payment details.',
            'Usage Data: Information about how you interact with our platform, such as IP address, device type, browser type, and pages visited.',
            'Location Data: If you enable location services, we may collect your geographic location.',
            'User Content: Any information you provide when requesting customized offers or communicating with agencies.',
          ],
        },
        {
          heading: '3. How We Use Your Information',
          content: 'We use your information for the following purposes:',
          list: [
            'To provide and maintain our services.',
            'To process transactions and deliver offers.',
            'To communicate with you, including responding to inquiries and sending updates.',
            'To improve our platform and develop new features.',
            'To comply with legal obligations and protect our rights.',
          ],
        },
        {
          heading: '4. Sharing Your Information',
          content: 'We may share your information with:',
          list: [
            'Agencies: To fulfill your requests for offers or customized services.',
            'Legal Authorities: When required by law or to protect our rights and safety.',
          ],
        },
        {
          heading: '5. Data Security',
          content: 'We implement industry-standard security measures to protect your information. However, no method of transmission over the internet is 100% secure, and we cannot guarantee absolute security.',
        },
        {
          heading: '6. Your Rights',
          content: 'You have the right to:',
          list: [
            'Access, update, or delete your personal information.',
            'Opt-out of marketing communications.',
            'Withdraw consent for data processing (where applicable).',
          ],
        },
        {
          heading: '7. Changes to This Policy',
          content: 'We may update this Privacy Policy from time to time. Any changes will be posted on this page, and the "Last Updated" date will be revised.',
        },
      ],
    },
    ar: {
      title: 'سياسة الخصوصية',
      effectiveDate: 'تاريخ السريان: 24 ديسمبر 2024',
      sections: [
        {
          heading: '۱. المقدمة',
          content: 'في تطبيق ترحال، خصوصيتك هي أولويتنا. تشرح سياسة الخصوصية هذه كيفية جمع معلوماتك واستخدامها والإفصاح عنها وحمايتها عند استخدامك لمنصتنا، بما في ذلك موقعنا الإلكتروني وتطبيق الهاتف المحمول. باستخدام Terhal، فإنك توافق على الشروط الموضحة في هذه السياسة.',
        },
        {
          heading: '۲. المعلومات التي نجمعها',
          content: 'قد نجمع الأنواع التالية من المعلومات:',
          list: [
            'المعلومات الشخصية: الاسم وعنوان البريد الإلكتروني ورقم الهاتف وتفاصيل الدفع.',
            'بيانات الاستخدام: معلومات حول كيفية تفاعلك مع منصتنا، مثل عنوان IP ونوع الجهاز ونوع المتصفح والصفحات التي تمت زيارتها.',
            'بيانات الموقع: إذا قمت بتمكين خدمات الموقع، فقد نجمع موقعك الجغرافي.',
            'محتوى المستخدم: أي معلومات تقدمها عند طلب عروض مخصصة أو التواصل مع الوكالات.',
          ],
        },
        {
          heading: '۳. كيف نستخدم معلوماتك',
          content: 'نستخدم معلوماتك للأغراض التالية:',
          list: [
            'لتوفير خدماتنا وصيانتها.',
            'لمعالجة المعاملات وتقديم العروض.',
            'للتواصل معك، بما في ذلك الرد على الاستفسارات وإرسال التحديثات.',
            'لتحسين منصتنا وتطوير ميزات جديدة.',
            'للامتثال للالتزامات القانونية وحماية حقوقنا.',
          ],
        },
        {
          heading: '۴. مشاركة معلوماتك',
          content: 'قد نشارك معلوماتك مع:',
          list: [
            'الوكالات: لتلبية طلباتك الخاصة بالعروض أو الخدمات المخصصة.',
            'السلطات القانونية: عندما يقتضي القانون ذلك أو لحماية حقوقنا وسلامتنا.',
          ],
        },
        {
          heading: '۵. أمان البيانات',
          content: 'نطبق تدابير أمنية قياسية في الصناعة لحماية معلوماتك. ومع ذلك، لا توجد طريقة نقل عبر الإنترنت آمنة بنسبة 100%، ولا يمكننا ضمان الأمان المطلق.',
        },
        {
          heading: '۶. حقوقك',
          content: 'لديك الحق في:',
          list: [
            'الوصول إلى معلوماتك الشخصية أو تحديثها أو حذفها.',
            'إلغاء الاشتراك في الاتصالات التسويقية.',
            'سحب الموافقة على معالجة البيانات (حيثما ينطبق ذلك).',
          ],
        },
        {
          heading: '۷. التغييرات على هذه السياسة',
          content: 'قد نقوم بتحديث سياسة الخصوصية هذه من وقت لآخر. سيتم نشر أي تغييرات على هذه الصفحة، وسيتم مراجعة تاريخ "آخر تحديث".',
        },
      ],
    },
  };

  const policy = policies[locale] ?? policies.en; // Ensure fallback to English

  return (
    <div className="container mx-auto block w-full">
      <div className="my-10 rounded-lg bg-[#F6F6F6] p-10 text-[#5D5D5D]">
        <div className="text-3xl font-semibold">{policy.title}</div>
        <div className="text-base">{policy.effectiveDate}</div>
        <div className="my-4 h-px w-full bg-gray-500"></div>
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

export default PrivacyPolicy;
