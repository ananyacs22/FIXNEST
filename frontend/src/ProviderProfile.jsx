
import { useEffect, useState } from "react";
import api from "./api/axios";
function ProviderProfile({ onDashboard }) {
  const [profile, setProfile] = useState(null);
  const [phone, setPhone] = useState("");
  const [editingPhone, setEditingPhone] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchProfile = async () => {
    try {
      const response = await api.get("/profile/provider");
      setProfile(response.data.profile);
      setPhone(response.data.profile.phone || "");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load profile.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const updatePhone = async () => {
    try {
      setSaving(true);
      const response = await api.patch("/profile/provider/phone", {
        phone,
      });

      setProfile((prev) => ({
        ...prev,
        phone: response.data.phone,
      }));

      setEditingPhone(false);
      alert("Phone number updated successfully.");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update phone number.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div style={{ padding: "40px", textAlign: "center" }}>Loading profile...</div>;
  }

  if (error) {
    return <div style={{ padding: "40px", textAlign: "center", color: "red" }}>{error}</div>;
  }

  if (!profile) return null;

  const sectionStyle = {
    background: "#f1f6fc",
    padding: "16px",
    borderRadius: "10px",
    marginBottom: "14px",
  };

  const labelStyle = {
    color: "#64748b",
    fontSize: "13px",
    marginBottom: "5px",
  };

  const valueStyle = {
    color: "#173858",
    fontWeight: "600",
    fontSize: "15px",
    overflowWrap: "anywhere",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #eef6ff, #ffffff)",
        padding: "40px 16px",
      }}
    >
      <div
        style={{
          maxWidth: "750px",
          margin: "auto",
          background: "white",
          padding: "30px",
          borderRadius: "18px",
          boxShadow: "0 8px 30px rgba(23,56,88,0.10)",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <div style={{ fontSize: "42px" }}>👤</div>
          <h2 style={{ color: "#173858", margin: "10px 0" }}>My Profile</h2>
          <p style={{ color: "#64748b", margin: 0 }}>Service Provider Account</p>
          <span
            style={{
              display: "inline-block",
              marginTop: "12px",
              padding: "7px 14px",
              borderRadius: "20px",
              background: profile.isApproved ? "#dcfce7" : "#fef3c7",
              color: profile.isApproved ? "#166534" : "#92400e",
              fontSize: "13px",
              fontWeight: "600",
            }}
          >
            {profile.isApproved ? "✓ Approved Provider" : "Approval Pending"}
          </span>
        </div>

        <h3 style={{ color: "#173858" }}>Personal Information</h3>

        <div style={sectionStyle}>
          <div style={labelStyle}>Full Name</div>
          <div style={valueStyle}>{profile.name}</div>
        </div>

        <div style={sectionStyle}>
          <div style={labelStyle}>Email Address</div>
          <div style={valueStyle}>{profile.email}</div>
        </div>

        <div style={sectionStyle}>
          <div style={labelStyle}>Phone Number</div>

          {editingPhone ? (
            <div>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px",
                  border: "1px solid #cbd5e1",
                  borderRadius: "8px",
                  boxSizing: "border-box",
                }}
              />

              <div style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
                <button onClick={updatePhone} disabled={saving}>
                  {saving ? "Saving..." : "Save"}
                </button>
                <button
                  onClick={() => {
                    setPhone(profile.phone || "");
                    setEditingPhone(false);
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", justifyContent: "space-between", gap: "10px" }}>
              <span style={valueStyle}>{profile.phone || "Not provided"}</span>
              <button onClick={() => setEditingPhone(true)}>Edit</button>
            </div>
          )}
        </div>

        <h3 style={{ color: "#173858", marginTop: "28px" }}>Professional Information</h3>

        <div style={sectionStyle}>
          <div style={labelStyle}>Service Category</div>
          <div style={valueStyle}>{profile.serviceCategory}</div>
        </div>

        <div style={sectionStyle}>
          <div style={labelStyle}>Years of Experience</div>
          <div style={valueStyle}>{profile.experience} years</div>
        </div>

        <div style={sectionStyle}>
          <div style={labelStyle}>Description</div>
          <div style={valueStyle}>{profile.description}</div>
        </div>

        <div style={sectionStyle}>
          <div style={labelStyle}>Availability</div>
          <div style={valueStyle}>{profile.availability}</div>
        </div>

        <div style={sectionStyle}>
          <div style={labelStyle}>Rating</div>
          <div style={valueStyle}>⭐ {profile.rating} / 5</div>
        </div>

        <div style={sectionStyle}>
          <div style={labelStyle}>Account Created</div>
          <div style={valueStyle}>
            {new Date(profile.createdAt).toLocaleDateString()}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProviderProfile;
