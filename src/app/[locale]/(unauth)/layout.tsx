/** Opt out of static prerender to avoid useContext null (ReactQueryProvider/client hooks). */
export const dynamic = 'force-dynamic';

import UnauthLayoutClient from './UnauthLayoutClient';

export default function Layout(props: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  return <UnauthLayoutClient params={props.params}>{props.children}</UnauthLayoutClient>;
}
