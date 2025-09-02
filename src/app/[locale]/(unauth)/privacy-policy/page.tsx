import { unstable_setRequestLocale } from "next-intl/server";

export async function generateMetadata(
  props: {
    params: Promise<{ locale: string }>;
  }
) {
  const params = await props.params;

  const {
    locale
  } = params;

  console.log(locale);
  return {
    title: "Terhal",
  };
}

const PrivacyPolicy = async (
  props: {
    params: Promise<{ locale: "en" | "ar" }>;
  }
) => {
  const params = await props.params;

  const {
    locale
  } = params;

  unstable_setRequestLocale(locale);

  return (
    <div className="relative">
      <section className="container mx-auto relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="h-full w-full bg-white"></div>
        </div>
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="py-12 sm:py-16 lg:py-20 text-center">
            <h1
              className="text-4xl sm:text-5xl font-semibold tracking-tight text-slate-900"
              style={{ animation: 'slideUp .7s ease-out both' }}
            >
              {locale === 'en' ? 'Terhal Privacy Policy' : 'سياسة خصوصية Terhal'}
            </h1>
            <p
              className="mt-4 text-base sm:text-lg text-slate-600"
              style={{ animation: 'fadeIn .8s ease-out both', animationDelay: '.1s' as unknown as string }}
            >
              {locale === 'en'
                ? 'How we collect, use, and protect your data on Terhal.'
                : 'كيف نجمع بياناتك ونستخدمها ونحميها في ترحال.'}
            </p>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16 lg:pb-20">
        <div
          className="rounded-2xl ring-1 ring-slate-900/10 shadow-lg overflow-hidden bg-white"
          style={{ animation: 'slideUp .7s ease-out both', animationDelay: '.15s' as unknown as string }}
        >
          <div className="h-1 w-full bg-gradient-to-r from-[#5E9EA6] via-[#5E9EA6]/40 to-transparent" />
          <div className="p-6 sm:p-8 lg:p-10 text-slate-700">
            {locale === "en" ? (
              <div>
                <div className="sr-only">
                  <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-slate-900">
                    Terhal Privacy Policy
                  </h1>
                </div>
                <div className="mb-5">
                  <div className="my-2 text-base">
                    This <span className="font-black">Privacy Policy</span> outlines
                    how Terhal ("
                    <span className="font-black">we</span>
                    ","<span className="font-black">us</span>", or "
                    <span className="font-black">our</span>") collects, uses,
                    discloses, and protects the personal information of users ("
                    <span className="font-black">you</span>" or "
                    <span className="font-black">your</span>") when accessing and
                    using the Terhal mobile application, website, and related
                    services (collectively, the "
                    <span className="font-black">Platform</span>"). By using the{" "}
                    <span className="font-black">Platform</span>,{" "}
                    <span className="font-black">you</span> agree to the practices
                    described in this{" "}
                    <span className="font-black">Privacy Policy</span>.
                  </div>
                </div>

                <div className="mb-5 mx-4">
                  <h2 className="text-lg sm:text-xl font-semibold uppercase text-slate-900 border-b border-slate-200 pb-2 mb-2">1. Information We Collect</h2>

                  <ul className="list-disc pl-5 space-y-2 marker:text-[#5E9EA6]">
                    <li className="text-md">
                      <span className="font-extrabold">
                        1.1 Personal Information:
                      </span>{" "}
                      <span className="font-normal">
                        We collect personal details such as your name, contact
                        information (phone number and email), and payment details
                        when you create an account or make a booking.
                      </span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold">1.2 Usage Data:</span>{" "}
                      <span className="font-normal">
                        We collect information on how you interact with the
                        Platform, including device information, IP address, browser
                        type, app usage metrics, and location data when permitted.
                      </span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold">
                        1.3 Cookies and Tracking Technologies:
                      </span>{" "}
                      <span className="font-normal">
                        We use cookies, web beacons, and other tracking technologies
                        to enhance user experience, track preferences, and gather
                        analytics.
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="mb-5 mx-4">
                  <h2 className="text-lg sm:text-xl font-semibold uppercase text-slate-900 border-b border-slate-200 pb-2 mb-2">
                    2. HOW WE USE YOUR INFORMATION
                  </h2>

                  <ul className="list-disc pl-5 space-y-2 marker:text-[#5E9EA6]">
                    <li className="text-md">
                      <span className="font-extrabold">
                        2.1 To provide, improve, and personalize our services,
                        process bookings, and manage your account.
                      </span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold">
                        2.2 To communicate with you regarding your bookings,
                        updates, promotions, and support inquiries.
                      </span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold">
                        2.3 To ensure platform security, prevent fraud, and comply
                        with legal obligations.
                      </span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold">
                        2.4 To analyze user behavior, preferences, and trends to
                        enhance our Platform and services.
                      </span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold">
                        2.5 To deliver tailored advertisements and promotional
                        content based on your interests and usage patterns.
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="mb-5 mx-4">
                  <h2 className="text-lg sm:text-xl font-semibold uppercase text-slate-900 border-b border-slate-200 pb-2">
                    3. Sharing Your Information
                  </h2>

                  <div className="my-2 text-base font-bold">
                    We may share your information with:
                  </div>
                  <ul className="list-disc pl-5 space-y-2 marker:text-[#5E9EA6]">
                    <li className="text-md">
                      <span className="font-extrabold">3.1 Travel Agencies:</span>{" "}
                      <span className="font-normal">
                        To facilitate bookings and services.
                      </span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold">3.2 Service Providers:</span>{" "}
                      <span className="font-normal">
                        Who assist in payment processing, analytics, customer
                        support, and marketing.
                      </span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold">
                        3.3 Third-Party Advertisers:
                      </span>{" "}
                      <span className="font-normal">
                        For marketing and targeted advertising purposes. Your data
                        may be aggregated and anonymized before sharing.
                      </span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold">3.4 Legal Authorities:</span>{" "}
                      <span className="font-normal">
                        If required by law or to protect our rights.
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="mb-5 mx-4">
                  <h2 className="text-lg sm:text-xl font-semibold uppercase text-slate-900 border-b border-slate-200 pb-2 mb-2">4. Sale of Data</h2>

                  <div className="my-2 text-base font-bold">
                    We may sell aggregated, non-personally identifiable information
                    to third parties for marketing, research, and business
                    development purposes.
                  </div>
                </div>

                <div className="mb-5 mx-4">
                  <h2 className="text-lg sm:text-xl font-semibold uppercase text-slate-900 border-b border-slate-200 pb-2 mb-2">5. Data Security</h2>

                  <div className="my-2 text-base font-bold">
                    We implement industry-standard security measures to protect your
                    data from unauthorized access, loss, or misuse. However, no
                    method of transmission over the internet is entirely secure, and
                    we cannot guarantee absolute security.
                  </div>
                </div>

                <div className="mb-5 mx-4">
                  <h2 className="text-lg sm:text-xl font-semibold uppercase text-slate-900 border-b border-slate-200 pb-2 mb-2">6. Your Rights</h2>

                  <div className="my-2 text-base font-bold">
                    You have the following rights:
                  </div>

                  <ul className="list-disc pl-5 space-y-2 marker:text-[#5E9EA6]">
                    <li className="text-md">
                      <span className="font-extrabold">6.1 Data Access:</span>{" "}
                      <span className="font-normal">
                        You can access, correct, or delete your personal information
                        through your account settings or by contacting us.
                      </span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold">
                        6.2 Marketing Preferences:
                      </span>{" "}
                      <span className="font-normal">
                        You can opt out of marketing communications at any time.
                      </span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold">6.3 Cookie Management:</span>{" "}
                      <span className="font-normal">
                        You can manage cookie preferences through your browser
                        settings.
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="mb-5 mx-4">
                  <h2 className="text-lg sm:text-xl font-semibold uppercase text-slate-900 border-b border-slate-200 pb-2 mb-2">7. Third-Party Links</h2>

                  <div className="my-2 text-base font-bold">
                    Our Platform may contain links to third-party websites. We are
                    not responsible for their privacy practices and encourage you to
                    review their policies.
                  </div>
                </div>

                <div className="mb-5 mx-4">
                  <h2 className="text-lg sm:text-xl font-semibold uppercase text-slate-900 border-b border-slate-200 pb-2 mb-2">8. Retention of Data</h2>

                  <div className="my-2 text-base font-bold">
                    We retain your data for as long as necessary to provide our
                    services, comply with legal obligations, resolve disputes, and
                    enforce our agreements.
                  </div>
                </div>

                <div className="mb-5 mx-4">
                  <h2 className="text-lg sm:text-xl font-semibold uppercase text-slate-900 border-b border-slate-200 pb-2 mb-2">
                    9. Changes to This Privacy Policy
                  </h2>

                  <div className="my-2 text-base font-bold">
                    We may update this Privacy Policy periodically. Significant
                    changes will be communicated through the Platform, and continued
                    use of the Platform constitutes acceptance of the updated
                    policy.
                  </div>
                </div>

                <div className="mb-5 mx-4">
                  <h2 className="text-lg sm:text-xl font-semibold uppercase text-slate-900 border-b border-slate-200 pb-2 mb-2">10. Contact Us</h2>

                  <div className="my-2 text-base font-bold">
                    For any questions or concerns regarding this Privacy Policy,
                    contact us at customerservice@terhal.app
                  </div>
                </div>
                <div className="mb-5 mx-4">
                  <div className="my-2 text-base font-bold">
                    By using Terhal, you acknowledge that you have read, understood, and agreed to this Privacy Policy.
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div className="sr-only">
                  <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-slate-900">
                    سياسة خصوصية Terhal
                  </h1>
                </div>
                <div className="mb-5">
                  <div className="my-2 text-base">
                    توضح <span className="font-bold">سياسة الخصوصية</span> هذه كيفية
                    قيام ترحال ("
                    <span className="font-bold">نحن</span>" أو "
                    <span className="font-bold">لنا</span>" أو "
                    <span className="font-bold">خاصتنا</span>") بجمع واستخدام وحماية
                    والكشف عن المعلومات الشخصية للمستخدمين ("
                    <span className="font-bold">أنت</span>" أو "
                    <span className="font-bold">خاصتك</span>") عند الوصول إلى تطبيق
                    ترحال، والموقع الإلكتروني، والخدمات ذات الصلة (يشار إليها مجتمعة
                    بـ "<span className="font-bold">المنصة</span>"). باستخدام{" "}
                    <span className="font-bold">المنصة</span>، فإن{" "}
                    <span className="font-bold">أنت</span> توافق على الممارسات
                    الموضحة في هذه السياسة.
                  </div>
                </div>

                <div className="mb-5 mx-4">
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-900 border-b border-slate-200 pb-2 mb-2">1. المعلومات التي نقوم بجمعها</h2>

                  <ul className="list-disc pl-5 space-y-2 marker:text-[#5E9EA6]">
                    <li className="text-md">
                      <span className="font-extrabold">1.1 المعلومات الشخصية:</span>{" "}
                      <span className="font-normal">
                        نحن نقوم بجمع تفاصيل شخصية مثل الاسم، ومعلومات الاتصال (رقم الهاتف والبريد الإلكتروني)، وتفاصيل الدفع عند إنشاء حساب أو إجراء حجز.
                      </span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold">1.2 بيانات الاستخدام:</span>{" "}
                      <span className="font-normal">
                        نحن نجمع معلومات حول كيفية تفاعلك مع المنصة، بما في ذلك معلومات الجهاز، وعنوان IP، ونوع المتصفح، ومقاييس استخدام التطبيق، وبيانات الموقع عند السماح بذلك.
                      </span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold">
                        1.3 ملفات تعريف الارتباط وتقنيات التتبع:
                      </span>{" "}
                      <span className="font-normal">
                        نستخدم ملفات تعريف الارتباط، وإشارات الويب، والتقنيات
                        التتبعية الأخرى لتحسين تجربة المستخدم، وتتبع التفضيلات، وجمع
                        التحليلات.
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="mb-5 mx-4">
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-900 border-b border-slate-200 pb-2 mb-2">2. كيفية استخدام معلوماتك</h2>

                  <ul className="list-disc pl-5 space-y-2 marker:text-[#5E9EA6]">
                    <li className="text-md">
                      <span className="font-extrabold">
                        2.1 لتقديم خدماتنا، وتحسينها، وتخصيصها، ومعالجة الحجوزات،
                        وإدارة حسابك.
                      </span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold">
                        2.2 للتواصل معك بشأن الحجوزات، والعروض الترويجية،
                        والتحديثات، والاستفسارات.
                      </span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold">
                        2.3 لضمان أمان المنصة، ومنع الاحتيال، والامتثال للالتزامات
                        القانونية.
                      </span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold">
                        2.4 لتحليل سلوك المستخدم وتفضيلاته واتجاهاته لتحسين منصتنا
                        وخدماتنا.
                      </span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold">
                        2.5 لتقديم محتوى وإعلانات ترويجية مخصصة بناءً على اهتماماتك
                        وأنماط استخدامك.
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="mb-5 mx-4">
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-900 border-b border-slate-200 pb-2 mb-2">3. مشاركة معلوماتك</h2>

                  <div className="my-2 text-base font-bold">
                    قد نشارك معلوماتك مع:
                  </div>
                  <ul className="list-disc pl-5 space-y-2 marker:text-[#5E9EA6]">
                    <li className="text-md">
                      <span className="font-extrabold">3.1 السفريات:</span>{" "}
                      <span className="font-normal">لتسهيل الحجوزات والخدمات.</span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold">3.2 مزودي الخدمات:</span>{" "}
                      <span className="font-normal">
                        الذين يساعدون في معالجة المدفوعات، والتحليلات، ودعم العملاء،
                        والتسويق.
                      </span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold">
                        3.3 المعلنين الخارجيين:
                      </span>{" "}
                      <span className="font-normal">
                        لأغراض التسويق والإعلانات المستهدفة. قد يتم تجميع بياناتك وإخفاء الهوية منها قبل مشاركتها.
                      </span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold">3.4 الجهات القانونية:</span>{" "}
                      <span className="font-normal">
                        إذا كان ذلك مطلوبًا بموجب القانون أو لحماية حقوقنا.
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="mb-5 mx-4">
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-900 border-b border-slate-200 pb-2 mb-2">4. بيع البيانات</h2>

                  <div className="my-2 text-base font-bold">
                    قد نقوم ببيع بيانات مجمعة ومجهولة الهوية لأطراف ثالثة لأغراض
                    التسويق، والبحث، وتطوير الأعمال.
                  </div>
                </div>

                <div className="mb-5 mx-4">
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-900 border-b border-slate-200 pb-2 mb-2">5. أمان البيانات</h2>

                  <div className="my-2 text-base font-bold">
                    نحن نطبق تدابير الأمان القياسية لحماية بياناتك من الوصول غير المصرح به أو الفقدان أو سوء الاستخدام. ومع ذلك، لا توجد طريقة نقل عبر الإنترنت آمنة تمامًا، ولا يمكننا ضمان الأمان المطلق.
                  </div>
                </div>

                <div className="mb-5 mx-4">
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-900 border-b border-slate-200 pb-2 mb-2">6. حقوقك</h2>

                  <div className="my-2 text-base font-bold">
                    لديك الحقوق التالية:
                  </div>

                  <ul className="list-disc pl-5 space-y-2 marker:text-[#5E9EA6]">
                    <li className="text-md">
                      <span className="font-extrabold">6.1 الوصول للبيانات:</span>{" "}
                      <span className="font-normal">
                        يمكنك الوصول إلى معلوماتك الشخصية، تصحيحها، أو حذفها من خلال
                        إعدادات حسابك أو عن طريق التواصل معنا.
                      </span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold">6.2 تفضيلات التسويق:</span>{" "}
                      <span className="font-normal">
                        يمكنك إلغاء الاشتراك في الاتصالات التسويقية في أي وقت.
                      </span>
                    </li>
                    <li className="text-md">
                      <span className="font-extrabold">
                        6.3 إدارة ملفات تعريف الارتباط:
                      </span>{" "}
                      <span className="font-normal">
                        يمكنك إدارة تفضيلات ملفات تعريف الارتباط من خلال إعدادات
                        المتصفح الخاص بك.
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="mb-5 mx-4">
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-900 border-b border-slate-200 pb-2 mb-2">7. روابط الطرف الثالث</h2>

                  <div className="my-2 text-base font-bold">
                    قد تحتوي منصتنا على روابط لمواقع أطراف ثالثة. نحن لسنا مسؤولين عن ممارسات الخصوصية لديهم ونشجعك على مراجعة سياساتهم.
                  </div>
                </div>

                <div className="mb-5 mx-4">
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-900 border-b border-slate-200 pb-2 mb-2">8. الاحتفاظ بالبيانات</h2>

                  <div className="my-2 text-base font-bold">
                    نحن نحتفظ ببياناتك طالما كان ذلك ضروريًا لتقديم خدماتنا، والامتثال للالتزامات القانونية، وحل النزاعات، وإنفاذ اتفاقياتنا.
                  </div>
                </div>

                <div className="mb-5 mx-4">
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-900 border-b border-slate-200 pb-2 mb-2">9. التعديلات على سياسة الخصوصية</h2>

                  <div className="my-2 text-base font-bold">
                    قد نقوم بتحديث سياسة الخصوصية هذه بشكل دوري. سيتم إبلاغك بالتغييرات المهمة عبر المنصة، ويعد استمرار استخدامك للمنصة موافقة على السياسة المحدثة.
                  </div>
                </div>

                <div className="mb-5 mx-4">
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-900 border-b border-slate-200 pb-2 mb-2">10. الاتصال بنا</h2>

                  <div className="my-2 text-base font-bold">
                    لأي استفسارات أو مخاوف بشأن سياسة الخصوصية هذه، يرجى التواصل
                    معنا عبر البريد الإلكتروني: customerservice@terhal.app
                  </div>
                </div>
                <div className="mb-5 mx-4">
                  <div className="my-2 text-base font-bold">
                    باستخدام ترحال، فإنك تقر بأنك قرأت وفهمت ووافقت على سياسة الخصوصية هذه.
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default PrivacyPolicy;
