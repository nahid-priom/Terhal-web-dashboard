import { unstable_setRequestLocale } from 'next-intl/server';

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }) {
  console.log(locale);
  return {
    title: 'Terhal',
  };
}

const PrivacyPolicy = ({ params: { locale } }: { params: { locale: 'en' | 'ar' } }) => {
  unstable_setRequestLocale(locale);

  return (
    <div className="container mx-auto block w-full">
      <div className="my-10 rounded-lg bg-[#F6F6F6] p-10 text-[#5D5D5D]">
        {locale === 'en'
          ? (
              <div>

                <div className="text-3xl font-semibold">
                  Privacy Policy
                </div>
                <div className="mb-5">
                  <h2 className="font-bold">1. Introduction</h2>

                  <div className="my-2 text-base font-bold">
                    Welcome to Terhal! This Privacy Policy explains how we collect, use, disclose, and safeguard your
                    information when you use our platform, including our website and mobile application. By using Terhal, you
                    agree to the terms outlined in this policy.
                  </div>
                </div>

                <div className="mb-5">
                  <h2 className="font-bold">2. Information We Collect</h2>

                  <div className="my-2 text-base font-bold">
                    We may collect the following types of information:
                  </div>
                  <ul className="list-inside list-disc">
                    <li className="text-md">
                      <span className="font-extrabold text-[#2e2e2e]">Personal Information:</span>
                      {' '}
                      <span className="font-normal"> Name, email address, phone number, and payment details.</span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold text-[#2e2e2e]">Usage Data:</span>
                      {' '}
                      <span className="font-normal">
                        {' '}
                        Information about how you interact with our platform, such as IP address, device type, browser type, and
                        pages visited.
                      </span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold text-[#2e2e2e]">Location Data:</span>
                      {' '}
                      <span className="font-normal">              If you enable location services, we may collect your geographic location.</span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold text-[#2e2e2e]"> User Content:</span>
                      {' '}
                      <span className="font-normal">
                        {' '}
                        Any information you provide when requesting customized offers or communicating with agencies.
                      </span>
                    </li>

                  </ul>
                </div>

                <div className="mb-5">
                  <h2 className="font-bold">3. How We Use Your Information</h2>

                  <div className="my-2 text-base font-bold">
                    We use your information for the following purposes:
                  </div>

                  <ul className="list-inside list-disc">
                    <li className="text-md">
                      To provide and maintain our services.
                    </li>
                    <li className="text-md">
                      To process transactions and deliver offers.
                    </li>
                    <li className="text-md">
                      To communicate with you, including responding to inquiries and sending updates.
                    </li>
                    <li className="text-md">
                      To improve our platform and develop new features.
                    </li>
                    <li className="text-md">
                      To comply with legal obligations and protect our rights.
                    </li>
                  </ul>
                </div>

                <div className="mb-5">
                  <h2 className="font-bold">4. Sharing Your Information</h2>

                  <div className="my-2 text-base font-bold">
                    We may share your information with:
                  </div>
                  <ul className="list-inside list-disc">
                    <li className="text-md">
                      <span className="font-extrabold text-[#2e2e2e]">Agencies: </span>
                      {' '}
                      <span className="font-normal">To fulfill your requests for offers or customized services.</span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold text-[#2e2e2e]">Legal Authorities: </span>
                      {' '}
                      <span className="font-normal">
                        {' '}
                        When required by law or to protect our rights and safety.
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="mb-5">
                  <h2 className="font-bold">5. Data Security</h2>

                  <ul className="list-inside list-disc">
                    <li className="text-md">
                      We implement industry-standard security measures to protect your information.
                    </li>
                    <li className="text-md">
                      However, no method of transmission over the internet is 100% secure, and we cannot guarantee absolute
                      security.
                    </li>
                  </ul>
                </div>

                <div className="mb-5">
                  <h2 className="font-bold">
                    6. Your Rights
                  </h2>

                  <div className="my-2 text-base font-bold">
                    You have the right to:
                  </div>

                  <ul className="list-inside list-disc">
                    <li className="text-md">
                      Access, update, or delete your personal information.
                    </li>
                    <li className="text-md">
                      Opt-out of marketing communications.
                    </li>
                    <li className="text-md">
                      Withdraw consent for data processing (where applicable).
                    </li>
                  </ul>
                </div>

                <div className="mb-5">
                  <h2 className="font-bold">
                    7. Changes to This Policy
                  </h2>

                  <div className="my-2 text-base font-bold">
                    We may update this Privacy Policy from time to time. Any changes will be posted on this page, and the
                    "Last Updated" date will be revised.
                  </div>
                </div>
              </div>
            )
          : (
              <div>

                <div className="text-3xl font-semibold">
                  سياسة الخصوصية
                </div>
                <div className="mb-5">
                  <h2 className="font-bold">1. المقدمة</h2>

                  <div className="my-2 text-base font-bold">
                    مرحبًا بك في Terhal! تشرح سياسة الخصوصية هذه كيفية جمع معلوماتك واستخدامها والإفصاح عنها وحمايتها عند استخدامك لمنصتنا، بما في ذلك موقعنا الإلكتروني وتطبيق الهاتف المحمول. باستخدام Terhal، فإنك توافق على الشروط الموضحة في هذه السياسة.

                  </div>
                </div>

                <div className="mb-5">
                  <h2 className="font-bold">
                    2. المعلومات التي نجمعها
                  </h2>

                  <div className="my-2 text-base font-bold">
                    قد نجمع الأنواع التالية من المعلومات:
                  </div>
                  <ul className="list-inside list-disc">
                    <li className="text-md">
                      <span className="font-extrabold text-[#2e2e2e]">المعلومات الشخصية:</span>
                      {' '}
                      <span
                        className="font-normal"
                      >
                        {' '}
                        الاسم وعنوان البريد الإلكتروني ورقم الهاتف وتفاصيل الدفع.
                      </span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold text-[#2e2e2e]">بيانات الاستخدام:</span>
                      {' '}
                      <span className="font-normal">
                        {' '}
                        معلومات حول كيفية تفاعلك مع منصتنا، مثل عنوان IP ونوع الجهاز ونوع المتصفح والصفحات التي تمت زيارتها.

                      </span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold text-[#2e2e2e]">بيانات الموقع:</span>
                      {' '}
                      <span className="font-normal">      إذا قمت بتمكين خدمات الموقع، فقد نجمع موقعك الجغرافي.</span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold text-[#2e2e2e]">محتوى المستخدم: </span>
                      {' '}
                      <span className="font-normal">
                        {' '}
                        أي معلومات تقدمها عند طلب عروض مخصصة أو التواصل مع الوكالات.
                      </span>
                    </li>

                  </ul>
                </div>

                <div className="mb-5">
                  <h2 className="font-bold">
                    3. كيف نستخدم معلوماتك
                  </h2>

                  <div className="my-2 text-base font-bold">
                    نستخدم معلوماتك للأغراض التالية:
                  </div>

                  <ul className="list-inside list-disc">
                    <li className="text-md">
                      لتوفير خدماتنا وصيانتها.
                    </li>
                    <li className="text-md">
                      لمعالجة المعاملات وتقديم العروض.
                    </li>
                    <li className="text-md">
                      للتواصل معك، بما في ذلك الرد على الاستفسارات وإرسال التحديثات.
                    </li>
                    <li className="text-md">
                      لتحسين منصتنا وتطوير ميزات جديدة.
                    </li>
                    <li className="text-md">
                      للامتثال للالتزامات القانونية وحماية حقوقنا.
                    </li>
                  </ul>
                </div>

                <div className="mb-5">
                  <h2 className="font-bold">
                    4. مشاركة معلوماتك
                  </h2>

                  <div className="my-2 text-base font-bold">
                    قد نشارك معلوماتك مع:
                  </div>
                  <ul className="list-inside list-disc">
                    <li className="text-md">
                      <span className="font-extrabold text-[#2e2e2e]">الوكالات: </span>
                      {' '}
                      <span className="font-normal">لتلبية طلباتك الخاصة بالعروض أو الخدمات المخصصة.</span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold text-[#2e2e2e]">السلطات القانونية:  </span>
                      {' '}
                      <span className="font-normal">
                        {' '}
                        عندما يقتضي القانون ذلك أو لحماية حقوقنا وسلامتنا.
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="mb-5">
                  <h2 className="font-bold">
                    5. أمان البيانات
                  </h2>

                  <ul className="list-inside list-disc">
                    <li className="text-md">
                      نطبق تدابير أمنية قياسية في الصناعة لحماية معلوماتك.
                    </li>
                    <li className="text-md">
                      ومع ذلك، لا توجد طريقة نقل عبر الإنترنت آمنة بنسبة 100%، ولا يمكننا ضمان الأمان المطلق.

                    </li>
                  </ul>
                </div>

                <div className="mb-5">
                  <h2 className="font-bold">
                    6. حقوقك

                  </h2>

                  <div className="my-2 text-base font-bold">
                    لديك الحق في:

                  </div>

                  <ul className="list-inside list-disc">
                    <li className="text-md">
                      الوصول إلى معلوماتك الشخصية أو تحديثها أو حذفها.
                    </li>
                    <li className="text-md">
                      إلغاء الاشتراك في الاتصالات التسويقية.
                    </li>
                    <li className="text-md">
                      سحب الموافقة على معالجة البيانات (حيثما ينطبق ذلك).
                    </li>
                  </ul>

                  <div className="my-2 text-base font-bold">
                    لممارسة هذه الحقوق، اتصل بنا على customerservice@terhal.app.
                  </div>
                </div>

                <div className="mb-5">
                  <h2 className="font-bold">
                    7. التغييرات على هذه السياسة
                  </h2>

                  <div className="my-2 text-base font-bold">
                    قد نقوم بتحديث سياسة الخصوصية هذه من وقت لآخر. سيتم نشر أي تغييرات على هذه الصفحة، وسيتم مراجعة تاريخ "آخر تحديث".

                  </div>
                </div>
              </div>
            )}
      </div>
    </div>
  );
};

export default PrivacyPolicy;
