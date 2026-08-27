import React from "react";
import { FiInbox, FiSearch, FiWifiOff } from "react-icons/fi";
import Button from "./Button";

const EmptyState = ({
  type = "empty", // empty | search | offline
  title = "",
  description = "",
  actionText = "",
  onAction = null,
}) => {
  const getIcon = () => {
    switch (type) {
      case "search":
        return <FiSearch style={iconStyle} />;
      case "offline":
        return <FiWifiOff style={{ ...iconStyle, color: "#ED6C02" }} />;
      case "empty":
      default:
        return <FiInbox style={iconStyle} />;
    }
  };

  const getDefaultTitle = () => {
    switch (type) {
      case "search":
        return "No Matching Search Results";
      case "offline":
        return "Offline Mode Active";
      case "empty":
      default:
        return "No Records Available";
    }
  };

  const getDefaultDesc = () => {
    switch (type) {
      case "search":
        return "We couldn't find any health records matching your query criteria.";
      case "offline":
        return "Working in low-internet area. Local offline cache enabled.";
      case "empty":
      default:
        return "No items recorded in this section yet. Click below to add a new record.";
    }
  };

  return (
    <div style={cardStyle} className="no-print">
      <div style={iconBoxStyle}>{getIcon()}</div>
      <h3 style={titleStyle}>{title || getDefaultTitle()}</h3>
      <p style={descStyle}>{description || getDefaultDesc()}</p>

      {actionText && onAction && (
        <Button variant="primary" onClick={onAction}>
          {actionText}
        </Button>
      )}
    </div>
  );
};

const cardStyle = {
  backgroundColor: "#FFFFFF",
  borderRadius: "14px",
  padding: "36px 24px",
  border: "1px dashed #CFD8DC",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  textAlign: "center",
  margin: "20px 0",
};

const iconBoxStyle = {
  width: "60px",
  height: "60px",
  borderRadius: "50%",
  backgroundColor: "#E3F2FD",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  marginBottom: "14px",
};

const iconStyle = {
  fontSize: "28px",
  color: "#1976D2",
};

const titleStyle = {
  fontSize: "17px",
  fontWeight: "700",
  color: "#0D47A1",
  margin: "0 0 6px 0",
};

const descStyle = {
  fontSize: "13px",
  color: "#78909C",
  margin: "0 0 18px 0",
  maxWidth: "400px",
  lineHeight: "1.5",
};

export default EmptyState;
