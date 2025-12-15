import StatusHistoryClient from "./StatusHistoryClient";

export default function StatusHistoryPage({
    params,
}: {
    params: { locale: string };
}) {
    return <StatusHistoryClient locale={params.locale} />;
}
