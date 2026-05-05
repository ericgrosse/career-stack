import JobCard from "./JobCard";

function SavedJobs({ savedJobs, selectedJobId, onSelect, onToggleSave }) {
  return (
    <section className="saved-panel">
      <div className="section-heading">
        <span className="eyebrow">Demo seeker</span>
        <h2>Saved jobs</h2>
      </div>
      {savedJobs.length === 0 ? (
        <p className="empty-state">Saved roles will appear here.</p>
      ) : (
        <div className="job-list job-list--compact">
          {savedJobs.map((saved) => (
            <JobCard
              key={saved.id}
              job={saved.job}
              isSelected={saved.job.id === selectedJobId}
              isSaved
              onSelect={onSelect}
              onToggleSave={onToggleSave}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default SavedJobs;

