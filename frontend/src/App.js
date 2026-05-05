import { useCallback, useEffect, useMemo, useState } from "react";
import { applyToJob, getJobs, getSavedJobs, saveJob, unsaveJob } from "./api";
import EmployerPanel from "./components/EmployerPanel";
import JobCard from "./components/JobCard";
import JobDetail from "./components/JobDetail";
import JobFilters from "./components/JobFilters";
import SavedJobs from "./components/SavedJobs";

const emptyFilters = {
  search: "",
  location: "",
  employment_type: "",
  work_mode: "",
  min_salary: "",
  max_salary: "",
};

function App() {
  const [view, setView] = useState("jobs");
  const [jobs, setJobs] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [filters, setFilters] = useState(emptyFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const savedIds = useMemo(() => new Set(savedJobs.map((saved) => saved.job_id)), [savedJobs]);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getJobs(filters);
      setJobs(data);
      setSelectedJob((current) => {
        if (!current) return data[0] || null;
        return data.some((job) => job.id === current.id) ? current : data[0] || null;
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const loadSavedJobs = useCallback(async () => {
    try {
      setSavedJobs(await getSavedJobs());
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  useEffect(() => {
    loadSavedJobs();
  }, [loadSavedJobs]);

  async function toggleSave(jobId) {
    setMessage("");
    try {
      if (savedIds.has(jobId)) {
        await unsaveJob(jobId);
        setSavedJobs((current) => current.filter((saved) => saved.job_id !== jobId));
        setMessage("Removed from saved jobs.");
      } else {
        const saved = await saveJob(jobId);
        setSavedJobs((current) => [saved, ...current]);
        setMessage("Job saved.");
      }
    } catch (err) {
      setError(err.message);
    }
  }

  async function submitApplication(payload) {
    if (!selectedJob) return;
    setIsSubmitting(true);
    setMessage("");
    try {
      await applyToJob(selectedJob.id, payload);
      setMessage("Application submitted.");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleJobCreated(job) {
    setJobs((current) => [job, ...current]);
    setSelectedJob(job);
    setView("jobs");
    setMessage("New job is live.");
  }

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <p className="eyebrow">Indeed-style MVP</p>
          <h1>CareerStack</h1>
        </div>
        <nav className="nav-tabs" aria-label="Main navigation">
          <button className={view === "jobs" ? "active" : ""} type="button" onClick={() => setView("jobs")}>
            Jobs
          </button>
          <button className={view === "saved" ? "active" : ""} type="button" onClick={() => setView("saved")}>
            Saved
          </button>
          <button className={view === "employer" ? "active" : ""} type="button" onClick={() => setView("employer")}>
            Employer
          </button>
        </nav>
      </header>

      {view === "jobs" && (
        <>
          <JobFilters filters={filters} onChange={setFilters} onClear={() => setFilters(emptyFilters)} />
          <main className="workspace">
            <section className="results-column">
              <div className="results-heading">
                <div>
                  <span className="eyebrow">Open roles</span>
                  <h2>{loading ? "Searching..." : `${jobs.length} jobs found`}</h2>
                </div>
              </div>
              {error && <p className="error-state">{error}</p>}
              {message && <p className="notice">{message}</p>}
              {loading && <p className="empty-state">Loading jobs...</p>}
              {!loading && jobs.length === 0 && <p className="empty-state">No jobs match those filters.</p>}
              <div className="job-list">
                {jobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    isSelected={selectedJob?.id === job.id}
                    isSaved={savedIds.has(job.id)}
                    onSelect={setSelectedJob}
                    onToggleSave={toggleSave}
                  />
                ))}
              </div>
            </section>
            <JobDetail
              job={selectedJob}
              isSaved={selectedJob ? savedIds.has(selectedJob.id) : false}
              onToggleSave={toggleSave}
              onApply={submitApplication}
              isSubmitting={isSubmitting}
              message={message}
            />
          </main>
        </>
      )}

      {view === "saved" && (
        <main className="workspace workspace--single">
          <SavedJobs
            savedJobs={savedJobs}
            selectedJobId={selectedJob?.id}
            onSelect={(job) => {
              setSelectedJob(job);
              setView("jobs");
            }}
            onToggleSave={toggleSave}
          />
        </main>
      )}

      {view === "employer" && (
        <main className="workspace workspace--single">
          <EmployerPanel onJobCreated={handleJobCreated} />
        </main>
      )}
    </div>
  );
}

export default App;
