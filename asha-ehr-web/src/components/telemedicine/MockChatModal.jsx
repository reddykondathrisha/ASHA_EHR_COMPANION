import React from "react";
import { FaTimes, FaPaperPlane, FaUserMd, FaShieldAlt } from "react-icons/fa";

const MockChatModal = ({
  show,
  chatMessages,
  typedMessage,
  setTypedMessage,
  onSendMessage,
  doctorName = "Dr. Priya Sharma",
  onClose
}) => {
  if (!show) return null;

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      onSendMessage();
    }
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        {/* Chat Header */}
        <div style={styles.header}>
          <div style={styles.headerTitleGroup}>
            <div style={styles.avatarMini}>
              <FaUserMd size={18} color="#1976D2" />
            </div>
            <div>
              <div style={styles.nameRow}>
                <h4 style={styles.doctorName}>{doctorName}</h4>
                <span style={styles.onlineBadge}>Online</span>
              </div>
              <p style={styles.headerSub}>Tele-Consultation Direct Messaging Channel</p>
            </div>
          </div>

          <button onClick={onClose} style={styles.closeBtn}>
            <FaTimes size={16} />
          </button>
        </div>

        {/* Chat Messages List */}
        <div style={styles.messagesContainer}>
          <div style={styles.securityBanner}>
            <FaShieldAlt style={{ marginRight: "6px" }} />
            Encrypted ASHA EHR Tele-Health Chat Session
          </div>

          {chatMessages.map((msg, index) => {
            const isDoctor = msg.sender === "doctor";
            return (
              <div
                key={index}
                style={{
                  ...styles.messageRow,
                  justifyContent: isDoctor ? "flex-start" : "flex-end"
                }}
              >
                {isDoctor && (
                  <div style={styles.docAvatarChat}>
                    <FaUserMd size={12} color="#1976D2" />
                  </div>
                )}
                <div
                  style={{
                    ...styles.messageBubble,
                    backgroundColor: isDoctor ? "#ffffff" : "#1976D2",
                    color: isDoctor ? "#1E293B" : "#ffffff",
                    borderRadius: isDoctor ? "14px 14px 14px 2px" : "14px 14px 2px 14px",
                    border: isDoctor ? "1px solid #E2E8F0" : "none"
                  }}
                >
                  <p style={styles.messageText}>{msg.text}</p>
                  <span
                    style={{
                      ...styles.messageTime,
                      color: isDoctor ? "#94A3B8" : "#93C5FD"
                    }}
                  >
                    {msg.time}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Chat Input Footer */}
        <div style={styles.footer}>
          <input
            type="text"
            placeholder="Type message to doctor..."
            value={typedMessage}
            onChange={(e) => setTypedMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            style={styles.input}
          />
          <button onClick={onSendMessage} style={styles.sendBtn} title="Send Message">
            <FaPaperPlane size={14} style={{ marginRight: "4px" }} /> Send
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
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    backdropFilter: "blur(4px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 9999,
    padding: "20px"
  },
  modal: {
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    width: "100%",
    maxWidth: "520px",
    height: "580px",
    maxHeight: "90vh",
    overflow: "hidden",
    boxShadow: "0 20px 40px rgba(0, 0, 0, 0.2)",
    display: "flex",
    flexDirection: "column"
  },
  header: {
    backgroundColor: "#1976D2",
    backgroundImage: "linear-gradient(135deg, #1976D2 0%, #0D47A1 100%)",
    color: "#ffffff",
    padding: "16px 20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  headerTitleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "12px"
  },
  avatarMini: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    backgroundColor: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  nameRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px"
  },
  doctorName: {
    fontSize: "15px",
    fontWeight: "700",
    margin: 0
  },
  onlineBadge: {
    backgroundColor: "#2E7D32",
    color: "#ffffff",
    padding: "2px 6px",
    borderRadius: "10px",
    fontSize: "10px",
    fontWeight: "700"
  },
  headerSub: {
    fontSize: "11.5px",
    color: "#BBDEFB",
    margin: "2px 0 0 0"
  },
  closeBtn: {
    backgroundColor: "transparent",
    border: "none",
    color: "#ffffff",
    cursor: "pointer"
  },
  messagesContainer: {
    flex: 1,
    padding: "16px",
    backgroundColor: "#F4F8FC",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "12px"
  },
  securityBanner: {
    textAlign: "center",
    fontSize: "11px",
    fontWeight: "600",
    color: "#64748B",
    backgroundColor: "#E2E8F0",
    padding: "4px 10px",
    borderRadius: "12px",
    alignSelf: "center",
    display: "inline-flex",
    alignItems: "center",
    marginBottom: "8px"
  },
  messageRow: {
    display: "flex",
    alignItems: "flex-end",
    gap: "8px"
  },
  docAvatarChat: {
    width: "24px",
    height: "24px",
    borderRadius: "50%",
    backgroundColor: "#E3F2FD",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0
  },
  messageBubble: {
    maxWidth: "75%",
    padding: "10px 14px",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.05)",
    display: "flex",
    flexDirection: "column"
  },
  messageText: {
    fontSize: "13.5px",
    margin: 0,
    lineHeight: "1.4"
  },
  messageTime: {
    fontSize: "10px",
    marginTop: "4px",
    alignSelf: "flex-end"
  },
  footer: {
    padding: "14px 16px",
    backgroundColor: "#ffffff",
    borderTop: "1px solid #E2E8F0",
    display: "flex",
    gap: "10px"
  },
  input: {
    flex: 1,
    padding: "10px 14px",
    borderRadius: "10px",
    border: "1.5px solid #CBD5E1",
    fontSize: "13.5px",
    outline: "none"
  },
  sendBtn: {
    backgroundColor: "#1976D2",
    color: "#ffffff",
    border: "none",
    padding: "10px 16px",
    borderRadius: "10px",
    fontSize: "13.5px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center"
  }
};

export default MockChatModal;
