import { useCallback, useEffect, useState } from "react";
import "./AdminPanel.css";

const API = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
const STATUSES = ["Received", "Under Review", "Assigned", "In Progress", "Resolved", "Rejected"];

async function adminRequest(path, token, options = {}) {
  let response;
  try {
    response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error("Could not reach the PRAJA AI server.");
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.detail || "Admin request failed.");
  return data;
}

export default function AdminPanel({ onBack }) {
  const [token, setToken] = useState(() => sessionStorage.getItem("praja-admin-token") || "");
  const [identity, setIdentity] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [overview, setOverview] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState(STATUSES[0]);
  const [remarks, setRemarks] = useState("");
  const [assignee, setAssignee] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadDashboard = useCallback(async (activeToken, filters = {}) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "100" });
      if (filters.status) params.set("status", filters.status);
      if (filters.search) params.set("search", filters.search);
      const [me, stats, records] = await Promise.all([
        adminRequest("/api/admin/me", activeToken),
        adminRequest("/api/admin/overview", activeToken),
        adminRequest(`/api/admin/complaints?${params}`, activeToken),
      ]);
      setIdentity(me);
      setOverview(stats);
      setComplaints(records.complaints || []);
      if (me.role === "admin" || me.role === "department_head") {
        const result = await adminRequest("/api/admin/officers", activeToken);
        setOfficers(result.officers || []);
      } else {
        setOfficers([]);
      }
      setError("");
    } catch (requestError) {
      if (requestError.message.includes("session") || requestError.message.includes("Sign in")) {
        sessionStorage.removeItem("praja-admin-token");
        setToken("");
        setIdentity(null);
      }
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) loadDashboard(token);
  }, [token, loadDashboard]);

  async function signIn(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const result = await adminRequest("/api/admin/login", "", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      sessionStorage.setItem("praja-admin-token", result.access_token);
      setPassword("");
      setToken(result.access_token);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  function signOut() {
    sessionStorage.removeItem("praja-admin-token");
    setToken("");
    setIdentity(null);
    setOverview(null);
    setComplaints([]);
    setSelected(null);
  }

  function selectComplaint(complaint) {
    setSelected(complaint);
    setStatus(complaint.status || "Received");
    setRemarks(complaint.officer_remarks || "");
    setAssignee(complaint.assigned_to || "");
  }

  async function saveComplaint(event) {
    event.preventDefault();
    if (!selected) return;
    setLoading(true);
    setError("");
    try {
      const body = { status, officer_remarks: remarks };
      if (identity?.role === "admin") body.assigned_to = assignee || null;
      await adminRequest(`/api/admin/complaints/${selected.id}`, token, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      setNotice("Complaint record updated.");
      setSelected(null);
      await loadDashboard(token, { status: filterStatus, search });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  function applyFilters(event) {
    event.preventDefault();
    setNotice("");
    loadDashboard(token, { status: filterStatus, search });
  }

  return (
    <main className="admin-shell">
      <header className="admin-topbar">
        <a className="admin-brand" href="#admin-home" aria-label="PRAJA AI control centre"><img src="/praja-logo.png" alt="PRAJA AI" /><small>CONTROL CENTRE</small></a>
        <div className="admin-top-actions">
          {identity && <span className="admin-role">{identity.role.replaceAll("_", " ")}{identity.department ? ` · ${identity.department}` : ""}</span>}
          <button className="admin-quiet-button" type="button" onClick={onBack}>Citizen portal</button>
          {identity && <button className="admin-quiet-button" type="button" onClick={signOut}>Sign out</button>}
        </div>
      </header>

      {!token ? (
        <section className="admin-login-wrap" id="admin-home">
          <form className="admin-login-card" onSubmit={signIn}>
            <p className="admin-eyebrow">RESTRICTED ACCESS</p>
            <h1>Officer sign in</h1>
            <p>Use an active PRAJA AI officer account to manage complaint records.</p>
            <label htmlFor="admin-email">Official email</label>
            <input id="admin-email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
            <label htmlFor="admin-password">Password</label>
            <input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
            {error && <p className="admin-error" role="alert">{error}</p>}
            <button className="admin-primary" disabled={loading} type="submit">{loading ? "Signing in…" : "Sign in securely"}</button>
          </form>
        </section>
      ) : (
        <div className="admin-content" id="admin-home">
          <div className="admin-heading-row">
            <div><p className="admin-eyebrow">PRAJA AI / OPERATIONS</p><h1>Complaint dashboard</h1><p>Review records, track progress, and keep assignments current.</p></div>
            <button className="admin-quiet-button" type="button" onClick={() => loadDashboard(token, { status: filterStatus, search })}>Refresh data</button>
          </div>
          {error && <div className="admin-error-banner" role="alert">{error}</div>}
          {notice && <div className="admin-notice" role="status">{notice}</div>}
          <section className="admin-metrics" aria-label="Complaint overview">
            {[["All records", overview?.total], ["Open", overview?.open], ["In progress", overview?.in_progress], ["Resolved", overview?.resolved]].map(([label, value]) => <article className="admin-metric" key={label}><span>{label}</span><strong>{value ?? "—"}</strong></article>)}
          </section>
          <section className="admin-analytics">
            <article className="admin-card"><h2>Status overview</h2>{Object.entries(overview?.by_status || {}).map(([label, value]) => <div className="admin-bar-row" key={label}><span>{label}</span><div><i style={{ width: `${overview?.total ? Math.max(4, (value / overview.total) * 100) : 0}%` }} /></div><b>{value}</b></div>)}</article>
            <article className="admin-card"><h2>Common categories</h2>{Object.entries(overview?.by_category || {}).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([label, value]) => <div className="admin-bar-row" key={label}><span>{label}</span><div><i style={{ width: `${overview?.total ? Math.max(4, (value / overview.total) * 100) : 0}%` }} /></div><b>{value}</b></div>)}</article>
          </section>
          <section className="admin-records admin-card">
            <div className="admin-records-heading"><div><h2>Complaint records</h2><p>{complaints.length} records shown</p></div><form className="admin-filters" onSubmit={applyFilters}><input aria-label="Search records" placeholder="Search ID, locality, description" value={search} onChange={(event) => setSearch(event.target.value)} /><select aria-label="Filter by status" value={filterStatus} onChange={(event) => setFilterStatus(event.target.value)}><option value="">All statuses</option>{STATUSES.map((item) => <option key={item}>{item}</option>)}</select><button className="admin-primary" type="submit">Filter</button></form></div>
            {loading && <p className="admin-muted">Loading records…</p>}
            {!loading && complaints.length === 0 && <p className="admin-muted">No complaint records match these filters.</p>}
            <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Record</th><th>Category</th><th>Locality</th><th>Department</th><th>Status</th><th>Submitted</th><th></th></tr></thead><tbody>{complaints.map((item) => <tr key={item.id}><td><strong>{item.tracking_id || item.id}</strong></td><td>{item.category}</td><td>{item.locality || "—"}</td><td>{item.department || "—"}</td><td><span className="admin-status">{item.status}</span></td><td>{item.created_at ? new Date(item.created_at).toLocaleDateString() : "—"}</td><td><button className="admin-row-button" type="button" onClick={() => selectComplaint(item)}>Manage</button></td></tr>)}</tbody></table></div>
          </section>
          {selected && <div className="admin-modal-backdrop" onClick={() => setSelected(null)} role="presentation"><section className="admin-edit-card" role="dialog" aria-modal="true" aria-labelledby="edit-title" onClick={(event) => event.stopPropagation()}><button className="admin-modal-close" type="button" onClick={() => setSelected(null)} aria-label="Close">×</button><p className="admin-eyebrow">{selected.tracking_id || selected.id}</p><h2 id="edit-title">Manage complaint</h2><p>{selected.description}</p><form onSubmit={saveComplaint}><label htmlFor="complaint-status">Status</label><select id="complaint-status" value={status} onChange={(event) => setStatus(event.target.value)}>{STATUSES.map((item) => <option key={item}>{item}</option>)}</select>{identity?.role === "admin" && <><label htmlFor="complaint-officer">Assigned officer</label><select id="complaint-officer" value={assignee} onChange={(event) => setAssignee(event.target.value)}><option value="">Unassigned</option>{officers.filter((officer) => officer.department === selected.department).map((officer) => <option value={officer.user_id} key={officer.user_id}>{officer.user_id}</option>)}</select></>}<label htmlFor="complaint-remarks">Officer remarks</label><textarea id="complaint-remarks" rows="4" maxLength="5000" value={remarks} onChange={(event) => setRemarks(event.target.value)} /><div className="admin-modal-actions"><button className="admin-quiet-button" type="button" onClick={() => setSelected(null)}>Cancel</button><button className="admin-primary" type="submit" disabled={loading}>{loading ? "Saving…" : "Save changes"}</button></div></form></section></div>}
        </div>
      )}
    </main>
  );
}
