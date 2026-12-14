const statuses = ["Wishlist", "Applied", "Interview", "Offer", "Rejected"];

function money(value) {
  if (value === undefined || value === null || value === "") return "Not specified";
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(value);
}

export default function ApplicationList({ applications, onEdit, onDelete, onStatus }) {
  return (
    <div className="application-grid">
      {applications.map((application) => (
        <article className="application-card" key={application._id}>
          <div className="card-heading">
            <div>
              <h3>{application.role}</h3>
              <p>{application.company}</p>
            </div>
            <select
              aria-label={`Status for ${application.role}`}
              value={application.status}
              onChange={(event) => onStatus(application._id, event.target.value)}
            >
              {statuses.map((status) => <option key={status}>{status}</option>)}
            </select>
          </div>
          <dl>
            <div><dt>Location</dt><dd>{application.location || "Not specified"}</dd></div>
            <div><dt>Applied</dt><dd>{application.appliedDate ? new Date(application.appliedDate).toLocaleDateString() : "Unknown"}</dd></div>
            <div><dt>Salary</dt><dd>{money(application.salary)}</dd></div>
          </dl>
          {application.followUpDate && (() => {
            const followUp = new Date(application.followUpDate);
            const overdue =
              followUp < new Date(new Date().toDateString()) &&
              ["Applied", "Interview"].includes(application.status);
            return (
              <p className={overdue ? "follow-up overdue" : "follow-up"}>
                Follow up: {followUp.toLocaleDateString()}
              </p>
            );
          })()}
          {application.notes && <p className="notes">{application.notes}</p>}
          {application.jobUrl && (
            <a href={application.jobUrl} target="_blank" rel="noreferrer">View job posting</a>
          )}
          <div className="card-actions">
            <button type="button" className="secondary" onClick={() => onEdit(application)}>Edit</button>
            <button type="button" className="danger" onClick={() => onDelete(application)}>Delete</button>
          </div>
        </article>
      ))}
    </div>
  );
}
