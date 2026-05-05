const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "http://localhost:8000";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.detail || "Something went wrong");
  }

  return data;
}

export function getJobs(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) {
      params.append(key, value);
    }
  });
  const query = params.toString();
  return request(`/jobs${query ? `?${query}` : ""}`);
}

export function getJob(jobId) {
  return request(`/jobs/${jobId}`);
}

export function createJob(payload) {
  return request("/jobs", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getCompanies() {
  return request("/companies");
}

export function createCompany(payload) {
  return request("/companies", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function saveJob(jobId) {
  return request(`/jobs/${jobId}/save`, { method: "POST" });
}

export function unsaveJob(jobId) {
  return request(`/jobs/${jobId}/save`, { method: "DELETE" });
}

export function getSavedJobs() {
  return request("/saved-jobs");
}

export function applyToJob(jobId, payload) {
  return request(`/jobs/${jobId}/apply`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getApplications(jobId) {
  return request(`/employer/jobs/${jobId}/applications`);
}

