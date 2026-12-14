import { useEffect, useRef, useState } from "react";
import { applicationApi } from "./api/client";
import StatsBar from "./components/StatsBar";
import ApplicationForm from "./components/ApplicationForm";
import ApplicationList from "./components/ApplicationList";

export default function App() {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({});
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [sort, setSort] = useState("-appliedDate");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pages: 0 });
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const firstLoad = useRef(true);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    setPage(1);
  }, [status, debouncedQuery, sort]);

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      const params = { sort, page, limit: 10 };
      if (status) params.status = status;
      if (debouncedQuery.trim()) params.q = debouncedQuery.trim();
      const [list, counts] = await Promise.all([
        applicationApi.list(params),
        applicationApi.stats(),
      ]);
      setApplications(list.data);
      setPagination(list.pagination);
      setStats(counts.data);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
      firstLoad.current = false;
    }
  }

  useEffect(() => {
    loadData();
  }, [status, debouncedQuery, sort, page]);

  async function saveApplication(body) {
    try {
      if (editing) await applicationApi.update(editing._id, body);
      else await applicationApi.create(body);
      setEditing(null);
      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function deleteApplication(application) {
    if (!window.confirm(`Delete ${application.company} - ${application.role}?`)) return;
    try {
      await applicationApi.delete(application._id);
      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function changeStatus(id, nextStatus) {
    try {
      await applicationApi.update(id, { status: nextStatus });
      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <main>
      <header>
        <h1>JobTrack</h1>
        <p>Keep every application moving forward.</p>
      </header>
      <StatsBar stats={stats} activeStatus={status} onFilter={setStatus} />
      <ApplicationForm
        editing={editing}
        onSubmit={saveApplication}
        onCancel={() => setEditing(null)}
      />
      <section className="toolbar">
        <input
          type="search"
          aria-label="Search applications"
          placeholder="Search company or role..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <select aria-label="Sort applications" value={sort} onChange={(event) => setSort(event.target.value)}>
          <option value="-appliedDate">Newest applied</option>
          <option value="appliedDate">Oldest applied</option>
          <option value="company">Company A-Z</option>
          <option value="-company">Company Z-A</option>
        </select>
      </section>
      {loading && <p className="state">Loading applications...</p>}
      {!loading && error && (
        <div className="state error-state">
          <p>{error}</p>
          <button type="button" onClick={loadData}>Retry</button>
        </div>
      )}
      {!loading && !error && applications.length === 0 && (
        <p className="state">No applications found.</p>
      )}
      {!loading && !error && applications.length > 0 && (
        <>
          <ApplicationList
            applications={applications}
            onEdit={setEditing}
            onDelete={deleteApplication}
            onStatus={changeStatus}
          />
          <nav className="pagination" aria-label="Pagination">
            <button type="button" disabled={pagination.page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</button>
            <span>Page {pagination.page} of {Math.max(1, pagination.pages)}</span>
            <button type="button" disabled={pagination.page >= pagination.pages} onClick={() => setPage((value) => value + 1)}>Next</button>
          </nav>
        </>
      )}
    </main>
  );
}
