import { useEffect, useMemo, useState } from "react";
import { apiRequest, getStoredToken, storeToken } from "./api.js";
import "./App.css";

const STATUSES = ["Applied", "Interview", "Selected", "Rejected"];
const CURRENT_YEAR = new Date().getFullYear();
const CURRENT_DATE_LABEL = new Intl.DateTimeFormat("en", {
  weekday: "long",
  month: "long",
  day: "numeric",
}).format(new Date());
const ANALYTICS_DATE = new Date();
const TODAY_INPUT_DATE = new Date().toISOString().slice(0, 10);

const NAV_ITEMS = [
  { id: "dashboard", label: "Overview", icon: "dashboard" },
  { id: "applications", label: "Applications", icon: "briefcase" },
  { id: "analytics", label: "Analytics", icon: "chart" },
];

const ICONS = {
  dashboard: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  briefcase: (
    <>
      <rect x="3" y="7" width="18" height="14" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" />
    </>
  ),
  chart: (
    <>
      <path d="M4 19V5M4 19h17" />
      <path d="m7 15 4-4 3 2 6-7" />
      <path d="M16 6h4v4" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  search: (
    <>
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 4.5 4.5" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </>
  ),
  pin: (
    <>
      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  link: (
    <>
      <path d="M10 13a5 5 0 0 0 7.1 0l2-2a5 5 0 0 0-7.1-7.1l-1.1 1.1" />
      <path d="M14 11a5 5 0 0 0-7.1 0l-2 2A5 5 0 0 0 12 20.1l1.1-1.1" />
    </>
  ),
  arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
  logout: (
    <>
      <path d="M10 17l5-5-5-5M15 12H3" />
      <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
    </>
  ),
  close: <path d="m18 6-12 12M6 6l12 12" />,
  chevron: <path d="m9 18 6-6-6-6" />,
  briefcaseSmall: (
    <>
      <rect x="3" y="7" width="18" height="14" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18" />
    </>
  ),
  sparkle: (
    <>
      <path d="m12 3 1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5L12 3Z" />
      <path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z" />
    </>
  ),
};

function Icon({ name, size = 18, className = "" }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ICONS[name]}
    </svg>
  );
}

function initials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function formatDate(value, options = { month: "short", day: "numeric", year: "numeric" }) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en", options).format(date);
}

