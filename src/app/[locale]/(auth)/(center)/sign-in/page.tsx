import Image from 'next/image';

import LoginForm from '@/components/auth/LoginForm';

// props: { params: { locale: string } }
const SignInPage = (props: {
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
    <div className="flex h-[60vh] w-full items-center justify-center rounded-[16px] bg-white md:h-screen md:flex-[.33] md:rounded-none">
      <LoginForm params={props.params} />
    </div>
  </div>
);

export default SignInPage;
