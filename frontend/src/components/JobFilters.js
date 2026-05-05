function JobFilters({ filters, onChange, onClear }) {
  function updateField(event) {
    const { name, value } = event.target;
    onChange({ ...filters, [name]: value });
  }

  return (
    <section className="filters" aria-label="Job filters">
      <div className="filters__search">
        <label htmlFor="search">Search jobs</label>
        <input
          id="search"
          name="search"
          value={filters.search}
          onChange={updateField}
          placeholder="Title, company, keyword"
        />
      </div>
      <div className="filters__grid">
        <label>
          Location
          <input name="location" value={filters.location} onChange={updateField} placeholder="Remote, Toronto, Austin" />
        </label>
        <label>
          Work mode
          <select name="work_mode" value={filters.work_mode} onChange={updateField}>
            <option value="">Any</option>
            <option value="remote">Remote</option>
            <option value="onsite">Onsite</option>
            <option value="hybrid">Hybrid</option>
          </select>
        </label>
        <label>
          Employment
          <select name="employment_type" value={filters.employment_type} onChange={updateField}>
            <option value="">Any</option>
            <option value="full_time">Full time</option>
            <option value="part_time">Part time</option>
            <option value="contract">Contract</option>
            <option value="internship">Internship</option>
          </select>
        </label>
        <label>
          Min salary
          <input name="min_salary" type="number" value={filters.min_salary} onChange={updateField} placeholder="70000" />
        </label>
        <label>
          Max salary
          <input name="max_salary" type="number" value={filters.max_salary} onChange={updateField} placeholder="150000" />
        </label>
        <button className="button button--ghost" type="button" onClick={onClear}>
          Clear
        </button>
      </div>
    </section>
  );
}

export default JobFilters;