function App() {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(null);
  const [validatedToken, setValidatedToken] = useState(null);
  const sessionLoading = Boolean(token && validatedToken !== token);
  const [authMode, setAuthMode] = useState("login");
  const [authError, setAuthError] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [page, setPage] = useState("dashboard");
  const [applications, setApplications] = useState([]);
  const [applicationsLoadedFor, setApplicationsLoadedFor] = useState(null);
  const applicationsLoading = Boolean(
    token && user && applicationsLoadedFor !== token,
  );
  const [applicationError, setApplicationError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [showForm, setShowForm] = useState(false);
  const [editingApplication, setEditingApplication] = useState(null);

  useEffect(() => {
    if (!token) return undefined;

    let active = true;
    apiRequest("/auth/me", { token })
      .then(({ user: currentUser }) => {
        if (active) {
          setUser(currentUser);
          setValidatedToken(token);
        }
      })
      .catch((error) => {
        if (!active) return;
        storeToken(null);
        setToken(null);
        setUser(null);
        setValidatedToken(null);
        setAuthMode("login");
        setAuthError(error.message);
      });

    return () => {
      active = false;
    };
  }, [token]);

  useEffect(() => {
    if (!token || !user) return undefined;

    let active = true;
    apiRequest("/applications", { token })
      .then(({ applications: records }) => {
        if (active) {
          setApplications(records);
          setApplicationsLoadedFor(token);
        }
      })
      .catch((error) => {
        if (!active) return;
        setApplicationError(error.message);
        setApplicationsLoadedFor(token);
        if (error.status === 401) {
          storeToken(null);
          setToken(null);
          setUser(null);
        }
      });

    return () => {
      active = false;
    };
  }, [token, user]);

  const filteredApplications = useMemo(() => {
    const query = search.trim().toLowerCase();
    return applications.filter((application) => {
      const matchesStatus =
        statusFilter === "All statuses" || application.status === statusFilter;
      const matchesSearch =
        !query ||
        [application.company, application.position, application.location]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(query));
      return matchesStatus && matchesSearch;
    });
  }, [applications, search, statusFilter]);

  const stats = useMemo(() => {
    const counts = Object.fromEntries(STATUSES.map((status) => [status, 0]));
    for (const application of applications) {
      if (counts[application.status] !== undefined) counts[application.status] += 1;
    }
    const responded = counts.Interview + counts.Selected + counts.Rejected;
    return {
      total: applications.length,
      interviews: counts.Interview,
      selected: counts.Selected,
      responseRate: applications.length
        ? Math.round((responded / applications.length) * 100)
        : 0,
      counts,
    };
  }, [applications]);

  async function handleAuth(credentials) {
    setAuthBusy(true);
    setAuthError("");
    try {
      const result = await apiRequest(`/auth/${authMode === "register" ? "register" : "login"}`, {
        method: "POST",
        body: credentials,
      });
      storeToken(result.token);
      setUser(result.user);
      setToken(result.token);
      setValidatedToken(result.token);
      setApplicationsLoadedFor(null);
      setApplicationError("");
      setPage("dashboard");
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setAuthBusy(false);
    }
  }

  function signOut() {
    storeToken(null);
    setToken(null);
    setUser(null);
    setApplications([]);
    setValidatedToken(null);
    setApplicationsLoadedFor(null);
    setApplicationError("");
    setPage("dashboard");
  }

  async function saveApplication(values) {
    setApplicationError("");
    const isEditing = Boolean(editingApplication);
    const path = isEditing
      ? `/applications/${editingApplication._id}`
      : "/applications";
    const result = await apiRequest(path, {
      method: isEditing ? "PATCH" : "POST",
      token,
      body: values,
    });

    setApplications((current) => {
      if (isEditing) {
        return current.map((item) =>
          item._id === result.application._id ? result.application : item,
        );
      }
      return [result.application, ...current];
    });
    setShowForm(false);
    setEditingApplication(null);
  }

  async function changeStatus(application, status) {
    setApplicationError("");
    try {
      const result = await apiRequest(`/applications/${application._id}`, {
        method: "PATCH",
        token,
        body: { status },
      });
      setApplications((current) =>
        current.map((item) =>
          item._id === result.application._id ? result.application : item,
        ),
      );
    } catch (error) {
      setApplicationError(error.message);
    }
  }

  async function deleteApplication(application) {
    if (!window.confirm(`Delete the application to ${application.position} at ${application.company}?`)) {
      return;
    }

    setApplicationError("");
    try {
      await apiRequest(`/applications/${application._id}`, {
        method: "DELETE",
        token,
      });
      setApplications((current) =>
        current.filter((item) => item._id !== application._id),
      );
    } catch (error) {
      setApplicationError(error.message);
    }
  }

  function openCreateForm() {
    setEditingApplication(null);
    setShowForm(true);
  }

  function openEditForm(application) {
    setEditingApplication(application);
    setShowForm(true);
  }

  if (sessionLoading) {
    return (
      <div className="loading-screen">
        <div className="loading-mark"><Icon name="briefcase" size={22} /></div>
        <span>Loading your workspace</span>
      </div>
    );
  }

  if (!token || !user) {
    return (
      <AuthScreen
        mode={authMode}
        onModeChange={(mode) => {
          setAuthMode(mode);
          setAuthError("");
        }}
        onSubmit={handleAuth}
        busy={authBusy}
        error={authError}
      />
    );
  }

  const pageTitle = {
    dashboard: "Overview",
    applications: "Applications",
    analytics: "Analytics",
  }[page];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(event) => event.preventDefault()}>
          <span className="brand-mark"><Icon name="briefcase" size={19} /></span>
          <span>jobtrack<span className="brand-period">.</span></span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <button
              className={`nav-item ${page === item.id ? "active" : ""}`}
              key={item.id}
              onClick={() => setPage(item.id)}
              type="button"
            >
              <Icon name={item.icon} size={19} />
              <span>{item.label}</span>
              {item.id === "applications" && applications.length > 0 && (
                <span className="nav-count">{applications.length}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <div className="tip-icon"><Icon name="sparkle" size={18} /></div>
            <p>One step at a time.</p>
            <span>Keep your momentum going — every application is progress.</span>
          </div>
          <div className="profile-row">
            <div className="avatar">{initials(user.name)}</div>
            <div className="profile-copy">
              <strong>{user.name}</strong>
              <span>{user.email}</span>
            </div>
            <button className="logout-button" onClick={signOut} type="button" aria-label="Sign out" title="Sign out">
              <Icon name="logout" size={18} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="mobile-brand">
            <span className="brand-mark"><Icon name="briefcase" size={18} /></span>
            <strong>jobtrack<span className="brand-period">.</span></strong>
          </div>
          <div className="breadcrumbs">
            <span>Workspace</span><Icon name="chevron" size={14} /><strong>{pageTitle}</strong>
          </div>
          <div className="topbar-actions">
            <label className="global-search">
              <Icon name="search" size={17} />
              <input
                aria-label="Search applications"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search applications"
                value={search}
              />
              <kbd>/</kbd>
            </label>
            <button className="button button-primary top-add-button" onClick={openCreateForm} type="button">
              <Icon name="plus" size={17} />
              <span>Add application</span>
            </button>
          </div>
        </header>

        <div className="page-content">
          {applicationError && (
            <div className="notice notice-error" role="alert">
              <span>{applicationError}</span>
              <button onClick={() => setApplicationError("")} type="button" aria-label="Dismiss error">
                <Icon name="close" size={16} />
              </button>
            </div>
          )}

          {page === "dashboard" && (
            <DashboardPage
              applications={applications}
              loading={applicationsLoading}
              stats={stats}
              onAdd={openCreateForm}
              onEdit={openEditForm}
              onDelete={deleteApplication}
              onStatusChange={changeStatus}
              onViewAll={() => setPage("applications")}
            />
          )}
          {page === "applications" && (
            <ApplicationsPage
              applications={filteredApplications}
              allCount={applications.length}
              loading={applicationsLoading}
              search={search}
              statusFilter={statusFilter}
              onStatusFilter={setStatusFilter}
              onAdd={openCreateForm}
              onEdit={openEditForm}
              onDelete={deleteApplication}
              onStatusChange={changeStatus}
            />
          )}
          {page === "analytics" && (
            <AnalyticsPage
              applications={applications}
              loading={applicationsLoading}
              stats={stats}
            />
          )}
        </div>
      </main>

      {showForm && (
        <ApplicationModal
          application={editingApplication}
          onClose={() => {
            setShowForm(false);
            setEditingApplication(null);
          }}
          onSave={saveApplication}
        />
      )}
    </div>
  );
}

