import { unstable_setRequestLocale } from "next-intl/server";

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}) {
  console.log(locale);
  return {
    title: "Terhal",
  };
}

const PrivacyPolicy = ({
  params: { locale },
}: {
  params: { locale: "en" | "ar" };
}) => {
  unstable_setRequestLocale(locale);

  return (
    <div className="container mx-auto block w-full">
      <div className="my-10 rounded-lg bg-[#F6F6F6] p-10 text-[#5D5D5D]">
        {locale === "en" ? (
          <div>
            <div className="text-3xl font-semibold">TERHAL PRIVACY POLICY</div>
            <div className="mb-5">
              <div className="my-2 text-base font-bold">
                This Privacy Policy outlines how Terhal (“we, ” “us, ” or “our”)
                collects, uses, discloses, and protects the personal information
                of users (“you” or “your”) when accessing and using the Terhal
                mobile application, website, and related services (collectively,
                the “Platform”). By using the Platform, you agree to the
                practices described in this Privacy Policy.
              </div>
            </div>

            <div className="mb-5">
              <h2 className="font-bold">1. Information We Collect</h2>

              <div className="my-2 text-base font-bold">
                We collect various types of information to provide and improve
                our services:
              </div>
              <ul className="list-inside list-disc">
                <li className="text-md">
                  <span className="font-extrabold text-[#2e2e2e]">
                    2.1 Personal Information:
                  </span>{" "}
                  <span className="font-normal">
                    We collect personal details such as your name, contact
                    information (phone number and email), and payment details
                    when you create an account or make a booking.
                  </span>
                </li>
                <li className="text-md">
                  <span className="font-extrabold text-[#2e2e2e]">
                    2.2 Usage Data:
                  </span>{" "}
                  <span className="font-normal">
                    We collect information on how you interact with the
                    Platform, including device information, IP address, browser
                    type, app usage metrics, and location data when permitted.
                  </span>
                </li>
                <li className="text-md">
                  <span className="font-extrabold text-[#2e2e2e]">
                    2.3 Cookies and Tracking Technologies:
                  </span>{" "}
                  <span className="font-normal">
                    We use cookies, web beacons, and other tracking technologies
                    to enhance user experience, track preferences, and gather
                    analytics.
                  </span>
                </li>
              </ul>
            </div>

            <div className="mb-5">
              <h2 className="font-bold">2. How We Use Your Information</h2>

              <div className="my-2 text-base font-bold">
                We use your information for the following purposes:
              </div>

              <ul className="list-inside list-disc">
                <li className="text-md">
                  <span className="font-extrabold text-[#2e2e2e]">
                    2.1 Service Provision:
                  </span>{" "}
                  <span className="font-normal">
                    To provide, improve, and personalize our services, process
                    bookings, and manage your account.
                  </span>
                </li>
                <li className="text-md">
                  <span className="font-extrabold text-[#2e2e2e]">
                    2.2 Communication:
                  </span>{" "}
                  <span className="font-normal">
                    To communicate with you regarding your bookings, updates,
                    promotions, and support inquiries.
                  </span>
                </li>
                <li className="text-md">
                  <span className="font-extrabold text-[#2e2e2e]">
                    2.3 Security and Compliance:
                  </span>{" "}
                  <span className="font-normal">
                    To ensure platform security, prevent fraud, and comply with
                    legal obligations.
                  </span>
                </li>
                <li className="text-md">
                  <span className="font-extrabold text-[#2e2e2e]">
                    2.4 Analytics:
                  </span>{" "}
                  <span className="font-normal">
                    To analyze user behavior, preferences, and trends to enhance
                    our Platform and services.
                  </span>
                </li>
                <li className="text-md">
                  <span className="font-extrabold text-[#2e2e2e]">
                    2.5 Marketing:
                  </span>{" "}
                  <span className="font-normal">
                    To deliver tailored advertisements and promotional content
                    based on your interests and usage patterns.
                  </span>
                </li>
              </ul>
            </div>

            <div className="mb-5">
              <h2 className="font-bold">3. Sharing Your Information</h2>

              <div className="my-2 text-base font-bold">
                We may share your information with:
              </div>
              <ul className="list-inside list-disc">
                <li className="text-md">
                  <span className="font-extrabold text-[#2e2e2e]">
                    3.1 Travel Agencies:
                  </span>{" "}
                  <span className="font-normal">
                    To facilitate bookings and services.
                  </span>
                </li>
                <li className="text-md">
                  <span className="font-extrabold text-[#2e2e2e]">
                    3.2 Service Providers:
                  </span>{" "}
                  <span className="font-normal">
                    Who assist in payment processing, analytics, customer
                    support, and marketing.
                  </span>
                </li>
                <li className="text-md">
                  <span className="font-extrabold text-[#2e2e2e]">
                    3.3 Third-Party Advertisers:
                  </span>{" "}
                  <span className="font-normal">
                    For marketing and targeted advertising purposes. Your data
                    may be aggregated and anonymized before sharing.
                  </span>
                </li>
                <li className="text-md">
                  <span className="font-extrabold text-[#2e2e2e]">
                    3.4 Legal Authorities:
                  </span>{" "}
                  <span className="font-normal">
                    If required by law or to protect our rights.
                  </span>
                </li>
              </ul>
            </div>

            <div className="mb-5">
              <h2 className="font-bold">4. Sale of Data</h2>

              <div className="my-2 text-base font-bold">
                We may sell aggregated, non-personally identifiable information
                to third parties for marketing, research, and business
                development purposes.
              </div>
            </div>

            <div className="mb-5">
              <h2 className="font-bold">5. Data Security</h2>

              <div className="my-2 text-base font-bold">
                We implement industry-standard security measures to protect your
                data from unauthorized access, loss, or misuse. However, no
                method of transmission over the internet is entirely secure, and
                we cannot guarantee absolute security.
              </div>
            </div>

            <div className="mb-5">
              <h2 className="font-bold">6. Your Rights</h2>

              <div className="my-2 text-base font-bold">
                You have the following rights:
              </div>

              <ul className="list-inside list-disc">
                <li className="text-md">
                  <span className="font-extrabold text-[#2e2e2e]">
                    6.1 Data Access:
                  </span>{" "}
                  <span className="font-normal">
                    You can access, correct, or delete your personal information
                    through your account settings or by contacting us.
                  </span>
                </li>
                <li className="text-md">
                  <span className="font-extrabold text-[#2e2e2e]">
                    6.2 Marketing Preferences:
                  </span>{" "}
                  <span className="font-normal">
                    You can opt out of marketing communications at any time.
                  </span>
                </li>
                <li className="text-md">
                  <span className="font-extrabold text-[#2e2e2e]">
                    6.3 Cookie Management:
                  </span>{" "}
                  <span className="font-normal">
                    You can manage cookie preferences through your browser
                    settings.
                  </span>
                </li>
              </ul>
            </div>

            <div className="mb-5">
              <h2 className="font-bold">7. Third-Party Links</h2>

              <div className="my-2 text-base font-bold">
                Our Platform may contain links to third-party websites. We are
                not responsible for their privacy practices and encourage you to
                review their policies.
              </div>
            </div>

            <div className="mb-5">
              <h2 className="font-bold">8. Retention of Data</h2>

              <div className="my-2 text-base font-bold">
                We retain your data for as long as necessary to provide our
                services, comply with legal obligations, resolve disputes, and
                enforce our agreements.
              </div>
            </div>

            <div className="mb-5">
              <h2 className="font-bold">9. Changes to This Privacy Policy</h2>

              <div className="my-2 text-base font-bold">
                We may update this Privacy Policy periodically. Significant
                changes will be communicated through the Platform, and continued
                use of the Platform constitutes acceptance of the updated
                policy.
              </div>
            </div>

            <div className="mb-5">
              <h2 className="font-bold">10. Contact Us</h2>

              <div className="my-2 text-base font-bold">
                For any questions or concerns regarding this Privacy Policy,
                contact us at support@terhal.com
              </div>
            </div>
          </div>
        ) : (
          <div>
            <div className="text-3xl font-semibold">
              سياسة الخصوصية – Terhal
            </div>
            <div className="mb-5">
              <div className="my-2 text-base font-bold">
                توضح سياسة الخصوصية هذه كيفية قيام ترحال ("نحن" أو "لنا" أو
                "خاصتنا") بجمع واستخدام وحماية والكشف عن المعلومات الشخصية
                للمستخدمين ("أنت" أو "خاصتك") عند الوصول إلى تطبيق ترحال،
                والموقع الإلكتروني، والخدمات ذات الصلة (يشار إليها مجتمعة بـ
                "المنصة"). باستخدام المنصة، فإنك توافق على الممارسات الموضحة في
                هذه السياسة.
              </div>
            </div>

            <div className="mb-5">
              <h2 className="font-bold">1. كيفية استخدام معلوماتك</h2>

              <div className="my-2 text-base font-bold">
                نستخدم معلوماتك للأغراض التالية:
              </div>

              <ul className="list-inside list-disc">
                <li className="text-md">
                  <span className="font-extrabold text-[#2e2e2e]">
                    2.1 تقديم الخدمات:
                  </span>{" "}
                  <span className="font-normal">
                    لتقديم خدماتنا، وتحسينها، وتخصيصها، ومعالجة الحجوزات، وإدارة
                    حسابك.
                  </span>
                </li>
                <li className="text-md">
                  <span className="font-extrabold text-[#2e2e2e]">
                    2.2 التواصل:
                  </span>{" "}
                  <span className="font-normal">
                    للتواصل معك بشأن الحجوزات، والعروض الترويجية، والتحديثات،
                    والاستفسارات.
                  </span>
                </li>
                <li className="text-md">
                  <span className="font-extrabold text-[#2e2e2e]">
                    2.3 الأمان والامتثال:
                  </span>{" "}
                  <span className="font-normal">
                    لضمان أمان المنصة، ومنع الاحتيال، والامتثال للالتزامات
                    القانونية.
                  </span>
                </li>
                <li className="text-md">
                  <span className="font-extrabold text-[#2e2e2e]">
                    2.4 التحليلات:
                  </span>{" "}
                  <span className="font-normal">
                    لتحليل سلوك المستخدم وتفضيلاته واتجاهاته لتحسين منصتنا
                    وخدماتنا.
                  </span>
                </li>
                <li className="text-md">
                  <span className="font-extrabold text-[#2e2e2e]">
                    2.5 التسويق:
                  </span>{" "}
                  <span className="font-normal">
                    لتقديم محتوى وإعلانات ترويجية مخصصة بناءً على اهتماماتك
                    وأنماط استخدامك.
                  </span>
                </li>
              </ul>
            </div>

            <div className="mb-5">
              <h2 className="font-bold">3. مشاركة معلوماتك</h2>

              <div className="my-2 text-base font-bold">
                قد نشارك معلوماتك مع:
              </div>
              <ul className="list-inside list-disc">
                <li className="text-md">
                  <span className="font-extrabold text-[#2e2e2e]">
                    3.1 وكالات السفر:
                  </span>{" "}
                  <span className="font-normal">لتسهيل الحجوزات والخدمات.</span>
                </li>
                <li className="text-md">
                  <span className="font-extrabold text-[#2e2e2e]">
                    3.2 مزودي الخدمات:
                  </span>{" "}
                  <span className="font-normal">
                    الذين يساعدون في معالجة المدفوعات، والتحليلات، ودعم العملاء،
                    والتسويق.
                  </span>
                </li>
                <li className="text-md">
                  <span className="font-extrabold text-[#2e2e2e]">
                    3.3 المعلنين الخارجيين:
                  </span>{" "}
                  <span className="font-normal">
                    لأغراض التسويق والإعلانات المستهدفة، بعد تجميع البيانات
                    وإخفاء الهوية.
                  </span>
                </li>
                <li className="text-md">
                  <span className="font-extrabold text-[#2e2e2e]">
                    3.4 الجهات القانونية:
                  </span>{" "}
                  <span className="font-normal">
                    إذا كان ذلك مطلوبًا بموجب القانون أو لحماية حقوقنا.
                  </span>
                </li>
              </ul>
            </div>

            <div className="mb-5">
              <h2 className="font-bold">4. بيع البيانات</h2>

              <div className="my-2 text-base font-bold">
                قد نقوم ببيع بيانات مجمعة ومجهولة الهوية لأطراف ثالثة لأغراض
                التسويق، والبحث، وتطوير الأعمال.
              </div>
            </div>

            <div className="mb-5">
              <h2 className="font-bold">5. أمان البيانات</h2>

              <div className="my-2 text-base font-bold">
                نطبق تدابير أمان قياسية لحماية بياناتك من الوصول غير المصرح به،
                أو الفقدان، أو الاستخدام السيئ. ومع ذلك، لا توجد طريقة نقل عبر
                الإنترنت آمنة تمامًا، ولا يمكننا ضمان الأمان المطلق.
              </div>
            </div>

            <div className="mb-5">
              <h2 className="font-bold">6. حقوقك</h2>

              <div className="my-2 text-base font-bold">
                لديك الحقوق التالية:
              </div>

              <ul className="list-inside list-disc">
                <li className="text-md">
                  <span className="font-extrabold text-[#2e2e2e]">
                    6.1 الوصول للبيانات:
                  </span>{" "}
                  <span className="font-normal">
                    يمكنك الوصول إلى معلوماتك الشخصية، تصحيحها، أو حذفها من خلال
                    إعدادات حسابك أو عن طريق التواصل معنا.
                  </span>
                </li>
                <li className="text-md">
                  <span className="font-extrabold text-[#2e2e2e]">
                    6.2 تفضيلات التسويق:
                  </span>{" "}
                  <span className="font-normal">
                    يمكنك إلغاء الاشتراك في الاتصالات التسويقية في أي وقت.
                  </span>
                </li>
                <li className="text-md">
                  <span className="font-extrabold text-[#2e2e2e]">
                    6.3 إدارة ملفات تعريف الارتباط:
                  </span>{" "}
                  <span className="font-normal">
                    يمكنك إدارة تفضيلات ملفات تعريف الارتباط من خلال إعدادات
                    المتصفح الخاص بك.
                  </span>
                </li>
              </ul>
            </div>

            <div className="mb-5">
              <h2 className="font-bold">7. روابط الطرف الثالث</h2>

              <div className="my-2 text-base font-bold">
                قد تحتوي منصتنا على روابط لمواقع أطراف ثالثة. لسنا مسؤولين عن
                ممارسات الخصوصية الخاصة بهم ونشجعك على مراجعة سياساتهم.
              </div>
            </div>

            <div className="mb-5">
              <h2 className="font-bold">8. الاحتفاظ بالبيانات</h2>

              <div className="my-2 text-base font-bold">
                نحتفظ ببياناتك طالما كان ذلك ضروريًا لتقديم خدماتنا، الامتثال
                للالتزامات القانونية، حل النزاعات، وإنفاذ اتفاقياتنا.
              </div>
            </div>

            <div className="mb-5">
              <h2 className="font-bold">9. التعديلات على سياسة الخصوصية</h2>

              <div className="my-2 text-base font-bold">
                قد نقوم بتحديث هذه السياسة بشكل دوري، وسيتم إبلاغك بأي تغييرات
                مهمة عبر المنصة. يشكل استمرار استخدامك للمنصة موافقتك على
                السياسة المحدثة.
              </div>
            </div>

            <div className="mb-5">
              <h2 className="font-bold">10. الاتصال بنا</h2>

              <div className="my-2 text-base font-bold">
                لأي استفسارات أو مخاوف بشأن سياسة الخصوصية هذه، يرجى التواصل
                معنا عبر البريد الإلكتروني: support@terhal.com
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PrivacyPolicy;
