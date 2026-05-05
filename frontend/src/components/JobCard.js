function formatSalary(job) {
  if (!job.salary_min && !job.salary_max) return "Salary not listed";
  const min = job.salary_min ? `$${Math.round(job.salary_min / 1000)}k` : "Open";
  const max = job.salary_max ? `$${Math.round(job.salary_max / 1000)}k` : "Open";
  return `${min} - ${max}`;
}

function label(value) {
  return value.replace("_", " ");
}

function JobCard({ job, isSelected, isSaved, onSelect, onToggleSave }) {
  return (
    <article className={`job-card ${isSelected ? "job-card--selected" : ""}`}>
      <button className="job-card__main" type="button" onClick={() => onSelect(job)}>
        <span className="eyebrow">{job.company.name}</span>
        <h3>{job.title}</h3>
        <p>{job.location}</p>
        <div className="tag-row">
          <span>{label(job.employment_type)}</span>
          <span>{label(job.work_mode)}</span>
          <span>{formatSalary(job)}</span>
        </div>
      </button>
      <button className="save-button" type="button" onClick={() => onToggleSave(job.id)}>
        {isSaved ? "Saved" : "Save"}
      </button>
    </article>
  );
}

export default JobCard;

