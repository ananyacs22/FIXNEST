
import { useEffect, useState } from "react";
import api from "./api/axios";

function ResidentProfile({ onDashboard }) {
  const [profile, setProfile] = useState(null);
  const [phone, setPhone] = useState("");
  const [editingPhone, setEditingPhone] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await api.get("/profile");
      setProfile(response.data.profile);
      setPhone(response.data.profile.phone || "");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load profile.");
    } finally {
      setLoading(false);
    }
  };

  const updatePhone = async () => {
    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await api.patch("/profile/phone", { phone });

      setProfile((prev) => ({ ...prev, phone: response.data.phone }));
      setPhone(response.data.phone);
      setEditingPhone(false);
      setMessage("Phone number updated successfully!");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update phone number.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <h2 style={{ textAlign: "center", padding: "60px" }}>Loading profile...</h2>;
  }

  if (!profile) {
    return <p style={{ textAlign: "center", color: "red" }}>{error || "Profile not found."}</p>;
  }

  const infoStyle = {
    background: "#f1f6fc",
    padding: "15px",
    borderRadius: "10px",
    color: "#173b68",
    marginBottom: "18px",
  };

  const labelStyle = {
    color: "#64748b",
    fontSize: "13px",
    marginBottom: "6px",
  };

  return (
    <div style={{
      minHeight: "85vh",
      background: "linear-gradient(135deg, #eef6ff, #ffffff)",
      padding: "50px 8%",
      fontFamily: "Arial, sans-serif",
    }}>
      <div style={{
        maxWidth: "750px",
        margin: "auto",
        background: "#ffffff",
        padding: "35px",
        borderRadius: "18px",
        boxShadow: "0 8px 30px rgba(23,59,104,0.10)",
      }}>
        <div style={{ textAlign: "left", marginBottom: "20px" }}>
  
</div>
        <div style={{ textAlign: "center", marginBottom: "35px" }}>
  <div style={{ fontSize: "55px", marginBottom: "12px" }}>👤</div>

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
    My <span style={{ color: "#287bd1" }}>Profile</span>
  </h1>

  {profile.isVerifiedResident ? (
    <span style={{
      background: "#dcfce7",
      color: "#15803d",
      padding: "7px 14px",
      borderRadius: "20px",
      fontSize: "13px",
      fontWeight: "bold",
    }}>
      ✓ Verified Resident
    </span>
  ) : (
    <span style={{ color: "#b45309" }}>Not verified</span>
  )}
</div>

        {error && <p style={{ color: "#dc2626" }}>{error}</p>}
        {message && <p style={{ color: "#15803d" }}>{message}</p>}

        <div style={infoStyle}>
          <p style={labelStyle}>Full Name</p>
          <strong>{profile.name}</strong>
        </div>

        <div style={infoStyle}>
          <p style={labelStyle}>Email Address</p>
          <strong>{profile.email}</strong>
        </div>

        <div style={infoStyle}>
          <p style={labelStyle}>Phone Number</p>
          {editingPhone ? (
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter phone number"
              style={{
                width: "100%",
                padding: "10px",
                border: "1px solid #cbd5e1",
                borderRadius: "8px",
                boxSizing: "border-box",
              }}
            />
          ) : (
            <strong>{profile.phone || "Not provided"}</strong>
          )}
        </div>

        {editingPhone ? (
          <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
            <button onClick={updatePhone} disabled={saving} style={{
              background: "#1d4ed8",
              color: "white",
              padding: "10px 20px",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
            }}>
              {saving ? "Saving..." : "Save"}
            </button>
            <button onClick={() => {
              setPhone(profile.phone || "");
              setEditingPhone(false);
              setError("");
            }} style={{
              background: "#e2e8f0",
              color: "#334155",
              padding: "10px 20px",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
            }}>
              Cancel
            </button>
          </div>
        ) : (
          <button onClick={() => {
            setMessage("");
            setEditingPhone(true);
          }} style={{
            background: "#1d4ed8",
            color: "white",
            padding: "10px 20px",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            marginBottom: "20px",
          }}>
            Edit Phone Number
          </button>
        )}

        <h2 style={{ color: "#173b68", marginTop: "25px" }}>Residence Details</h2>

        <div style={infoStyle}>
          <p style={labelStyle}>Apartment / Society</p>
          <strong>{profile.residence?.apartment || "Not available"}</strong>
        </div>

        <div style={infoStyle}>
          <p style={labelStyle}>Block</p>
          <strong>{profile.residence?.block || "Not available"}</strong>
        </div>

        <div style={infoStyle}>
          <p style={labelStyle}>Floor</p>
          <strong>{profile.residence?.floor ?? "Not available"}</strong>
        </div>

        <div style={infoStyle}>
          <p style={labelStyle}>Flat Number</p>
          <strong>{profile.residence?.roomNumber || "Not available"}</strong>
        </div>

        <div style={{ color: "#64748b", fontSize: "13px", marginTop: "25px" }}>
          Account created: {profile.createdAt
            ? new Date(profile.createdAt).toLocaleDateString()
            : "Not available"}
        </div>

        <p style={{
          background: "#eff6ff",
          color: "#1e40af",
          padding: "12px",
          borderRadius: "8px",
          fontSize: "13px",
          marginTop: "20px",
        }}>
          Your official residence details are protected and can only be updated by an administrator.
        </p>
      </div>
    </div>
  );
}

export default ResidentProfile;
