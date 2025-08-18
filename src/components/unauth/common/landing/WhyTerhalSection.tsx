'use client';

import Autoplay from 'embla-carousel-autoplay';
import { motion, useInView } from 'framer-motion';
import { GraduationCap, Briefcase, Plane, Building2, Wallet, Star, Search } from 'lucide-react';
import Image from 'next/image';
import React, { useMemo, useRef, useState } from 'react';

import { Card, CardContent } from '@/components/common/card';
import type { CarouselApi } from '@/components/common/carousel';
import {
    Carousel,
    CarouselContent,
    CarouselItem,
} from '@/components/common/carousel';

type Feature = {
    icon: React.ElementType;
    title: string;
    description: string;
};

const features: Feature[] = [
    {
        icon: Plane,
        title: 'Reliable packages with no surprises',
        description:
            "We offer ready-made travel packages from tried and trusted travel companies. Each package is designed to suit your needs, whether you're looking for family vacation, adventure, or an educational experience.",
    },
    {
        icon: Star,
        title: 'Real reviews to decide with confidence',
        description:
            "Don't rely solely on promises. Read reviews from travelers who have come before you and share their honest experiences. Complete transparency helps you choose the most suitable trip for you without hesitation.",
    },
    {
        icon: Search,
        title: 'Smart search and faster decision',
        description:
            'Take advantage of smart filters to find the right package in minutes. And if you need additional support, our intelligent virtual assistant will guide you step by step.',
    },
];

const screenshots: { src: string; alt: string }[] = [
    { src: '/images/login-mobile.svg', alt: 'Terhal mobile login' },
    { src: '/images/login-screen.svg', alt: 'Terhal login screen' },
    { src: '/images/hero.svg', alt: 'Terhal hero screen' },
];

export default function WhyTerhalSection() {
    const sectionRef = useRef<HTMLDivElement | null>(null);
    const isInView = useInView(sectionRef, { once: true, margin: '-100px' });
    const [api, setApi] = useState<CarouselApi | undefined>();

    useCurrentSlideIndex(api);

    return (
        <section ref={sectionRef} className="bg-white py-16 lg:py-24">
            <div className="container mx-auto grid items-center gap-10 px-5 lg:grid-cols-2 lg:px-0">
                {/* Left: 3 Feature Cards */}
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.6 }}
                    className="space-y-4"
                >
                    <h2 className="text-3xl font-extrabold text-[#353535] lg:text-4xl">
                        Why Terhal?
                    </h2>
                    <p className="text-sm text-[#6B7280] lg:text-base">
                        Discover what makes Terhal the smarter way to plan and book your trips.
                    </p>

                    <div className="mt-6 grid gap-4">
                        {features.map((f, idx) => (
                            <motion.div
                                key={f.title}
                                initial={{ opacity: 0, y: 16 }}
                                animate={isInView ? { opacity: 1, y: 0 } : {}}
                                transition={{ duration: 0.5, delay: 0.1 + idx * 0.1 }}
                            >
                                <Card className="rounded-2xl border-[#F1F5F9]">
                                    <CardContent className="flex items-start gap-4 p-5">
                                        <div className="flex size-12 w-max-12 min-w-12 items-center justify-center rounded-xl bg-[#F7FAFB] text-[#5E9EA6]">
                                            <f.icon className="size-6" />
                                        </div>
                                        <div className="space-y-1">
                                            <h3 className="text-lg font-semibold text-[#1F2937]">
                                                {f.title}
                                            </h3>
                                            <p className="text-sm text-[#6B7280]">{f.description}</p>
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </div>

                    {/* Facilities Marquee inside left column */}
                    <FacilitiesMarquee />
                </motion.div>

                {/* Right: Auto slider screenshots */}
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.6, delay: 0.1 }}
                    className="relative"
                >
                    <div className="relative">
                        <Carousel
                            className="w-full"
                            setApi={setApi}
                            opts={{ loop: true, align: 'start', duration: 30 }}
                            plugins={useMemo(
                                () => [
                                    Autoplay({ delay: 6000, stopOnInteraction: false, stopOnMouseEnter: true }),
                                ],
                                []
                            )}
                        >
                            <CarouselContent>
                                {screenshots.map((item, index) => (
                                    <CarouselItem key={index} className="lg:basis-full">
                                        <Card className="rounded-2xl">
                                            <CardContent className="p-2">
                                                <div className="relative h-[360px] md:h-[420px] lg:h-[480px] w-full overflow-hidden rounded-xl">
                                                    <Image
                                                        src={item.src}
                                                        alt={item.alt}
                                                        fill
                                                        sizes="(max-width: 1024px) 100vw, 50vw"
                                                        className="object-contain"
                                                        unoptimized
                                                    />
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </CarouselItem>
                                ))}
                            </CarouselContent>
                        </Carousel>


                    </div>
                </motion.div>
            </div>
        </section>
    );
}

