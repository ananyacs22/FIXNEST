import "./AdminDashboard.css";
import { useEffect, useState } from "react";
import api from "../api/axios";

function AdminDashboard() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  // RESIDENT MANAGEMENT
  const [residents, setResidents] = useState([]);
  const [residentLoading, setResidentLoading] = useState(false);
  const [residentError, setResidentError] = useState("");
  const [activePage, setActivePage] = useState("residents");

  // SERVICE REQUEST MANAGEMENT
  const [serviceRequests, setServiceRequests] = useState([]);
  const [serviceRequestLoading, setServiceRequestLoading] = useState(false);
  const [serviceRequestError, setServiceRequestError] = useState("");
  const [expandedRequestId, setExpandedRequestId] = useState(null);
  const [selectedRequestFilter, setSelectedRequestFilter] = useState("all");

  const totalRequests = serviceRequests.length;

  const waitingRequests = serviceRequests.filter(
    (request) => request.status === "Waiting for Provider"
  ).length;

  const acceptedRequests = serviceRequests.filter(
    (request) => request.status === "Accepted"
  ).length;

  const declinedRequests = serviceRequests.filter(
    (request) => request.status === "All Providers Declined"
  ).length;

  const issuesWithoutRequests = issues.filter((issue) => {
    return !serviceRequests.some((request) => {
      const requestedIssueId = request.issue?._id || request.issue;
      return requestedIssueId?.toString() === issue._id?.toString();
    });
  });

  const completedRequests = serviceRequests.filter(
    (request) => request.status === "Completed"
  ).length;

  const filteredServiceRequests =
    selectedRequestFilter === "all"
      ? serviceRequests
      : serviceRequests.filter(
          (request) => request.status === selectedRequestFilter
        );

  const showIssuesWithoutRequests =
    selectedRequestFilter === "noRequests";

  const [residentForm, setResidentForm] = useState({
    name: "",
    email: "",
    phone: "",
    society: "",
    block: "",
    floor: "",
    flatNumber: "",
    password: "",
  });

  const [editingResidentId, setEditingResidentId] = useState(null);

  // SERVICE PROVIDER MANAGEMENT
  const [providers, setProviders] = useState([]);
  const [providerLoading, setProviderLoading] = useState(false);
  const [providerError, setProviderError] = useState("");
  const [editingProviderId, setEditingProviderId] = useState(null);

  const [providerForm, setProviderForm] = useState({
    name: "",
    email: "",
    phone: "",
    serviceCategory: "",
    experience: "",
    description: "",
    availability: "Available",
    password: "",
  });

  // FETCH ISSUES
  const fetchIssues = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/issues");
      console.log("ADMIN ISSUE DATA:", response.data.issues);
      setIssues(response.data.issues || []);
    } catch (err) {
      console.error("Admin fetch error:", err);

      setError(
        err.response?.data?.message || "Unable to load issues."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchResidents = async () => {
    try {
      setResidentLoading(true);
      setResidentError("");

      const response = await api.get("/admin/residents");

      setResidents(response.data.residents || []);
    } catch (error) {
      setResidentError(
        error.response?.data?.message || "Failed to load residents."
      );
    } finally {
      setResidentLoading(false);
    }
  };

  const fetchProviders = async () => {
    try {
      setProviderLoading(true);
      setProviderError("");

      const response = await api.get("/admin/providers");

      if (response.data.success) {
        setProviders(response.data.providers);
      }
    } catch (err) {
      setProviderError(
        err.response?.data?.message || "Failed to load service providers"
      );
    } finally {
      setProviderLoading(false);
    }
  };

  const fetchServiceRequests = async () => {
    try {
      setServiceRequestLoading(true);
      setServiceRequestError("");

      const response = await api.get("/service-requests/admin/all");

      setServiceRequests(response.data.requests || []);
    } catch (err) {
      setServiceRequestError(
        err.response?.data?.message ||
          "Failed to load service requests."
      );
    } finally {
      setServiceRequestLoading(false);
    }
  };

  const handleProviderSubmit = async (e) => {
    e.preventDefault();

    try {
      setProviderError("");

      const data = {
        ...providerForm,
        experience: Number(providerForm.experience),
      };

      if (editingProviderId) {
        await api.put(`/admin/providers/${editingProviderId}`, data);
      } else {
        await api.post("/admin/providers", data);
      }

      setProviderForm({
        name: "",
        email: "",
        phone: "",
        serviceCategory: "",
        experience: "",
        description: "",
        availability: "Available",
        password: "",
      });

      setEditingProviderId(null);

      await fetchProviders();

      alert(
        editingProviderId
          ? "Provider updated successfully!"
          : "Provider added successfully!"
      );
    } catch (err) {
      setProviderError(
        err.response?.data?.message || "Failed to save service provider"
      );
    }
  };

  const handleProviderEdit = (provider) => {
    setEditingProviderId(provider._id);

    setProviderForm({
      name: provider.name || "",
      email: provider.email || "",
      phone: provider.phone || "",
      serviceCategory: provider.serviceCategory || "",
      experience: provider.experience ?? "",
      description: provider.description || "",
      availability: provider.availability || "Available",
      password: "",
    });
  };

  const handleDeleteProvider = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this service provider?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/admin/providers/${id}`);
      fetchProviders();
      alert("Service provider deleted successfully!");
    } catch (err) {
      setProviderError(
        err.response?.data?.message || "Failed to delete service provider"
      );
    }
  };

  const handleResidentSubmit = async (e) => {
    e.preventDefault();

    try {
      setResidentError("");

      if (editingResidentId) {
        await api.put(
          `/admin/residents/${editingResidentId}`,
          residentForm
        );
      } else {
        await api.post("/admin/residents", residentForm);
      }

      setResidentForm({
        name: "",
        email: "",
        phone: "",
        society: "",
        block: "",
        floor: "",
        flatNumber: "",
        password: "",
      });

      setEditingResidentId(null);

      await fetchResidents();

      alert(
        editingResidentId
          ? "Resident updated successfully!"
          : "Resident added successfully!"
      );
    } catch (error) {
      setResidentError(
        error.response?.data?.message || "Failed to save resident."
      );
    }
  };

  const handleResidentEdit = (resident) => {
    setEditingResidentId(resident._id);

    setResidentForm({
      name: resident.name || "",
      email: resident.email || "",
      phone: resident.phone || "",
      society: resident.society || "",
      block: resident.block || "",
      floor: resident.floor ?? "",
      flatNumber: resident.flatNumber || "",
      password: "",
    });
  };

  const handleDeleteResident = async (residentId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to remove this resident?"
    );

    if (!confirmDelete) return;

    try {
      setResidentError("");

      await api.delete(`/admin/residents/${residentId}`);

      await fetchResidents();
      alert("Resident removed successfully!");
    } catch (error) {
      setResidentError(
        error.response?.data?.message || "Failed to remove resident."
      );
    }
  };

  useEffect(() => {
    fetchIssues();
    fetchResidents();
    fetchProviders();
  }, []);

  // ISSUE STATUS
  const handleStatusChange = async (issueId, newStatus) => {
    try {
      const response = await api.patch(
        `/issues/${issueId}/status`,
        { status: newStatus }
      );

      if (response.data.success) {
        setIssues((previousIssues) =>
          previousIssues.map((issue) =>
            issue._id === issueId
              ? {
                  ...issue,
                  ...response.data.issue,
                  reportedBy:
                    response.data.issue.reportedBy &&
                    typeof response.data.issue.reportedBy === "object"
                      ? response.data.issue.reportedBy
                      : issue.reportedBy,
                }
              : issue
          )
        );
      }
    } catch (err) {
      console.error("Status update error:", err);

      alert(
        err.response?.data?.message || "Unable to update status."
      );
    }
  };

  // DASHBOARD COUNTS
  const totalIssues = issues.length;

  const reportedIssues = issues.filter(
    (issue) => (issue.status || "Reported") === "Reported"
  ).length;

  const verifiedIssues = issues.filter(
    (issue) => issue.status === "Verified"
  ).length;

  const assignedIssues = issues.filter(
    (issue) => issue.status === "Assigned"
  ).length;

  const inProgressIssues = issues.filter(
    (issue) => issue.status === "In Progress"
  ).length;

  const resolvedIssues = issues.filter(
    (issue) => issue.status === "Resolved"
  ).length;

  // FILTER AND SEARCH
  const filteredIssues = issues.filter((issue) => {
    const issueStatus = issue.status || "Reported";

    const matchesFilter =
      filter === "All" || issueStatus === filter;

    const searchText = search.toLowerCase().trim();

    const apartment = issue.location?.apartment || "";
    const block = issue.location?.block || "";
    const roomNumber = issue.location?.roomNumber || "";
    const floor = issue.location?.floor?.toString() || "";
    const title = issue.title || "";
    const description = issue.description || "";
    const category = issue.category || "";

    const matchesSearch =
      searchText === "" ||
      apartment.toLowerCase().includes(searchText) ||
      block.toLowerCase().includes(searchText) ||
      roomNumber.toLowerCase().includes(searchText) ||
      floor.toLowerCase().includes(searchText) ||
      title.toLowerCase().includes(searchText) ||
      description.toLowerCase().includes(searchText) ||
      category.toLowerCase().includes(searchText);

    return matchesFilter && matchesSearch;
  });

  const statuses = [
    "All",
    "Reported",
    "Verified",
    "Assigned",
    "In Progress",
    "Resolved",
  ];

  // PAGE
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
      {/* HEADER */}
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "20px",
          marginBottom: "35px",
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
              marginBottom: "8px",
            }}
          >
            FIXNEST MANAGEMENT
          </p>

          <h1
            style={{
              margin: 0,
              fontSize: "clamp(25px, 4vw, 34px)",
              color: "#173858",
            }}
          >
            Admin Dashboard
          </h1>

          <p
            style={{
              color: "#587087",
              marginTop: "8px",
            }}
          >
            Manage and track community issues.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchIssues}
          disabled={loading}
          style={{
            background: "#287bd1",
            color: "#FFFFFF",
            border: "none",
            padding: "12px 20px",
            borderRadius: "8px",
            cursor: loading ? "not-allowed" : "pointer",
            fontWeight: "600",
            opacity: loading ? 0.6 : 1,
          }}
        >
          {loading ? "Loading..." : "↻ Refresh"}
        </button>
      </header>

      {/* ERROR */}
      {error && (
        <div
          style={{
            background: "#FDECEC",
            color: "#C0392B",
            border: "1px solid #F3CACA",
            padding: "15px",
            borderRadius: "10px",
            marginBottom: "25px",
          }}
        >
          {error}
        </div>
      )}

      {/* STATISTICS */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
          gap: "18px",
          marginBottom: "35px",
        }}
      >
        <StatCard title="Total Issues" value={totalIssues} color="#287bd1" icon="📋" />
        <StatCard title="Reported" value={reportedIssues} color="#D69B13" icon="🟡" />
        <StatCard title="Verified" value={verifiedIssues} color="#8561D6" icon="🟣" />
        <StatCard title="Assigned" value={assignedIssues} color="#E67E22" icon="🟠" />
        <StatCard title="In Progress" value={inProgressIssues} color="#287BD1" icon="🔵" />
        <StatCard title="Resolved" value={resolvedIssues} color="#16865D" icon="🟢" />
      </div>

      {/* ADMIN PAGE NAVIGATION */}
      <div className="admin-navigation">
        <button
          className={activePage === "residents" ? "active" : ""}
          onClick={() => setActivePage("residents")}
        >
          Resident Management
        </button>

        <button
          className={activePage === "providers" ? "active" : ""}
          onClick={() => setActivePage("providers")}
        >
          Service Provider Management
        </button>

        <button
          className={activePage === "issues" ? "active" : ""}
          onClick={() => setActivePage("issues")}
        >
          Issue Management
        </button>

        <button
          className={activePage === "serviceRequests" ? "active" : ""}
          onClick={() => {
            setActivePage("serviceRequests");
            fetchServiceRequests();
          }}
        >
          Service Request Management
        </button>
      </div>

      {activePage === "residents" && (
        <>
          {/* RESIDENT MANAGEMENT */}
          <section
            style={{
              background: "#FFFFFF",
              padding: "25px",
              borderRadius: "15px",
              border: "1px solid #DCE8F5",
              marginBottom: "30px",
              boxShadow: "0 5px 20px rgba(23,56,88,0.04)",
            }}
          >
            <h2 style={{ marginTop: 0, color: "#173858" }}>
              Resident Management
            </h2>

            <p style={{ color: "#587087" }}>
              Add residents to the official society register.
              Only registered residents can create accounts.
            </p>

            {residentError && (
              <div
                style={{
                  background: "#FDECEC",
                  color: "#C0392B",
                  padding: "12px",
                  borderRadius: "8px",
                  marginBottom: "15px",
                }}
              >
                {residentError}
              </div>
            )}

            <form
              onSubmit={handleResidentSubmit}
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "15px",
                marginTop: "20px",
              }}
            >
              {[
                ["name", "Resident Name"],
                ["email", "Email Address"],
                ["phone", "Phone Number"],
                ["society", "Society Name"],
                ["block", "Block"],
                ["floor", "Floor Number"],
                ["flatNumber", "Flat Number"],
                ["password", "Password"],
              ].map(([field, placeholder]) => (
                <input
                  key={field}
                  type={
                    field === "email"
                      ? "email"
                      : field === "password"
                      ? "password"
                      : "text"
                  }
                  placeholder={placeholder}
                  value={residentForm[field]}
                  required={
                    field !== "phone" &&
                    (field !== "password" || !editingResidentId)
                  }
                  minLength={field === "password" ? 8 : undefined}
                  onChange={(e) =>
                    setResidentForm({
                      ...residentForm,
                      [field]: e.target.value,
                    })
                  }
                  style={{
                    padding: "13px",
                    border: "1px solid #CBDCED",
                    borderRadius: "8px",
                    background: "#F4F8FC",
                    color: "#173858",
                    outline: "none",
                  }}
                />
              ))}

              <button
                type="submit"
                style={{
                  background: "#287bd1",
                  color: "#FFFFFF",
                  border: "none",
                  borderRadius: "8px",
                  padding: "13px",
                  fontWeight: "600",
                  cursor: "pointer",
                }}
              >
                {editingResidentId ? "Update Resident" : "+ Add Resident"}
              </button>

              {editingResidentId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingResidentId(null);
                    setResidentForm({
                      name: "",
                      email: "",
                      phone: "",
                      society: "",
                      block: "",
                      floor: "",
                      flatNumber: "",
                      password: "",
                    });
                  }}
                >
                  Cancel Edit
                </button>
              )}
            </form>
          </section>

          {/* OFFICIAL RESIDENT LIST */}
          <section
            style={{
              background: "#FFFFFF",
              padding: "25px",
              borderRadius: "15px",
              border: "1px solid #DCE8F5",
              marginBottom: "30px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "12px",
              }}
            >
              <h2 style={{ margin: 0, color: "#173858" }}>
                Official Resident List ({residents.length})
              </h2>

              <button
                type="button"
                onClick={fetchResidents}
                disabled={residentLoading}
                style={{
                  background: "#E8F2FC",
                  color: "#287bd1",
                  border: "1px solid #CBDCED",
                  padding: "10px 16px",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                {residentLoading ? "Loading..." : "↻ Refresh Residents"}
              </button>
            </div>

            {residentLoading ? (
              <p style={{ color: "#587087" }}>Loading residents...</p>
            ) : residents.length === 0 ? (
              <p style={{ color: "#587087" }}>
                No residents have been added yet.
              </p>
            ) : (
              <div style={{ display: "grid", gap: "12px", marginTop: "20px" }}>
                {residents.map((resident) => (
                  <div key={resident._id} className="resident-card">
                    <div className="resident-details">
                      <strong>{resident.name}</strong>
                      <p>{resident.email}</p>

                      {/* RESIDENT PASSWORD */}
                      <p>
                        <strong>Password:</strong>{" "}
                        {resident.loginPassword || "Not set"}
                      </p>

                      <p className="resident-address">
                        {resident.society} · Block {resident.block} · Floor{" "}
                        {resident.floor} · Flat {resident.flatNumber}
                      </p>
                    </div>

                    <div className="resident-actions">
                      <button
                        type="button"
                        className="resident-edit"
                        onClick={() => handleResidentEdit(resident)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="resident-remove"
                        onClick={() => handleDeleteResident(resident._id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {activePage === "providers" && (
        <>
          {/* SERVICE PROVIDER MANAGEMENT */}
          <div className="admin-section">
            <h2>Service Provider Management</h2>

            {providerError && (
              <p className="error-message">{providerError}</p>
            )}

            <form onSubmit={handleProviderSubmit} className="provider-form">
              <input
                type="text"
                placeholder="Provider Name"
                value={providerForm.name}
                onChange={(e) =>
                  setProviderForm({ ...providerForm, name: e.target.value })
                }
                required
              />

              <input
                type="email"
                placeholder="Email Address"
                value={providerForm.email}
                onChange={(e) =>
                  setProviderForm({ ...providerForm, email: e.target.value })
                }
                required
              />

              <input
                type="password"
                placeholder="Password (minimum 8 characters)"
                value={providerForm.password}
                onChange={(e) =>
                  setProviderForm({ ...providerForm, password: e.target.value })
                }
                minLength={8}
                required={!editingProviderId}
              />

              <input
                type="tel"
                placeholder="Phone Number"
                value={providerForm.phone}
                onChange={(e) =>
                  setProviderForm({ ...providerForm, phone: e.target.value })
                }
                required
              />

              <select
                value={providerForm.serviceCategory}
                onChange={(e) =>
                  setProviderForm({
                    ...providerForm,
                    serviceCategory: e.target.value,
                  })
                }
                required
              >
                <option value="">Select Service Category</option>
                <option value="Plumbing">Plumbing</option>
                <option value="Electrical">Electrical</option>
                <option value="Cleaning">Cleaning</option>
                <option value="Carpentry">Carpentry</option>
                <option value="Painting">Painting</option>
                <option value="Other">Other</option>
              </select>

              <select
                value={providerForm.availability}
                onChange={(e) =>
                  setProviderForm({
                    ...providerForm,
                    availability: e.target.value,
                  })
                }
              >
                <option value="Available">Available</option>
                <option value="Busy">Busy</option>
                <option value="Unavailable">Unavailable</option>
              </select>

              <input
                type="number"
                min="0"
                placeholder="Years of Experience"
                value={providerForm.experience}
                onChange={(e) =>
                  setProviderForm({
                    ...providerForm,
                    experience: e.target.value,
                  })
                }
                required
              />

              <textarea
                placeholder="Provider Description"
                value={providerForm.description}
                onChange={(e) =>
                  setProviderForm({
                    ...providerForm,
                    description: e.target.value,
                  })
                }
                required
              />

              <div className="provider-form-actions">
                <button type="submit" className="provider-submit">
                  {editingProviderId
                    ? "Update Service Provider"
                    : "+ Add Service Provider"}
                </button>

                {editingProviderId && (
                  <button
                    type="button"
                    className="provider-cancel"
                    onClick={() => {
                      setEditingProviderId(null);
                      setProviderForm({
                        name: "",
                        email: "",
                        phone: "",
                        serviceCategory: "",
                        experience: "",
                        description: "",
                        availability: "Available",
                        password: "",
                      });
                    }}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>

            <h3>Service Provider List</h3>

            {providerLoading ? (
              <p>Loading service providers...</p>
            ) : providers.length === 0 ? (
              <p>No service providers added yet.</p>
            ) : (
              <div>
                {providers.map((provider) => (
                  <div key={provider._id} className="provider-card">
                    <div className="provider-info">
                      <h3>{provider.name}</h3>
                      <p><strong>Email:</strong> {provider.email}</p>

                      {/* PROVIDER PASSWORD */}
                      <p>
                        <strong>Password:</strong>{" "}
                        {provider.loginPassword || "Not set"}
                      </p>

                      <p><strong>Phone:</strong> {provider.phone}</p>
                      <p><strong>Category:</strong> {provider.serviceCategory}</p>
                      <p><strong>Experience:</strong> {provider.experience} years</p>
                      <p><strong>Description:</strong> {provider.description}</p>
                      <p><strong>Availability:</strong> {provider.availability}</p>
                    </div>

                    <div className="provider-actions">
                      <button
                        type="button"
                        className="provider-edit"
                        onClick={() => handleProviderEdit(provider)}
                      >
                        Edit Provider
                      </button>

                      <button
                        type="button"
                        className="provider-delete"
                        onClick={() => handleDeleteProvider(provider._id)}
                      >
                        Delete Provider
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {activePage === "issues" && (
        <>
          {/* COMMUNITY ISSUES */}
          <section>
            <div
              style={{
                background: "#FFFFFF",
                padding: "25px",
                borderRadius: "15px",
                border: "1px solid #DCE8F5",
                marginBottom: "22px",
                boxShadow: "0 5px 20px rgba(23,56,88,0.04)",
              }}
            >
              <h2
                style={{
                  marginTop: 0,
                  marginBottom: "18px",
                  color: "#173858",
                }}
              >
                Community Issues
              </h2>

              {/* SEARCH */}
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="🔎 Search by apartment, block, flat, title, category..."
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "14px 16px",
                  marginBottom: "20px",
                  background: "#F4F8FC",
                  color: "#173858",
                  border: "1px solid #CBDCED",
                  borderRadius: "10px",
                  outline: "none",
                  fontSize: "14px",
                }}
              />

              {/* FILTER BUTTONS */}
              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  flexWrap: "wrap",
                }}
              >
                {statuses.map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setFilter(status)}
                    style={{
                      padding: "9px 16px",
                      borderRadius: "20px",
                      border: "1px solid #CBDCED",
                      background: filter === status ? "#287bd1" : "#E8F2FC",
                      color: filter === status ? "#FFFFFF" : "#385b7c",
                      cursor: "pointer",
                      fontWeight: "600",
                    }}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {/* LOADING */}
            {loading ? (
              <p style={{ color: "#587087" }}>Loading issues...</p>
            ) : filteredIssues.length === 0 ? (
              <div
                style={{
                  background: "#FFFFFF",
                  border: "1px solid #DCE8F5",
                  borderRadius: "15px",
                  padding: "40px",
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: "40px" }}>🔎</div>
                <h3 style={{ color: "#173858" }}>
                  No matching issues found
                </h3>
                <p style={{ color: "#587087" }}>
                  Try another search term or filter.
                </p>
              </div>
            ) : (
              <div style={{ display: "grid", gap: "18px" }}>
                {filteredIssues.map((issue) => (
                  <div
                    key={issue._id}
                    style={{
                      background: "#FFFFFF",
                      border: "1px solid #DCE8F5",
                      borderRadius: "15px",
                      padding: "22px",
                      boxShadow: "0 5px 20px rgba(23,56,88,0.05)",
                      minWidth: 0,
                      overflowWrap: "break-word",
                    }}
                  >
                    {/* TOP */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "15px",
                        flexWrap: "wrap",
                      }}
                    >
                      <div>
                        <span
                          style={{
                            color: "#287bd1",
                            fontSize: "13px",
                            fontWeight: "700",
                          }}
                        >
                          {issue.category}
                        </span>

                        <h3
                          style={{
                            margin: "7px 0 0",
                            color: "#173858",
                          }}
                        >
                          {issue.title}
                        </h3>
                      </div>

                      {/* STATUS DROPDOWN */}
                      <select
                        value={issue.status || "Reported"}
                        onChange={(e) =>
                          handleStatusChange(issue._id, e.target.value)
                        }
                        style={{
                          background: getStatusStyle(issue.status || "Reported").background,
                          color: getStatusStyle(issue.status || "Reported").color,
                          border: `1px solid ${getStatusStyle(issue.status || "Reported").border}`,
                          borderRadius: "20px",
                          padding: "9px 13px",
                          fontSize: "12px",
                          fontWeight: "700",
                          cursor: "pointer",
                          maxWidth: "100%",
                        }}
                      >
                        <option value="Reported">Reported</option>
                        <option value="Verified">Verified</option>
                        <option value="Assigned">Assigned</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </div>

                    {/* DESCRIPTION */}
                    <p
                      style={{
                        color: "#587087",
                        lineHeight: "1.7",
                        marginTop: "15px",
                      }}
                    >
                      {issue.description}
                    </p>

                    {/* LOCATION */}
                    <div
                      style={{
                        background: "#F4F8FC",
                        border: "1px solid #E3EDF7",
                        padding: "15px",
                        borderRadius: "10px",
                        marginTop: "15px",
                        color: "#385b7c",
                      }}
                    >
                      <strong style={{ color: "#173858" }}>
                        📍 Apartment Details
                      </strong>

                      <p style={{ margin: "8px 0 3px" }}>
                        Apartment: {issue.location?.apartment || "—"}
                      </p>
                      <p style={{ margin: "3px 0" }}>
                        Block: {issue.location?.block || "—"}
                      </p>
                      <p style={{ margin: "3px 0" }}>
                        Floor: {issue.location?.floor ?? "—"}
                      </p>
                      <p style={{ margin: "3px 0" }}>
                        Room / Flat: {issue.location?.roomNumber || "—"}
                      </p>
                    </div>

                    {/* VERIFIED RESIDENT DETAILS */}
                    <div
                      style={{
                        background: "#EEF7FF",
                        border: "1px solid #C9E1F7",
                        padding: "15px",
                        borderRadius: "10px",
                        marginTop: "15px",
                        color: "#385b7c",
                      }}
                    >
                      <strong style={{ color: "#173858" }}>
                        👤 Reported By — Resident Details
                      </strong>

                      {issue.reportedBy && typeof issue.reportedBy === "object" ? (
                        <>
                          <p>Name: {issue.reportedBy.name || "—"}</p>
                          <p>Email: {issue.reportedBy.email || "—"}</p>
                          <p>Phone: {issue.reportedBy.phone || "—"}</p>
                          <p>
                            Society: {issue.reportedBy.residence?.apartment || "—"}
                          </p>
                          <p>Block: {issue.reportedBy.residence?.block || "—"}</p>
                          <p>
                            Flat: {issue.reportedBy.residence?.roomNumber || "—"}
                          </p>
                        </>
                      ) : (
                        <p>Resident details are unavailable.</p>
                      )}
                    </div>

                    {/* FOOTER */}
                    <div
                      style={{
                        display: "flex",
                        gap: "20px",
                        flexWrap: "wrap",
                        marginTop: "17px",
                        paddingTop: "15px",
                        borderTop: "1px solid #DCE8F5",
                        color: "#71859c",
                        fontSize: "13px",
                      }}
                    >
                      <span>👍 {issue.upvotes || 0} upvotes</span>
                      <span>
                        {issue.createdAt
                          ? new Date(issue.createdAt).toLocaleDateString("en-IN")
                          : ""}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {activePage === "serviceRequests" && (
        <section
          style={{
            background: "#FFFFFF",
            padding: "25px",
            borderRadius: "15px",
            border: "1px solid #DCE8F5",
            boxShadow: "0 5px 20px rgba(23,56,88,0.04)",
          }}
        >
          {/* HEADER */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "15px",
              marginBottom: "25px",
            }}
          >
            <div>
              <h2 style={{ margin: 0, color: "#173858" }}>
                Service Request Management
              </h2>
              <p style={{ color: "#587087" }}>
                Monitor resident requests and provider responses.
              </p>
            </div>

            <button
              type="button"
              onClick={fetchServiceRequests}
              disabled={serviceRequestLoading}
              style={{
                background: "#287bd1",
                color: "#FFFFFF",
                border: "none",
                padding: "11px 18px",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "600",
              }}
            >
              {serviceRequestLoading ? "Loading..." : "↻ Refresh"}
            </button>
          </div>

          {serviceRequestError && (
            <p style={{ color: "#C0392B" }}>{serviceRequestError}</p>
          )}

          {serviceRequestLoading ? (
            <p>Loading service requests...</p>
          ) : (
            <>
              {serviceRequests.length === 0 && (
                <p style={{ textAlign: "center", color: "#587087" }}>
                  No service requests found yet.
                </p>
              )}

              {/* SERVICE REQUEST SUMMARY */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                  gap: "15px",
                  marginBottom: "30px",
                }}
              >
                {[
                  { label: "Total Requests", count: totalRequests, color: "#287bd1" },
                  { label: "Waiting for Provider", count: waitingRequests, color: "#D99A22" },
                  { label: "Accepted", count: acceptedRequests, color: "#16865D" },
                  { label: "All Providers Declined", count: declinedRequests, color: "#C0392B" },
                  { label: "Completed", count: completedRequests, color: "#6C63A8" },
                  {
                    label: "Issues Without Requests",
                    count: issuesWithoutRequests.length,
                    color: "#E67E22",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    onClick={() => {
                      const filters = {
                        "Total Requests": "all",
                        "Waiting for Provider": "Waiting for Provider",
                        Accepted: "Accepted",
                        "All Providers Declined": "All Providers Declined",
                        Completed: "Completed",
                        "Issues Without Requests": "noRequests",
                      };

                      setSelectedRequestFilter(filters[item.label]);
                      setExpandedRequestId(null);
                    }}
                    style={{
                      cursor: "pointer",
                      background:
                        selectedRequestFilter ===
                        (item.label === "Issues Without Requests"
                          ? "noRequests"
                          : item.label === "Total Requests"
                          ? "all"
                          : item.label)
                          ? "#E8F2FC"
                          : "#F8FBFF",
                      border: "1px solid #DCE8F5",
                      borderLeft: `4px solid ${item.color}`,
                      borderRadius: "10px",
                      padding: "18px",
                      transition: "0.2s",
                    }}
                  >
                    <p
                      style={{
                        color: "#587087",
                        fontSize: "13px",
                        margin: "0 0 10px",
                      }}
                    >
                      {item.label}
                    </p>

                    <h2
                      style={{
                        color: item.color,
                        margin: 0,
                        fontSize: "27px",
                      }}
                    >
                      {item.count}
                    </h2>
                  </div>
                ))}
              </div>

              {showIssuesWithoutRequests && (
                <>
                  {/* ISSUES WITHOUT SERVICE REQUESTS */}
                  <div
                    style={{
                      background: "#FFF9F0",
                      border: "1px solid #F3D5AE",
                      borderRadius: "12px",
                      padding: "20px",
                      marginBottom: "25px",
                    }}
                  >
                    <h3 style={{ color: "#A65D12", marginTop: 0 }}>
                      Issues Awaiting Service Requests ({issuesWithoutRequests.length})
                    </h3>

                    {issuesWithoutRequests.length === 0 ? (
                      <p style={{ color: "#587087" }}>
                        All reported issues have service requests.
                      </p>
                    ) : (
                      <div style={{ display: "grid", gap: "12px" }}>
                        {issuesWithoutRequests.map((issue) => (
                          <div
                            key={issue._id}
                            style={{
                              background: "#FFFFFF",
                              border: "1px solid #F3D5AE",
                              borderRadius: "9px",
                              padding: "15px",
                            }}
                          >
                            <h4 style={{ color: "#173858", margin: "0 0 10px" }}>
                              {issue.title || "Untitled Issue"}
                            </h4>

                            <div
                              style={{
                                display: "grid",
                                gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                                gap: "12px",
                              }}
                            >
                              <DetailItem label="Category" value={issue.category} />
                              <DetailItem label="Status" value={issue.status} />
                              <DetailItem
                                label="Reported By"
                                value={
                                  issue.reportedBy?.name ||
                                  issue.reporterDetails?.name ||
                                  "Unknown Resident"
                                }
                              />
                              <DetailItem label="Block" value={issue.location?.block} />
                              <DetailItem label="Apartment" value={issue.location?.apartment} />
                              <DetailItem label="Flat" value={issue.location?.roomNumber} />
                            </div>

                            {issue.description && (
                              <p
                                style={{
                                  color: "#587087",
                                  marginBottom: 0,
                                  marginTop: "12px",
                                }}
                              >
                                <strong>Description:</strong> {issue.description}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              {!showIssuesWithoutRequests && (
                <>
                  <h3 style={{ color: "#173858", marginBottom: "20px" }}>
                    {selectedRequestFilter === "all"
                      ? "All Requests"
                      : selectedRequestFilter}{" "}
                    ({filteredServiceRequests.length})
                  </h3>

                  <div style={{ display: "grid", gap: "15px" }}>
                    {filteredServiceRequests.map((request) => {
                      const isExpanded = expandedRequestId === request._id;

                      return (
                        <div
                          key={request._id}
                          style={{
                            background: "#F8FBFF",
                            border: "1px solid #DCE8F5",
                            borderRadius: "12px",
                            padding: "20px",
                          }}
                        >
                          {/* COMPACT REQUEST CARD */}
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              flexWrap: "wrap",
                              gap: "15px",
                            }}
                          >
                            <div style={{ flex: 1, minWidth: "200px" }}>
                              <h3
                                style={{
                                  color: "#173858",
                                  margin: "0 0 8px",
                                }}
                              >
                                {request.issue?.title || "Issue unavailable"}
                              </h3>

                              <p style={{ margin: "5px 0", color: "#587087" }}>
                                Resident: {request.resident?.name || "—"}
                              </p>

                              <p
                                style={{
                                  margin: "5px 0",
                                  color: "#71859c",
                                  fontSize: "13px",
                                }}
                              >
                                {request.createdAt
                                  ? new Date(request.createdAt).toLocaleString("en-IN")
                                  : "Date unavailable"}
                              </p>
                            </div>

                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "12px",
                                flexWrap: "wrap",
                              }}
                            >
                              <span
                                style={{
                                  background: "#E8F2FC",
                                  color: "#287bd1",
                                  padding: "8px 13px",
                                  borderRadius: "20px",
                                  fontSize: "12px",
                                  fontWeight: "700",
                                }}
                              >
                                {request.status}
                              </span>

                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedRequestId(
                                    isExpanded ? null : request._id
                                  )
                                }
                                style={{
                                  background: isExpanded ? "#E8F2FC" : "#287bd1",
                                  color: isExpanded ? "#287bd1" : "#FFFFFF",
                                  border: "1px solid #287bd1",
                                  padding: "10px 16px",
                                  borderRadius: "8px",
                                  cursor: "pointer",
                                  fontWeight: "600",
                                }}
                              >
                                {isExpanded ? "Hide Details ↑" : "View Details ↓"}
                              </button>
                            </div>
                          </div>

                          {/* EXPANDED DETAILS */}
                          {isExpanded && (
                            <div style={{ marginTop: "25px" }}>
                              {/* RESIDENT DETAILS */}
                              <div style={detailSectionStyle}>
                                <h3 style={detailHeadingStyle}>
                                  👤 Resident Information
                                </h3>

                                <div style={detailGridStyle}>
                                  <DetailItem label="Name" value={request.resident?.name} />
                                  <DetailItem label="Email" value={request.resident?.email} />
                                  <DetailItem label="Phone" value={request.resident?.phone} />
                                  <DetailItem
                                    label="Apartment"
                                    value={request.resident?.residence?.apartment}
                                  />
                                  <DetailItem
                                    label="Block"
                                    value={request.resident?.residence?.block}
                                  />
                                  <DetailItem
                                    label="Floor"
                                    value={request.resident?.residence?.floor}
                                  />
                                  <DetailItem
                                    label="Flat"
                                    value={request.resident?.residence?.roomNumber}
                                  />
                                </div>
                              </div>

                              {/* ISSUE DETAILS */}
                              <div style={detailSectionStyle}>
                                <h3 style={detailHeadingStyle}>
                                  📋 Issue Information
                                </h3>

                                <div style={detailGridStyle}>
                                  <DetailItem label="Issue Title" value={request.issue?.title} />
                                  <DetailItem label="Category" value={request.issue?.category} />
                                  <DetailItem label="Issue Status" value={request.issue?.status} />
                                  <DetailItem
                                    label="Apartment"
                                    value={request.issue?.location?.apartment}
                                  />
                                  <DetailItem
                                    label="Block"
                                    value={request.issue?.location?.block}
                                  />
                                  <DetailItem
                                    label="Flat"
                                    value={request.issue?.location?.roomNumber}
                                  />
                                </div>

                                <div style={{ marginTop: "15px" }}>
                                  <DetailItem
                                    label="Description"
                                    value={request.issue?.description}
                                  />
                                </div>
                              </div>

                              {/* PROVIDER HISTORY */}
                              <div style={detailSectionStyle}>
                                <h3 style={detailHeadingStyle}>
                                  🔧 Provider Response History
                                </h3>

                                {request.preferredProviders?.map((item, index) => (
                                  <div
                                    key={item._id || index}
                                    style={{
                                      background: "#FFFFFF",
                                      border: "1px solid #DCE8F5",
                                      borderRadius: "9px",
                                      padding: "15px",
                                      marginBottom: "12px",
                                    }}
                                  >
                                    <div
                                      style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        flexWrap: "wrap",
                                        gap: "10px",
                                      }}
                                    >
                                      <strong style={{ color: "#173858" }}>
                                        Priority {item.priority} —{" "}
                                        {item.provider?.name || "Provider unavailable"}
                                      </strong>

                                      <span
                                        style={{
                                          color:
                                            item.status === "Accepted"
                                              ? "#16865D"
                                              : item.status === "Denied"
                                              ? "#C0392B"
                                              : "#A66B00",
                                          fontWeight: "700",
                                          fontSize: "13px",
                                        }}
                                      >
                                        {item.status}
                                      </span>
                                    </div>

                                    <div style={detailGridStyle}>
                                      <DetailItem
                                        label="Category"
                                        value={item.provider?.serviceCategory}
                                      />
                                      <DetailItem
                                        label="Email"
                                        value={item.provider?.email}
                                      />
                                      <DetailItem
                                        label="Phone"
                                        value={item.provider?.phone}
                                      />
                                      <DetailItem
                                        label="Response Date"
                                        value={
                                          item.respondedAt
                                            ? new Date(item.respondedAt).toLocaleString("en-IN")
                                            : "Not responded yet"
                                        }
                                      />
                                    </div>
                                  </div>
                                ))}
                              </div>

                              {/* ASSIGNED PROVIDER */}
                              <div
                                style={{
                                  ...detailSectionStyle,
                                  background: "#EAF7F0",
                                  border: "1px solid #C5E8D4",
                                }}
                              >
                                <h3
                                  style={{
                                    ...detailHeadingStyle,
                                    color: "#16865D",
                                  }}
                                >
                                  ✓ Assigned Provider
                                </h3>

                                {request.assignedProvider ? (
                                  <div style={detailGridStyle}>
                                    <DetailItem
                                      label="Name"
                                      value={request.assignedProvider.name}
                                    />
                                    <DetailItem
                                      label="Email"
                                      value={request.assignedProvider.email}
                                    />
                                    <DetailItem
                                      label="Phone"
                                      value={request.assignedProvider.phone}
                                    />
                                    <DetailItem
                                      label="Category"
                                      value={request.assignedProvider.serviceCategory}
                                    />
                                  </div>
                                ) : (
                                  <p style={{ color: "#587087" }}>
                                    No provider has been assigned yet.
                                  </p>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </>
          )}
        </section>
      )}
    </div>
  );
}

// STATUS COLOURS
function getStatusStyle(status) {
  const styles = {
    Reported: {
      background: "#FFF4D6",
      color: "#A66B00",
      border: "#F0D58A",
    },
    Verified: {
      background: "#F0EAFE",
      color: "#7652C7",
      border: "#D7C8F6",
    },
    Assigned: {
      background: "#FFF0E2",
      color: "#C66A18",
      border: "#F2D0AE",
    },
    "In Progress": {
      background: "#E4F0FF",
      color: "#2871C5",
      border: "#BDD8F5",
    },
    Resolved: {
      background: "#E1F5EC",
      color: "#16865D",
      border: "#B7E4D0",
    },
  };

  return styles[status] || styles.Reported;
}

// STATISTICS CARD
function StatCard({ title, value, color, icon }) {
  return (
    <div
      style={{
        background: "#FFFFFF",
        border: "1px solid #DCE8F5",
        borderRadius: "15px",
        padding: "22px",
        boxShadow: "0 5px 20px rgba(23,56,88,0.05)",
      }}
    >
      <div
        style={{
          fontSize: "25px",
          marginBottom: "12px",
        }}
      >
        {icon}
      </div>

      <p
        style={{
          color: "#587087",
          margin: 0,
          fontWeight: "600",
        }}
      >
        {title}
      </p>

      <h2
        style={{
          color,
          fontSize: "32px",
          margin: "8px 0 0",
        }}
      >
        {value}
      </h2>
    </div>
  );
}

const detailSectionStyle = {
  background: "#F4F8FC",
  border: "1px solid #E3EDF7",
  borderRadius: "10px",
  padding: "18px",
  marginBottom: "15px",
};

const detailHeadingStyle = {
  color: "#173858",
  marginTop: 0,
  marginBottom: "18px",
};

const detailGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
  gap: "16px",
};

function DetailItem({ label, value }) {
  return (
    <div style={{ minWidth: 0 }}>
      <p
        style={{
          color: "#71859c",
          fontSize: "12px",
          margin: "0 0 5px",
          fontWeight: "600",
        }}
      >
        {label}
      </p>

      <p
        style={{
          color: "#173858",
          fontSize: "14px",
          margin: 0,
          fontWeight: "600",
          overflowWrap: "anywhere",
        }}
      >
        {value !== undefined && value !== null && value !== ""
          ? value
          : "—"}
      </p>
    </div>
  );
}

export default AdminDashboard;