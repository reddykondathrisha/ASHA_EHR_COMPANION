import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  Tooltip,
  Legend,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
import { FiDownload, FiInbox } from "react-icons/fi";
import { downloadChartAsPNG } from "../../utils/reportsExport";

const COLORS = ["#1976D2", "#2E7D32", "#ED6C02", "#D32F2F", "#9C27B0", "#00ACC1", "#795548", "#E91E63"];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={styles.tooltipContainer}>
        <p style={styles.tooltipLabel}>{label}</p>
        {payload.map((entry, index) => (
          <p key={index} style={{ color: entry.color || "#38BDF8", margin: "2px 0", fontSize: "12px", fontWeight: "600" }}>
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const renderChartOrEmpty = (data, chartElement, title) => {
  const hasData = Array.isArray(data) && data.length > 0 && data.some((item) => {
    const val = item.patients || item.registrations || item.value || item.count || 0;
    return val > 0;
  });

  if (!hasData) {
    return (
      <div style={styles.emptyChartBox}>
        <FiInbox size={32} color="#94A3B8" style={{ marginBottom: "8px" }} />
        <span style={styles.emptyText}>No {title} data available for selected filters</span>
      </div>
    );
  }

  return chartElement;
};

const ReportCharts = ({
  patientGrowthData = [],
  monthlyRegistrations = [],
  maternalStats = [],
  childNutritionData = [],
  villageData = [],
  genderData = [],
  telemedicineStats = [],
  aiRiskData = [],
  immunizationData = [],
}) => {
  return (
    <div style={styles.container}>
      {/* Row 1: Patient Growth Trend & Monthly Registrations */}
      <div style={styles.chartRow}>
        <div style={styles.chartCard} id="chart-patient-growth">
          <div style={styles.chartHeader}>
            <div>
              <h3 style={styles.chartTitle}>📈 1. Patient Growth Trend</h3>
              <p style={styles.chartSubtitle}>Cumulative patient registrations over time</p>
            </div>
            <button
              style={styles.downloadBtn}
              onClick={() => downloadChartAsPNG("chart-patient-growth", "Patient_Growth_Trend.png")}
              title="Download Chart as PNG"
            >
              <FiDownload style={{ marginRight: 4 }} /> PNG
            </button>
          </div>

          {renderChartOrEmpty(
            patientGrowthData,
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={patientGrowthData}>
                <defs>
                  <linearGradient id="colorGrowth" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1976D2" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#1976D2" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="date" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ paddingTop: 10 }} />
                <Area
                  type="monotone"
                  dataKey="patients"
                  name="Cumulative Patients"
                  stroke="#1976D2"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorGrowth)"
                />
              </AreaChart>
            </ResponsiveContainer>,
            "Patient Growth"
          )}
        </div>

        <div style={styles.chartCard} id="chart-monthly-registrations">
          <div style={styles.chartHeader}>
            <div>
              <h3 style={styles.chartTitle}>📊 2. Monthly Registrations</h3>
              <p style={styles.chartSubtitle}>New health registrations per month (Jan-Dec)</p>
            </div>
            <button
              style={styles.downloadBtn}
              onClick={() => downloadChartAsPNG("chart-monthly-registrations", "Monthly_Registrations.png")}
              title="Download Chart as PNG"
            >
              <FiDownload style={{ marginRight: 4 }} /> PNG
            </button>
          </div>

          {renderChartOrEmpty(
            monthlyRegistrations,
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={monthlyRegistrations}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ paddingTop: 10 }} />
                <Bar dataKey="registrations" name="New Registrations" fill="#0D47A1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>,
            "Monthly Registrations"
          )}
        </div>
      </div>

      {/* Row 2: Maternal Health Risk & Child Nutrition */}
      <div style={styles.chartRow}>
        <div style={styles.chartCard} id="chart-maternal-health">
          <div style={styles.chartHeader}>
            <div>
              <h3 style={styles.chartTitle}>🤰 3. Maternal Health Risk Distribution</h3>
              <p style={styles.chartSubtitle}>High Risk vs Normal ANC Pregnancies</p>
            </div>
            <button
              style={styles.downloadBtn}
              onClick={() => downloadChartAsPNG("chart-maternal-health", "Maternal_Health_Risk.png")}
              title="Download Chart as PNG"
            >
              <FiDownload style={{ marginRight: 4 }} /> PNG
            </button>
          </div>

          {renderChartOrEmpty(
            maternalStats,
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={maternalStats}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={4}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {maternalStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.name === "High Risk" ? "#D32F2F" : "#2E7D32"} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ paddingTop: 10 }} />
              </PieChart>
            </ResponsiveContainer>,
            "Maternal Risk"
          )}
        </div>

        <div style={styles.chartCard} id="chart-child-health">
          <div style={styles.chartHeader}>
            <div>
              <h3 style={styles.chartTitle}>👶 4. Child Nutrition Status</h3>
              <p style={styles.chartSubtitle}>SAM, MAM, and Normal nutrition categories</p>
            </div>
            <button
              style={styles.downloadBtn}
              onClick={() => downloadChartAsPNG("chart-child-health", "Child_Nutrition.png")}
              title="Download Chart as PNG"
            >
              <FiDownload style={{ marginRight: 4 }} /> PNG
            </button>
          </div>

          {renderChartOrEmpty(
            childNutritionData,
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={childNutritionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ paddingTop: 10 }} />
                <Bar dataKey="value" name="Children Count" fill="#2E7D32" radius={[6, 6, 0, 0]}>
                  {childNutritionData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.name === "Severe" ? "#D32F2F" : entry.name === "Moderate" ? "#ED6C02" : "#2E7D32"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>,
            "Child Nutrition"
          )}
        </div>
      </div>

      {/* Row 3: Village-wise Distribution & Gender Distribution */}
      <div style={styles.chartRow}>
        <div style={styles.chartCard} id="chart-village-distribution">
          <div style={styles.chartHeader}>
            <div>
              <h3 style={styles.chartTitle}>🏘️ 5. Village-wise Patient Distribution</h3>
              <p style={styles.chartSubtitle}>Patient volume breakdown across villages</p>
            </div>
            <button
              style={styles.downloadBtn}
              onClick={() => downloadChartAsPNG("chart-village-distribution", "Village_Distribution.png")}
              title="Download Chart as PNG"
            >
              <FiDownload style={{ marginRight: 4 }} /> PNG
            </button>
          </div>

          {renderChartOrEmpty(
            villageData,
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={villageData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="village" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ paddingTop: 10 }} />
                <Bar dataKey="patients" name="Patients" fill="#1976D2" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>,
            "Village Distribution"
          )}
        </div>

        <div style={styles.chartCard} id="chart-gender-distribution">
          <div style={styles.chartHeader}>
            <div>
              <h3 style={styles.chartTitle}>🚻 6. Gender Distribution</h3>
              <p style={styles.chartSubtitle}>Male vs Female ratio in EHR system</p>
            </div>
            <button
              style={styles.downloadBtn}
              onClick={() => downloadChartAsPNG("chart-gender-distribution", "Gender_Distribution.png")}
              title="Download Chart as PNG"
            >
              <FiDownload style={{ marginRight: 4 }} /> PNG
            </button>
          </div>

          {renderChartOrEmpty(
            genderData,
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={genderData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {genderData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 0 ? "#0288D1" : "#D81B60"} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ paddingTop: 10 }} />
              </PieChart>
            </ResponsiveContainer>,
            "Gender Ratio"
          )}
        </div>
      </div>

      {/* Row 4: Telemedicine Statistics, AI Risk Distribution, Immunization Coverage */}
      <div style={styles.chartRowThree}>
        {/* Telemedicine Stats */}
        <div style={styles.chartCard} id="chart-telemedicine-stats">
          <div style={styles.chartHeader}>
            <div>
              <h3 style={styles.chartTitle}>📹 7. Telemedicine Consultations</h3>
              <p style={styles.chartSubtitle}>Consultation volume by modality</p>
            </div>
            <button
              style={styles.downloadBtn}
              onClick={() => downloadChartAsPNG("chart-telemedicine-stats", "Telemedicine_Stats.png")}
              title="Download Chart as PNG"
            >
              <FiDownload style={{ marginRight: 4 }} /> PNG
            </button>
          </div>

          {renderChartOrEmpty(
            telemedicineStats,
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={telemedicineStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ paddingTop: 10 }} />
                <Bar dataKey="value" name="Consultations" fill="#7B1FA2" radius={[6, 6, 0, 0]}>
                  {telemedicineStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>,
            "Telemedicine"
          )}
        </div>

        {/* AI Risk Distribution */}
        <div style={styles.chartCard} id="chart-ai-risk">
          <div style={styles.chartHeader}>
            <div>
              <h3 style={styles.chartTitle}>🤖 8. AI Risk Assessment</h3>
              <p style={styles.chartSubtitle}>AI predicted health risk levels</p>
            </div>
            <button
              style={styles.downloadBtn}
              onClick={() => downloadChartAsPNG("chart-ai-risk", "AI_Risk_Distribution.png")}
              title="Download Chart as PNG"
            >
              <FiDownload style={{ marginRight: 4 }} /> PNG
            </button>
          </div>

          {renderChartOrEmpty(
            aiRiskData,
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={aiRiskData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={85}
                  paddingAngle={3}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {aiRiskData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.name === "High Risk" ? "#D32F2F" : entry.name === "Moderate Risk" ? "#ED6C02" : "#2E7D32"}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ paddingTop: 10 }} />
              </PieChart>
            </ResponsiveContainer>,
            "AI Risk"
          )}
        </div>

        {/* Immunization Coverage */}
        <div style={styles.chartCard} id="chart-immunization-coverage">
          <div style={styles.chartHeader}>
            <div>
              <h3 style={styles.chartTitle}>💉 9. Immunization Coverage</h3>
              <p style={styles.chartSubtitle}>Completed vs Pending vaccines</p>
            </div>
            <button
              style={styles.downloadBtn}
              onClick={() => downloadChartAsPNG("chart-immunization-coverage", "Immunization_Coverage.png")}
              title="Download Chart as PNG"
            >
              <FiDownload style={{ marginRight: 4 }} /> PNG
            </button>
          </div>

          {renderChartOrEmpty(
            immunizationData,
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={immunizationData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ paddingTop: 10 }} />
                <Bar dataKey="value" name="Vaccine Count" radius={[6, 6, 0, 0]}>
                  {immunizationData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.name === "Completed" ? "#2E7D32" : entry.name === "Overdue" ? "#D32F2F" : "#EF6C00"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>,
            "Immunization"
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    marginBottom: "28px",
  },
  chartRow: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))",
    gap: "20px",
    marginBottom: "20px",
  },
  chartRowThree: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "20px",
    marginBottom: "20px",
  },
  chartCard: {
    background: "#FFFFFF",
    borderRadius: "14px",
    padding: "20px",
    boxShadow: "0 4px 18px rgba(0,0,0,0.04)",
    border: "1px solid #E2E8F0",
  },
  chartHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "16px",
  },
  chartTitle: {
    fontSize: "15px",
    fontWeight: "700",
    color: "#0D47A1",
    margin: 0,
  },
  chartSubtitle: {
    fontSize: "12px",
    color: "#64748B",
    margin: "3px 0 0 0",
  },
  downloadBtn: {
    display: "inline-flex",
    alignItems: "center",
    padding: "5px 10px",
    fontSize: "11px",
    fontWeight: "600",
    color: "#1976D2",
    backgroundColor: "#E3F2FD",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    transition: "background 0.2s ease",
  },
  tooltipContainer: {
    backgroundColor: "rgba(15, 23, 42, 0.92)",
    color: "#FFF",
    padding: "8px 12px",
    borderRadius: "8px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
  },
  tooltipLabel: {
    fontSize: "12px",
    fontWeight: "700",
    marginBottom: "4px",
    borderBottom: "1px solid rgba(255,255,255,0.2)",
    paddingBottom: "2px",
  },
  emptyChartBox: {
    height: "260px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: "10px",
    border: "1px dashed #CBD5E1",
  },
  emptyText: {
    fontSize: "12.5px",
    color: "#64748B",
    fontWeight: "500",
    textAlign: "center",
    padding: "0 20px",
  },
};

export default ReportCharts;
