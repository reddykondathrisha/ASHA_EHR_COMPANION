import { FiCalendar, FiChevronRight, FiActivity } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const FollowUpCard = ({ mothers = [], children = [], consultations = [], todaysFollowUpsList = [] }) => {
  const navigate = useNavigate();
  const todayStr = new Date().toISOString().split("T")[0];

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split("T")[0];

  const followups = [];

  // 1. From todaysFollowUpsList prop
  if (Array.isArray(todaysFollowUpsList) && todaysFollowUpsList.length > 0) {
    todaysFollowUpsList.forEach((item) => {
      followups.push({
        id: item.id || `fu_${item.patientId}`,
        patientId: item.patientId,
        title: `${item.patientName || "Patient"} - ${item.disease || "Follow-up"}`,
        subtitle: `Status: ${item.status || "Due Today"} • Follow-up Date: ${item.followUpDate || todayStr}`,
        dueDate: item.followUpDate || todayStr,
        isToday: true,
        type: item.type || "patient",
        link: item.type === "maternal" ? "/maternal" : item.type === "child" ? "/children" : `/patient-details?id=${item.patientId}`,
      });
    });
  }

  // 2. Patient consultations follow-ups
  consultations.forEach((c) => {
    if (c.followUpDate) {
      const isToday = c.followUpDate === todayStr;
      const isTomorrow = c.followUpDate === tomorrowStr;
      const isOverdue = c.followUpDate < todayStr;

      if (isToday || isTomorrow || isOverdue) {
        const pId = c.patientId || c._id;
        const exists = followups.some((f) => f.patientId === pId && f.dueDate === c.followUpDate);
        if (!exists) {
          followups.push({
            id: `c_fu_${c._id || c.consultationId}`,
            patientId: pId,
            title: `Patient Follow-up: ${c.patientName || pId}`,
            subtitle: `Disease: ${c.disease || c.diagnosis || "Checkup"} • Doctor Advice: ${c.doctorAdvice || "None"}`,
            dueDate: c.followUpDate,
            isOverdue,
            isToday,
            isTomorrow,
            type: "patient",
            link: `/patient-details?id=${pId}`,
          });
        }
      }
    }
  });

  // 3. Maternal ANC follow-ups
  mothers.forEach((m) => {
    if (m.nextAncDate || m.edd) {
      const dateVal = m.nextAncDate || m.edd;
      const isToday = dateVal === todayStr;
      const isTomorrow = dateVal === tomorrowStr;
      const isOverdue = dateVal < todayStr;

      if (isToday || isTomorrow || isOverdue) {
        followups.push({
          id: `m_anc_${m._id}`,
          patientId: m.maternalId || m._id,
          title: `ANC Follow-up: ${m.motherName || m.name || "Mother"}`,
          subtitle: `Village: ${m.village || "N/A"} • High Risk: ${m.highRisk ? "Yes" : "No"}`,
          dueDate: dateVal,
          isOverdue,
          isToday,
          isTomorrow,
          type: "maternal",
          link: "/maternal",
        });
      }
    }
  });

  // 4. Child follow-ups
  children.forEach((c) => {
    if (c.nextVaccineDate) {
      const dateVal = c.nextVaccineDate;
      const isToday = dateVal === todayStr;
      const isTomorrow = dateVal === tomorrowStr;
      const isOverdue = dateVal < todayStr;

      if (isToday || isTomorrow || isOverdue) {
        followups.push({
          id: `c_vac_${c._id}`,
          patientId: c.childId || c._id,
          title: `Child Checkup: ${c.childName}`,
          subtitle: `Vaccine Due: ${c.nextVaccine || "Immunization"} • Village: ${c.village || "N/A"}`,
          dueDate: dateVal,
          isOverdue,
          isToday,
          isTomorrow,
          type: "child",
          link: "/children",
        });
      }
    }
  });

  // Sort: Overdue & Today first, then tomorrow, then rest
  followups.sort((a, b) => {
    if (a.isToday && !b.isToday) return -1;
    if (!a.isToday && b.isToday) return 1;
    if (a.isOverdue && !b.isOverdue) return -1;
    if (!a.isOverdue && b.isOverdue) return 1;
    return new Date(a.dueDate) - new Date(b.dueDate);
  });

  const displayList = followups.slice(0, 6);

  return (
    <div style={styles.card} className="no-print glass-card animate-slide-up">
      <div style={styles.header}>
        <div>
          <h3 style={styles.title}>
            <FiCalendar style={{ color: "#1976D2", marginRight: 8 }} />
            Today's & Field Follow-up Reminders
          </h3>
          <p style={styles.subtitle}>
            Scheduled follow-ups, doorstep ANC checkups, and growth monitoring
          </p>
        </div>

        <button style={styles.viewAllBtn} onClick={() => navigate("/patients")}>
          View All Patients <FiChevronRight style={{ marginLeft: 4 }} />
        </button>
      </div>

      {displayList.length === 0 ? (
        <div style={styles.empty}>
          <div style={{ fontWeight: "700", color: "#1B5E20" }}>No follow-ups requiring attention today.</div>
          <div style={{ fontSize: "12px", color: "#78909C", marginTop: "4px" }}>All doorstep checkups and field schedules are clear.</div>
        </div>
      ) : (
        <div style={styles.list}>
          {displayList.map((item) => (
            <div
              key={item.id}
              style={{
                ...styles.item,
                borderLeft: item.isOverdue
                  ? "4px solid #D32F2F"
                  : item.isToday
                  ? "4px solid #E65100"
                  : "4px solid #1976D2",
                backgroundColor: item.isOverdue ? "#FFF5F5" : item.isToday ? "#FFF8E1" : "rgba(255, 255, 255, 0.9)",
              }}
            >
              <div style={styles.itemContent}>
                <div style={{ ...styles.itemTitle, color: item.isOverdue ? "#C62828" : item.isToday ? "#E65100" : "#1A2533" }}>
                  {item.title}
                </div>
                <div style={styles.itemSub}>{item.subtitle}</div>
              </div>

              <div style={styles.rightTagGroup}>
                {item.isToday ? (
                  <span style={styles.todayBadge}>Due Today</span>
                ) : item.isTomorrow ? (
                  <span style={styles.tomorrowBadge}>Due Tomorrow</span>
                ) : item.isOverdue ? (
                  <span style={styles.overdueBadge}>Overdue ({item.dueDate})</span>
                ) : (
                  <span style={styles.dueBadge}>Due: {item.dueDate}</span>
                )}

                <button
                  style={styles.openConsultationBtn}
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(item.link);
                  }}
                >
                  <FiActivity style={{ marginRight: 4 }} /> Open Consultation
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const styles = {
  card: {
    backgroundColor: "rgba(255, 255, 255, 0.88)",
    backdropFilter: "blur(16px)",
    borderRadius: "20px",
    padding: "24px",
    boxShadow: "0 10px 30px rgba(25, 118, 210, 0.06)",
    border: "1px solid rgba(255, 255, 255, 0.8)",
    marginBottom: "24px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "18px",
    flexWrap: "wrap",
    gap: "10px",
  },
  title: {
    fontSize: "18px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: 0,
    display: "flex",
    alignItems: "center",
    letterSpacing: "-0.3px",
  },
  subtitle: {
    fontSize: "12px",
    color: "#546E7A",
    margin: "3px 0 0 0",
  },
  viewAllBtn: {
    padding: "8px 16px",
    borderRadius: "12px",
    border: "1px solid #E3F2FD",
    backgroundColor: "#E3F2FD",
    color: "#1565C0",
    fontSize: "12px",
    fontWeight: "800",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
  },
  empty: {
    padding: "32px",
    textAlign: "center",
    color: "#546E7A",
    fontSize: "14px",
    backgroundColor: "rgba(232, 245, 233, 0.4)",
    borderRadius: "16px",
    border: "1px dashed #A5D6A7",
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  item: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "14px 18px",
    borderRadius: "14px",
    border: "1px solid rgba(227, 242, 253, 0.8)",
  },
  itemContent: {
    flex: 1,
  },
  itemTitle: {
    fontSize: "14px",
    fontWeight: "800",
  },
  itemSub: {
    fontSize: "12px",
    color: "#78909C",
    marginTop: "3px",
    fontWeight: "500",
  },
  rightTagGroup: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginLeft: "12px",
  },
  todayBadge: {
    backgroundColor: "#FFE0B2",
    color: "#E65100",
    padding: "4px 10px",
    borderRadius: "16px",
    fontSize: "11px",
    fontWeight: "800",
    whiteSpace: "nowrap",
  },
  tomorrowBadge: {
    backgroundColor: "#E1F5FE",
    color: "#0288D1",
    padding: "4px 10px",
    borderRadius: "16px",
    fontSize: "11px",
    fontWeight: "800",
    whiteSpace: "nowrap",
  },
  overdueBadge: {
    backgroundColor: "#FFEBEE",
    color: "#D32F2F",
    padding: "4px 10px",
    borderRadius: "16px",
    fontSize: "11px",
    fontWeight: "800",
    whiteSpace: "nowrap",
  },
  dueBadge: {
    backgroundColor: "#E3F2FD",
    color: "#1565C0",
    padding: "4px 10px",
    borderRadius: "16px",
    fontSize: "11px",
    fontWeight: "800",
    whiteSpace: "nowrap",
  },
  openConsultationBtn: {
    padding: "6px 12px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#1976D2",
    color: "#FFF",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    whiteSpace: "nowrap",
  },
};

export default FollowUpCard;
