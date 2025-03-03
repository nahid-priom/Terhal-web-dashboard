import { motion, useInView } from 'framer-motion';
import Image from 'next/image';
import { useRef } from 'react';

interface JoinUsSectionProps {
  joinUsText: string;
  des: string;
}

export default function JoinUsSection({ joinUsText, des }: JoinUsSectionProps) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' }); // ✅ Runs only once

  return (
    <div ref={ref} className="w-full bg-[#E0F2F0] py-20">
      <div className="container mx-auto text-center">
        {/* Heading Animation */}
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="text-3xl font-bold text-[#353535]"
        >
          {joinUsText}
        </motion.h2>

        {/* Description Animation */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
          className="mx-auto my-5 w-[70%] text-base text-[#888888]"
        >
          {des}
        </motion.p>

        {/* App Store Buttons with Hover Animation */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.4, ease: 'easeOut' }}
          className="flex flex-col items-center justify-center gap-3 lg:flex-row"
        >
          <motion.div whileHover={{ scale: 1.1 }} transition={{ duration: 0.2 }}>
            <Image src="/images/google-play.png" alt="Google Play" width={220} height={60} />
          </motion.div>
          <motion.div whileHover={{ scale: 1.1 }} transition={{ duration: 0.2 }}>
            <Image src="/images/apple-store.png" alt="Apple Store" width={220} height={60} />
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
