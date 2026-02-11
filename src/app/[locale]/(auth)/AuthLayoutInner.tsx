"use client";

import AuthLayoutClient from "@/app/[locale]/(auth)/AuthLayoutClient";
import ReactQueryProvider from "@/components/common/ReactQueryProvider";
import React from "react";

function ErrorBoundaryFallback({ children }: { children: React.ReactNode }) {
  try {
    return <>{children}</>;
  } catch (err) {
    console.error("ErrorBoundaryFallback caught:", err);
    return null;
  }
}

export default function AuthLayoutInner(props: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  return (
    <ReactQueryProvider>
      <ErrorBoundaryFallback>
        <AuthLayoutClient>{props.children}</AuthLayoutClient>
      </ErrorBoundaryFallback>
    </ReactQueryProvider>
  );
}
