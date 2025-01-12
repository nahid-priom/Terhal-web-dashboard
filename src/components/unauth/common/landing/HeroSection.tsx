import Image from 'next/image';

interface HeroSectionProps {
  titleLine1: string;
  titleLine2: string;
  description: string;
}

export default function HeroSection({ titleLine1, titleLine2, description }: HeroSectionProps) {
  const HERO_IMAGE = '/images/hero.svg';

  return (
    <div className="bg-gradient-to-b from-[#DDEDF0] to-[#FFFFFF]">
      <div className="container mx-auto px-5 py-20 lg:px-0">
        <div className="flex flex-col items-center lg:flex-row">
          <div className="w-full lg:w-1/2">
            <div className="flex w-[85%] rtl:w-[75%]">
              <div className="text-4xl font-extrabold leading-none text-[#353535] lg:text-[72px]">
                {titleLine1}
                {' '}
                <span className="text-4xl font-extrabold leading-none text-[#5E9EA6] lg:text-[72px]">
                  {' '}
                  {titleLine2}
                </span>
              </div>
            </div>
            <div className="mt-4 text-sm text-[#888888]">
              {description}
            </div>
          </div>
          <div className="w-full lg:w-1/2">
            <Image src={HERO_IMAGE} alt="hero image" className="w-full" width={600} height={400} />
          </div>
        </div>
      </div>
    </div>
  );
}
