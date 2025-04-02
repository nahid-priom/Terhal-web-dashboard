import { unstable_setRequestLocale } from "next-intl/server";

const TermsConditions = ({
  params: { locale },
}: {
  params: { locale: "en" | "ar" };
}) => {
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
                "Users must report any disputes to Terhal by contacting [support@terhal.com]. Terhal will make reasonable efforts to resolve disputes internally through mediation.",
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
            "For questions, concerns, or support, please contact [support@terhal.com].",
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
            'تشكل شروط الخدمة هذه ("الشروط") اتفاقية ملزمة قانونيًا بينك ("المستخدم") وترحال ("نحن" أو "لنا") وتنظم وصولك إلى واستخدامك لتطبيق ترحال، والموقع الإلكتروني، والخدمات ذات الصلة (يُشار إليها مجتمعة بـ "المنصة"). من خلال التسجيل أو الوصول إلى المنصة أو استخدامها، فإنك توافق على الامتثال لهذه الشروط.',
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
                "لا تفرض ترحال رسوم حجز؛ يجب على المستخدمين دفع السعر الذي تحدده وكالة السفر المعنية.",
            },
            {
              heading: "2.4 سياسة الإلغاء",
              content:
                "يجب إجراء الإلغاءات قبل أسبوعين (2) على الأقل من تاريخ السفر لاسترداد كامل. الإلغاءات التي تتم خلال الأسبوعين السابقين للسفر قد تخضع لتكاليف أو تكون غير قابلة للاسترداد وفقًا لشروط وكالة السفر.",
            },
            {
              heading: "2.5 استرداد الأموال",
              content:
                "تتم معالجة المبالغ المستردة وفقًا لسياسات وكالة السفر. لا تتحمل ترحال مسؤولية التأخيرات أو النزاعات المتعلقة بالاسترداد، ولكنها ستساعد عند الإمكان.",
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
                "يجب على المستخدمين قراءة جميع تفاصيل الرحلة بعناية، بما في ذلك المسارات والشروط والأحكام المقدمة من الوكالة قبل الحجز.",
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
                "يجب أن تتم جميع الاتصالات مع وكالات السفر داخل نظام المراسلة داخل المنصة.",
            },
            {
              heading: "4.2 السلوك المحظور",
              content:
                "يُحظر على المستخدمين استخدام لغة مسيئة أو الانخراط في مضايقات أو محاولة التواصل مع وكالات السفر خارج المنصة.",
            },
            {
              heading: "4.3 إساءة استخدام المنصة",
              content:
                "لا يجوز للمستخدمين إساءة استخدام المنصة للأنشطة الاحتيالية، بما في ذلك الحجوزات أو الاحتيال في الدفع.",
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
                "لا تتحمل ترحال مسؤولية أي مشكلات تحدث أثناء السفر، بما في ذلك الكوارث الطبيعية، الحوادث، الأمراض، أو الأحداث غير المتوقعة. ينصح المستخدمون بالحصول على تأمين سفر مناسب.",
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
                "يجب على المستخدمين الإبلاغ عن أي نزاعات إلى ترحال عن طريق الاتصال بـ [support@terhal.com]. ستبذل ترحال جهودًا معقولة لحل النزاعات داخليًا عبر الوساطة.",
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
                "لا تتحمل ترحال مسؤولية الخدمات المقدمة من جهات خارجية عبر المنصة، بما في ذلك النقل، الإقامة، والأنشطة.",
            },
          ],
        },
        {
          heading: "8. إنهاء الحساب",
          content:
            "تحتفظ ترحال بالحق في إنهاء أو تعليق حسابات المستخدمين في أي وقت في حال انتهاك الشروط، تقديم معلومات خاطئة، سلوك غير قانوني، أو أي تصرف يعتبر غير مناسب. يمكن للمستخدمين أيضًا إنهاء حساباتهم في أي وقت عبر التواصل مع دعم ترحال.",
        },
        {
          heading: "9. تعديلات الشروط",
          content:
            "تحتفظ ترحال بالحق في تعديل أو تحديث هذه الشروط وفقًا لتقديرها الخاص مع إخطار مسبق للمستخدمين. يشكل استمرار استخدام المنصة بعد التعديلات قبولًا للشروط المحدثة.",
        },
        {
          heading: "10. الخصوصية واستخدام البيانات",
          content: "",
          subsections: [
            {
              heading: "10.1 جمع البيانات",
              content:
                "تخضع عملية جمع، استخدام، وتخزين بيانات المستخدم لسياسة الخصوصية الخاصة بترحال، والتي تشكل جزءًا لا يتجزأ من هذه الشروط.",
            },
            {
              heading: "10.2 مشاركة البيانات",
              content:
                "يوافق المستخدمون على إمكانية مشاركة بياناتهم مع جهات خارجية لتقديم الخدمات، والتحليل، والتسويق، كما هو مفصل في سياسة الخصوصية.",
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
                "يتحمل المستخدمون مسؤولية الامتثال لجميع متطلبات السفر، بما في ذلك التأشيرات، وثائق السفر، ومتطلبات الصحة والسلامة.",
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
            "لا تتحمل ترحال أي مسؤولية عن التأخير أو الفشل في أداء التزاماتها بسبب ظروف خارجة عن إرادتها، بما في ذلك الكوارث الطبيعية، الأوبئة، الحروب، الإجراءات الحكومية، أو الأعطال التقنية. في مثل هذه الحالات، قد يتم تعديل أو إلغاء الرحلات مع إمكانية تقديم خيارات سفر بديلة حيثما أمكن.",
        },
        {
          heading: "13. الاتفاقية الكاملة",
          content: "",
          subsections: [
            {
              heading: "13.1 نطاق الاتفاقية",
              content:
                "تشكل هذه الشروط، إلى جانب سياسة الخصوصية، الاتفاقية الكاملة بين المستخدم وترحال، وتُلغي أي اتفاقيات أو اتصالات سابقة.",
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
            "للاستفسارات أو الدعم، يرجى التواصل عبر [support@terhal.com].",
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
    <div className="container mx-auto block w-full">
      <div className="my-10 rounded-lg bg-[#F6F6F6] p-10 text-[#5D5D5D]">
        <div className="text-3xl font-semibold text-center">{policy.title}</div>
        <hr />
        <br />
        {policy.sections.map((section, index) => (
          <div className="mb-5" key={index}>
            <h2 className="font-bold">{section.heading}</h2>
            <div className="my-2 text-base">
              {section.boldWords ? (
                section.content
                  .split(" ")
                  .map((word, i) => (
                    <span key={i}>
                      {section.boldWords.includes(word.replace(/[",]/g, "")) ? (
                        <span className="font-bold">{word} </span>
                      ) : (
                        word + " "
                      )}
                    </span>
                  ))
              ) : (
                <span className="font-bold">{section.content}</span>
              )}
            </div>
            {section.subsections && (
              <div className="ml-4 rtl:mr-4">
                {section.subsections.map((subsection, subIndex) => (
                  <div key={subIndex} className="mb-3">
                    <h3 className="font-semibold">{subsection.heading}</h3>
                    <p className="text-base">{subsection.content}</p>
                  </div>
                ))}
              </div>
            )}
            {"list" in section && section.list ? (
              <ul className="list-inside list-disc">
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
  );
};

export default TermsConditions;
