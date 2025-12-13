"use client";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

type InvoiceDetails = Record<string, any>;

export function exportToPDF(
    invoice: InvoiceDetails,
    text="Invoice Details",
    fileName = "details.pdf"
) {
    const doc = new jsPDF();

    // Title
    doc.setFontSize(16);
    doc.text(text, 14, 20);

    // Convert object to table rows
    const tableBody = Object.entries(invoice).map(([key, value]) => [
        key.replace(/_/g, " ").toUpperCase(),
        value ?? "-"
    ]);

    autoTable(doc, {
        startY: 30,
        head: [["Field", "Value"]],
        body: tableBody,
        styles: {
            fontSize: 10,
            cellPadding: 4
        },
        headStyles: {
            fillColor: [219, 234, 254],
            textColor: [30, 64, 175],
            fontStyle: "bold",
        },

        columnStyles: {
            0: { fontStyle: "bold", cellWidth: 60 },
            1: { cellWidth: "auto" }
        }
    });

    doc.save(fileName);
}
