import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

/**
 * Generates and downloads a comprehensive PDF Report matching Web & Android datasets
 */
export const exportToPDF = ({
  filteredPatients = [],
  filteredMaternal = [],
  filteredChildren = [],
  filteredConsultations = [],
  stats = {},
  filters = {},
  workerId = "ASH-1001",
}) => {
  const pdf = new jsPDF("p", "mm", "a4");
  const pageWidth = pdf.internal.pageSize.getWidth();
  let currentY = 15;

  // Header Banner
  pdf.setFillColor(25, 118, 210); // #1976D2 Primary
  pdf.rect(0, 0, pageWidth, 28, "F");

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(18);
  pdf.setTextColor(255, 255, 255);
  pdf.text("ASHA EHR COMPANION", 14, 12);

  pdf.setFontSize(11);
  pdf.setFont("helvetica", "normal");
  pdf.text("Healthcare Analytics & Executive Summary", 14, 20);

  pdf.setFontSize(9);
  pdf.text(`Worker ID: ${workerId || "ASH-1001"}`, pageWidth - 14, 12, { align: "right" });
  pdf.text(`Generated: ${new Date().toLocaleString()}`, pageWidth - 14, 20, { align: "right" });

  currentY = 35;

  // Filter Info Box
  pdf.setFillColor(244, 248, 252);
  pdf.setDrawColor(220, 230, 242);
  pdf.roundedRect(14, currentY, pageWidth - 28, 16, 2, 2, "FD");

  pdf.setFontSize(9);
  pdf.setTextColor(50, 50, 50);
  pdf.setFont("helvetica", "bold");
  pdf.text("Report Filter Parameters:", 18, currentY + 6);

  pdf.setFont("helvetica", "normal");
  const filterText = `Date Range: ${filters.dateRange || "All Time"} | Village: ${
    filters.village || "All Villages"
  } | Gender: ${filters.gender || "All Genders"} | Search: "${filters.search || "None"}"`;
  pdf.text(filterText, 18, currentY + 11);

  currentY += 22;

  // Executive Summary Key Metrics Table
  pdf.setFontSize(13);
  pdf.setFont("helvetica", "bold");
  pdf.setTextColor(13, 71, 161);
  pdf.text("1. Key Metric Summary", 14, currentY);
  currentY += 4;

  const summaryBody = [
    [
      "Total Patients",
      stats.totalPatients || filteredPatients.length || 0,
      "Male Patients",
      stats.malePatients || 0,
    ],
    [
      "Female Patients",
      stats.femalePatients || 0,
      "Pregnant Women (Maternal)",
      stats.totalMaternal || 0,
    ],
    [
      "High Risk Pregnancies/Cases",
      stats.highRiskMaternal || stats.highRiskCount || 0,
      "Children Records",
      stats.totalChildren || filteredChildren.length || 0,
    ],
    [
      "Malnourished Children",
      stats.malnourishedCount || 0,
      "Vaccinations Due",
      stats.pendingVaccines || 0,
    ],
    [
      "Vaccinations Completed",
      stats.completedVaccines || 0,
      "AI High Risk Patients",
      stats.aiHighRiskCount || 0,
    ],
    [
      "Telemedicine Consultations",
      stats.totalConsultations || filteredConsultations.length || 0,
      "Today's Visits / Registrations",
      stats.todayVisits || 0,
    ],
    [
      "Emergency Cases",
      stats.emergencyCount || 0,
      "Villages Covered",
      stats.totalVillages || 0,
    ],
  ];

  autoTable(pdf, {
    startY: currentY,
    head: [["Metric Header", "Value", "Metric Header", "Value"]],
    body: summaryBody,
    theme: "grid",
    headStyles: {
      fillColor: [25, 118, 210],
      textColor: 255,
      fontStyle: "bold",
      fontSize: 9,
    },
    styles: {
      fontSize: 9,
      cellPadding: 3,
    },
    columnStyles: {
      0: { fontStyle: "bold", fillColor: [240, 244, 248] },
      1: { fontStyle: "bold", textColor: [25, 118, 210] },
      2: { fontStyle: "bold", fillColor: [240, 244, 248] },
      3: { fontStyle: "bold", textColor: [25, 118, 210] },
    },
    margin: { left: 14, right: 14 },
  });

  currentY = pdf.lastAutoTable.finalY + 10;

  // Table 2: Recent Patients Overview
  pdf.setFontSize(12);
  pdf.setFont("helvetica", "bold");
  pdf.setTextColor(13, 71, 161);
  pdf.text(`2. Patients Summary (${filteredPatients.length} Records)`, 14, currentY);
  currentY += 4;

  const patientRows = filteredPatients.map((p) => [
    p.patientName || p.fullName || p.name || "N/A",
    p.patientId || p.id || "N/A",
    p.age ? `${p.age} yrs` : "N/A",
    p.gender || "N/A",
    p.village || "N/A",
    p.riskLevel || "Low",
    p.vaccinationStatus || p.status || "Pending",
    p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "N/A",
  ]);

  autoTable(pdf, {
    startY: currentY,
    head: [["Patient Name", "Patient ID", "Age", "Gender", "Village", "Risk Level", "Vaccination", "Date"]],
    body: patientRows.length > 0 ? patientRows : [["No patient records matching current filters", "", "", "", "", "", "", ""]],
    theme: "striped",
    headStyles: {
      fillColor: [13, 71, 161],
      textColor: 255,
      fontSize: 8.5,
    },
    styles: {
      fontSize: 8,
      cellPadding: 2.5,
    },
    margin: { left: 14, right: 14 },
  });

  currentY = pdf.lastAutoTable.finalY + 10;

  // Check for new page if space is low
  if (currentY > 230) {
    pdf.addPage();
    currentY = 20;
  }

  // Table 3: Maternal Records
  pdf.setFontSize(12);
  pdf.setFont("helvetica", "bold");
  pdf.setTextColor(13, 71, 161);
  pdf.text(`3. Maternal Health Records (${filteredMaternal.length} Records)`, 14, currentY);
  currentY += 4;

  const maternalRows = filteredMaternal.map((m) => [
    m.motherName || m.fullName || m.name || "N/A",
    m.age ? `${m.age} yrs` : "N/A",
    m.village || "N/A",
    m.edd || m.dueDate || "N/A",
    m.highRisk || m.riskLevel === "High" ? "HIGH RISK" : "Normal",
    m.ancVisits ? `${m.ancVisits} visits` : "0",
  ]);

  autoTable(pdf, {
    startY: currentY,
    head: [["Mother Name", "Age", "Village", "EDD / Due Date", "Risk Status", "ANC Visits"]],
    body: maternalRows.length > 0 ? maternalRows : [["No maternal records available", "", "", "", "", ""]],
    theme: "striped",
    headStyles: {
      fillColor: [25, 118, 210],
      textColor: 255,
      fontSize: 8.5,
    },
    styles: {
      fontSize: 8,
      cellPadding: 2.5,
    },
    margin: { left: 14, right: 14 },
  });

  currentY = pdf.lastAutoTable.finalY + 10;

  if (currentY > 230) {
    pdf.addPage();
    currentY = 20;
  }

  // Table 4: Child Health Records
  pdf.setFontSize(12);
  pdf.setFont("helvetica", "bold");
  pdf.setTextColor(13, 71, 161);
  pdf.text(`4. Child Health Records (${filteredChildren.length} Records)`, 14, currentY);
  currentY += 4;

  const childRows = filteredChildren.map((c) => [
    c.childName || c.name || "N/A",
    c.motherName || "N/A",
    c.gender || "N/A",
    c.age || c.dob || "N/A",
    c.nutritionStatus || "Normal",
    c.vaccinationStatus || "Pending",
  ]);

  autoTable(pdf, {
    startY: currentY,
    head: [["Child Name", "Mother Name", "Gender", "Age / DOB", "Nutrition Status", "Vaccination"]],
    body: childRows.length > 0 ? childRows : [["No child records available", "", "", "", "", ""]],
    theme: "striped",
    headStyles: {
      fillColor: [13, 71, 161],
      textColor: 255,
      fontSize: 8.5,
    },
    styles: {
      fontSize: 8,
      cellPadding: 2.5,
    },
    margin: { left: 14, right: 14 },
  });

  currentY = pdf.lastAutoTable.finalY + 10;

  // Add Page Footer to all pages
  const pageCount = pdf.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    pdf.setPage(i);
    pdf.setFontSize(8);
    pdf.setTextColor(130, 130, 130);
    pdf.setDrawColor(220, 220, 220);
    pdf.line(14, 282, pageWidth - 14, 282);
    pdf.text("ASHA EHR Companion - Confidential Healthcare Analytics Report", 14, 287);
    pdf.text(`Page ${i} of ${pageCount}`, pageWidth - 14, 287, { align: "right" });
  }

  pdf.save(`ASHA_Healthcare_Report_${new Date().toISOString().split("T")[0]}.pdf`);
};

