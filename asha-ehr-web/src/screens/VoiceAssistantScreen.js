import React, { useState } from "react";

import BottomNav from "../components/BottomNav";

function VoiceAssistantScreen() {
  const [voiceText, setVoiceText] = useState("");

  // START VOICE INPUT
  const startListening = () => {
    const recognition = new window.webkitSpeechRecognition();

    recognition.lang = "en-US";

    recognition.start();

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;

      setVoiceText(transcript);
    };
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Voice Healthcare Assistant 🎤</h1>

      <div style={styles.card}>
        <button style={styles.button} onClick={startListening}>
          Start Voice Input
        </button>

        <textarea
          value={voiceText}
          placeholder="Voice input appears here..."
          style={styles.textarea}
          readOnly
        />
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
    paddingBottom: "100px",
  },

  title: {
    textAlign: "center",
    color: "#021B4D",
    marginBottom: "25px",
  },

  card: {
    backgroundColor: "white",
    padding: "25px",
    borderRadius: "15px",
    boxShadow: "0px 4px 12px rgba(0,0,0,0.1)",
  },

  button: {
    width: "100%",
    padding: "15px",
    backgroundColor: "#007bff",
    color: "white",
    border: "none",
    borderRadius: "10px",
    fontSize: "16px",
    cursor: "pointer",
    marginBottom: "20px",
  },

  textarea: {
    width: "100%",
    height: "180px",
    padding: "15px",
    borderRadius: "10px",
    border: "1px solid #ccc",
    fontSize: "16px",
  },
};

export default VoiceAssistantScreen;
