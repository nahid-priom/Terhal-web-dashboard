export const StatusBadge = ({ status }: { status: string }) => {
    const base = "px-3 py-1 rounded-full text-xs font-medium";
    const variants: Record<string, string> = {
        approved: "bg-green-100 text-green-700",
        rejected: "bg-red-100 text-red-700",
        pending: "bg-yellow-100 text-yellow-700",
    };
    return (
        <span className={`${base} ${variants[status] || "bg-gray-100"}`}>
            {(status || "")?.toUpperCase()}
        </span>
    );
};