import React, { useState, useEffect } from "react";
import {
  FiSearch,
  FiX,
  FiUser,
  FiHeart,
  FiSmile,
  FiCalendar,
  FiMic,
  FiFilter,
  FiChevronDown,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const GlobalSearchBar = ({
  patients = [],
  mothers = [],
  children = [],
  consultations = [],
}) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);

  const placeholders = [
    "Type patient name, phone, or village...",
    "Search pregnant women by EDD or ANC stage...",
    "Search child by name, mother, or vaccine status...",
    "Search home visit records or patient follow-ups...",
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % placeholders.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [placeholders.length]);

  const toggleVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setQuery(transcript);
        setIsOpen(true);
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
      recognition.start();
    } else {
      setIsListening(true);
      setTimeout(() => {
        setIsListening(false);
      }, 1500);
    }
  };

  const q = query.trim().toLowerCase();

  const matchedPatients =
    (selectedFilter === "All" || selectedFilter === "Patients") && q
      ? patients
          .filter(
            (p) =>
              (p.patientId || "").toLowerCase().includes(q) ||
              (p.fullName || p.name || "").toLowerCase().includes(q) ||
              (p.phone || p.mobileNumber || p.mobile || "").includes(q) ||
              (p.aadhaar || p.aadhaarNumber || "").includes(q) ||
              (p.village || "").toLowerCase().includes(q) ||
              (p.district || "").toLowerCase().includes(q) ||
              (p.phc || "").toLowerCase().includes(q)
          )
          .slice(0, 5)
      : [];

  const matchedMothers =
    (selectedFilter === "All" || selectedFilter === "Maternal") && q
      ? mothers
          .filter(
            (m) =>
              (m.motherName || m.name || "").toLowerCase().includes(q) ||
              (m.village || "").toLowerCase().includes(q)
          )
          .slice(0, 4)
      : [];

  const matchedChildren =
    (selectedFilter === "All" || selectedFilter === "Children") && q
      ? children
          .filter(
            (c) =>
              (c.childName || "").toLowerCase().includes(q) ||
              (c.motherName || c.parentName || "").toLowerCase().includes(q) ||
              (c.village || "").toLowerCase().includes(q)
          )
          .slice(0, 4)
      : [];

  const matchedConsultations =
    (selectedFilter === "All" || selectedFilter === "Telemedicine") && q
      ? consultations
          .filter(
            (t) =>
              (t.patientName || "").toLowerCase().includes(q) ||
              (t.doctorName || "").toLowerCase().includes(q)
          )
          .slice(0, 4)
      : [];

  const totalMatches =
    matchedPatients.length +
    matchedMothers.length +
    matchedChildren.length +
    matchedConsultations.length;

  return (
    <div style={styles.container} className="no-print animate-fade-in">
      <div style={styles.searchBarWrapper}>
        <div style={styles.searchIconBadge}>
          <FiSearch style={{ color: "#FFFFFF", fontSize: 18 }} />
        </div>

        <input
          type="text"
          placeholder={`🔍 ${placeholders[placeholderIndex]}`}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          style={styles.input}
        />

        {query && (
          <button
            style={styles.clearBtn}
            onClick={() => {
              setQuery("");
              setIsOpen(false);
            }}
            title="Clear Search"
          >
            <FiX />
          </button>
        )}

        {/* Voice Search Button */}
        <button
          style={{
            ...styles.voiceBtn,
            backgroundColor: isListening ? "#FFEBEE" : "#F4F8FC",
            color: isListening ? "#D32F2F" : "#1976D2",
          }}
          onClick={toggleVoiceSearch}
          title={isListening ? "Listening to your voice..." : "Voice Search"}
        >
          <FiMic className={isListening ? "pulse-glow-dot" : ""} style={{ fontSize: 16 }} />
          {isListening && <span style={styles.listeningText}>Listening...</span>}
        </button>

        {/* Filter Dropdown Button */}
        <div style={styles.filterMenuContainer}>
          <button
            style={styles.filterBtn}
            onClick={() => setShowFilterDropdown(!showFilterDropdown)}
          >
            <FiFilter style={{ marginRight: 5, color: "#1976D2" }} />
            <span>{selectedFilter}</span>
            <FiChevronDown style={{ marginLeft: 4 }} />
          </button>

          {showFilterDropdown && (
            <div style={styles.filterDropdown}>
              {["All", "Patients", "Maternal", "Children", "Telemedicine"].map((filter) => (
                <div
                  key={filter}
                  style={{
                    ...styles.filterOption,
                    backgroundColor: selectedFilter === filter ? "#E3F2FD" : "transparent",
                    color: selectedFilter === filter ? "#1976D2" : "#37474F",
                    fontWeight: selectedFilter === filter ? "700" : "500",
                  }}
                  onClick={() => {
                    setSelectedFilter(filter);
                    setShowFilterDropdown(false);
                  }}
                >
                  {filter}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Dropdown Live Search Results */}
      {isOpen && query.trim().length > 0 && (
        <div style={styles.dropdown}>
          <div style={styles.dropdownHeader}>
            <span>Global Healthcare Search Results</span>
            <span style={styles.matchCount}>{totalMatches} Matches Found</span>
          </div>

          {totalMatches === 0 ? (
            <div style={styles.noResults}>
              No matching records found for "<strong>{query}</strong>". Try searching by Village, Name, or Phone.
            </div>
          ) : (
            <div style={styles.resultsList}>
              {/* Patient Matches */}
              {matchedPatients.length > 0 && (
                <div style={styles.categoryGroup}>
                  <div style={styles.categoryTitle}>
                    <FiUser style={{ marginRight: 6, color: "#1976D2" }} /> Patients ({matchedPatients.length})
                  </div>
                  {matchedPatients.map((p) => {
                    const pId = p.patientId || p._id;
                    return (
                      <div
                        key={p._id}
                        style={styles.resultItem}
                        onClick={() => {
                          setIsOpen(false);
                          navigate(`/patient-details?id=${pId}`, { state: { patient: p } });
                        }}
                      >
                        <div>
                          <strong style={{ color: "#0D47A1" }}>{p.fullName || p.name}</strong>
                          <span style={styles.subDetail}> • ID: {pId} • Village: {p.village || "N/A"} • Phone: {p.phone || p.mobileNumber || "N/A"}</span>
                        </div>
                        <span style={styles.typeBadge}>Patient Timeline</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Maternal Matches */}
              {matchedMothers.length > 0 && (
                <div style={styles.categoryGroup}>
                  <div style={styles.categoryTitle}>
                    <FiHeart style={{ marginRight: 6, color: "#C2185B" }} /> Maternal Records ({matchedMothers.length})
                  </div>
                  {matchedMothers.map((m) => (
                    <div
                      key={m._id}
                      style={styles.resultItem}
                      onClick={() => {
                        setIsOpen(false);
                        navigate("/maternal-details", { state: m });
                      }}
                    >
                      <div>
                        <strong style={{ color: "#880E4F" }}>{m.motherName || m.name}</strong>
                        <span style={styles.subDetail}> • EDD: {m.edd || "N/A"} • Village: {m.village || "N/A"}</span>
                      </div>
                      <span style={{ ...styles.typeBadge, backgroundColor: "#FCE4EC", color: "#C2185B" }}>
                        Maternal Timeline
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Child Matches */}
              {matchedChildren.length > 0 && (
                <div style={styles.categoryGroup}>
                  <div style={styles.categoryTitle}>
                    <FiSmile style={{ marginRight: 6, color: "#2E7D32" }} /> Child Health ({matchedChildren.length})
                  </div>
                  {matchedChildren.map((c) => (
                    <div
                      key={c._id}
                      style={styles.resultItem}
                      onClick={() => {
                        setIsOpen(false);
                        navigate("/child-details", { state: c });
                      }}
                    >
                      <div>
                        <strong style={{ color: "#1B5E20" }}>{c.childName}</strong>
                        <span style={styles.subDetail}> • Mother: {c.motherName || "N/A"} • Village: {c.village || "N/A"}</span>
                      </div>
                      <span style={{ ...styles.typeBadge, backgroundColor: "#E8F5E9", color: "#2E7D32" }}>
                        Child Timeline
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Consultation Matches */}
              {matchedConsultations.length > 0 && (
                <div style={styles.categoryGroup}>
                  <div style={styles.categoryTitle}>
                    <FiCalendar style={{ marginRight: 6, color: "#00ACC1" }} /> Home Visits ({matchedConsultations.length})
                  </div>
                  {matchedConsultations.map((t) => (
                    <div
                      key={t._id}
                      style={styles.resultItem}
                      onClick={() => {
                        setIsOpen(false);
                        navigate("/home-visits");
                      }}
                    >
                      <div>
                        <strong style={{ color: "#006064" }}>{t.patientName}</strong>
                        <span style={styles.subDetail}> • Reason: {t.visitReason || t.reason || "Doorstep Visit"}</span>
                      </div>
                      <span style={{ ...styles.typeBadge, backgroundColor: "#E0F7FA", color: "#00ACC1" }}>
                        Home Visit
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    position: "relative",
    marginBottom: "28px",
    zIndex: 10,
  },
  searchBarWrapper: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    backdropFilter: "blur(16px)",
    borderRadius: "50px",
    padding: "6px 8px 6px 12px",
    border: "1px solid rgba(255, 255, 255, 0.8)",
    boxShadow: "0 10px 30px rgba(25, 118, 210, 0.08)",
  },
  searchIconBadge: {
    width: "38px",
    height: "38px",
    borderRadius: "50%",
    backgroundColor: "#1976D2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    boxShadow: "0 4px 12px rgba(25, 118, 210, 0.3)",
  },
  input: {
    flex: 1,
    padding: "12px 16px",
    borderRadius: "30px",
    border: "none",
    fontSize: "14px",
    backgroundColor: "transparent",
    outline: "none",
    color: "#1A2533",
    fontWeight: "500",
  },
  clearBtn: {
    background: "transparent",
    border: "none",
    fontSize: "18px",
    color: "#78909C",
    cursor: "pointer",
    padding: "4px 8px",
  },
  voiceBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 14px",
    borderRadius: "30px",
    border: "none",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
    marginRight: "8px",
    transition: "all 0.2s ease",
  },
  listeningText: {
    fontSize: "11px",
  },
  filterMenuContainer: {
    position: "relative",
  },
  filterBtn: {
    padding: "8px 16px",
    borderRadius: "30px",
    border: "1px solid #ECEFF1",
    backgroundColor: "#F4F8FC",
    color: "#1565C0",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
  },
  filterDropdown: {
    position: "absolute",
    top: "46px",
    right: 0,
    backgroundColor: "#FFFFFF",
    borderRadius: "14px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
    border: "1px solid #ECEFF1",
    padding: "6px",
    zIndex: 99999,
    minWidth: "160px",
  },
  filterOption: {
    padding: "8px 14px",
    borderRadius: "8px",
    fontSize: "13px",
    cursor: "pointer",
    transition: "background 0.15s ease",
  },
  dropdown: {
    position: "absolute",
    top: "64px",
    left: 0,
    right: 0,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    backdropFilter: "blur(20px)",
    borderRadius: "20px",
    boxShadow: "0 16px 40px rgba(0,0,0,0.15)",
    border: "1px solid rgba(227, 242, 253, 0.8)",
    zIndex: 99999,
    maxHeight: "420px",
    overflowY: "auto",
    padding: "8px",
  },
  dropdownHeader: {
    padding: "12px 16px",
    backgroundColor: "#F4F8FC",
    borderRadius: "14px",
    display: "flex",
    justifyContent: "space-between",
    fontSize: "12px",
    fontWeight: "800",
    color: "#0D47A1",
    textTransform: "uppercase",
    marginBottom: "8px",
  },
  matchCount: {
    color: "#1976D2",
  },
  noResults: {
    padding: "24px",
    textAlign: "center",
    color: "#78909C",
    fontSize: "14px",
  },
  resultsList: {
    padding: "4px",
  },
  categoryGroup: {
    marginBottom: "12px",
  },
  categoryTitle: {
    fontSize: "12px",
    fontWeight: "800",
    color: "#546E7A",
    padding: "6px 12px",
    display: "flex",
    alignItems: "center",
  },
  resultItem: {
    padding: "12px 16px",
    borderRadius: "12px",
    cursor: "pointer",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: "14px",
    backgroundColor: "#FAFAFA",
    marginBottom: "6px",
    border: "1px solid #ECEFF1",
    transition: "transform 0.15s ease, background 0.15s ease",
  },
  subDetail: {
    fontSize: "12px",
    color: "#78909C",
    fontWeight: "normal",
  },
  typeBadge: {
    fontSize: "11px",
    fontWeight: "700",
    padding: "3px 10px",
    borderRadius: "12px",
    backgroundColor: "#E3F2FD",
    color: "#1976D2",
  },
};

export default GlobalSearchBar;
