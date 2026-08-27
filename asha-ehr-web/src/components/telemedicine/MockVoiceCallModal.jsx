import React, { useState } from "react";
import {
  FaTimes,
  FaPhone,
  FaPhoneSlash,
  FaMicrophone,
  FaMicrophoneSlash,
  FaVolumeUp,
  FaUserMd,
  FaShieldAlt
} from "react-icons/fa";

const MockVoiceCallModal = ({
  show,
  callConnected,
  callTimer,
  doctorName = "Dr. Priya Sharma",
  formatTimer,
  onClose
}) => {
  const [micMuted, setMicMuted] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);

  if (!show) return null;

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerLeft}>
            <FaPhone size={14} color="#38BDF8" style={{ marginRight: "6px" }} />
            <span style={styles.headerTitle}>Rural Tele-Voice Call</span>
          </div>
          <button onClick={onClose} style={styles.closeBtn}>
            <FaTimes size={16} />
          </button>
        </div>

        {/* Voice Call Body */}
        <div style={styles.body}>
          {/* Pulsing Avatar */}
          <div style={styles.avatarWrapper}>
            <div style={styles.pulseRing} />
            <div style={styles.avatarCircle}>
              <FaUserMd size={48} color="#1976D2" />
            </div>
          </div>

          <h3 style={styles.doctorName}>{doctorName}</h3>
          <p style={styles.specTitle}>District Medical Officer • General Medicine</p>

          <div style={styles.statusBox}>
            {callConnected ? (
              <div style={styles.connectedRow}>
                <span style={styles.activeDot} />
                <span style={styles.connectedText}>Connected • {formatTimer(callTimer)}</span>
              </div>
            ) : (
              <span style={styles.dialingText}>Dialing tele-health line...</span>
            )}
          </div>

          <p style={styles.securityNote}>
            <FaShieldAlt style={{ marginRight: "4px" }} /> Low-Bandwidth Voice Protocol Active
          </p>
        </div>

        {/* Controls */}
        <div style={styles.footer}>
          <button
            onClick={() => setMicMuted(!micMuted)}
            style={{
              ...styles.controlBtn,
              backgroundColor: micMuted ? "#FFEBEE" : "#F1F5F9",
              color: micMuted ? "#D32F2F" : "#334155"
            }}
            title={micMuted ? "Unmute" : "Mute"}
          >
            {micMuted ? <FaMicrophoneSlash size={18} /> : <FaMicrophone size={18} />}
          </button>

          <button
            onClick={() => setSpeakerOn(!speakerOn)}
            style={{
              ...styles.controlBtn,
              backgroundColor: speakerOn ? "#E0F2FE" : "#F1F5F9",
              color: speakerOn ? "#0288D1" : "#334155"
            }}
            title={speakerOn ? "Speaker On" : "Speaker Off"}
          >
            <FaVolumeUp size={18} />
          </button>

          {/* End Call */}
          <button onClick={onClose} style={styles.endCallBtn} title="End Call">
            <FaPhoneSlash size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(15, 23, 42, 0.7)",
    backdropFilter: "blur(4px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 9999,
    padding: "20px"
  },
  modal: {
    backgroundColor: "#ffffff",
    borderRadius: "20px",
    width: "100%",
    maxWidth: "420px",
    overflow: "hidden",
    boxShadow: "0 25px 50px rgba(0, 0, 0, 0.25)",
    display: "flex",
    flexDirection: "column"
  },
  header: {
    backgroundColor: "#0F172A",
    color: "#ffffff",
    padding: "16px 20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  headerLeft: {
    display: "flex",
    alignItems: "center"
  },
  headerTitle: {
    fontSize: "14px",
    fontWeight: "700"
  },
  closeBtn: {
    backgroundColor: "transparent",
    border: "none",
    color: "#94A3B8",
    cursor: "pointer"
  },
  body: {
    padding: "36px 20px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    backgroundColor: "#F8FAFC"
  },
  avatarWrapper: {
    position: "relative",
    marginBottom: "20px"
  },
  pulseRing: {
    position: "absolute",
    top: "-10px",
    left: "-10px",
    right: "-10px",
    bottom: "-10px",
    borderRadius: "50%",
    backgroundColor: "rgba(25, 118, 210, 0.15)"
  },
  avatarCircle: {
    width: "90px",
    height: "90px",
    borderRadius: "50%",
    backgroundColor: "#E3F2FD",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    zIndex: 2,
    boxShadow: "0 8px 20px rgba(25, 118, 210, 0.2)"
  },
  doctorName: {
    fontSize: "20px",
    fontWeight: "800",
    color: "#0F172A",
    margin: "0 0 4px 0"
  },
  specTitle: {
    fontSize: "12.5px",
    color: "#64748B",
    margin: "0 0 16px 0"
  },
  statusBox: {
    marginBottom: "16px"
  },
  connectedRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    backgroundColor: "#E8F5E9",
    padding: "6px 14px",
    borderRadius: "20px"
  },
  activeDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    backgroundColor: "#2E7D32",
    boxShadow: "0 0 6px #2E7D32"
  },
  connectedText: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#2E7D32"
  },
  dialingText: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#1976D2"
  },
  securityNote: {
    fontSize: "11.5px",
    color: "#94A3B8",
    margin: 0,
    display: "flex",
    alignItems: "center"
  },
  footer: {
    padding: "20px",
    backgroundColor: "#ffffff",
    borderTop: "1px solid #E2E8F0",
    display: "flex",
    justifyContent: "center",
    gap: "20px"
  },
  controlBtn: {
    width: "48px",
    height: "48px",
    borderRadius: "50%",
    border: "none",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  endCallBtn: {
    width: "56px",
    height: "56px",
    borderRadius: "50%",
    backgroundColor: "#DC2626",
    color: "#ffffff",
    border: "none",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 15px rgba(220, 38, 38, 0.4)"
  }
};

export default MockVoiceCallModal;
