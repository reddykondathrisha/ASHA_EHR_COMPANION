import React, { useState } from "react";

import BottomNav from "../components/BottomNav";

function ChatSupportScreen() {
  const [messages, setMessages] = useState([
    {
      sender: "Doctor",
      text: "Hello ASHA worker, how can I help?",
    },
  ]);

  const [input, setInput] = useState("");

  const sendMessage = () => {
    if (!input) return;

    setMessages([
      ...messages,

      {
        sender: "ASHA Worker",
        text: input,
      },
    ]);

    setInput("");
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Healthcare Chat Support 💬</h1>

      <div style={styles.chatBox}>
        {messages.map((msg, index) => (
          <div
            key={index}
            style={{
              ...styles.message,

              alignSelf:
                msg.sender === "ASHA Worker" ? "flex-end" : "flex-start",

              backgroundColor:
                msg.sender === "ASHA Worker" ? "#007bff" : "#e4e6eb",

              color: msg.sender === "ASHA Worker" ? "white" : "black",
            }}
          >
            <strong>{msg.sender}</strong>

            <p>{msg.text}</p>
          </div>
        ))}
      </div>

      <div style={styles.inputContainer}>
        <input
          type="text"
          placeholder="Type message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          style={styles.input}
        />

        <button style={styles.button} onClick={sendMessage}>
          Send
        </button>
      </div>

      <BottomNav />
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#eef2f7",
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    paddingBottom: "100px",
  },

  title: {
    textAlign: "center",
    color: "#021B4D",
    marginBottom: "20px",
  },

  chatBox: {
    flex: 1,
    backgroundColor: "white",
    borderRadius: "15px",
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    overflowY: "auto",
    boxShadow: "0px 4px 12px rgba(0,0,0,0.1)",
  },

  message: {
    padding: "12px",
    borderRadius: "12px",
    maxWidth: "75%",
  },

  inputContainer: {
    display: "flex",
    marginTop: "15px",
    gap: "10px",
  },

  input: {
    flex: 1,
    padding: "12px",
    borderRadius: "10px",
    border: "1px solid #ccc",
  },

  button: {
    padding: "12px 20px",
    backgroundColor: "#007bff",
    color: "white",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
  },
};

export default ChatSupportScreen;
