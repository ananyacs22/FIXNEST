
import { useState } from "react";
import api from "./api/axios";

function Auth({ onAuthSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await api.post("/auth/login", {
        email,
        password,
      });

      const { token, user } = response.data;

      if (user.role !== "resident") {
        setError("Access denied. Resident account required.");
        return;
      }

      localStorage.setItem("fixnestToken", token);
      localStorage.setItem("fixnestUser", JSON.stringify(user));

      onAuthSuccess(user);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#07111f",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      padding: "20px",
      color: "white"
    }}>
      <div style={{
        width: "100%",
        maxWidth: "430px",
        background: "#101d2e",
        padding: "35px",
        borderRadius: "18px",
        border: "1px solid #1e334d"
      }}>
        <h1 style={{ textAlign: "center" }}>
          Fix<span style={{ color: "#00d4ff" }}>Nest</span>
        </h1>

        <h2 style={{ textAlign: "center" }}>
          Welcome Back!
        </h2>

        <p style={{ color: "#9fb0c5", textAlign: "center" }}>
          Login to your resident account
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={inputStyle}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={inputStyle}
          />

          {error && (
            <p style={{ color: "#ff8585" }}>{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "14px",
              marginTop: "15px",
              border: "none",
              borderRadius: "9px",
              background: "#00d4ff",
              color: "#00121c",
              fontWeight: "bold",
              cursor: "pointer"
            }}
          >
            {loading ? "Please wait..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "14px",
  marginTop: "18px",
  borderRadius: "8px",
  border: "1px solid #29445e",
  background: "#0b1726",
  color: "white",
  outline: "none"
};

export default Auth;
