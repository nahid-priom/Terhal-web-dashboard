import StatusHistoryClient from "./StatusHistoryClient";

export default async function StatusHistoryPage({
    params,
}: {
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;

    return <StatusHistoryClient locale={locale} />;
}
