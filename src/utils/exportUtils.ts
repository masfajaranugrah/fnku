import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

/**
 * Export data to PDF with auto-table
 */
export const exportToPDF = (
    data: Record<string, any>[],
    columns: { header: string; key: string }[],
    title: string,
    filename: string
) => {
    const doc = new jsPDF();

    // Title
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text(title, 14, 22);

    // Date
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Digenerate: ${new Date().toLocaleDateString("id-ID", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
    })}`, 14, 30);

    // Table
    const tableColumns = columns.map((col) => col.header);
    const tableRows = data.map((row) =>
        columns.map((col) => {
            const value = row[col.key];
            if (value === null || value === undefined) return "-";
            if (typeof value === "boolean") return value ? "Ya" : "Tidak";
            if (value instanceof Date) return value.toLocaleDateString("id-ID");
            return String(value);
        })
    );

    autoTable(doc, {
        head: [tableColumns],
        body: tableRows,
        startY: 38,
        styles: {
            fontSize: 9,
            cellPadding: 3,
        },
        headStyles: {
            fillColor: [99, 102, 241], // Indigo-500
            textColor: 255,
            fontStyle: "bold",
        },
        alternateRowStyles: {
            fillColor: [248, 250, 252], // Slate-50
        },
        margin: { top: 38 },
    });

    // Footer
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.text(
            `Halaman ${i} dari ${pageCount}`,
            doc.internal.pageSize.getWidth() / 2,
            doc.internal.pageSize.getHeight() - 10,
            { align: "center" }
        );
    }

    doc.save(`${filename}.pdf`);
};

/**
 * Export data to Excel/XLSX
 */
export const exportToExcel = (
    data: Record<string, any>[],
    columns: { header: string; key: string }[],
    sheetName: string,
    filename: string
) => {
    // Transform data to use headers
    const exportData = data.map((row) => {
        const newRow: Record<string, any> = {};
        columns.forEach((col) => {
            let value = row[col.key];
            if (value === null || value === undefined) value = "-";
            if (typeof value === "boolean") value = value ? "Ya" : "Tidak";
            if (value instanceof Date) value = value.toLocaleDateString("id-ID");
            newRow[col.header] = value;
        });
        return newRow;
    });

    // Create workbook and worksheet
    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();

    // Set column widths
    const colWidths = columns.map((col) => ({
        wch: Math.max(col.header.length, 15),
    }));
    worksheet["!cols"] = colWidths;

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

    // Generate and download
    XLSX.writeFile(workbook, `${filename}.xlsx`);
};

/**
 * Common export columns for Absensi
 */
export const absensiColumns = [
    { header: "No", key: "no" },
    { header: "Nama", key: "nama" },
    { header: "Tanggal", key: "tanggal" },
    { header: "Jam Masuk", key: "jamMasuk" },
    { header: "Status", key: "status" },
    { header: "Catatan", key: "catatan" },
];

/**
 * Common export columns for Sprint
 */
export const sprintColumns = [
    { header: "No", key: "no" },
    { header: "Nama Sprint", key: "name" },
    { header: "Goal", key: "goal" },
    { header: "Tanggal Mulai", key: "startDate" },
    { header: "Tanggal Selesai", key: "endDate" },
    { header: "Status", key: "status" },
    { header: "Story Points", key: "storyPoints" },
    { header: "Progress", key: "progress" },
];

/**
 * Common export columns for KPI
 */
export const kpiColumns = [
    { header: "No", key: "no" },
    { header: "Judul", key: "title" },
    { header: "Target", key: "target" },
    { header: "Tercapai", key: "achieved" },
    { header: "Progress (%)", key: "progress" },
    { header: "Tanggal", key: "date" },
];
