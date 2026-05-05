import { useState } from "react";

const initialForm = {
  full_name: "",
  email: "",
  cover_letter: "",
};

function ApplyForm({ job, onSubmit, isSubmitting }) {
  const [form, setForm] = useState(initialForm);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    await onSubmit(form);
    setForm(initialForm);
  }

  return (
    <form className="stacked-form" onSubmit={handleSubmit}>
      <h3>Apply to {job.title}</h3>
      <label>
        Full name
        <input name="full_name" value={form.full_name} onChange={updateField} required />
      </label>
      <label>
        Email
        <input name="email" type="email" value={form.email} onChange={updateField} required />
      </label>
      <label>
        Cover letter
        <textarea name="cover_letter" rows="5" value={form.cover_letter} onChange={updateField} required />
      </label>
      <button className="button" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Submitting..." : "Submit application"}
      </button>
    </form>
  );
}

export default ApplyForm;

