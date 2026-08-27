import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

/**
 * Export Vaccination Data to PDF
 */
export const exportVaccinationsPDF = (vaccinations = [], summaryMetrics = {}, workerId = "ASH-1001") => {
  const doc = jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const currentDate = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const totalRecords = vaccinations.length;

  // Header Banner
  doc.setFillColor(25, 118, 210); // #1976D2
  doc.rect(0, 0, 297, 26, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text("ASHA EHR COMPANION - IMMUNIZATION MANAGEMENT", 14, 16);

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(`Worker ID: ${workerId}  |  Date Generated: ${currentDate}`, 180, 16);

  // Summary Metrics Banner with Total Records
  doc.setFillColor(244, 248, 252);
  doc.roundedRect(14, 30, 269, 14, 3, 3, "F");

  doc.setTextColor(13, 71, 161);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");

  const completed = summaryMetrics?.completed || 0;
  const dueToday = summaryMetrics?.dueToday || 0;
  const upcoming = summaryMetrics?.upcoming || 0;
  const overdue = summaryMetrics?.overdue || 0;

  doc.text(
    `Total Records: ${totalRecords}   |   Completed: ${completed}   |   Due Today: ${dueToday}   |   Upcoming: ${upcoming}   |   Overdue: ${overdue}`,
    20,
    39
  );

  // Table Columns
  const tableColumn = [
    "Vaccination ID",
    "Child Name",
    "Vaccine Name",
    "Stage",
    "Vaccination Date",
    "Due Date",
    "Status",
  ];

  const tableRows = vaccinations.map((item) => {
    const vaxId = item.vaccinationId || item.id || (item._id && item._id.substring(0, 8)) || "VAC-1001";
    const childName = item.childName || item.patientName || "N/A";
    const vaccineName = item.vaccineName || item.vaccine || "N/A";
    const stage = item.vaccineStage || item.doseNumber || item.dose || "Dose 1";
    const vaxDate = item.vaccinationDate || item.administeredDate || "Pending";
    const dueDate = item.dueDate || item.scheduledDate || "N/A";
    const status = item.status || "Upcoming";

    return [vaxId, childName, vaccineName, stage, vaxDate, dueDate, status];
  });

  // Generate Table safely using autoTable function
  autoTable(doc, {
    startY: 48,
    head: [tableColumn],
    body: tableRows,
    theme: "striped",
    headStyles: {
      fillColor: [25, 118, 210],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 9.5,
    },
    bodyStyles: {
      fontSize: 9,
      textColor: [38, 50, 56],
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    margin: { left: 14, right: 14 },
    didParseCell: (data) => {
      if (data.section === "body" && data.column.index === 6) {
        const val = data.cell.raw;
        if (val === "Completed") {
          data.cell.styles.textColor = [46, 125, 50];
          data.cell.styles.fontStyle = "bold";
        } else if (val === "Due Today") {
          data.cell.styles.textColor = [230, 81, 0];
          data.cell.styles.fontStyle = "bold";
        } else if (val === "Overdue") {
          data.cell.styles.textColor = [198, 40, 40];
          data.cell.styles.fontStyle = "bold";
        } else {
          data.cell.styles.textColor = [2, 119, 189];
        }
      }
    },
  });

  // Footer
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(120, 144, 156);
    doc.text(
      `Page ${i} of ${pageCount} - ASHA EHR Companion (Immunization Management System)`,
      14,
      doc.internal.pageSize.height - 8
    );
  }

  doc.save(`ASHA_Immunization_Report_${currentDate.replace(/[\s,]+/g, "_")}.pdf`);
};

/**
 * Export Vaccination Data to Excel (.xlsx)
 */
export const exportVaccinationsExcel = (vaccinations = [], workerId = "ASH-1001") => {
  const dataToExport = vaccinations.map((item, index) => ({
    "S.No": index + 1,
    "Vaccination ID": item.vaccinationId || item.id || (item._id && item._id.substring(0, 8)) || "N/A",
    "Child Name": item.childName || item.patientName || "N/A",
    "Mother Name": item.motherName || item.parentName || "N/A",
    Village: item.village || "N/A",
    "Vaccine Name": item.vaccineName || item.vaccine || "N/A",
    Stage: item.vaccineStage || item.doseNumber || item.dose || "Dose 1",
    "Vaccination Date": item.vaccinationDate || item.administeredDate || "Pending",
    "Due Date": item.dueDate || item.scheduledDate || "N/A",
    Status: item.status || "Upcoming",
    "Health Center": item.healthCenter || "N/A",
    "Batch Number": item.batchNumber || "N/A",
    "Administered By": item.administeredBy || "N/A",
    "Worker ID": item.workerId || workerId,
  }));

  const worksheet = XLSX.utils.json_to_sheet(dataToExport);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Immunization_Records");

  const fileName = `Vaccination_Registry_${new Date().toISOString().slice(0, 10)}.xlsx`;
  XLSX.writeFile(workbook, fileName);
};
