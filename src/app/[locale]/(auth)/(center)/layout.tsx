export default function CenteredLayout(props: { children: React.ReactNode; params: { locale: string } }) {
  return <div className="flex min-h-screen w-full">{props.children}</div>;
}
