"use client";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

type InvoiceDetails = Record<string, any>;

export function exportToPDF(
  invoice: InvoiceDetails,
  title = "Payment Invoice",
  fileName = "invoice.pdf"
) {
  const doc = new jsPDF();
  let cursorY = 20;

  /* =========================
     HEADER
  ========================== */
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text(title, 14, cursorY);

  cursorY += 10;

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Dear mena test,", 14, cursorY);

  cursorY += 6;

  doc.text(
    "Thank you for choosing our services. Please find below your payment details:",
    14,
    cursorY
  );

  cursorY += 8;

  /* =========================
     TABLE DATA
  ========================== */
  const tableBody = Object.entries(invoice).map(([key, value]) => [
    key
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase()),
    value ?? "-"
  ]);

  autoTable(doc, {
    startY: cursorY,
    theme: "grid",
    body: tableBody,

    styles: {
      fontSize: 10,
      cellPadding: 5,
      textColor: [0, 0, 0],
      lineColor: [230, 230, 230],
      lineWidth: 0.5,
    },

    columnStyles: {
      0: {
        fontStyle: "bold",
        fillColor: [249, 250, 251], // light gray
        textColor: [55, 65, 81],
        cellWidth: 60,
      },
      1: {
        fillColor: [255, 255, 255],
        cellWidth: "auto",
      },
    },

    didDrawPage: () => {
      // Footer
      doc.setFontSize(9);
      doc.setTextColor(150);
      doc.text(
        "If you have any questions or need further assistance, feel free to contact us.",
        14,
        doc.internal.pageSize.height - 20
      );

      doc.text(
        "© 2025 Terhal. All rights reserved.",
        doc.internal.pageSize.width / 2,
        doc.internal.pageSize.height - 10,
        { align: "center" }
      );
    },
  });

  doc.save(fileName);
}
