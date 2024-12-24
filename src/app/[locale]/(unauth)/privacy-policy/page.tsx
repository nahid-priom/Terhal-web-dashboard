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
  // const t = useTranslations('About');

  return (
    <div className="m-10 rounded-lg bg-[#F6F6F6] p-10">
      {props.params.locale === 'en' && (
          <div>
            <div className=" text-sm text-[#5D5D5D]">
              Privacy Policy
              Effective Date: Dec 24 2024
              At Terhal, your privacy is our priority. This Privacy Policy explains how we collect, use, disclose, and
              safeguard your information when you use our mobile application (“Terhal App”). By using Terhal, you agree
              to the practices described in this Privacy Policy.
            </div>

            <div>
              <ul className="list-decimal">
                <li>
                  Information We Collect
                  We collect the following types of information to provide and improve our services:

                  <ul>
                    <li>
                      a. Personal Information
                      Name
                      Email address
                      Phone number
                      Payment details (if applicable)
                    </li>
                    <li>
                      b. Non-Personal Information
                      Device information (e.g., device type, operating system)
                      Usage data (e.g., interactions within the app, features accessed)
                      Location data (with your consent)
                    </li>
                    <li>
                      c. Information from Third Parties
                      We may receive data from third-party travel agencies or service providers to facilitate bookings.
                    </li>
                  </ul>

                </li>

                <li>
                  How We Use Your Information
                  We use the information collected to:
                  Facilitate bookings and transactions with travel agencies.
                  Provide personalized recommendations and offers.
                  Improve the functionality and performance of the App.
                  Communicate with you regarding bookings, updates, and promotions.
                  Ensure the security of our services.
                </li>

                <li>
                  Sharing Your Information
                  We do not sell your personal information. However, we may share your information in the following
                  cases:
                  With Travel Agencies: To process and confirm your bookings.
                  With Service Providers: For payment processing, analytics, or customer support.
                  Legal Requirements: To comply with legal obligations or protect our rights.
                </li>

                <li>
                  Data Security
                  We implement reasonable administrative, technical, and physical safeguards to protect your data.
                  However, no
                  transmission over the internet or electronic storage method is 100% secure.
                </li>

                <li>
                  Your Rights
                  You have the following rights regarding your personal data:
                  Access, update, or delete your personal information.
                  Withdraw consent for location tracking or promotional communications.
                  Request a copy of the data we hold about you.
                  To exercise these rights, contact us at [Insert Contact Email].
                </li>

                <li>
                  Third-Party Links
                  Our App may contain links to third-party websites or services. We are not responsible for their
                  privacy
                  practices or content. Please review their privacy policies before interacting with them.

                </li>

                <li>
                  Children’s Privacy
                  Our App is not intended for children under 13 years of age. We do not knowingly collect personal
                  information
                  from children. If you believe we have collected data from a child, contact us immediately at [Insert
                  Contact
                  Email].
                </li>
                <li>
                  Changes to This Privacy Policy
                  We may update this Privacy Policy from time to time. Any changes will be reflected with an updated
                  “Effective Date.” Continued use of the App after changes indicates acceptance of the revised policy.
                </li>
                <li>
                  Contact Us
                  If you have any questions or concerns about this Privacy Policy, please contact us at:
                  Email: theterhalapp@gmail.com
                  Phone: +96599005918
                  Address: Yousef Alali
                  Mishref block 1 street 6 house 6
                  Zip code 50001
                  Kuwait
                </li>
              </ul>

            </div>
            <div>
              By using Terhal, you acknowledge that you have read and understood this Privacy Policy.
            </div>
          </div>
      )}

      {props.params.locale === 'ar' && (
          <div>
            <div className=" text-sm text-[#5D5D5D]">
              سياسة الخصوصية
              تاريخ السريان: 24 ديسمبر 2024
              في تطبيق ترحال، خصوصيتك هي أولويتنا. تشرح هذه السياسة كيف نجمع، نستخدم، نفصح، ونحمي معلوماتك عند استخدامك لتطبيقنا “تطبيق ترحال“. باستخدامك للتطبيق، فإنك توافق على الممارسات الموضحة في هذه السياسة.
            </div>

            <div>
              <ul className="list-decimal">
                <li>
                  المعلومات التي نجمعها

                  <ul>
                    <li>
                      أ. المعلومات الشخصية
                      * 		الاسم
                      * 		عنوان البريد الإلكتروني
                      * 		رقم الهاتف
                      * 		تفاصيل الدفع (إن وجدت)
                    </li>
                    <li>
                      ب. المعلومات غير الشخصية
                      * 		معلومات الجهاز (مثل نوع الجهاز، نظام التشغيل)
                      * 		بيانات الاستخدام (مثل التفاعلات داخل التطبيق، الميزات التي يتم الوصول إليها)
                      * 		بيانات الموقع (بموافقتك)
                    </li>
                    <li>
                      ج. المعلومات من أطراف ثالثة
                      قد نتلقى بيانات من وكالات السفر أو مقدمي الخدمات التابعين لطرف ثالث لتسهيل الحجوزات.

                    </li>
                  </ul>

                </li>

                <li>
                  كيفية استخدامنا لمعلوماتك
                  نستخدم المعلومات التي نجمعها من أجل:
                  * 		تسهيل الحجوزات والمعاملات مع وكالات السفر.
                  * 		تقديم توصيات وعروض مخصصة.
                  * 		تحسين أداء التطبيق ووظائفه.
                  * 		التواصل معك بخصوص الحجوزات، التحديثات، والعروض الترويجية.
                  * 		ضمان أمان خدماتنا.
                </li>

                <li>
                  مشاركة معلوماتك
                  لا نقوم ببيع معلوماتك الشخصية. ومع ذلك، قد نقوم بمشاركتها في الحالات التالية:
                  * 		مع وكالات السفر: لمعالجة وتأكيد الحجوزات.
                  * 		مع مقدمي الخدمات: لمعالجة الدفع، التحليلات، أو دعم العملاء.
                  * 		المتطلبات القانونية: للامتثال للالتزامات القانونية أو لحماية حقوقنا.
                </li>

                <li>
                  أمان البيانات
                  نطبق تدابير إدارية وفنية وفيزيائية معقولة لحماية بياناتك. ومع ذلك، فإن نقل البيانات عبر الإنترنت أو تخزينها إلكترونيًا لا يمكن أن يكون آمنًا بنسبة 100%.

                </li>

                <li>
                  حقوقك
                  لديك الحقوق التالية فيما يتعلق ببياناتك الشخصية:
                  * 		الوصول إلى معلوماتك الشخصية أو تحديثها أو حذفها.
                  * 		سحب الموافقة على تتبع الموقع أو تلقي الاتصالات الترويجية.
                  * 		طلب نسخة من البيانات التي نحتفظ بها عنك.
                  لممارسة هذه الحقوق، يرجى التواصل معنا على البريد الإلكتروني التالي: [إدراج البريد الإلكتروني للتواصل
                </li>

                <li>
                  الروابط الخارجية
                  قد يحتوي تطبيقنا على روابط لمواقع أو خدمات تابعة لأطراف ثالثة. نحن غير مسؤولين عن ممارسات الخصوصية أو المحتوى الخاص بهم. يرجى مراجعة سياسات الخصوصية الخاصة بهم قبل التفاعل معهم.


                </li>

                <li>
                  خصوصية الأطفال
                  تطبيقنا غير موجه للأطفال دون سن 13 عامًا. نحن لا نجمع معلومات شخصية من الأطفال عن قصد. إذا كنت تعتقد أننا قد جمعنا بيانات من طفل، يرجى الاتصال بنا فورًا على البريد الإلكتروني التالي: [إدراج البريد الإلكتروني للتواصل].

                </li>
                <li>
                  تغييرات على سياسة الخصوصية
                  قد نقوم بتحديث سياسة الخصوصية هذه من وقت لآخر. سيتم الإشارة إلى أي تغييرات بتاريخ “تاريخ السريان” الجديد. استمرارك في استخدام التطبيق بعد إجراء التغييرات يعني موافقتك على السياسة المعدل
                </li>
                <li>
                  كيفية الاتصال بنا
                  إذا كانت لديك أي أسئلة أو مخاوف بخصوص سياسة الخصوصية، يرجى الاتصال بنا على:
                  * 		البريد الإلكتروني: theterhalapp@gmail.com
                  * 		الهاتف: +96599005918
                  * 		العنوان: يوسف العلي
                  * 		 مشرف، القطعة 1، الشارع 6، منزل 6
                  * 		 الرمز البريدي: 50001
                  * 		 الكويت

                </li>
              </ul>

            </div>
            <div>
              باستخدامك لتطبيق ترحال، فإنك تقر بأنك قرأت وفهمت هذه السياسة.
            </div>
          </div>
      )}
    </div>
  );
};

export default PrivacyPolicy;