function AuthScreen({ mode, onModeChange, onSubmit, busy, error }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit({ ...(mode === "register" ? { name } : {}), email, password });
  }

  return (
    <main className="auth-page">
      <section className="auth-story">
        <a className="brand auth-brand" href="#" onClick={(event) => event.preventDefault()}>
          <span className="brand-mark"><Icon name="briefcase" size={19} /></span>
          <span>jobtrack<span className="brand-period">.</span></span>
        </a>
        <div className="story-content">
          <div className="story-eyebrow"><span className="eyebrow-dot" /> YOUR NEXT CHAPTER STARTS HERE</div>
          <h1>Make your next move <em>your best one.</em></h1>
          <p>Bring every opportunity into focus. Track your applications, follow your progress, and make space for what’s next.</p>
          <div className="story-art" aria-hidden="true">
            <div className="art-orbit orbit-one" />
            <div className="art-orbit orbit-two" />
            <div className="art-path path-one" />
            <div className="art-node node-one"><Icon name="briefcaseSmall" size={20} /></div>
            <div className="art-node node-two"><Icon name="calendar" size={18} /></div>
            <div className="art-node node-three"><Icon name="chart" size={20} /></div>
            <div className="art-center"><span className="center-spark"><Icon name="sparkle" size={27} /></span></div>
            <div className="art-caption caption-one">Your goals, in motion</div>
            <div className="art-caption caption-two">A clearer path forward</div>
          </div>
        </div>
        <div className="story-footer"><span>© {CURRENT_YEAR} JobTrack</span><span>Built for your next opportunity</span></div>
      </section>

      <section className="auth-form-side">
        <div className="auth-form-wrap">
          <div className="auth-mobile-brand">
            <span className="brand-mark"><Icon name="briefcase" size={18} /></span>
            <strong>jobtrack<span className="brand-period">.</span></strong>
          </div>
          <div className="auth-heading">
            <span className="auth-kicker">{mode === "register" ? "GET STARTED" : "WELCOME BACK"}</span>
            <h2>{mode === "register" ? "Create your account" : "Sign in to JobTrack"}</h2>
            <p>{mode === "register" ? "Set up your space and keep your search moving." : "Pick up right where your job search left off."}</p>
          </div>

          {error && <div className="notice notice-error auth-error" role="alert">{error}</div>}

          <form className="auth-form" onSubmit={handleSubmit}>
            {mode === "register" && (
              <label className="field">
                <span>Full name</span>
                <input autoComplete="name" onChange={(event) => setName(event.target.value)} placeholder="e.g. Alex Morgan" required value={name} />
              </label>
            )}
            <label className="field">
              <span>Email address</span>
              <input autoComplete="email" onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required type="email" value={email} />
            </label>
            <label className="field">
              <span>Password</span>
              <input autoComplete={mode === "register" ? "new-password" : "current-password"} minLength={mode === "register" ? 8 : undefined} onChange={(event) => setPassword(event.target.value)} placeholder={mode === "register" ? "At least 8 characters" : "Enter your password"} required type="password" value={password} />
              {mode === "register" && <small>Use 8 or more characters.</small>}
            </label>
            <button className="button button-primary auth-submit" disabled={busy} type="submit">
              {busy ? "Please wait…" : mode === "register" ? "Create account" : "Sign in"}
              {!busy && <Icon name="arrow" size={17} />}
            </button>
          </form>

          <p className="auth-switch">
            {mode === "register" ? "Already have an account?" : "New to JobTrack?"}
            <button
              onClick={() => onModeChange(mode === "register" ? "login" : "register")}
              type="button"
            >
              {mode === "register" ? "Sign in" : "Create an account"}
            </button>
          </p>
          <div className="auth-note"><span className="secure-dot" /> Your applications are private to your account.</div>
        </div>
      </section>
    </main>
  );
}

