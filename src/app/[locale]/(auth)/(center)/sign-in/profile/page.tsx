import Image from 'next/image';

import ProfileForm from '@/components/auth/ProfileForm';

// props: { params: { locale: string } }
const ProfilePage = (props: {
  params: { locale: string };
}) => (
  <div className="flex h-screen w-full flex-col items-start bg-[#deebed] md:flex-row md:bg-white">
    <div className="flex size-full items-center justify-center bg-gradient-to-b from-[rgba(95,154,165,1)] to-[rgba(59,111,127,1)] md:flex-[.66]">
      <Image
        src="/images/white-logo.svg"
        width={400}
        height={500}
        className="object-contain"
        alt="login"
      />
    </div>
    <div className="flex h-[60vh] w-full items-center justify-center rounded-[16px] bg-white bg-gradient-to-b from-[#DDEDF0] to-[#FFFFFF] md:h-screen md:flex-[.34] md:rounded-none">
      <ProfileForm params={props.params} />
    </div>
  </div>
);

export default ProfilePage;
