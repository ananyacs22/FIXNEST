
import { useEffect, useState } from "react";
import api from "./api/axios";

function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);

  // FETCH NOTIFICATIONS
  const fetchNotifications = async () => {
    try {
      const response = await api.get("/service-requests/notifications");
      setNotifications(response.data.notifications || []);
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    }
  };

  useEffect(() => {
    fetchNotifications();

    const interval = setInterval(fetchNotifications, 10000);

    return () => clearInterval(interval);
  }, []);

  // MARK NOTIFICATION AS READ
  const markAsRead = async (notificationId) => {
    try {
      await api.patch(
        `/service-requests/notifications/${notificationId}/read`
      );

      setNotifications((previous) =>
        previous.map((notification) =>
          notification._id === notificationId
            ? { ...notification, isRead: true }
            : notification
        )
      );
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  return (
    <div style={{ position: "relative" }}>
      {/* NOTIFICATION BUTTON */}
      <button
        onClick={() => setOpen(!open)}
        style={{
          background: "#287bd1",
          color: "white",
          border: "none",
          padding: "11px 16px",
          borderRadius: "8px",
          cursor: "pointer",
          fontWeight: "bold",
        }}
      >
        🔔 Notifications

        {unreadCount > 0 && (
          <span
            style={{
              background: "#ef4444",
              color: "white",
              borderRadius: "50%",
              padding: "2px 7px",
              marginLeft: "7px",
              fontSize: "12px",
            }}
          >
            {unreadCount}
          </span>
        )}
      </button>

      {/* NOTIFICATION DROPDOWN */}
      {open && (
        <div
          style={{
            position: "absolute",
            top: "48px",
            right: 0,
            width: "320px",
            maxHeight: "350px",
            overflowY: "auto",
            background: "white",
            color: "#1e293b",
            borderRadius: "10px",
            boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
            padding: "15px",
            zIndex: 1000,
          }}
        >
          <h3 style={{ marginTop: 0 }}>Your Notifications</h3>

          {notifications.length === 0 ? (
            <p>No notifications yet.</p>
          ) : (
            notifications.map((notification) => (
              <div
                key={notification._id}
                onClick={() => markAsRead(notification._id)}
                style={{
                  padding: "12px 8px",
                  borderBottom: "1px solid #e2e8f0",
                  background: notification.isRead ? "white" : "#eff6ff",
                  cursor: "pointer",
                  borderRadius: "6px",
                }}
              >
                <p style={{ margin: "0 0 6px" }}>
                  {notification.message}
                </p>

                <small style={{ color: "#64748b" }}>
                  {new Date(notification.createdAt).toLocaleString()}
                </small>

                {!notification.isRead && (
                  <p
                    style={{
                      color: "#287bd1",
                      fontSize: "12px",
                      fontWeight: "bold",
                      margin: "5px 0 0",
                    }}
                  >
                    ● Unread
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
