const labels = ["total", "Wishlist", "Applied", "Interview", "Offer", "Rejected"];

export default function StatsBar({ stats, activeStatus, onFilter }) {
  return (
    <div className="stats-bar" aria-label="Application status filters">
      {labels.map((status) => (
        <button
          type="button"
          key={status}
          className={activeStatus === (status === "total" ? "" : status) ? "active" : ""}
          onClick={() => onFilter(status === "total" ? "" : status)}
        >
          <strong>{stats?.[status] || 0}</strong>
          <span>{status === "total" ? "All" : status}</span>
        </button>
      ))}
    </div>
  );
}
