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
    <div className="m-10 rounded-lg bg-[#F6F6F6] text-[#5D5D5D] p-10">
      {props.params.locale === 'en' && (
          <div>
            <h1>Privacy Policy</h1>
            <p><strong>Effective Date:</strong> Dec 24 2024</p>
            <p>
              At Terhal, your privacy is our priority. This Privacy Policy explains how we collect, use, disclose, and
              safeguard your information when you use our mobile application (“Terhal App”). By using Terhal, you agree
              to the practices described in this Privacy Policy.
            </p>

            <h2>1. Information We Collect</h2>
            <p>We collect the following types of information to provide and improve our services:</p>
            <ul>
              <li><strong>Personal Information</strong>
                <ul>
                  <li>Name</li>
                  <li>Email address</li>
                  <li>Phone number</li>
                  <li>Payment details (if applicable)</li>
                </ul>
              </li>
              <li><strong>Non-Personal Information</strong>
                <ul>
                  <li>Device information (e.g., device type, operating system)</li>
                  <li>Usage data (e.g., interactions within the app, features accessed)</li>
                  <li>Location data (with your consent)</li>
                </ul>
              </li>
              <li><strong>Information from Third Parties</strong>
                <ul>
                  <li>We may receive data from third-party travel agencies or service providers to facilitate
                    bookings.
                  </li>
                </ul>
              </li>
            </ul>

            <h2>2. How We Use Your Information</h2>
            <p>We use the information collected to:</p>
            <ul>
              <li>Facilitate bookings and transactions with travel agencies.</li>
              <li>Provide personalized recommendations and offers.</li>
              <li>Improve the functionality and performance of the App.</li>
              <li>Communicate with you regarding bookings, updates, and promotions.</li>
              <li>Ensure the security of our services.</li>
            </ul>

            <h2>3. Sharing Your Information</h2>
            <p>
              We do not sell your personal information. However, we may share your information in the following cases:
            </p>
            <ul>
              <li><strong>With Travel Agencies:</strong> To process and confirm your bookings.</li>
              <li><strong>With Service Providers:</strong> For payment processing, analytics, or customer support.</li>
              <li><strong>Legal Requirements:</strong> To comply with legal obligations or protect our rights.</li>
            </ul>

            <h2>4. Data Security</h2>
            <p>
              We implement reasonable administrative, technical, and physical safeguards to protect your data. However,
              no transmission over the internet or electronic storage method is 100% secure.
            </p>

            <h2>5. Your Rights</h2>
            <p>You have the following rights regarding your personal data:</p>
            <ul>
              <li>Access, update, or delete your personal information.</li>
              <li>Withdraw consent for location tracking or promotional communications.</li>
              <li>Request a copy of the data we hold about you.</li>
            </ul>
            <p>
              To exercise these rights, contact us at <a href="mailto:theterhalapp@gmail.com">theterhalapp@gmail.com</a>.
            </p>

            <h2>6. Third-Party Links</h2>
            <p>
              Our App may contain links to third-party websites or services. We are not responsible for their privacy
              practices or content. Please review their privacy policies before interacting with them.
            </p>

            <h2>7. Children’s Privacy</h2>
            <p>
              Our App is not intended for children under 13 years of age. We do not knowingly collect personal
              information from children. If you believe we have collected data from a child, contact us immediately at
              <a href="mailto:theterhalapp@gmail.com">theterhalapp@gmail.com</a>.
            </p>

            <h2>8. Changes to This Privacy Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. Any changes will be reflected with an updated
              “Effective Date.” Continued use of the App after changes indicates acceptance of the revised policy.
            </p>

            <h2>9. Contact Us</h2>
            <p>
              If you have any questions or concerns about this Privacy Policy, please contact us at:
            </p>
            <ul>
              <li><strong>Email:</strong> <a href="mailto:theterhalapp@gmail.com">theterhalapp@gmail.com</a></li>
              <li><strong>Phone:</strong> +96599005918</li>
              <li><strong>Address:</strong> Yousef Alali, Mishref block 1 street 6 house 6, Zip code 50001, Kuwait</li>
            </ul>

            <p>
              By using Terhal, you acknowledge that you have read and understood this Privacy Policy.
            </p>
          </div>
      )}

      {props.params.locale === 'ar' && (
          <div>
            <h1>سياسة الخصوصية</h1>
            <p><strong>تاريخ السريان:</strong> 24 ديسمبر 2024</p>
            <p>
              في تطبيق ترحال، خصوصيتك هي أولويتنا. تشرح هذه السياسة كيف نجمع، نستخدم، نفصح، ونحمي معلوماتك عند استخدامك
              لتطبيقنا “تطبيق ترحال“. باستخدامك للتطبيق، فإنك توافق على الممارسات الموضحة في هذه السياسة.
            </p>

            <h2>1. المعلومات التي نجمعها</h2>
            <p>نجمع الأنواع التالية من المعلومات لتقديم وتحسين خدماتنا:</p>
            <ul>
              <li><strong>المعلومات الشخصية</strong>
                <ul>
                  <li>الاسم</li>
                  <li>عنوان البريد الإلكتروني</li>
                  <li>رقم الهاتف</li>
                  <li>تفاصيل الدفع (إن وجدت)</li>
                </ul>
              </li>
              <li><strong>المعلومات غير الشخصية</strong>
                <ul>
                  <li>معلومات الجهاز (مثل نوع الجهاز، نظام التشغيل)</li>
                  <li>بيانات الاستخدام (مثل التفاعلات داخل التطبيق، الميزات التي يتم الوصول إليها)</li>
                  <li>بيانات الموقع (بموافقتك)</li>
                </ul>
              </li>
              <li><strong>المعلومات من أطراف ثالثة</strong>
                <ul>
                  <li>قد نتلقى بيانات من وكالات السفر أو مقدمي الخدمات التابعين لطرف ثالث لتسهيل الحجوزات.</li>
                </ul>
              </li>
            </ul>

            <h2>2. كيفية استخدامنا لمعلوماتك</h2>
            <p>نستخدم المعلومات التي نجمعها من أجل:</p>
            <ul>
              <li>تسهيل الحجوزات والمعاملات مع وكالات السفر.</li>
              <li>تقديم توصيات وعروض مخصصة.</li>
              <li>تحسين أداء التطبيق ووظائفه.</li>
              <li>التواصل معك بخصوص الحجوزات، التحديثات، والعروض الترويجية.</li>
              <li>ضمان أمان خدماتنا.</li>
            </ul>

            <h2>3. مشاركة معلوماتك</h2>
            <p>
              لا نقوم ببيع معلوماتك الشخصية. ومع ذلك، قد نقوم بمشاركتها في الحالات التالية:
            </p>
            <ul>
              <li><strong>مع وكالات السفر:</strong> لمعالجة وتأكيد الحجوزات.</li>
              <li><strong>مع مقدمي الخدمات:</strong> لمعالجة الدفع، التحليلات، أو دعم العملاء.</li>
              <li><strong>المتطلبات القانونية:</strong> للامتثال للالتزامات القانونية أو لحماية حقوقنا.</li>
            </ul>

            <h2>4. أمان البيانات</h2>
            <p>
              نطبق تدابير إدارية وفنية وفيزيائية معقولة لحماية بياناتك. ومع ذلك، فإن نقل البيانات عبر الإنترنت أو
              تخزينها إلكترونيًا لا يمكن أن يكون آمنًا بنسبة 100%.
            </p>

            <h2>5. حقوقك</h2>
            <p>لديك الحقوق التالية فيما يتعلق ببياناتك الشخصية:</p>
            <ul>
              <li>الوصول إلى معلوماتك الشخصية أو تحديثها أو حذفها.</li>
              <li>سحب الموافقة على تتبع الموقع أو تلقي الاتصالات الترويجية.</li>
              <li>طلب نسخة من البيانات التي نحتفظ بها عنك.</li>
            </ul>
            <p>
              لممارسة هذه الحقوق، يرجى التواصل معنا على البريد الإلكتروني التالي: <a
                href="mailto:theterhalapp@gmail.com">theterhalapp@gmail.com</a>.
            </p>

            <h2>6. الروابط الخارجية</h2>
            <p>
              قد يحتوي تطبيقنا على روابط لمواقع أو خدمات تابعة لأطراف ثالثة. نحن غير مسؤولين عن ممارسات الخصوصية أو
              المحتوى الخاص بهم. يرجى مراجعة سياسات الخصوصية الخاصة بهم قبل التفاعل معهم.
            </p>

            <h2>7. خصوصية الأطفال</h2>
            <p>
              تطبيقنا غير موجه للأطفال دون سن 13 عامًا. نحن لا نجمع معلومات شخصية من الأطفال عن قصد. إذا كنت تعتقد أننا
              قد جمعنا بيانات من طفل، يرجى الاتصال بنا فورًا على البريد الإلكتروني التالي: <a
                href="mailto:theterhalapp@gmail.com">theterhalapp@gmail.com</a>.
            </p>

            <h2>8. تغييرات على سياسة الخصوصية</h2>
            <p>
              قد نقوم بتحديث سياسة الخصوصية هذه من وقت لآخر. سيتم الإشارة إلى أي تغييرات بتاريخ “تاريخ السريان” الجديد.
              استمرارك في استخدام التطبيق بعد إجراء التغييرات يعني موافقتك على السياسة المعدلة.
            </p>

            <h2>9. كيفية الاتصال بنا</h2>
            <p>
              إذا كانت لديك أي أسئلة أو مخاوف بخصوص سياسة الخصوصية، يرجى الاتصال بنا على:
            </p>
            <ul>
              <li><strong>البريد الإلكتروني:</strong> <a href="mailto:theterhalapp@gmail.com">theterhalapp@gmail.com</a>
              </li>
              <li><strong>الهاتف:</strong> +96599005918</li>
              <li><strong>العنوان:</strong> يوسف العلي، مشرف، القطعة 1، الشارع 6، منزل 6، الرمز البريدي 50001، الكويت
              </li>
            </ul>

            <p>
              باستخدامك لتطبيق ترحال، فإنك تقر بأنك قرأت وفهمت هذه السياسة.
            </p>
          </div>
      )}
    </div>
  );
};

export default PrivacyPolicy;
