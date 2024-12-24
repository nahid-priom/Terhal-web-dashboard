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
    <div className="p-10">
      <p className="mt-2  text-base">
        Privacy Policy
        Effective Date: Dec 24 2024
        At Terhal, your privacy is our priority. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our mobile application (“Terhal App”). By using Terhal, you agree to the practices described in this Privacy Policy.
      </p>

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
          We do not sell your personal information. However, we may share your information in the following cases:
          With Travel Agencies: To process and confirm your bookings.
          With Service Providers: For payment processing, analytics, or customer support.
          Legal Requirements: To comply with legal obligations or protect our rights.
        </li>

        <li>
          Data Security
          We implement reasonable administrative, technical, and physical safeguards to protect your data. However, no transmission over the internet or electronic storage method is 100% secure.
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
          Our App may contain links to third-party websites or services. We are not responsible for their privacy practices or content. Please review their privacy policies before interacting with them.

        </li>

        <li>
          Children’s Privacy
          Our App is not intended for children under 13 years of age. We do not knowingly collect personal information from children. If you believe we have collected data from a child, contact us immediately at [Insert Contact Email].
        </li>
        <li>
          Changes to This Privacy Policy
          We may update this Privacy Policy from time to time. Any changes will be reflected with an updated “Effective Date.” Continued use of the App after changes indicates acceptance of the revised policy.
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

      <div>
        By using Terhal, you acknowledge that you have read and understood this Privacy Policy.

      </div>
    </div>
  );
};

export default PrivacyPolicy;
