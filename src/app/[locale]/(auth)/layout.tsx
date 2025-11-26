// AuthLayout.tsx
"use client";
import AuthLayoutClient from "@/app/[locale]/(auth)/AuthLayoutClient";
import ReactQueryProvider from "@/components/common/ReactQueryProvider";

export default function AuthLayout(props: {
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

// minimal error boundary (you may want to place this in a separate file)
function ErrorBoundaryFallback({ children }: { children: React.ReactNode }) {
  // simple client-only boundary
  try {
    return <>{children}</>;
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("ErrorBoundaryFallback caught:", err);
    return null;
  }
}
