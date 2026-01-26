export const ReasonModal = ({
    open,
    onClose,
    reason,
    notes,
    type
}: {
    open: boolean;
    onClose: () => void;
    reason: string;
    notes?: string;
    type?: "status-change" | "deletion";
}) => {
    if (!open) return null;

    return (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[80%] overflow-y-auto">
                {type === "deletion" ? (
                    <h3 className="text-lg font-semibold text-primary-400 mb-4">
                        Booking Deleted
                    </h3>
                ) : (
                    <h3 className="text-lg font-semibold text-primary-400 mb-4">
                        Request Details
                    </h3>
                )}
                <p className="text-sm text-gray-700 mb-4 break-words">
                    {reason}
                </p>
                {notes && (
                    <div className="text-sm text-gray-500">
                        <strong>Admin Notes:</strong>
                        <p className=" max-h-[200px] overflow-y-auto break-words">{notes}</p>
                    </div>
                )}
                <div className="mt-6 text-right">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 rounded-lg bg-primary-400 text-white"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};