function DashboardPage({ applications, loading, stats, onAdd, onEdit, onDelete, onStatusChange, onViewAll }) {
  return (
    <>
      <div className="page-heading welcome-heading">
        <div>
          <span className="eyebrow">{CURRENT_DATE_LABEL}</span>
          <h1>Good to see you again.</h1>
          <p>Here’s a look at how your search is moving.</p>
        </div>
        <button className="button button-primary desktop-add-button" onClick={onAdd} type="button">
          <Icon name="plus" size={17} /> Add application
        </button>
      </div>

      <section className="stat-grid" aria-label="Application summary">
        <StatCard label="Total applications" value={stats.total} icon="briefcase" tone="blue" detail="Across your search" />
        <StatCard label="In interview" value={stats.interviews} icon="calendar" tone="amber" detail="Conversations in progress" />
        <StatCard label="Offers received" value={stats.selected} icon="sparkle" tone="green" detail="A reason to celebrate" />
        <StatCard label="Response rate" value={`${stats.responseRate}%`} icon="chart" tone="violet" detail="Applications with an update" />
      </section>

      <div className="dashboard-grid">
        <section className="panel pipeline-panel">
          <div className="panel-heading">
            <div><h2>Application pipeline</h2><p>Your opportunities by stage</p></div>
            <button className="text-button" onClick={onViewAll} type="button">View all <Icon name="arrow" size={15} /></button>
          </div>
          <div className="pipeline-list">
            {STATUSES.map((status) => (
              <StatusProgress key={status} count={stats.counts[status]} status={status} total={stats.total} />
            ))}
          </div>
          <div className="pipeline-foot"><span className="pipeline-dot" /> Updated from your saved applications</div>
        </section>

        <section className="panel focus-panel">
          <div className="panel-heading">
            <div><h2>Search snapshot</h2><p>A little perspective goes a long way</p></div>
            <span className="soft-icon"><Icon name="chart" size={17} /></span>
          </div>
          <div className="snapshot-number">{stats.total === 0 ? "Start here" : `${stats.total}`}</div>
          <p className="snapshot-copy">
            {stats.total === 0
              ? "Add your first application to start seeing your momentum."
              : stats.total === 1
                ? "Opportunity tracked. Keep building your pipeline."
                : "Opportunities tracked and moving through your pipeline."}
          </p>
          <button className="snapshot-link" onClick={stats.total === 0 ? onAdd : onViewAll} type="button">
            {stats.total === 0 ? "Add your first application" : "Explore applications"}
            <Icon name="arrow" size={15} />
          </button>
          <div className="snapshot-decoration" aria-hidden="true"><span /><span /><span /><span /><span /><span /><span /></div>
        </section>
      </div>

      <section className="panel recent-panel">
        <div className="panel-heading recent-heading">
          <div><h2>Recent applications</h2><p>Your latest opportunities at a glance</p></div>
          {applications.length > 0 && <button className="text-button" onClick={onViewAll} type="button">See all <Icon name="arrow" size={15} /></button>}
        </div>
        {loading ? (
          <LoadingRows />
        ) : applications.length === 0 ? (
          <EmptyState onAdd={onAdd} />
        ) : (
          <ApplicationTable
            applications={applications.slice(0, 5)}
            onEdit={onEdit}
            onDelete={onDelete}
            onStatusChange={onStatusChange}
          />
        )}
      </section>
    </>
  );
}

