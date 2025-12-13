"use client";
import { useState } from "react";
import { toast } from "@/components/hooks/common/use-toast";
import { ChevronDown } from "lucide-react";

type Props = {
    onExportPDF: () => void;
    onExportExcel: () => void;
};

export default function ExportMenu({ onExportPDF, onExportExcel }: Props) {
    const [open, setOpen] = useState(false);

    const handleExportPDF = () => {
        try {
            onExportPDF();
            toast({ description: "Exported to PDF successfully", variant: "success" });
        } catch (err) {
            console.error(err);
            toast({ description: "Failed to export PDF", variant: "error" });
        } finally {
            setOpen(false);
        }
    };

    const handleExportExcel = () => {
        try {
            onExportExcel();
            toast({ description: "Exported to Excel successfully", variant: "success" });
        } catch (err) {
            console.error(err);
            toast({ description: "Failed to export Excel", variant: "error" });
        } finally {
            setOpen(false);
        }
    };

    return (
        <div className="relative flex justify-start items-center gap-2">
            {/* Clickable box */}
            <div
                className="border rounded-lg px-3 py-2 bg-white cursor-pointer flex items-center justify-between gap-2"
                onClick={() => setOpen((prev) => !prev)}
            >
                <span className="text-gray-700 text-sm">Export</span>
                <span className="text-gray-500 text-xs"><ChevronDown /></span>
            </div>

            {/* Dropdown */}
            {open && (
                <div className="absolute top-[40px] !right-[25px] w-[140px] bg-white shadow rounded-lg border z-40">
                    <div
                        className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                        onClick={handleExportPDF}
                    >
                        Export to PDF
                    </div>
                    <div
                        className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                        onClick={handleExportExcel}
                    >
                        Export to Excel
                    </div>
                </div>
            )}
        </div>
    );
}
