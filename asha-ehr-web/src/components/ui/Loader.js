import React from "react";
import { FiLoader } from "react-icons/fi";

export const Spinner = ({ text = "Loading data...", size = 32, color = "#1976D2" }) => (
  <div style={spinnerContainerStyle}>
    <FiLoader style={{ fontSize: `${size}px`, color, animation: "spin 1s linear infinite" }} />
    {text && <span style={spinnerTextStyle}>{text}</span>}
  </div>
);

export const Skeleton = ({ width = "100%", height = "40px", borderRadius = "8px", style = {} }) => (
  <div
    style={{
      width: typeof width === "number" ? `${width}px` : width,
      height: typeof height === "number" ? `${height}px` : height,
      borderRadius,
      backgroundColor: "#E0E0E0",
      animation: "pulse 1.5s infinite ease-in-out",
      marginBottom: "10px",
      ...style,
    }}
  />
);

export const ProgressBar = ({ progress = 50, color = "#1976D2" }) => (
  <div style={progressTrackStyle}>
    <div
      style={{
        ...progressFillStyle,
        width: `${Math.min(Math.max(progress, 0), 100)}%`,
        backgroundColor: color,
      }}
    />
  </div>
);

const spinnerContainerStyle = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  padding: "40px 20px",
};

const spinnerTextStyle = {
  marginTop: "12px",
  fontSize: "14px",
  fontWeight: "600",
  color: "#546E7A",
};

const progressTrackStyle = {
  height: "6px",
  backgroundColor: "#ECEFF1",
  borderRadius: "3px",
  overflow: "hidden",
  width: "100%",
};

const progressFillStyle = {
  height: "100%",
  transition: "width 0.3s ease",
};

export default Spinner;
