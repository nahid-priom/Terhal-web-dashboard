"use client";
import AuthLayoutClient from '@/app/[locale]/(auth)/AuthLayoutClient';
import ReactQueryProvider from '@/components/common/ReactQueryProvider';

export default function AuthLayout(props: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  return (
    <>
      <ReactQueryProvider>
        <AuthLayoutClient>
          {props.children}
        </AuthLayoutClient>
      </ReactQueryProvider>
    </>
  );
}
