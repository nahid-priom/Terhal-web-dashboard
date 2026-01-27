function VisibilityFilters({
    value,
    onChange,
}: {
    value: "all" | "visible" | "invisible";
    onChange: (value: "all" | "visible" | "invisible") => void;
}) {
    return (
        <select
            value={value}
            onChange={(e) => onChange(e.target.value as any)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
        >
            <option value="all">All</option>
            <option value="visible">Visible</option>
            <option value="invisible">Invisible</option>
        </select>
    );
}
export default VisibilityFilters