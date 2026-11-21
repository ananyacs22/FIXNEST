import { useEffect, useState } from "react";
import api from "./api/axios";

function ServiceProviders() {
  const [providers, setProviders] = useState([]);
  const [issues, setIssues] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Services");
  const [searchText, setSearchText] = useState("");

  const [selectedIssue, setSelectedIssue] = useState("");
  const [selectedProviders, setSelectedProviders] = useState([]);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [providerResponse, issueResponse] = await Promise.all([
          api.get("/providers"),
          api.get("/issues/my/unresolved"),
        ]);

        if (providerResponse.data.success) {
          setProviders(providerResponse.data.providers);
        }

        if (issueResponse.data.success) {
          setIssues(issueResponse.data.issues);
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load service providers or your issues."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredProviders = providers.filter((provider) => {
    const matchesCategory =
      selectedCategory === "All Services" ||
      provider.serviceCategory === selectedCategory;

    const matchesSearch = provider.name
      .toLowerCase()
      .includes(searchText.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const toggleProvider = (providerId) => {
    setMessage("");

    if (selectedProviders.includes(providerId)) {
      setSelectedProviders(
        selectedProviders.filter((id) => id !== providerId)
      );
      return;
    }

    if (selectedProviders.length >= 3) {
      setMessage("You can select a maximum of 3 providers.");
      return;
    }

    setSelectedProviders([...selectedProviders, providerId]);
  };

  const sendRequest = async () => {
    if (!selectedIssue) {
      setMessage("Please select an issue first.");
      return;
    }

    if (selectedProviders.length === 0) {
      setMessage("Please select at least one provider.");
      return;
    }

    try {
      setSending(true);
      setMessage("");

      const response = await api.post("/service-requests", {
        issueId: selectedIssue,
        providerIds: selectedProviders,
      });

      setMessage(response.data.message || "Request sent successfully!");
      setSelectedProviders([]);
      setSelectedIssue("");
    } catch (err) {
      setMessage(
        err.response?.data?.message || "Failed to send service request."
      );
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return <p>Loading service providers...</p>;
  }

  if (error) {
    return <p className="provider-error">{error}</p>;
  }

  return (
    <div className="resident-providers" style={{ color: "#1e293b" }}>
      <h2 style={{ color: "#1e3a8a", fontSize: "28px", fontWeight: "700" }}>
        Available Service Providers
      </h2>

      <p style={{ color: "#475569", fontSize: "16px", marginBottom: "20px" }}>
        Explore service providers available in your society.
      </p>

      <div
        style={{
          display: "flex",
          gap: "12px",
          marginBottom: "25px",
          flexWrap: "wrap",
        }}
      >
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          style={{
            padding: "10px",
            borderRadius: "8px",
            border: "1px solid #cbd5e1",
            color: "#1e293b",
            background: "white",
          }}
        >
          <option value="All Services">All Services</option>
          <option value="Plumbing">Plumbing</option>
          <option value="Electrical">Electrical</option>
          <option value="Cleaning">Cleaning</option>
          <option value="Carpentry">Carpentry</option>
          <option value="Painting">Painting</option>
          <option value="Other">Other</option>
        </select>

        <input
          type="text"
          placeholder="Search provider by name..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          style={{
            padding: "10px",
            borderRadius: "8px",
            border: "1px solid #cbd5e1",
            color: "#1e293b",
            background: "white",
            minWidth: "220px",
          }}
        />
      </div>

      <h3 style={{ color: "#1e3a8a" }}>Choose Your Issue</h3>

      {issues.length === 0 ? (
        <p>
          You have no unresolved issues. Please report an issue before
          requesting a service provider.
        </p>
      ) : (
        <select
          value={selectedIssue}
          onChange={(e) => {
            setSelectedIssue(e.target.value);
            setMessage("");
          }}
          style={{
            padding: "12px",
            width: "100%",
            maxWidth: "500px",
            borderRadius: "8px",
            border: "1px solid #cbd5e1",
            background: "white",
            color: "#1e293b",
            marginBottom: "25px",
          }}
        >
          <option value="">Select one of your unresolved issues</option>

          {issues.map((issue) => (
            <option key={issue._id} value={issue._id}>
              {issue.title} - {issue.category}
            </option>
          ))}
        </select>
      )}

      <h3 style={{ color: "#1e3a8a" }}>Select Service Providers</h3>

      <p style={{ color: "#475569" }}>
        Select up to 3 providers. The order of selection determines priority.
      </p>

      <p style={{ color: "#1e3a8a", fontWeight: "600" }}>
        Selected: {selectedProviders.length}/3
      </p>

      {filteredProviders.length === 0 ? (
        <p style={{ color: "#334155", fontWeight: "500" }}>
          No service providers found for your search or selected category.
        </p>
      ) : (
        <div className="provider-grid">
          {filteredProviders.map((provider) => {
            const isSelected = selectedProviders.includes(provider._id);
            const priority = selectedProviders.indexOf(provider._id) + 1;

            return (
              <div
                className="provider-card"
                key={provider._id}
                style={{
                  border: isSelected
                    ? "2px solid #287bd1"
                    : "1px solid #DCE8F5",
                }}
              >
                <h3>{provider.name}</h3>

                <p>
                  <strong>Service:</strong> {provider.serviceCategory}
                </p>

                <p>
                  <strong>Experience:</strong> {provider.experience} years
                </p>

                <p>
                  <strong>Society:</strong> {provider.society}
                </p>

                <p>{provider.description}</p>

                <p>
                  <strong>Availability:</strong> {provider.availability}
                </p>

                <p>
                  <strong>Rating:</strong> {provider.rating}/5
                </p>

                {provider.availability === "Available" ? (
                  <button
                    type="button"
                    onClick={() => toggleProvider(provider._id)}
                    style={{
                      padding: "10px 16px",
                      border: "none",
                      borderRadius: "8px",
                      background: isSelected ? "#64748b" : "#287bd1",
                      color: "white",
                      cursor: "pointer",
                    }}
                  >
                    {isSelected
                      ? `Remove (Priority ${priority})`
                      : "Select Provider"}
                  </button>
                ) : (
                  <p style={{ color: "#dc2626", fontWeight: "600" }}>
                    Currently unavailable
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {selectedProviders.length > 0 && (
        <div style={{ marginTop: "25px" }}>
          <h3 style={{ color: "#1e3a8a" }}>Your Provider Priority</h3>

          {selectedProviders.map((id, index) => {
            const provider = providers.find((p) => p._id === id);

            return (
              <p key={id}>
                {index + 1}. {provider?.name}
              </p>
            );
          })}
        </div>
      )}

      {message && (
        <p style={{ color: "#1e3a8a", marginTop: "15px" }}>
          {message}
        </p>
      )}

      <button
        type="button"
        onClick={sendRequest}
        disabled={sending || issues.length === 0}
        style={{
          marginTop: "20px",
          padding: "12px 24px",
          background: "#16a34a",
          color: "white",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer",
          fontWeight: "600",
          opacity: sending || issues.length === 0 ? 0.6 : 1,
        }}
      >
        {sending ? "Sending Request..." : "Send Service Request"}
      </button>
    </div>
  );
}

export default ServiceProviders;