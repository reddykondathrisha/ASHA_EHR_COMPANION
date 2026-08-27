import React from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const ChildGrowthChart = ({ child }) => {
  if (!child) return null;

  const currentAge = Number(child.ageMonths || 12);
  const currentWeight = Number(child.currentWeight || child.weight || 9);
  const birthWeight = Number(child.birthWeight || 3.0);

  // Simulated standard WHO age points (0 to 60 months)
  const labels = ["Birth (0m)", "6 Months", "12 Months", "24 Months", "36 Months", "48 Months", "60 Months"];
  
  // WHO Median Weight Standards (kg)
  const medianCurve = [3.3, 7.9, 9.6, 12.2, 14.3, 16.3, 18.3];
  // WHO -2SD (Underweight threshold)
  const minus2SD = [2.5, 6.4, 7.8, 9.7, 11.3, 12.7, 14.1];
  // WHO -3SD (Severe Malnutrition threshold)
  const minus3SD = [2.1, 5.7, 7.0, 8.8, 10.2, 11.4, 12.6];

  // Map child's current point into trajectory line
  const childTrajectory = labels.map((label, index) => {
    if (index === 0) return birthWeight;
    // Map closest point to current age
    const ageMonthsAtPoint = [0, 6, 12, 24, 36, 48, 60][index];
    if (Math.abs(currentAge - ageMonthsAtPoint) <= 6) {
      return currentWeight;
    }
    // Interpolated standard growth line relative to birth weight
    return Number((birthWeight + (medianCurve[index] - 3.3)).toFixed(1));
  });

  const data = {
    labels,
    datasets: [
      {
        label: `${child.childName}'s Weight (kg)`,
        data: childTrajectory,
        borderColor: "#1976D2",
        backgroundColor: "rgba(25, 118, 210, 0.1)",
        pointBackgroundColor: "#0D47A1",
        pointRadius: 6,
        pointHoverRadius: 8,
        borderWidth: 3,
        tension: 0.3,
      },
      {
        label: "WHO Median (Normal Target)",
        data: medianCurve,
        borderColor: "#2E7D32",
        borderDash: [5, 5],
        pointRadius: 0,
        borderWidth: 2,
        tension: 0.3,
        fill: false,
      },
      {
        label: "WHO -2SD (Underweight Line)",
        data: minus2SD,
        borderColor: "#ED6C02",
        borderDash: [3, 3],
        pointRadius: 0,
        borderWidth: 2,
        tension: 0.3,
        fill: false,
      },
      {
        label: "WHO -3SD (Severely Underweight Line)",
        data: minus3SD,
        borderColor: "#D32F2F",
        borderDash: [2, 2],
        pointRadius: 0,
        borderWidth: 2,
        tension: 0.3,
        fill: false,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          usePointStyle: true,
          font: {
            size: 12,
            weight: "600",
          },
        },
      },
      tooltip: {
        callbacks: {
          label: (context) => `${context.dataset.label}: ${context.raw} kg`,
        },
      },
    },
    scales: {
      y: {
        title: {
          display: true,
          text: "Weight (kg)",
          color: "#0D47A1",
          font: { weight: "bold" },
        },
        min: 0,
        max: 22,
        ticks: { stepSize: 2 },
      },
      x: {
        title: {
          display: true,
          text: "Age Group",
          color: "#0D47A1",
          font: { weight: "bold" },
        },
      },
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.chartWrapper}>
        <Line data={data} options={options} />
      </div>
    </div>
  );
};

const styles = {
  container: {
    background: "#FFFFFF",
    borderRadius: "12px",
    padding: "16px",
    border: "1px solid #ECEFF1",
  },
  chartWrapper: {
    height: "280px",
    position: "relative",
  },
};

export default ChildGrowthChart;
