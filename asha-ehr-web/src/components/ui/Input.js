import React from "react";

const Input = ({
  label = "",
  type = "text",
  placeholder = "",
  value = "",
  onChange,
  icon = null,
  required = false,
  error = "",
  style = {},
  disabled = false,
  rows = 3, // For textarea if type === "textarea"
}) => {
  return (
    <div style={fieldGroupStyle}>
      {label && (
        <label style={labelStyle}>
          {icon && <span style={iconStyle}>{icon}</span>}
          {label}
          {required && <span style={requiredBadge}>*</span>}
        </label>
      )}

      {type === "textarea" ? (
        <textarea
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          disabled={disabled}
          rows={rows}
          style={{
            ...inputBaseStyle,
            borderColor: error ? "#D32F2F" : "#CFD8DC",
            resize: "vertical",
            ...style,
          }}
        />
      ) : (
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          disabled={disabled}
          style={{
            ...inputBaseStyle,
            borderColor: error ? "#D32F2F" : "#CFD8DC",
            ...style,
          }}
        />
      )}

      {error && <span style={errorTextStyle}>{error}</span>}
    </div>
  );
};

const fieldGroupStyle = {
  display: "flex",
  flexDirection: "column",
  marginBottom: "14px",
};

const labelStyle = {
  fontSize: "13px",
  fontWeight: "600",
  color: "#37474F",
  marginBottom: "5px",
  display: "flex",
  alignItems: "center",
};

const iconStyle = {
  marginRight: "6px",
  color: "#1976D2",
  display: "flex",
  alignItems: "center",
};

const requiredBadge = {
  color: "#D32F2F",
  marginLeft: "4px",
};

const inputBaseStyle = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: "8px",
  border: "1px solid #CFD8DC",
  fontSize: "14px",
  backgroundColor: "#FAFAFA",
  color: "#263238",
  outline: "none",
  boxSizing: "border-box",
  transition: "border-color 0.2s ease, boxShadow 0.2s ease",
};

const errorTextStyle = {
  fontSize: "12px",
  color: "#D32F2F",
  fontWeight: "600",
  marginTop: "4px",
};

export default Input;
