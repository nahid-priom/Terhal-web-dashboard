"use client";

import Image from 'next/image';
import { useEffect, use } from 'react';
import { useRouter } from 'next/navigation';

import { isAuthenticated as checkIsAuthenticated } from '@/utils/authUtils';

import AgencyLoginForm from '@/components/auth/AgencyLogin';

const AgencySignInPage = (props: { params: Promise<{ locale: string }> }) => {
    const params = use(props.params);
    const router = useRouter();

    useEffect(() => {
        if (checkIsAuthenticated()) {
            router.replace(`/${params.locale}/panel/offers`);
        }
    }, [router, params.locale]);

    return (
        <div className="flex overflow-hidden w-full flex-col items-start bg-[#deebed] md:flex-row md:bg-white ">
            <div className="w-full md:flex-[.66]">
                <Image
                    src="/images/login-screen.svg"
                    width={100}
                    height={100}
                    className="hidden w-full object-cover md:block lg:h-screen"
                    alt="login"
                />
                <Image
                    src="/images/login-mobile.svg"
                    width={100}
                    height={100}
                    className="block h-[40vh] w-full object-cover md:hidden"
                    alt="login"
                />
            </div>
            <div className="flex h-[60vh] w-full items-center justify-center rounded-[16px] bg-white md:h-screen md:flex-[.33] md:rounded-none">
                <AgencyLoginForm params={params} />
            </div>
        </div>
    );
};

export default AgencySignInPage;

