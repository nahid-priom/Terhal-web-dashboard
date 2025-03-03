import { motion } from 'framer-motion';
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
          {/* Left Text Section */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="w-full lg:w-1/2"
          >
            <div className="flex w-[85%] rtl:w-[75%]">
              <h1 className="text-4xl font-extrabold leading-none text-[#353535] lg:text-[72px]">
                {titleLine1}
                <span className="text-[#5E9EA6]">
                  {' '}
                  {titleLine2}
                  {' '}
                </span>
              </h1>
            </div>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.3 }}
              className="mt-4 text-sm text-[#888888]"
            >
              {description}
            </motion.p>
          </motion.div>

          {/* Right Image Section */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="w-full lg:w-1/2"
          >
            <Image src={HERO_IMAGE} alt="hero image" className="w-full" width={600} height={400} />
          </motion.div>
        </div>
      </div>
    </div>
  );
}
