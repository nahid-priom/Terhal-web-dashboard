export default function CenteredLayout(props: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  return <div className="flex min-h-screen w-full">{props.children}</div>;
}