/**
 * Generates and downloads a multi-sheet Excel Workbook matching Web & Android datasets
 */
export const exportToExcel = ({
  filteredPatients = [],
  filteredMaternal = [],
  filteredChildren = [],
  filteredConsultations = [],
  stats = {},
  workerId = "ASH-1001",
}) => {
  const workbook = XLSX.utils.book_new();

  // 1. Executive Summary Sheet
  const summaryData = [
    { Parameter: "ASHA EHR Healthcare Report", Value: "" },
    { Parameter: "Worker ID", Value: workerId || "ASH-1001" },
    { Parameter: "Generated Date", Value: new Date().toLocaleString() },
    { Parameter: "Total Patients", Value: stats.totalPatients || filteredPatients.length || 0 },
    { Parameter: "Male Patients", Value: stats.malePatients || 0 },
    { Parameter: "Female Patients", Value: stats.femalePatients || 0 },
    { Parameter: "Pregnant Women (Maternal)", Value: stats.totalMaternal || 0 },
    { Parameter: "High Risk Pregnancies", Value: stats.highRiskMaternal || stats.highRiskCount || 0 },
    { Parameter: "Child Records", Value: stats.totalChildren || filteredChildren.length || 0 },
    { Parameter: "Malnourished Children", Value: stats.malnourishedCount || 0 },
    { Parameter: "Vaccinations Due", Value: stats.pendingVaccines || 0 },
    { Parameter: "Completed Vaccinations", Value: stats.completedVaccines || 0 },
    { Parameter: "AI High Risk Patients", Value: stats.aiHighRiskCount || 0 },
    { Parameter: "Telemedicine Consultations", Value: stats.totalConsultations || filteredConsultations.length || 0 },
    { Parameter: "Today's Visits / Registrations", Value: stats.todayVisits || 0 },
    { Parameter: "Emergency Cases", Value: stats.emergencyCount || 0 },
    { Parameter: "Villages Covered", Value: stats.totalVillages || 0 },
  ];
  const summarySheet = XLSX.utils.json_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(workbook, summarySheet, "Executive Summary");

  // 2. Patients Sheet
  const patientData = filteredPatients.map((p, idx) => ({
    "#": idx + 1,
    "Patient ID": p.patientId || p.id || "N/A",
    "Patient Name": p.patientName || p.fullName || p.name || "N/A",
    Age: p.age || "N/A",
    Gender: p.gender || "N/A",
    Village: p.village || "N/A",
    "Phone Number": p.phone || p.contact || "N/A",
    "Risk Level": p.riskLevel || "Low",
    "Vaccination Status": p.vaccinationStatus || p.status || "Pending",
    Symptoms: p.symptoms || "None",
    "Registration Date": p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "N/A",
  }));
  const patientSheet = XLSX.utils.json_to_sheet(
    patientData.length > 0 ? patientData : [{ Status: "No patients found" }]
  );
  XLSX.utils.book_append_sheet(workbook, patientSheet, "Patients");

  // 3. Maternal Records Sheet
  const maternalData = filteredMaternal.map((m, idx) => ({
    "#": idx + 1,
    "Mother Name": m.motherName || m.fullName || m.name || "N/A",
    Age: m.age || "N/A",
    Village: m.village || "N/A",
    "EDD / Due Date": m.edd || m.dueDate || "N/A",
    "High Risk Flag": m.highRisk || m.riskLevel === "High" ? "YES" : "NO",
    "ANC Visits Count": m.ancVisits || 0,
    "Blood Group": m.bloodGroup || "N/A",
    "Registration Date": m.createdAt ? new Date(m.createdAt).toLocaleDateString() : "N/A",
  }));
  const maternalSheet = XLSX.utils.json_to_sheet(
    maternalData.length > 0 ? maternalData : [{ Status: "No maternal records found" }]
  );
  XLSX.utils.book_append_sheet(workbook, maternalSheet, "Maternal Records");

  // 4. Child Records Sheet
  const childData = filteredChildren.map((c, idx) => ({
    "#": idx + 1,
    "Child Name": c.childName || c.name || "N/A",
    "Mother Name": c.motherName || "N/A",
    Gender: c.gender || "N/A",
    "Age / DOB": c.age || c.dob || "N/A",
    Village: c.village || "N/A",
    "Nutrition Status": c.nutritionStatus || "Normal",
    "Vaccination Status": c.vaccinationStatus || "Pending",
    "Weight (kg)": c.weight || "N/A",
    "Height (cm)": c.height || "N/A",
  }));
  const childSheet = XLSX.utils.json_to_sheet(
    childData.length > 0 ? childData : [{ Status: "No child records found" }]
  );
  XLSX.utils.book_append_sheet(workbook, childSheet, "Child Records");

  // 5. Telemedicine Consultations Sheet
  const consultationData = filteredConsultations.map((cs, idx) => ({
    "#": idx + 1,
    "Patient Name": cs.patientName || "N/A",
    Doctor: cs.doctorName || cs.doctor || "N/A",
    "Symptoms / Reason": cs.symptoms || cs.reason || "N/A",
    "Consultation Date": cs.createdAt ? new Date(cs.createdAt).toLocaleDateString() : "N/A",
    Status: cs.status || "Completed",
    Notes: cs.notes || "None",
  }));
  const consultationSheet = XLSX.utils.json_to_sheet(
    consultationData.length > 0 ? consultationData : [{ Status: "No consultations found" }]
  );
  XLSX.utils.book_append_sheet(workbook, consultationSheet, "Consultations");

  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  const blob = new Blob([excelBuffer], {
    type: "application/octet-stream",
  });

  saveAs(blob, `ASHA_Healthcare_Report_${new Date().toISOString().split("T")[0]}.xlsx`);
};

/**
 * Downloads a SVG / Canvas chart as PNG image
 */
export const downloadChartAsPNG = (chartId, filename = "Chart_Export.png") => {
  const container = document.getElementById(chartId);
  if (!container) return;

  const svgElement = container.querySelector("svg");
  if (!svgElement) return;

  const svgData = new XMLSerializer().serializeToString(svgElement);
  const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);

  const image = new Image();
  image.onload = () => {
    const canvas = document.createElement("canvas");
    const bbox = svgElement.getBoundingClientRect();
    canvas.width = (bbox.width || 600) * 2;
    canvas.height = (bbox.height || 350) * 2;

    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.scale(2, 2);
    ctx.drawImage(image, 0, 0);

    const imgURI = canvas.toDataURL("image/png");
    const evt = new MouseEvent("click", {
      view: window,
      bubbles: false,
      cancelable: true,
    });

    const a = document.createElement("a");
    a.setAttribute("download", filename);
    a.setAttribute("href", imgURI);
    a.setAttribute("target", "_blank");
    a.dispatchEvent(evt);
    URL.revokeObjectURL(url);
  };
  image.src = url;
};
