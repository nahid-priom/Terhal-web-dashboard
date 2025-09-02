import { unstable_setRequestLocale } from "next-intl/server";

const TermsConditions = async (
  props: {
    params: Promise<{ locale: "en" | "ar" }>;
  }
) => {
  const params = await props.params;

  const {
    locale
  } = params;

  unstable_setRequestLocale(locale);

  const content = {
    en: {
      title: "TERHAL TERMS OF SERVICE",
      sections: [
        {
          heading: "",
          content:
            'These Terms of Service ("Terms") constitute a legally binding agreement between you ("User") and Terhal ("we," "us," or "our") governing your access to and use of the Terhal mobile application, website, and related services (collectively, the "Platform"). By registering for, accessing, or using the Platform, you agree to comply with and be bound by these Terms.',
          boldWords: ["Terms", "User", "we", "us", "our", "Platform"],
        },
        {
          heading: "1. ACCOUNT REGISTRATION",
          content: "",
          subsections: [
            {
              heading: "1.1 Eligibility",
              content:
                "Users must be at least 18 years old to create an account on the Platform.",
            },
            {
              heading: "1.2 Registration Information",
              content:
                "Users must provide accurate and complete personal details, including full name, contact number, email address, and any other required information. Users are responsible for safeguarding their account credentials and must promptly notify Terhal of any unauthorized use.",
            },
            {
              heading: "1.3 Account Security",
              content:
                "Users are responsible for maintaining the confidentiality of their login credentials and all activities that occur under their account.",
            },
          ],
        },
        {
          heading: "2. BOOKINGS AND PAYMENTS",
          content: "",
          subsections: [
            {
              heading: "2.1 Payment Methods",
              content: "Terhal supports the following payment methods:",
              list: ["Credit Cards: Visa, Mastercard", "KNET"],
            },
            {
              heading: "2.2 Payments",
              content:
                "Users must ensure that all payment details provided are accurate and current.",
            },
            {
              heading: "2.3 Fees and Charges",
              content:
                "Terhal does not impose booking fees; Users are required to pay the price set by the respective travel agency.",
            },
            {
              heading: "2.4 Cancellation Policy",
              content:
                "Cancellations must be made at least two (2) weeks prior to the travel date for a full refund. Cancellations made within two weeks of the travel date may incur charges or be non-refundable as per the travel agency's terms.",
            },
            {
              heading: "2.5 Refunds",
              content:
                "Refunds will be processed according to the policies of the travel agency. Terhal is not responsible for delays or disputes in refunds but will assist in communications where possible.",
            },
            {
              heading: "2.6 Payment Disputes",
              content:
                "Any payment disputes must be raised within 7 days of the transaction by contacting Terhal support.",
            },
          ],
        },
        {
          heading: "3. USER RESPONSIBILITIES",
          content: "",
          subsections: [
            {
              heading: "3.1 Trip Details",
              content:
                "Users must carefully read all trip details, including but not limited to itineraries, terms, and conditions provided by the travel agency before making a booking.",
            },
            {
              heading: "3.2 Travel Documents",
              content:
                "Users are responsible for ensuring they have valid travel documents, including visas, passports, and any other required documentation for their travel destination.",
            },
            {
              heading: "3.3 Compliance",
              content:
                "Users must comply with all applicable laws and regulations during their travel.",
            },
          ],
        },
        {
          heading: "4. USER CONDUCT",
          content: "",
          subsections: [
            {
              heading: "4.1 Communication",
              content:
                "All communications with travel agencies must be conducted within the Platform's in-app messaging system.",
            },
            {
              heading: "4.2 Prohibited Behavior",
              content:
                "Users are prohibited from using abusive language, engaging in harassment, or attempting to communicate with travel agencies outside the Platform.",
            },
            {
              heading: "4.3 Platform Misuse",
              content:
                "Users must not misuse the Platform for fraudulent activities, including false bookings or payment fraud.",
            },
          ],
        },
        {
          heading: "5. LIABILITY DISCLAIMER",
          content: "",
          subsections: [
            {
              heading: "5.1 Intermediary Role",
              content:
                "Terhal acts solely as an intermediary between Users and travel agencies. While Terhal will make reasonable efforts to assist Users in resolving issues, Terhal is not responsible if the travel agency fails to fulfill its obligations.",
            },
            {
              heading: "5.2 Travel Issues",
              content:
                "Terhal is not liable for any issues arising during travel, including but not limited to natural disasters, accidents, illnesses, or other unforeseen events. Users are encouraged to obtain appropriate travel insurance.",
            },
            {
              heading: "5.3 Information Accuracy",
              content:
                "Terhal is not responsible for any inaccurate information provided by travel agencies or changes made by them after booking.",
            },
          ],
        },
        {
          heading: "6. DISPUTE RESOLUTION",
          content: "",
          subsections: [
            {
              heading: "6.1 Internal Resolution",
              content:
                "Users must report any disputes to Terhal by contacting [customerservice@terhal.app]. Terhal will make reasonable efforts to resolve disputes internally through mediation.",
            },
            {
              heading: "6.2 External Resolution",
              content:
                "If a dispute cannot be resolved internally, Users have the right to pursue legal action in the competent courts of the State of Kuwait.",
            },
          ],
        },
        {
          heading: "7. LIMITATION OF LIABILITY",
          content: "",
          subsections: [
            {
              heading: "7.1 Liability Scope",
              content:
                "Terhal shall not be liable for any indirect, incidental, consequential, or punitive damages arising from the use of the Platform or services provided by travel agencies. Terhal's total liability under these Terms shall be limited to the amount paid by the User for the services in question.",
            },
            {
              heading: "7.2 Third-Party Services",
              content:
                "Terhal is not liable for third-party services linked through the Platform, including but not limited to accommodation, transportation, and activities.",
            },
          ],
        },
        {
          heading: "8. ACCOUNT TERMINATION",
          content:
            "Terhal reserves the right to suspend or terminate User accounts for any violations of these Terms, submission of false information, unlawful behavior, or other conduct deemed inappropriate. Users may also terminate their accounts at any time by contacting Terhal support.",
        },
        {
          heading: "9. AMENDMENTS TO TERMS",
          content:
            "Terhal reserves the right to modify, amend, or update these Terms at its sole discretion, with prior notification to Users. Continued use of the Platform after such modifications constitutes acceptance of the updated Terms.",
        },
        {
          heading: "10. PRIVACY AND DATA USAGE",
          content: "",
          subsections: [
            {
              heading: "10.1 Data Collection",
              content:
                "User data collection, usage, and storage are governed by Terhal's Privacy Policy, which forms an integral part of these Terms.",
            },
            {
              heading: "10.2 Data Sharing",
              content:
                "Users agree that their data may be shared with third parties for service provision, marketing, and analysis, as detailed in the Privacy Policy.",
            },
          ],
        },
        {
          heading: "11. TRAVEL REQUIREMENTS",
          content: "",
          subsections: [
            {
              heading: "11.1 User Responsibilities",
              content:
                "Users are responsible for ensuring compliance with all travel requirements, including health and safety regulations, visa requirements, and other mandatory travel documentation.",
            },
            {
              heading: "11.2 Non-Compliance",
              content:
                "Terhal is not responsible for any consequences resulting from a User's failure to meet travel requirements.",
            },
          ],
        },
        {
          heading: "12. FORCE MAJEURE",
          content:
            "Terhal shall not be held liable for any failure or delay in performing its obligations due to unforeseen circumstances beyond its control, including but not limited to natural disasters, pandemics, war, government actions, or technical failures. In such events, trips may be canceled or modified, and Users may be offered refunds or alternative travel options where possible.",
        },
        {
          heading: "13. ENTIRE AGREEMENT",
          content: "",
          subsections: [
            {
              heading: "13.1 Agreement Scope",
              content:
                "These Terms, along with the Privacy Policy, constitute the entire agreement between the User and Terhal, superseding any prior agreements or communications.",
            },
            {
              heading: "13.2 Invalid Provisions",
              content:
                "If any provision of these Terms is found to be invalid, the remaining provisions shall remain in full force and effect.",
            },
          ],
        },
        {
          heading: "14. CONTACT INFORMATION",
          content:
            "For questions, concerns, or support, please contact [customerservice@terhal.app].",
        },
        {
          heading: "",
          content:
            "By using the Terhal Platform, you acknowledge that you have read, understood, and agreed to these Terms of Service.",
        },
      ],
    },
    ar: {
      title: "شروط خدمة Terhal",
      sections: [
        {
          heading: "",
          content:
            'تشكل شروط الخدمة هذه ("الشروط") اتفاقية ملزمة قانونيًا بينك ("المستخدم") و ترحال ("نحن" أو "لنا" أو "خاصتنا") تحكم وصولك إلى واستخدامك لتطبيق ترحال المحمول، والموقع الإلكتروني، والخدمات ذات الصلة (يشار إليها مجتمعة باسم "المنصة"). من خلال التسجيل في المنصة أو الوصول إليها أو استخدامها، فإنك توافق على الامتثال لهذه الشروط.',
          boldWords: ["الشروط", "المستخدم", "نحن", "لنا", "المنصة"],
        },
        {
          heading: "1. تسجيل الحسابات",
          content: "",
          subsections: [
            {
              heading: "1.1 الأهلية",
              content:
                "يجب أن يكون عمر المستخدمين 18 عامًا على الأقل لإنشاء حساب على المنصة.",
            },
            {
              heading: "1.2 معلومات التسجيل",
              content:
                "يجب على المستخدمين تقديم تفاصيل شخصية دقيقة وكاملة، بما في ذلك الاسم الكامل، ورقم الاتصال، والبريد الإلكتروني، وأي معلومات أخرى مطلوبة. يتحمل المستخدمون مسؤولية الحفاظ على سرية بيانات اعتماد حساباتهم، ويجب عليهم إخطار ترحال فورًا بأي استخدام غير مصرح به.",
            },
            {
              heading: "1.3 أمان الحساب",
              content:
                "يتحمل المستخدمون مسؤولية الحفاظ على سرية بيانات تسجيل الدخول وجميع الأنشطة التي تتم من خلال حساباتهم.",
            },
          ],
        },
        {
          heading: "2. الحجوزات والمدفوعات",
          content: "",
          subsections: [
            {
              heading: "2.1 طرق الدفع",
              content: "تدعم ترحال طرق الدفع التالية:",
              list: ["بطاقات الائتمان: فيزا، ماستركارد", "KNET"],
            },
            {
              heading: "2.2 المدفوعات",
              content:
                "يجب على المستخدمين التأكد من دقة وحداثة جميع تفاصيل الدفع المقدمة.",
            },
            {
              heading: "2.3 الرسوم والتكاليف",
              content:
                "لا تفرض ترحال أي رسوم حجز؛ يجب على المستخدمين دفع السعر المحدد من قبل السفريات المعنية.",
            },
            {
              heading: "2.4 سياسة الإلغاء",
              content:
                "يجب إجراء الإلغاءات قبل أسبوعين (2) على الأقل من تاريخ السفر لاسترداد كامل المبلغ. قد تخضع الإلغاءات التي تتم خلال الأسبوعين السابقين لتكاليف أو تكون غير قابلة للاسترداد وفقًا لشروط السفريات.",
            },
            {
              heading: "2.5 استرداد الأموال",
              content:
                "تتم معالجة المبالغ المستردة وفقًا لسياسات السفريات. لا تتحمل ترحال مسؤولية التأخيرات أو النزاعات في الاسترداد ولكنها ستساعد في التواصل عند الإمكان.",
            },
            {
              heading: "2.6 النزاعات المالية",
              content:
                "يجب الإبلاغ عن أي نزاعات مالية في غضون 7 أيام من المعاملة عن طريق التواصل مع دعم ترحال.",
            },
          ],
        },
        {
          heading: "3. مسؤوليات المستخدم",
          content: "",
          subsections: [
            {
              heading: "3.1 تفاصيل الرحلة",
              content:
                "يجب على المستخدمين قراءة جميع تفاصيل الرحلة بعناية، بما في ذلك مسارات السفر والشروط والأحكام التي تقدمها السفريات قبل إجراء الحجز.",
            },
            {
              heading: "3.2 وثائق السفر",
              content:
                "يتحمل المستخدمون مسؤولية امتلاك وثائق سفر صالحة، بما في ذلك التأشيرات، وجوازات السفر، وأي مستندات أخرى مطلوبة.",
            },
            {
              heading: "3.3 الامتثال",
              content:
                "يجب على المستخدمين الامتثال لجميع القوانين واللوائح المعمول بها أثناء السفر.",
            },
          ],
        },
        {
          heading: "4. سلوك المستخدم",
          content: "",
          subsections: [
            {
              heading: "4.1 التواصل",
              content:
                "يجب أن تتم جميع الاتصالات مع السفريات عبر نظام المراسلة داخل المنصة.",
            },
            {
              heading: "4.2 السلوك المحظور",
              content:
                "يُحظر على المستخدمين استخدام لغة مسيئة أو الانخراط في المضايقات أو محاولة التواصل مع السفريات خارج المنصة.",
            },
            {
              heading: "4.3 إساءة استخدام المنصة",
              content:
                "لا يجوز للمستخدمين إساءة استخدام المنصة للأنشطة الاحتيالية، بما في ذلك الحجوزات المزيفة أو الاحتيال في الدفع.",
            },
          ],
        },
        {
          heading: "5. إخلاء المسؤولية",
          content: "",
          subsections: [
            {
              heading: "5.1 الدور الوسيط",
              content:
                "تعمل ترحال كوسيط فقط بين المستخدمين ووكالات السفر. بينما ستبذل ترحال جهودًا معقولة لمساعدة المستخدمين في حل المشكلات، فإنها لا تتحمل مسؤولية عدم وفاء الوكالة بالتزاماتها.",
            },
            {
              heading: "5.2 مشكلات السفر",
              content:
                "لا تتحمل ترحال مسؤولية أي مشكلات تحدث أثناء السفر، بما في ذلك الكوارث الطبيعية، الحوادث، الأمراض، أو الأحداث غير المتوقعة الأخرى. يُنصح المستخدمون بالحصول على تأمين سفر مناسب.",
            },
            {
              heading: "5.3 دقة المعلومات",
              content:
                "لا تتحمل ترحال مسؤولية أي معلومات غير دقيقة تقدمها الوكالات أو التغييرات التي تطرأ بعد الحجز.",
            },
          ],
        },
        {
          heading: "6. تسوية النزاعات",
          content: "",
          subsections: [
            {
              heading: "6.1 التسوية الداخلية",
              content:
                "يجب على المستخدمين الإبلاغ عن أي نزاعات إلى ترحال عن طريق الاتصال بـ [customerservice@terhal.app]. ستبذل ترحال جهودًا معقولة لحل النزاعات داخليًا من خلال الوساطة.",
            },
            {
              heading: "6.2 التسوية الخارجية",
              content:
                "إذا لم يتم حل النزاع داخليًا، يحق للمستخدمين اللجوء إلى المحاكم المختصة في دولة الكويت.",
            },
          ],
        },
        {
          heading: "7. تحديد المسؤولية",
          content: "",
          subsections: [
            {
              heading: "7.1 نطاق المسؤولية",
              content:
                "لا تتحمل ترحال أي مسؤولية عن الأضرار غير المباشرة أو العرضية أو التبعية أو العقابية أو الناتجة عن استخدام المنصة أو الخدمات المقدمة من وكالات السفر. تقتصر مسؤولية ترحال الإجمالية بموجب هذه الشروط على المبلغ الذي دفعه المستخدم مقابل الخدمة المعنية.",
            },
            {
              heading: "7.2 خدمات الجهات الخارجية",
              content:
                "لا تتحمل ترحال مسؤولية الخدمات المقدمة من جهات خارجية عبر المنصة، بما في ذلك الإقامة، والنقل، والأنشطة.",
            },
          ],
        },
        {
          heading: "8. إنهاء الحساب",
          content:
            "تحتفظ ترحال بالحق في تعليق أو إنهاء حسابات المستخدمين في حالة انتهاك هذه الشروط، أو تقديم معلومات خاطئة، أو السلوك غير القانوني، أو أي تصرف آخر يعتبر غير مناسب. يمكن للمستخدمين أيضًا إنهاء حساباتهم في أي وقت عن طريق الاتصال بدعم ترحال.",
        },
        {
          heading: "9. تعديلات الشروط",
          content:
            "تحتفظ ترحال بالحق في تعديل أو تحديث هذه الشروط وفقًا لتقديرها الخاص، مع إخطار المستخدمين مسبقًا. يشكل استمرار استخدام المنصة بعد هذه التعديلات قبولًا للشروط المحدثة.",
        },
        {
          heading: "10. الخصوصية واستخدام البيانات",
          content: "",
          subsections: [
            {
              heading: "10.1 جمع البيانات",
              content:
                "تخضع عملية جمع واستخدام وتخزين بيانات المستخدم لسياسة الخصوصية الخاصة ب ترحال، والتي تشكل جزءًا لا يتجزأ من هذه الشروط.",
            },
            {
              heading: "10.2 مشاركة البيانات",
              content:
                "يوافق المستخدمون على إمكانية مشاركة بياناتهم مع جهات خارجية لتقديم الخدمات، والتسويق، والتحليل، كما هو مفصل في سياسة الخصوصية.",
            },
          ],
        },
        {
          heading: "11. متطلبات السفر",
          content: "",
          subsections: [
            {
              heading: "11.1 مسؤوليات المستخدم",
              content:
                "يتحمل المستخدمون مسؤولية الامتثال لجميع متطلبات السفر، بما في ذلك لوائح الصحة والسلامة، ومتطلبات التأشيرات، والمستندات الإلزامية الأخرى.",
            },
            {
              heading: "11.2 عدم الامتثال",
              content:
                "لا تتحمل ترحال مسؤولية أي عواقب ناجمة عن عدم امتثال المستخدم لمتطلبات السفر.",
            },
          ],
        },
        {
          heading: "12. القوة القاهرة",
          content:
            "لا تتحمل ترحال أي مسؤولية عن أي فشل أو تأخير في أداء التزاماتها بسبب ظروف خارجة عن سيطرتها، بما في ذلك الكوارث الطبيعية، الأوبئة، الحروب، الإجراءات الحكومية، أو الأعطال التقنية. في مثل هذه الحالات، قد يتم إلغاء الرحلات أو تعديلها، وقد يتم تقديم استردادات أو خيارات سفر بديلة للمستخدمين حيثما أمكن.",
        },
        {
          heading: "13. الاتفاقية الكاملة",
          content: "",
          subsections: [
            {
              heading: "13.1 نطاق الاتفاقية",
              content:
                "تشكل هذه الشروط، إلى جانب سياسة الخصوصية، الاتفاقية الكاملة بين المستخدم و ترحال، وتلغي أي اتفاقيات أو اتصالات سابقة.",
            },
            {
              heading: "13.2 الأحكام غير الصالحة",
              content:
                "إذا تبين أن أي بند من هذه الشروط غير صالح، تظل الأحكام المتبقية سارية المفعول.",
            },
          ],
        },
        {
          heading: "14. معلومات الاتصال",
          content:
            "لأي استفسارات أو مخاوف أو دعم، يرجى التواصل عبر [customerservice@terhal.app].",
        },
        {
          heading: "",
          content:
            "باستخدام منصة ترحال، فإنك تقر بأنك قرأت وفهمت ووافقت على هذه الشروط.",
        },
      ],
    },
  };

  const policy = content[locale] ?? content.en; // Ensures a fallback to English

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
              {policy.title}
            </h1>
            <p
              className="mt-4 text-base sm:text-lg text-slate-600"
              style={{ animation: 'fadeIn .8s ease-out both', animationDelay: '.1s' as unknown as string }}
            >
              {locale === 'en' ? 'Please read these terms carefully.' : 'يرجى قراءة هذه الشروط بعناية.'}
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
            <div className="sr-only">
              <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-slate-900">
                {policy.title}
              </h1>
            </div>
            {policy.sections.map((section, index) => (
              <div className="mb-6" key={index}>
                {section.heading && (
                  <h2 className="text-lg sm:text-xl font-semibold uppercase text-slate-900 border-b border-slate-200 pb-2 mb-2">
                    {section.heading}
                  </h2>
                )}
                <div className="my-3 text-base leading-relaxed">
                  {section.boldWords ? (
                    section.content
                      .split(" ")
                      .map((word, i) => (
                        <span key={i}>
                          {section.boldWords!.includes(word.replace(/[",]/g, "")) ? (
                            <span className="font-bold">{word} </span>
                          ) : (
                            word + " "
                          )}
                        </span>
                      ))
                  ) : (
                    <span>{section.content}</span>
                  )}
                </div>
                {section.subsections && (
                  <div className="ml-4 rtl:mr-4">
                    {section.subsections.map((subsection, subIndex) => (
                      <div key={subIndex} className="mb-4">
                        <h3 className="text-base font-semibold text-slate-900">{subsection.heading}</h3>
                        <p className="text-base mt-1">{subsection.content}</p>
                      </div>
                    ))}
                  </div>
                )}
                {"list" in section && section.list ? (
                  <ul className="list-disc pl-5 space-y-2 marker:text-[#5E9EA6]">
                    {(section.list as string[]).map((item: string, i: number) => (
                      <li className="text-md" key={i}>
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default TermsConditions;
