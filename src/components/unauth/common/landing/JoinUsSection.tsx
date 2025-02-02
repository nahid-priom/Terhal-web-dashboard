import Image from 'next/image';

interface JoinUsSectionProps {
  joinUsText: string;
  des: string;
}

export default function JoinUsSection({ joinUsText, des }: JoinUsSectionProps) {
  return (
    <div className="w-full bg-[#E0F2F0] py-20">
      <div className="container mx-auto text-center">
        <h2 className="text-3xl font-bold text-[#353535]">{joinUsText}</h2>
        <p className="mx-auto my-5 w-[70%] text-base text-[#888888]">
          {des}
        </p>
        <div className="flex flex-col items-center justify-center gap-3 lg:flex-row">
          <Image src="/images/google-play.png" alt="Google Play" width={220} height={60} />
          <Image src="/images/apple-store.png" alt="Apple Store" width={220} height={60} />
        </div>
      </div>
    </div>
  );
}