function useCurrentSlideIndex(api?: CarouselApi) {
    const [index, setIndex] = useState(0);
    React.useEffect(() => {
        if (!api) return;
        const update = () => setIndex(api.selectedScrollSnap());
        update();
        api.on('select', update);
        api.on('reInit', update);
        return () => {
            api.off('select', update);
            api.off('reInit', update);
        };
    }, [api]);
    return index;
}

type FacilityItem = {
    icon: React.ElementType;
    label: string;
};

const FACILITIES: FacilityItem[] = [
    { icon: GraduationCap, label: 'Educational packages' },
    { icon: Briefcase, label: 'Business packages' },
    { icon: Plane, label: 'Flight assistance' },
    { icon: Building2, label: 'Hotel booking' },
    { icon: Wallet, label: 'Secure payments' },
];

function FacilitiesMarquee() {
    const trackRef = React.useRef<HTMLDivElement | null>(null);
    const [isPaused, setPaused] = React.useState(false);

    // translateX in pixels; we will continuously decrease to scroll left
    const translateRef = React.useRef(0);
    const lastTimeRef = React.useRef<number | null>(null);

    React.useEffect(() => {
        let raf = 0;
        const SPEED_PX_PER_SEC = 60; // adjust to control speed
        const loop = (time: number) => {
            if (isPaused) {
                lastTimeRef.current = time;
                raf = requestAnimationFrame(loop);
                return;
            }
            const last = lastTimeRef.current ?? time;
            const dt = Math.min(32, time - last); // cap delta for stability
            lastTimeRef.current = time;

            // move left
            translateRef.current -= (SPEED_PX_PER_SEC * dt) / 1000;

            const track = trackRef.current;
            if (track) {
                // width of one group (half, because we duplicate the items)
                const groupWidth = track.scrollWidth / 2;
                // loop back when we have scrolled past one group
                if (-translateRef.current >= groupWidth) {
                    translateRef.current += groupWidth;
                }
                track.style.transform = `translate3d(${translateRef.current}px, 0px, 0px)`;
            }
            raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(raf);
    }, [isPaused]);

    const pills = React.useMemo(() => [...FACILITIES, ...FACILITIES], []);

    return (
        <div
            className="mt-6 w-full overflow-hidden rounded-2xl border border-[#EEF2F7] bg-[#F7FAFF] px-3 py-3"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
        >
            <div
                ref={trackRef}
                className="flex w-max items-center gap-3 will-change-transform"
                style={{ transform: 'translate3d(0px, 0px, 0px)' }}
            >
                {pills.map((item, idx) => (
                    <span
                        key={`${item.label}-${idx}`}
                        className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-[#374151] shadow-sm ring-1 ring-[#E5E7EB]"
                    >
                        <item.icon className="size-5 text-[#5E9EA6]" />
                        {item.label}
                    </span>
                ))}
            </div>
        </div>
    );
}


