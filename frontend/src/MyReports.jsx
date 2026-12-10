
import React, { useEffect, useState } from "react";
import api, { API_BASE_URL } from "./api/axios";
function MyReports() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMyReports = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/issues/my");

      setIssues(response.data.issues || []);
    } catch (err) {
      console.error("Fetch my reports error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to fetch your reports."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyReports();
  }, []);

  const getStatusStyle = (status) => {
    const colors = {
      Reported: { background: "#fef3c7", color: "#92400e" },
      Verified: { background: "#dbeafe", color: "#1e40af" },
      Assigned: { background: "#ede9fe", color: "#5b21b6" },
      "In Progress": { background: "#e0f2fe", color: "#075985" },
      Resolved: { background: "#dcfce7", color: "#166534" },
    };

    return colors[status] || colors.Reported;
  };

  return (
    <div style={styles.container}>
      <div style={{
  textAlign: "center",
  padding: "15px 20px 35px",
}}>
  <p style={{
    color: "#287bd1",
    fontWeight: "700",
    letterSpacing: "2px",
    fontSize: "13px",
  }}>
    STRONGER COMMUNITIES · BETTER LIVING
  </p>

  <h1 style={{
    fontSize: "clamp(30px, 5vw, 42px)",
    margin: "15px 0",
    lineHeight: 1.2,
    color: "#173858",
  }}>
    My <span style={{ color: "#287bd1" }}>Reports</span>
  </h1>

  <p style={{
    color: "#587087",
    maxWidth: "650px",
    margin: "0 auto",
    lineHeight: "1.7",
    fontSize: "16px",
  }}>
    Track the progress of issues reported by you and stay updated
    on their resolution.
  </p>
</div>

      <div style={styles.summary}>
        <div style={styles.summaryCard}>
          <h2>{issues.length}</h2>
          <p>Total Reports</p>
        </div>

        <div style={styles.summaryCard}>
          <h2>
            {issues.filter(i => i.status !== "Resolved").length}
          </h2>
          <p>Pending Issues</p>
        </div>

        <div style={styles.summaryCard}>
          <h2>
            {issues.filter(i => i.status === "Resolved").length}
          </h2>
          <p>Resolved Issues</p>
        </div>
      </div>

      {loading ? (
        <p style={styles.message}>Loading your reports...</p>
      ) : error ? (
        <p style={{ ...styles.message, color: "#dc2626" }}>
          {error}
          <br />
          <button style={styles.retryButton} onClick={fetchMyReports}>
            Try Again
          </button>
        </p>
      ) : issues.length === 0 ? (
        <div style={styles.empty}>
          <div style={{ fontSize: "50px" }}>📋</div>
          <h2>No Reports Yet</h2>
          <p>You haven't reported any community issues.</p>
        </div>
      ) : (
        <div style={styles.issueGrid}>
          {issues.map((issue) => (
            <div key={issue._id} style={styles.issueCard}>
              <div style={styles.cardTop}>
                <h2 style={{
  color: "#173858",
  fontSize: "20px",
  fontWeight: "700",
  margin: "0",
  lineHeight: "1.4",
}}>
  {issue.title}
</h2>

                <span
                  style={{
                    ...styles.status,
                    ...getStatusStyle(issue.status),
                  }}
                >
                  {issue.status}
                </span>
              </div>

              <p style={styles.category}>
                {issue.category}
              </p>

              <p style={styles.description}>
                {issue.description}
              </p>

              <div style={styles.details}>
                <p>
                  📍 {issue.location?.apartment},
                  {" "}Block {issue.location?.block}
                </p>
                <p>
                  Floor: {issue.location?.floor}
                  {" "} | Room: {issue.location?.roomNumber}
                </p>
                <p>
                  📅 {new Date(issue.createdAt).toLocaleDateString()}
                </p>
              </div>

              {issue.image && (
                <img
                  src={`${API_BASE_URL}${issue.image}`}
                  alt="Reported issue"
                  style={styles.issueImage}
                />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    minHeight: "85vh",
    background: "#f4f8fd",
    padding: "40px 7%",
    fontFamily: "Arial, sans-serif",
  },
  header: {
    textAlign: "center",
    marginBottom: "35px",
    color: "#173858",
  },
  summary: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
    gap: "20px",
    maxWidth: "900px",
    margin: "0 auto 40px",
  },
  summaryCard: {
    background: "#ffffff",
    padding: "20px",
    borderRadius: "14px",
    textAlign: "center",
    boxShadow: "0 4px 15px rgba(0,0,0,0.05)",
    color: "#173858",
  },
  issueGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "25px",
  },
  issueCard: {
    background: "#ffffff",
    padding: "25px",
    borderRadius: "15px",
    boxShadow: "0 5px 20px rgba(0,0,0,0.06)",
    border: "1px solid #e2eaf4",
  },
  cardTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "12px",
    flexWrap: "wrap",
  },
  status: {
    padding: "7px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "bold",
  },
  category: {
    color: "#287bd1",
    fontWeight: "bold",
  },
  description: {
    color: "#64748b",
    lineHeight: "1.6",
  },
  details: {
    color: "#475569",
    fontSize: "14px",
    lineHeight: "1.5",
    marginTop: "18px",
  },
  issueImage: {
    width: "100%",
    maxHeight: "200px",
    objectFit: "cover",
    borderRadius: "10px",
    marginTop: "15px",
  },
  empty: {
    textAlign: "center",
    background: "#ffffff",
    padding: "45px",
    borderRadius: "15px",
    color: "#64748b",
  },
  message: {
    textAlign: "center",
    padding: "30px",
    color: "#475569",
  },
  retryButton: {
    marginTop: "15px",
    padding: "10px 20px",
    background: "#287bd1",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
  },
};

export default MyReports;