function StatCard({ label, value, icon, tone, detail }) {
  return (
    <article className="stat-card">
      <div className="stat-top"><span>{label}</span><span className={`stat-icon ${tone}`}><Icon name={icon} size={18} /></span></div>
      <strong className="stat-value">{value}</strong>
      <span className="stat-detail">{detail}</span>
    </article>
  );
}

function StatusProgress({ status, count, total }) {
  const percent = total ? Math.round((count / total) * 100) : 0;
  return (
    <div className="status-progress-row">
      <div className="status-progress-label">
        <span className={`status-dot ${status.toLowerCase()}`} />
        <span>{status}</span>
        <strong>{count}</strong>
      </div>
      <div className="progress-track" role="progressbar" aria-label={`${status} applications`} aria-valuenow={percent} aria-valuemin="0" aria-valuemax="100">
        <span className={`progress-fill ${status.toLowerCase()}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

function ApplicationsPage({
  applications,
  allCount,
  loading,
  search,
  statusFilter,
  onStatusFilter,
  onAdd,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  return (
    <>
      <div className="page-heading">
        <div><span className="eyebrow">YOUR JOB SEARCH</span><h1>Applications</h1><p>Keep every opportunity organized in one place.</p></div>
        <button className="button button-primary desktop-add-button" onClick={onAdd} type="button"><Icon name="plus" size={17} /> Add application</button>
      </div>
      <section className="panel applications-panel">
        <div className="applications-toolbar">
          <div className="record-count"><strong>{allCount}</strong> {allCount === 1 ? "application" : "applications"}</div>
          <div className="filter-controls">
            <span className="filter-search-indicator"><Icon name="search" size={16} />{search ? "Search active" : "Search above"}</span>
            <select aria-label="Filter by status" onChange={(event) => onStatusFilter(event.target.value)} value={statusFilter}>
              <option>All statuses</option>
              {STATUSES.map((status) => <option key={status}>{status}</option>)}
            </select>
          </div>
        </div>
        {loading ? (
          <LoadingRows />
        ) : applications.length === 0 ? (
          <EmptyState filtered={allCount > 0} onAdd={onAdd} />
        ) : (
          <ApplicationTable
            applications={applications}
            onEdit={onEdit}
            onDelete={onDelete}
            onStatusChange={onStatusChange}
          />
        )}
      </section>
    </>
  );
}

function ApplicationTable({ applications, onEdit, onDelete, onStatusChange }) {
  return (
    <div className="table-scroll">
      <table className="application-table">
        <thead>
          <tr><th>Company / role</th><th>Applied</th><th>Location</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr>
        </thead>
        <tbody>
          {applications.map((application) => (
            <tr key={application._id}>
              <td>
                <div className="company-cell">
                  <CompanyMark company={application.company} />
                  <div className="company-copy">
                    <strong>{application.company}</strong>
                    <span>{application.position}</span>
                  </div>
                </div>
              </td>
              <td className="muted-cell">{formatDate(application.appliedAt)}</td>
              <td className="location-cell">{application.location || "—"}</td>
              <td>
                <label className={`status-select-wrap ${application.status.toLowerCase()}`}>
                  <span className={`status-dot ${application.status.toLowerCase()}`} />
                  <select
                    aria-label={`Change status for ${application.position} at ${application.company}`}
                    onChange={(event) => onStatusChange(application, event.target.value)}
                    value={application.status}
                  >
                    {STATUSES.map((status) => <option key={status}>{status}</option>)}
                  </select>
                </label>
              </td>
              <td>
                <div className="row-actions">
                  {application.link && (
                    <a className="row-action" href={application.link} rel="noreferrer" target="_blank" aria-label={`Open ${application.company} job link`} title="Open job link">
                      <Icon name="link" size={16} />
                    </a>
                  )}
                  <button className="row-action" onClick={() => onEdit(application)} type="button" aria-label={`Edit ${application.position} at ${application.company}`} title="Edit application">
                    <span className="edit-glyph">···</span>
                  </button>
                  <button className="row-action delete-action" onClick={() => onDelete(application)} type="button" aria-label={`Delete ${application.position} at ${application.company}`} title="Delete application">
                    <Icon name="close" size={15} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CompanyMark({ company }) {
  const letters = company
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
  const palette = ["mark-lilac", "mark-peach", "mark-blue", "mark-mint", "mark-yellow"];
  const color = palette[(company.charCodeAt(0) || 0) % palette.length];
  return <span className={`company-mark ${color}`}>{letters}</span>;
}

function EmptyState({ onAdd, filtered = false }) {
  if (filtered) {
    return (
      <div className="empty-state compact-empty">
        <span className="empty-icon"><Icon name="search" size={20} /></span>
        <h3>No matching applications</h3>
        <p>Try a different search term or status filter.</p>
      </div>
    );
  }
  return (
    <div className="empty-state">
      <span className="empty-icon"><Icon name="briefcase" size={22} /></span>
      <h3>Your next opportunity starts here</h3>
      <p>Add a job application to begin tracking your progress.</p>
      <button className="button button-secondary" onClick={onAdd} type="button"><Icon name="plus" size={16} /> Add an application</button>
    </div>
  );
}

function LoadingRows() {
  return (
    <div className="loading-rows" aria-label="Loading applications">
      <span /><span /><span />
    </div>
  );
}

function AnalyticsPage({ applications, loading, stats }) {
  const monthly = useMemo(() => {
    return Array.from({ length: 6 }, (_, index) => {
      const date = new Date(
        ANALYTICS_DATE.getFullYear(),
        ANALYTICS_DATE.getMonth() - (5 - index),
        1,
      );
      const count = applications.filter((application) => {
        const appliedAt = new Date(application.appliedAt);
        return appliedAt.getFullYear() === date.getFullYear() && appliedAt.getMonth() === date.getMonth();
      }).length;
      return {
        label: new Intl.DateTimeFormat("en", { month: "short" }).format(date),
        count,
      };
    });
  }, [applications]);
  const maxMonthly = Math.max(1, ...monthly.map((month) => month.count));

  return (
    <>
      <div className="page-heading">
        <div><span className="eyebrow">YOUR SEARCH, IN PERSPECTIVE</span><h1>Analytics</h1><p>Understand your pipeline with insights from your saved applications.</p></div>
      </div>
      <section className="stat-grid analytics-stats">
        <StatCard label="Applications sent" value={stats.total} icon="briefcase" tone="blue" detail="All time" />
        <StatCard label="Interviews" value={stats.interviews} icon="calendar" tone="amber" detail="Currently in progress" />
        <StatCard label="Selected" value={stats.selected} icon="sparkle" tone="green" detail="Offers received" />
        <StatCard label="Response rate" value={`${stats.responseRate}%`} icon="chart" tone="violet" detail="With a status update" />
      </section>
      <div className="analytics-grid">
        <section className="panel chart-panel">
          <div className="panel-heading"><div><h2>Application activity</h2><p>Applications by month, based on your saved dates</p></div><span className="chart-period">Last 6 months</span></div>
          {loading ? <LoadingRows /> : (
            <div className="bar-chart" aria-label="Applications per month">
              {monthly.map((month) => (
                <div className="bar-column" key={`${month.label}-${month.count}`}>
                  <span className="bar-count">{month.count || ""}</span>
                  <div className="bar-track"><span className="bar-fill" style={{ height: `${month.count ? Math.max(8, (month.count / maxMonthly) * 100) : 0}%` }} /></div>
                  <span className="bar-label">{month.label}</span>
                </div>
              ))}
            </div>
          )}
        </section>
        <section className="panel breakdown-panel">
          <div className="panel-heading"><div><h2>Pipeline breakdown</h2><p>Where your applications stand</p></div></div>
          <div className="breakdown-list">
            {STATUSES.map((status) => {
              const count = stats.counts[status];
              const ratio = stats.total ? Math.round((count / stats.total) * 100) : 0;
              return (
                <div className="breakdown-row" key={status}>
                  <div className="breakdown-main"><span className={`status-dot ${status.toLowerCase()}`} /><span>{status}</span><strong>{count}</strong></div>
                  <div className="breakdown-track"><span className={`progress-fill ${status.toLowerCase()}`} style={{ width: `${ratio}%` }} /></div>
                  <small>{ratio}%</small>
                </div>
              );
            })}
          </div>
          {stats.total === 0 && !loading && <p className="chart-empty-note">Your analytics will appear as you add applications.</p>}
        </section>
      </div>
    </>
  );
}

function ApplicationModal({ application, onClose, onSave }) {
  const [values, setValues] = useState(() => ({
    company: application?.company || "",
    position: application?.position || "",
    status: application?.status || "Applied",
    appliedAt: application?.appliedAt
      ? new Date(application.appliedAt).toISOString().slice(0, 10)
      : TODAY_INPUT_DATE,
    location: application?.location || "",
    employmentType: application?.employmentType || "",
    link: application?.link || "",
    notes: application?.notes || "",
  }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function updateField(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onSave(values);
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section aria-labelledby="application-modal-title" aria-modal="true" className="application-modal" role="dialog">
        <div className="modal-heading">
          <div><span className="eyebrow">{application ? "KEEP IT UP TO DATE" : "A NEW OPPORTUNITY"}</span><h2 id="application-modal-title">{application ? "Edit application" : "Add application"}</h2><p>Keep the details handy as your search moves forward.</p></div>
          <button className="modal-close" onClick={onClose} type="button" aria-label="Close dialog"><Icon name="close" size={19} /></button>
        </div>
        {error && <div className="notice notice-error" role="alert">{error}</div>}
        <form className="application-form" onSubmit={submit}>
          <div className="form-grid">
            <label className="field"><span>Company <b>*</b></span><input autoFocus maxLength="100" name="company" onChange={updateField} placeholder="e.g. Northstar Labs" required value={values.company} /></label>
            <label className="field"><span>Job title <b>*</b></span><input maxLength="120" name="position" onChange={updateField} placeholder="e.g. Product Designer" required value={values.position} /></label>
            <label className="field"><span>Location</span><input maxLength="120" name="location" onChange={updateField} placeholder="Remote, New York…" value={values.location} /></label>
            <label className="field"><span>Employment type</span><select name="employmentType" onChange={updateField} value={values.employmentType}><option value="">Select type</option><option>Full-time</option><option>Part-time</option><option>Contract</option><option>Internship</option><option>Freelance</option></select></label>
            <label className="field"><span>Date applied</span><input name="appliedAt" onChange={updateField} type="date" value={values.appliedAt} /></label>
            <label className="field"><span>Status</span><select name="status" onChange={updateField} value={values.status}>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select></label>
            <label className="field field-full"><span>Job posting link</span><input maxLength="2048" name="link" onChange={updateField} placeholder="https://…" type="url" value={values.link} /></label>
            <label className="field field-full"><span>Notes</span><textarea maxLength="2000" name="notes" onChange={updateField} placeholder="Interview details, follow-up reminders, or anything you want to remember…" rows="3" value={values.notes} /></label>
          </div>
          <div className="modal-actions">
            <button className="button button-quiet" onClick={onClose} type="button">Cancel</button>
            <button className="button button-primary" disabled={busy} type="submit">{busy ? "Saving…" : application ? "Save changes" : "Save application"}</button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default App;
