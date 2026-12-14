import { useEffect, useState } from "react";

const emptyForm = {
  company: "",
  role: "",
  status: "Applied",
  location: "",
  jobUrl: "",
  salary: "",
  appliedDate: new Date().toISOString().slice(0, 10),
  followUpDate: "",
  notes: "",
};

export default function ApplicationForm({ editing, onSubmit, onCancel }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editing) {
      setForm({
        company: editing.company || "",
        role: editing.role || "",
        status: editing.status || "Applied",
        location: editing.location || "",
        jobUrl: editing.jobUrl || "",
        salary: editing.salary ?? "",
        appliedDate: editing.appliedDate ? editing.appliedDate.slice(0, 10) : "",
        followUpDate: editing.followUpDate ? editing.followUpDate.slice(0, 10) : "",
        notes: editing.notes || "",
      });
    } else {
      setForm(emptyForm);
    }
  }, [editing]);

  function change(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function validate() {
    const nextErrors = {};
    if (!form.company.trim()) nextErrors.company = "Company is required";
    if (!form.role.trim()) nextErrors.role = "Role is required";
    if (form.jobUrl && !/^https?:\/\//i.test(form.jobUrl)) {
      nextErrors.jobUrl = "Job URL must start with http:// or https://";
    }
    if (form.salary !== "" && Number(form.salary) < 0) {
      nextErrors.salary = "Salary cannot be negative";
    }
    if (form.notes.length > 1000) nextErrors.notes = "Notes cannot exceed 1000 characters";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function submit(event) {
    event.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...form,
      salary: form.salary === "" ? undefined : Number(form.salary),
      appliedDate: form.appliedDate || undefined,
      followUpDate: form.followUpDate || undefined,
    });
  }

  return (
    <form className="application-form" onSubmit={submit} noValidate>
      <h2>{editing ? "Edit application" : "Add application"}</h2>
      <div className="form-grid">
        {[
          ["company", "Company", "text"],
          ["role", "Role", "text"],
          ["location", "Location", "text"],
          ["jobUrl", "Job URL", "url"],
          ["salary", "Salary", "number"],
          ["appliedDate", "Applied date", "date"],
          ["followUpDate", "Follow-up date", "date"],
        ].map(([field, label, type]) => (
          <label key={field}>
            {label}
            <input
              type={type}
              value={form[field]}
              min={type === "number" ? "0" : undefined}
              onChange={(event) => change(field, event.target.value)}
              placeholder={label}
            />
            {errors[field] && <span className="field-error">{errors[field]}</span>}
          </label>
        ))}
        <label>
          Status
          <select value={form.status} onChange={(event) => change("status", event.target.value)}>
            {["Wishlist", "Applied", "Interview", "Offer", "Rejected"].map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </label>
        <label className="notes-field">
          Notes
          <textarea
            value={form.notes}
            maxLength={1000}
            onChange={(event) => change("notes", event.target.value)}
          />
          {errors.notes && <span className="field-error">{errors.notes}</span>}
        </label>
      </div>
      <div className="form-actions">
        {editing && <button type="button" className="secondary" onClick={onCancel}>Cancel</button>}
        <button type="submit">{editing ? "Save changes" : "Add application"}</button>
      </div>
    </form>
  );
}
