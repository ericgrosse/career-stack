import { useEffect, useState } from "react";
import { createCompany, createJob, getApplications, getCompanies, getJobs } from "../api";

const emptyJob = {
  company_id: "",
  title: "",
  description: "",
  location: "",
  employment_type: "full_time",
  work_mode: "remote",
  salary_min: "",
  salary_max: "",
};

const emptyCompany = {
  name: "",
  description: "",
  website: "",
  location: "",
};

function EmployerPanel({ onJobCreated }) {
  const [companies, setCompanies] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState("");
  const [applications, setApplications] = useState([]);
  const [jobForm, setJobForm] = useState(emptyJob);
  const [companyForm, setCompanyForm] = useState(emptyCompany);
  const [message, setMessage] = useState("");
  const [loadingApplications, setLoadingApplications] = useState(false);

  useEffect(() => {
    refreshEmployerData();
  }, []);

  async function refreshEmployerData() {
    const [companyData, jobData] = await Promise.all([getCompanies(), getJobs()]);
    setCompanies(companyData);
    setJobs(jobData);
    setJobForm((current) => ({
      ...current,
      company_id: current.company_id || companyData[0]?.id || "",
    }));
  }

  function updateJobField(event) {
    const { name, value } = event.target;
    setJobForm((current) => ({ ...current, [name]: value }));
  }

  function updateCompanyField(event) {
    const { name, value } = event.target;
    setCompanyForm((current) => ({ ...current, [name]: value }));
  }

  async function submitCompany(event) {
    event.preventDefault();
    setMessage("");
    try {
      const company = await createCompany(companyForm);
      setCompanies((current) => [...current, company].sort((a, b) => a.name.localeCompare(b.name)));
      setJobForm((current) => ({ ...current, company_id: company.id }));
      setCompanyForm(emptyCompany);
      setMessage("Company created.");
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function submitJob(event) {
    event.preventDefault();
    setMessage("");
    try {
      const payload = {
        ...jobForm,
        company_id: Number(jobForm.company_id),
        salary_min: jobForm.salary_min ? Number(jobForm.salary_min) : null,
        salary_max: jobForm.salary_max ? Number(jobForm.salary_max) : null,
      };
      const created = await createJob(payload);
      setJobForm({ ...emptyJob, company_id: payload.company_id });
      setJobs((current) => [created, ...current]);
      onJobCreated(created);
      setMessage("Job posted.");
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function loadApplications(event) {
    const jobId = event.target.value;
    setSelectedJobId(jobId);
    setApplications([]);
    if (!jobId) return;
    setLoadingApplications(true);
    try {
      setApplications(await getApplications(jobId));
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoadingApplications(false);
    }
  }

  return (
    <section className="employer-panel">
      <div className="section-heading">
        <span className="eyebrow">Employer tools</span>
        <h2>Post jobs and review applications</h2>
      </div>
      {message && <p className="notice">{message}</p>}
      <div className="employer-grid">
        <form className="stacked-form" onSubmit={submitJob}>
          <h3>Create a job</h3>
          <label>
            Company
            <select name="company_id" value={jobForm.company_id} onChange={updateJobField} required>
              <option value="">Select company</option>
              {companies.map((company) => (
                <option key={company.id} value={company.id}>
                  {company.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Title
            <input name="title" value={jobForm.title} onChange={updateJobField} required />
          </label>
          <label>
            Description
            <textarea name="description" rows="5" value={jobForm.description} onChange={updateJobField} required />
          </label>
          <label>
            Location
            <input name="location" value={jobForm.location} onChange={updateJobField} required />
          </label>
          <div className="form-row">
            <label>
              Employment
              <select name="employment_type" value={jobForm.employment_type} onChange={updateJobField}>
                <option value="full_time">Full time</option>
                <option value="part_time">Part time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
              </select>
            </label>
            <label>
              Work mode
              <select name="work_mode" value={jobForm.work_mode} onChange={updateJobField}>
                <option value="remote">Remote</option>
                <option value="onsite">Onsite</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </label>
          </div>
          <div className="form-row">
            <label>
              Salary min
              <input name="salary_min" type="number" value={jobForm.salary_min} onChange={updateJobField} />
            </label>
            <label>
              Salary max
              <input name="salary_max" type="number" value={jobForm.salary_max} onChange={updateJobField} />
            </label>
          </div>
          <button className="button" type="submit">
            Post job
          </button>
        </form>

        <div className="stacked-form">
          <form onSubmit={submitCompany}>
            <h3>Add company</h3>
            <label>
              Name
              <input name="name" value={companyForm.name} onChange={updateCompanyField} required />
            </label>
            <label>
              Description
              <textarea name="description" rows="4" value={companyForm.description} onChange={updateCompanyField} required />
            </label>
            <label>
              Website
              <input name="website" value={companyForm.website} onChange={updateCompanyField} />
            </label>
            <label>
              Location
              <input name="location" value={companyForm.location} onChange={updateCompanyField} required />
            </label>
            <button className="button button--ghost" type="submit">
              Add company
            </button>
          </form>

          <div className="applications-box">
            <h3>Applications</h3>
            <label>
              Employer job
              <select value={selectedJobId} onChange={loadApplications}>
                <option value="">Select job</option>
                {jobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    {job.title} · {job.company.name}
                  </option>
                ))}
              </select>
            </label>
            {loadingApplications && <p className="empty-state">Loading applications...</p>}
            {!loadingApplications && selectedJobId && applications.length === 0 && (
              <p className="empty-state">No applications for this role yet.</p>
            )}
            <div className="application-list">
              {applications.map((application) => (
                <article key={application.id} className="application-card">
                  <strong>{application.full_name}</strong>
                  <span>{application.email}</span>
                  <p>{application.cover_letter}</p>
                  <small>{application.status}</small>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default EmployerPanel;
