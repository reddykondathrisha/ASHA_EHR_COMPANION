import React from "react";

const Card = ({
  children,
  title = "",
  subtitle = "",
  action = null,
  borderTopColor = null,
  style = {},
  className = "",
  onClick = null,
}) => {
  return (
    <div
      style={{
        ...cardStyle,
        borderTop: borderTopColor ? `4px solid ${borderTopColor}` : "1px solid #ECEFF1",
        cursor: onClick ? "pointer" : "default",
        ...style,
      }}
      className={className}
      onClick={onClick}
    >
      {(title || subtitle || action) && (
        <div style={headerStyle}>
          <div>
            {title && <h3 style={titleStyle}>{title}</h3>}
            {subtitle && <p style={subtitleStyle}>{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      <div>{children}</div>
    </div>
  );
};

const cardStyle = {
  backgroundColor: "#FFFFFF",
  borderRadius: "12px",
  padding: "20px 22px",
  boxShadow: "0 4px 18px rgba(0,0,0,0.04)",
  border: "1px solid #ECEFF1",
  transition: "transform 0.2s ease, boxShadow 0.2s ease",
  marginBottom: "20px",
};

const headerStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "16px",
  borderBottom: "1px solid #ECEFF1",
  paddingBottom: "10px",
};

const titleStyle = {
  fontSize: "17px",
  fontWeight: "700",
  color: "#0D47A1",
  margin: 0,
};

const subtitleStyle = {
  fontSize: "12px",
  color: "#78909C",
  margin: "2px 0 0 0",
};

export default Card;
