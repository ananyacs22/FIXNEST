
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

  // FETCH RESIDENT'S UNRESOLVED ISSUES
  useEffect(() => {
    const fetchIssues = async () => {
      try {
        const response = await api.get("/issues/my/unresolved");

        if (response.data.success) {
          setIssues(response.data.issues);
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load your issues."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchIssues();
  }, []);

  // FETCH PROVIDERS BASED ON SELECTED ISSUE
  useEffect(() => {
    const fetchProviders = async () => {
      if (!selectedIssue) {
        setProviders([]);
        setSelectedProviders([]);
        return;
      }

      const issue = issues.find(
        (item) => item._id === selectedIssue
      );

      if (!issue) {
        setProviders([]);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          `/providers?issueCategory=${encodeURIComponent(issue.category)}`
        );

        if (response.data.success) {
          setProviders(response.data.providers);
        }

        setSelectedProviders([]);
      } catch (err) {
        setProviders([]);
        setError(
          err.response?.data?.message ||
            "Unable to load matching providers."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProviders();
  }, [selectedIssue, issues]);

  // FILTER PROVIDERS
  const filteredProviders = providers.filter((provider) => {
    const matchesCategory =
      selectedCategory === "All Services" ||
      provider.serviceCategory === selectedCategory;

    const matchesSearch = provider.name
      .toLowerCase()
      .includes(searchText.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  // SELECT OR REMOVE PROVIDER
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

  // SEND SERVICE REQUEST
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

      setMessage(
        response.data.message || "Request sent successfully!"
      );

      setSelectedProviders([]);
      setSelectedIssue("");
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
          "Failed to send service request."
      );
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return <p>Loading service providers and issues...</p>;
  }

  if (error) {
    return <p className="provider-error">{error}</p>;
  }

  return (
    <div className="resident-providers" style={{ color: "#1e293b" }}>
      <div style={{
  textAlign: "center",
  padding: "25px 20px 40px",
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
    Service <span style={{ color: "#287bd1" }}>Providers</span>
  </h1>

  <p style={{
    color: "#587087",
    maxWidth: "650px",
    margin: "0 auto",
    lineHeight: "1.7",
    fontSize: "16px",
  }}>
    Find trusted service providers in your society and connect
    with the right professionals to resolve your issues.
  </p>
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
            setSelectedProviders([]);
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

      {!selectedIssue ? (
        <p style={{ color: "#475569" }}>
          Please select an issue to view its related service providers.
        </p>
      ) : (
        <>
          <p style={{ color: "#475569" }}>
            Select up to 3 providers. The order of selection determines priority.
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

          <p style={{ color: "#1e3a8a", fontWeight: "600" }}>
            Selected: {selectedProviders.length}/3
          </p>

          {filteredProviders.length === 0 ? (
            <p style={{ color: "#334155", fontWeight: "500" }}>
              No matching service providers are currently available.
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

<p>
  <strong>Phone:</strong> {provider.phone || "Not available"}
</p>

<p>
  <strong>Email:</strong> {provider.email || "Not available"}
</p>

<p>{provider.description}</p>


<div style={{
  display: "flex",
  gap: "10px",
  flexWrap: "wrap",
  marginTop: "12px"
}}>
  <a
    href={`tel:${provider.phone}`}
    style={{
      background: "#16a34a",
      color: "white",
      padding: "10px 18px",
      borderRadius: "7px",
      textDecoration: "none",
      display: "inline-block"
    }}
  >
    Call Provider
  </a>

  <a
    href={`mailto:${provider.email}`}
    style={{
      background: "#287bd1",
      color: "white",
      padding: "10px 18px",
      borderRadius: "7px",
      textDecoration: "none",
      display: "inline-block"
    }}
  >
    Email Provider
  </a>
</div>



                    <p>
                      <strong>Availability:</strong> {provider.availability}
                    </p>

                    <p>
                      <strong>Rating:</strong> {provider.rating}/5
                    </p>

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
            disabled={sending || selectedProviders.length === 0}
            style={{
              marginTop: "20px",
              padding: "12px 24px",
              background: "#16a34a",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "600",
              opacity: sending || selectedProviders.length === 0 ? 0.6 : 1,
            }}
          >
            {sending ? "Sending Request..." : "Send Service Request"}
          </button>
        </>
      )}
    </div>
  );
}

export default ServiceProviders;
