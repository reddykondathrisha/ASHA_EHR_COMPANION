import React, { useState } from "react";
import {
  FaTimes,
  FaVideo,
  FaVideoSlash,
  FaMicrophone,
  FaMicrophoneSlash,
  FaPhoneSlash,
  FaUserMd,
  FaShieldAlt
} from "react-icons/fa";

const MockVideoCallModal = ({
  show,
  callConnected,
  callTimer,
  doctorName = "Dr. Priya Sharma",
  patientName = "Selected Patient",
  formatTimer,
  onClose
}) => {
  const [micMuted, setMicMuted] = useState(false);
  const [videoOff, setVideoOff] = useState(false);

  if (!show) return null;

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        {/* Call Header */}
        <div style={styles.header}>
          <div style={styles.headerLeft}>
            <div style={styles.liveDot} />
            <span style={styles.headerTitle}>ASHA Tele-Video Consultation</span>
          </div>

          <span style={styles.timerBadge}>
            {callConnected ? `⏱️ ${formatTimer(callTimer)}` : "Dialing Doctor..."}
          </span>

          <button onClick={onClose} style={styles.closeHeaderBtn}>
            <FaTimes size={16} />
          </button>
        </div>

        {/* Call Display Body */}
        <div style={styles.callBody}>
          {/* Main Video View (Doctor Video) */}
          <div style={styles.doctorVideoFrame}>
            {callConnected ? (
              <div style={styles.videoSimContainer}>
                {/* Doctor Avatar / Camera placeholder */}
                <div style={styles.docAvatarLarge}>
                  <FaUserMd size={64} color="#1976D2" />
                </div>
                <h3 style={styles.docNameOverlay}>{doctorName}</h3>
                <span style={styles.docHospitalOverlay}>District Government Hospital</span>
                <span style={styles.connectedBadge}>
                  <FaShieldAlt style={{ marginRight: "4px" }} /> HD Encrypted Stream Active
                </span>
              </div>
            ) : (
              <div style={styles.connectingView}>
                <div style={styles.callingPulseRing}>
                  <FaUserMd size={48} color="#ffffff" />
                </div>
                <h4 style={styles.callingText}>Connecting Video Call to {doctorName}...</h4>
                <p style={styles.callingSub}>Establishing secure rural tele-health link</p>
              </div>
            )}

            {/* Self Video PIP (Patient / ASHA Worker view) */}
            <div style={styles.pipVideoFrame}>
              {!videoOff ? (
                <div style={styles.pipActive}>
                  <span style={styles.pipLabel}>You (ASHA Worker)</span>
                </div>
              ) : (
                <div style={styles.pipOff}>
                  <FaVideoSlash color="#94A3B8" size={18} />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Call Controls Footer */}
        <div style={styles.footer}>
          <button
            onClick={() => setMicMuted(!micMuted)}
            style={{
              ...styles.controlBtn,
              backgroundColor: micMuted ? "#FFEBEE" : "#F1F5F9",
              color: micMuted ? "#D32F2F" : "#334155"
            }}
            title={micMuted ? "Unmute Microphone" : "Mute Microphone"}
          >
            {micMuted ? <FaMicrophoneSlash size={18} /> : <FaMicrophone size={18} />}
          </button>

          <button
            onClick={() => setVideoOff(!videoOff)}
            style={{
              ...styles.controlBtn,
              backgroundColor: videoOff ? "#FFEBEE" : "#F1F5F9",
              color: videoOff ? "#D32F2F" : "#334155"
            }}
            title={videoOff ? "Turn On Camera" : "Turn Off Camera"}
          >
            {videoOff ? <FaVideoSlash size={18} /> : <FaVideo size={18} />}
          </button>

          {/* End Call Button */}
          <button onClick={onClose} style={styles.endCallBtn} title="End Video Call">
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
    backgroundColor: "rgba(15, 23, 42, 0.75)",
    backdropFilter: "blur(6px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 9999,
    padding: "20px"
  },
  modal: {
    backgroundColor: "#0F172A",
    borderRadius: "20px",
    width: "100%",
    maxWidth: "760px",
    overflow: "hidden",
    boxShadow: "0 25px 50px rgba(0, 0, 0, 0.5)",
    display: "flex",
    flexDirection: "column"
  },
  header: {
    backgroundColor: "#1E293B",
    padding: "16px 24px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    color: "#ffffff",
    borderBottom: "1px solid #334155"
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "10px"
  },
  liveDot: {
    width: "10px",
    height: "10px",
    borderRadius: "50%",
    backgroundColor: "#EF4444",
    boxShadow: "0 0 10px #EF4444"
  },
  headerTitle: {
    fontSize: "15px",
    fontWeight: "700",
    color: "#F8FAFC"
  },
  timerBadge: {
    backgroundColor: "#334155",
    color: "#38BDF8",
    padding: "4px 12px",
    borderRadius: "20px",
    fontSize: "13px",
    fontWeight: "700"
  },
  closeHeaderBtn: {
    backgroundColor: "transparent",
    border: "none",
    color: "#94A3B8",
    cursor: "pointer"
  },
  callBody: {
    position: "relative",
    height: "400px",
    backgroundColor: "#020617",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  doctorVideoFrame: {
    width: "100%",
    height: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  videoSimContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center"
  },
  docAvatarLarge: {
    width: "120px",
    height: "120px",
    borderRadius: "50%",
    backgroundColor: "#E3F2FD",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "16px",
    boxShadow: "0 0 30px rgba(25, 118, 210, 0.4)"
  },
  docNameOverlay: {
    fontSize: "20px",
    fontWeight: "700",
    color: "#F8FAFC",
    margin: "0 0 4px 0"
  },
  docHospitalOverlay: {
    fontSize: "13px",
    color: "#94A3B8",
    marginBottom: "12px"
  },
  connectedBadge: {
    backgroundColor: "rgba(16, 185, 129, 0.2)",
    color: "#34D399",
    border: "1px solid rgba(52, 211, 153, 0.4)",
    padding: "4px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
    display: "inline-flex",
    alignItems: "center"
  },
  connectingView: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center"
  },
  callingPulseRing: {
    width: "90px",
    height: "90px",
    borderRadius: "50%",
    backgroundColor: "#1976D2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "20px",
    boxShadow: "0 0 0 0 rgba(25, 118, 210, 0.7)",
    animation: "pulse 1.5s infinite"
  },
  callingText: {
    fontSize: "16px",
    fontWeight: "700",
    color: "#F8FAFC",
    margin: "0 0 6px 0"
  },
  callingSub: {
    fontSize: "13px",
    color: "#64748B",
    margin: 0
  },
  pipVideoFrame: {
    position: "absolute",
    bottom: "20px",
    right: "20px",
    width: "140px",
    height: "95px",
    borderRadius: "12px",
    backgroundColor: "#1E293B",
    border: "2px solid #334155",
    overflow: "hidden",
    boxShadow: "0 10px 25px rgba(0,0,0,0.5)"
  },
  pipActive: {
    width: "100%",
    height: "100%",
    backgroundColor: "#0F172A",
    display: "flex",
    alignItems: "flex-end",
    padding: "6px"
  },
  pipLabel: {
    fontSize: "10px",
    color: "#F8FAFC",
    fontWeight: "600",
    backgroundColor: "rgba(0,0,0,0.6)",
    padding: "2px 6px",
    borderRadius: "4px"
  },
  pipOff: {
    width: "100%",
    height: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  footer: {
    backgroundColor: "#1E293B",
    padding: "20px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "20px"
  },
  controlBtn: {
    width: "50px",
    height: "50px",
    borderRadius: "50%",
    border: "none",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "all 0.2s ease"
  },
  endCallBtn: {
    width: "60px",
    height: "60px",
    borderRadius: "50%",
    backgroundColor: "#DC2626",
    color: "#ffffff",
    border: "none",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 15px rgba(220, 38, 38, 0.4)",
    transition: "transform 0.2s"
  }
};

export default MockVideoCallModal;
