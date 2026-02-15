/** Opt out of static prerender to avoid useContext null (ReactQueryProvider/client hooks). */
export const dynamic = 'force-dynamic';

import AuthLayoutInner from './AuthLayoutInner';

export default function Layout(props: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  return <AuthLayoutInner params={props.params}>{props.children}</AuthLayoutInner>;
}
