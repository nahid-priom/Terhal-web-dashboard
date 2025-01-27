import ReactQueryProvider from '@/components/common/ReactQueryProvider';

export default function AuthLayout(props: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  return (
    <>
      <ReactQueryProvider>
        {props.children}
      </ReactQueryProvider>
    </>
  );
}
