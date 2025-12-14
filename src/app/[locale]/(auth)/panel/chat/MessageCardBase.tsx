export function MessageCardBase({
    title,
    children,
    actionLabel,
    onAction,
}: {
    title: string;
    children: React.ReactNode;
    actionLabel: string;
    onAction: () => void;
}) {
    return (
        <div className="my-2 w-[300px] max-w-sm rounded-xl border bg-white p-4 shadow-sm">
            <h3 className="mb-2 text-md font-semibold text-gray-900">
                {title}
            </h3>

            <div className="space-y-1 text-xs text-gray-600">
                {children}
            </div>

            <button
                onClick={onAction}
                className="mt-3 w-full rounded-md bg-[#5E9EA6] px-3 py-2 text-sm text-white hover:bg-[#4b8a92]"
            >
                {actionLabel}
            </button>
        </div>
    );
}
