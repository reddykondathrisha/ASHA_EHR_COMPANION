import jsPDF from "jspdf";
import "jspdf-autotable";

/**
 * Generate Printable PDF Risk Assessment Report
 */
export const exportRiskReportPDF = (record, workerId = "ASH-1001") => {
  const doc = jsPDF();
  const currentDate = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const patientName = record.patientName || record.name || "Patient";
  const patientId = record.patientId || record._id?.substring(0, 6) || "P-101";
  const assessment = record.assessment || {};
  const risks = assessment.risks || {};

  // Header Banner
  doc.setFillColor(25, 118, 210); // #1976D2
  doc.rect(0, 0, 210, 24, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text("ASHA EHR COMPANION - CLINICAL AI RISK ASSESSMENT REPORT", 14, 15);

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(`Generated: ${currentDate}`, 160, 15);

  // Disclaimer Sub-Banner
  doc.setFillColor(255, 243, 224);
  doc.rect(14, 28, 182, 10, "F");
  doc.setTextColor(230, 81, 0);
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "bold");
  doc.text(
    "NOTICE: Clinical Decision-Support Tool for ASHA Workers. Not a replacement for physician diagnosis.",
    18,
    34.5
  );

  // Demographics Box
  doc.setFillColor(244, 248, 252);
  doc.roundedRect(14, 42, 182, 34, 3, 3, "F");

  doc.setTextColor(13, 71, 161);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text(`Patient: ${patientName} (${patientId})`, 20, 52);

  doc.setFontSize(9.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(55, 71, 79);

  doc.text(`Age / Gender: ${record.age || "32"} Yrs / ${record.gender || "Female"}`, 20, 60);
  doc.text(`Village: ${record.village || "Sakibanda"}`, 110, 60);
  doc.text(`ASHA Worker: ${workerId}`, 20, 68);
  doc.text(`Next Follow-up Date: ${assessment.nextFollowup || "7 Days"}`, 110, 68);

  // Overall Health Risk Score Meter Box
  const overallScore = assessment.overallScore || 45;
  const overallLevel = assessment.overallLevel || "Moderate";

  let scoreColor = [76, 175, 80];
  if (overallLevel === "High") scoreColor = [244, 67, 54];
  else if (overallLevel === "Moderate") scoreColor = [255, 152, 0];

  doc.setFillColor(scoreColor[0], scoreColor[1], scoreColor[2]);
  doc.roundedRect(14, 80, 182, 18, 3, 3, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text(
    `OVERALL HEALTH RISK SCORE: ${overallScore}%  (${overallLevel.toUpperCase()} RISK LEVEL)`,
    20,
    91
  );

  // Health Parameters Table
  const paramColumns = ["Parameter", "Recorded Value", "Normal Range", "Clinical Status"];
  const paramRows = [
    ["Blood Pressure", `${record.systolic || 120}/${record.diastolic || 80} mmHg`, "< 120/80 mmHg", risks.hypertension?.level || "Normal"],
    ["Fasting Sugar", `${record.sugar || 95} mg/dL`, "70 - 99 mg/dL", risks.diabetes?.level || "Normal"],
    ["Hemoglobin", `${record.hb || 12.5} g/dL`, "12.0 - 15.5 g/dL", risks.anemia?.level || "Normal"],
    ["BMI (Body Mass Index)", `${assessment.bmi || 22.0} kg/m²`, "18.5 - 24.9 kg/m²", risks.obesity?.level || "Normal"],
    ["Pregnancy Status", record.isPregnant ? "Pregnant" : "Non-Pregnant", "N/A", risks.maternal?.level || "Low Risk"],
    ["Child Malnutrition", record.childGrowthStatus || "Normal Growth", "Normal", risks.child?.level || "Low Risk"],
  ];

  doc.autoTable({
    startY: 104,
    head: [paramColumns],
    body: paramRows,
    theme: "striped",
    headStyles: { fillColor: [25, 118, 210], textColor: [255, 255, 255], fontStyle: "bold", fontSize: 9 },
    bodyStyles: { fontSize: 8.5 },
    margin: { left: 14, right: 14 },
  });

  const finalY = doc.lastAutoTable.finalY + 10;

  // Clinical Observations & Referral Recommendations
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(13, 71, 161);
  doc.text("AI CLINICAL OBSERVATIONS & PRIORITY ACTION", 14, finalY);

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(37, 47, 53);

  let curY = finalY + 7;
  const observations = assessment.observations || ["No critical clinical abnormalities detected."];
  observations.forEach((obs) => {
    doc.text(`• ${obs}`, 16, curY);
    curY += 6;
  });

  curY += 4;
  doc.setFont("helvetica", "bold");
  doc.text(`Priority Level: ${assessment.priority || "Routine Monitoring"}`, 14, curY);
  curY += 6;
  doc.text(`Referral Advice: ${assessment.referral || "Routine Sub-Center Visit"}`, 14, curY);

  // Recommendations
  curY += 10;
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(13, 71, 161);
  doc.text("PREVENTIVE HEALTHCARE RECOMMENDATIONS", 14, curY);

  curY += 7;
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(37, 47, 53);
  const recommendations = assessment.recommendations || ["Continue balanced nutrition and annual checkups."];
  recommendations.forEach((rec) => {
    doc.text(`✔ ${rec}`, 16, curY);
    curY += 6;
  });

  // Footer Signature Block
  doc.setLineWidth(0.5);
  doc.setDrawColor(207, 216, 220);
  doc.line(14, 270, 196, 270);

  doc.setFontSize(8);
  doc.setTextColor(120, 144, 156);
  doc.text(
    `ASHA EHR Companion • Digital Health Node • Signed: ASHA Worker ${workerId}`,
    14,
    276
  );

  doc.save(`AI_Risk_Report_${patientName.replace(/\s+/g, "_")}_${currentDate.replace(/\s+/g, "_")}.pdf`);
};
