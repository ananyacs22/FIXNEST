
import React, { useEffect, useState } from "react";
import api from "./api/axios";

function ProviderDashboard({ providerUser, onProfile }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const [availability, setAvailability] = useState("Available");
  const [updatingAvailability, setUpdatingAvailability] = useState(false);
  const [availabilityMessage, setAvailabilityMessage] = useState("");
  const [availabilityError, setAvailabilityError] = useState("");

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  const fetchProviderProfile = async () => {
    try {
      const response = await api.get("/providers/me");
      setAvailability(response.data.provider.availability);
    } catch (err) {
      setAvailabilityError(
        err.response?.data?.message || "Failed to load availability."
      );
    }
  };

  const fetchNotifications = async () => {
    try {
      const response = await api.get("/service-requests/notifications");
      setNotifications(response.data.notifications || []);
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      await api.patch(
        `/service-requests/notifications/${notificationId}/read`
      );
      fetchNotifications();
    } catch (err) {
      console.error("Failed to mark notification as read:", err);
    }
  };

  const fetchRequests = async () => {
    try {
      setError("");
      const response = await api.get("/service-requests/provider/incoming");
      setRequests(response.data.requests || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load service requests."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
    fetchNotifications();
    fetchProviderProfile();
  }, []);

  const handleAvailabilityChange = async (newAvailability) => {
    if (newAvailability === availability || updatingAvailability) {
      return;
    }

    setUpdatingAvailability(true);
    setAvailabilityMessage("");
    setAvailabilityError("");

    try {
      const response = await api.patch("/providers/availability", {
        availability: newAvailability,
      });

      setAvailability(response.data.availability);
      setAvailabilityMessage("Availability updated successfully.");
    } catch (err) {
      setAvailabilityError(
        err.response?.data?.message || "Failed to update availability."
      );
    } finally {
      setUpdatingAvailability(false);
    }
  };

  const handleResponse = async (requestId, decision) => {
    try {
      await api.patch(`/service-requests/${requestId}/respond`, {
        decision,
      });

      alert(
        decision === "Accepted"
          ? "Service request accepted successfully!"
          : "Request denied. The next provider will be notified."
      );

      fetchRequests();
    } catch (err) {
      alert(
        err.response?.data?.message || "Failed to submit your response."
      );
    }
  };

  const buttonStyle = {
    border: "none",
    borderRadius: "8px",
    padding: "11px 22px",
    color: "white",
    fontWeight: "600",
    cursor: "pointer",
  };

  const availabilityOptions = [
    { value: "Available", color: "#16865D" },
    { value: "Unavailable", color: "#DC2626" },
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#F4F8FC",
        color: "#173858",
        padding: "35px 6%",
        boxSizing: "border-box",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "20px",
          marginBottom: "25px",
          background: "#FFFFFF",
          padding: "25px",
          borderRadius: "15px",
          border: "1px solid #DCE8F5",
          boxShadow: "0 5px 20px rgba(23,56,88,0.05)",
        }}
      >
        <div>
          <p
            style={{
              color: "#287bd1",
              fontWeight: "700",
              letterSpacing: "2px",
              fontSize: "12px",
            }}
          >
            FIXNEST SERVICE PROVIDER
          </p>

          <h1 style={{ margin: 0, fontSize: "clamp(25px, 4vw, 34px)" }}>
            Provider Dashboard
          </h1>

          <p style={{ color: "#587087", marginTop: "8px" }}>
            Welcome, {providerUser?.name || "Service Provider"}!
          </p>
        </div>

        <div
          style={{
            display: "flex",
            gap: "12px",
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              fetchNotifications();
            }}
            style={{
              ...buttonStyle,
              background: "#FFFFFF",
              color: "#173858",
              border: "1px solid #DCE8F5",
              position: "relative",
              fontSize: "20px",
            }}
          >
            🔔
            {unreadCount > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: "-8px",
                  right: "-8px",
                  background: "#DC2626",
                  color: "white",
                  borderRadius: "50%",
                  minWidth: "20px",
                  height: "20px",
                  fontSize: "11px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {unreadCount}
              </span>
            )}
          </button>

          <button
            onClick={onProfile}
            style={{
              ...buttonStyle,
              background: "#173858",
              color: "#FFFFFF",
              padding: "12px 24px",
              fontSize: "15px",
              border: "2px solid #173858",
            }}
          >
            My Profile
          </button>

          <button
            onClick={fetchRequests}
            style={{ ...buttonStyle, background: "#287bd1" }}
          >
            ↻ Refresh
          </button>
        </div>
      </header>

      <section
        style={{
          background: "#FFFFFF",
          padding: "25px",
          borderRadius: "15px",
          border: "1px solid #DCE8F5",
          boxShadow: "0 5px 20px rgba(23,56,88,0.04)",
          marginBottom: "25px",
        }}
      >
        <h2 style={{ marginTop: 0 }}>Manage Your Availability</h2>

        <p style={{ color: "#587087" }}>
          Choose your current availability. Residents can find you when you
          are marked Available.
        </p>

        <div
          style={{
            display: "flex",
            gap: "12px",
            flexWrap: "wrap",
            marginTop: "20px",
          }}
        >
          {availabilityOptions.map((option) => (
            <button
              key={option.value}
              disabled={updatingAvailability}
              onClick={() => handleAvailabilityChange(option.value)}
              style={{
                padding: "12px 24px",
                borderRadius: "9px",
                border: `2px solid ${option.color}`,
                background:
                  availability === option.value
                    ? option.color
                    : "#FFFFFF",
                color:
                  availability === option.value
                    ? "#FFFFFF"
                    : option.color,
                fontWeight: "bold",
                cursor: updatingAvailability ? "not-allowed" : "pointer",
                opacity: updatingAvailability ? 0.7 : 1,
              }}
            >
              {option.value}
            </button>
          ))}
        </div>

        {updatingAvailability && (
          <p style={{ color: "#287bd1" }}>Updating availability...</p>
        )}

        {availabilityMessage && (
          <p style={{ color: "#16865D", fontWeight: "600" }}>
            {availabilityMessage}
          </p>
        )}

        {availabilityError && (
          <p style={{ color: "#DC2626" }}>{availabilityError}</p>
        )}
      </section>

      {showNotifications && (
        <div
          style={{
            background: "#FFFFFF",
            padding: "22px",
            borderRadius: "15px",
            border: "1px solid #DCE8F5",
            boxShadow: "0 5px 20px rgba(23,56,88,0.06)",
            marginBottom: "25px",
          }}
        >
          <h2 style={{ marginTop: 0 }}>Notifications 🔔</h2>

          {notifications.length === 0 ? (
            <p style={{ color: "#587087" }}>No notifications yet.</p>
          ) : (
            notifications.map((notification) => (
              <div
                key={notification._id}
                onClick={() => {
                  if (!notification.isRead) {
                    markAsRead(notification._id);
                  }
                }}
                style={{
                  padding: "15px",
                  marginTop: "10px",
                  borderRadius: "10px",
                  background: notification.isRead ? "#F4F8FC" : "#EAF3FF",
                  border: "1px solid #DCE8F5",
                  cursor: notification.isRead ? "default" : "pointer",
                }}
              >
                <p style={{ margin: 0, color: "#173858" }}>
                  {notification.message}
                </p>

                <small style={{ color: "#587087" }}>
                  {new Date(notification.createdAt).toLocaleString()}
                </small>

                {!notification.isRead && (
                  <span
                    style={{
                      display: "block",
                      color: "#287bd1",
                      fontSize: "12px",
                      fontWeight: "bold",
                      marginTop: "6px",
                    }}
                  >
                    NEW · Click to mark as read
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      )}

      <section
        style={{
          background: "#FFFFFF",
          padding: "25px",
          borderRadius: "15px",
          border: "1px solid #DCE8F5",
          boxShadow: "0 5px 20px rgba(23,56,88,0.04)",
        }}
      >
        <h2 style={{ marginTop: 0, color: "#173858" }}>
          Incoming Service Requests
        </h2>

        <p style={{ color: "#587087" }}>
          Review requests from residents and respond to them.
        </p>

        {error && <p style={{ color: "#C0392B" }}>{error}</p>}

        {loading ? (
          <p style={{ color: "#587087" }}>Loading requests...</p>
        ) : requests.length === 0 ? (
          <div
            style={{
              padding: "35px",
              textAlign: "center",
              background: "#F4F8FC",
              borderRadius: "10px",
              color: "#587087",
              marginTop: "20px",
            }}
          >
            <div style={{ fontSize: "35px" }}>📋</div>
            <h3 style={{ color: "#173858" }}>No Incoming Requests</h3>
            <p>You don't have any pending service requests right now.</p>
          </div>
        ) : (
          requests.map((request) => (
            <div
              key={request._id}
              style={{
                padding: "22px",
                marginTop: "18px",
                border: "1px solid #DCE8F5",
                borderRadius: "12px",
                background: "#FFFFFF",
                boxShadow: "0 5px 20px rgba(23,56,88,0.04)",
              }}
            >
              <h3 style={{ color: "#173858", marginTop: 0 }}>
                {request.issue?.title}
              </h3>

              <p style={{ color: "#587087", lineHeight: "1.7" }}>
                {request.issue?.description}
              </p>

              <p><strong>Category:</strong> {request.issue?.category}</p>
              <p><strong>Resident:</strong> {request.resident?.name}</p>
              <p><strong>Society:</strong> {request.issue?.location?.apartment}</p>
              <p><strong>Block:</strong> {request.issue?.location?.block}</p>
              <p><strong>Floor:</strong> {request.issue?.location?.floor}</p>
              <p><strong>Flat:</strong> {request.issue?.location?.roomNumber}</p>

              <div style={{ display: "flex", gap: "12px", marginTop: "20px" }}>
                <button
                  onClick={() => handleResponse(request._id, "Accepted")}
                  style={{ ...buttonStyle, background: "#16865D" }}
                >
                  Accept
                </button>

                <button
                  onClick={() => handleResponse(request._id, "Denied")}
                  style={{ ...buttonStyle, background: "#DC2626" }}
                >
                  Deny
                </button>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

export default ProviderDashboard;
