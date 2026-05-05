import ApplyForm from "./ApplyForm";

function formatSalary(job) {
  if (!job.salary_min && !job.salary_max) return "Salary not listed";
  return `$${Number(job.salary_min || 0).toLocaleString()} - $${Number(job.salary_max || 0).toLocaleString()}`;
}

function label(value) {
  return value.replace("_", " ");
}

function JobDetail({ job, isSaved, onToggleSave, onApply, isSubmitting, message }) {
  if (!job) {
    return (
      <aside className="detail-panel detail-panel--empty">
        <p>Select a job to see details, salary, company context, and apply.</p>
      </aside>
    );
  }

  return (
    <aside className="detail-panel">
      <div className="detail-panel__header">
        <span className="eyebrow">{job.company.name}</span>
        <h2>{job.title}</h2>
        <p>{job.location}</p>
        <div className="detail-actions">
          <button className="button" type="button" onClick={() => onToggleSave(job.id)}>
            {isSaved ? "Unsave job" : "Save job"}
          </button>
        </div>
      </div>
      <dl className="job-meta">
        <div>
          <dt>Employment</dt>
          <dd>{label(job.employment_type)}</dd>
        </div>
        <div>
          <dt>Work mode</dt>
          <dd>{label(job.work_mode)}</dd>
        </div>
        <div>
          <dt>Salary</dt>
          <dd>{formatSalary(job)}</dd>
        </div>
      </dl>
      <section>
        <h3>About the role</h3>
        <p>{job.description}</p>
      </section>
      <section>
        <h3>Company</h3>
        <p>{job.company.description}</p>
        {job.company.website && (
          <a href={job.company.website} target="_blank" rel="noreferrer">
            Visit website
          </a>
        )}
      </section>
      {message && <p className="notice">{message}</p>}
      <ApplyForm job={job} onSubmit={onApply} isSubmitting={isSubmitting} />
    </aside>
  );
}

export default JobDetail;

