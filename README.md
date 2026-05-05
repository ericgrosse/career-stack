# CareerStack

CareerStack is an Indeed-style job board MVP with a FastAPI backend, SQLite database, and React frontend. Job seekers can browse, search, filter, save, and apply to jobs. Employers can post jobs and view applications for their postings.

Authentication is intentionally mocked for the MVP. Job seeker actions assume `user_id=1`, and employer actions are unrestricted.

## Project Structure

```text
careerstack/
  backend/
    app/
      main.py
      database.py
      models.py
      schemas.py
      seed.py
      routes/
    requirements.txt
  frontend/
    package.json
    public/
    src/
  .gitignore
  README.md
```

## Backend Setup

```bash
cd backend
python -m venv .venv
```

On Windows:

```bash
.venv/Scripts/activate
```

On Mac/Linux:

```bash
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Seed the database:

```bash
python -m app.seed
```

Run the API:

```bash
uvicorn app.main:app --reload
```

The backend runs at `http://localhost:8000`.

## Frontend Setup

```bash
cd frontend
npm install
npm start
```

The frontend runs at `http://localhost:3000`.

## MVP Features

- Browse all job listings
- Search by title, description, company name, or location
- Filter by location, work mode, employment type, and salary range
- View job details and company context
- Save and unsave jobs as the demo job seeker
- Submit job applications
- Post new employer jobs
- Create companies
- View applications for a selected employer job
- Repeat-safe seed data with 2 users, 4 companies, and 20 realistic job listings

## API Summary

- `GET /jobs`
- `GET /jobs/{job_id}`
- `POST /jobs`
- `PUT /jobs/{job_id}`
- `DELETE /jobs/{job_id}`
- `POST /jobs/{job_id}/apply`
- `GET /employer/jobs/{job_id}/applications`
- `POST /jobs/{job_id}/save`
- `DELETE /jobs/{job_id}/save`
- `GET /saved-jobs`
- `GET /companies`
- `POST /companies`

## Notes

- SQLite database file: `backend/careerstack.db`
- Database tables are created automatically when the FastAPI app starts or when the seed script runs.
- This MVP is intentionally beginner-readable and avoids production auth, permissions, and deployment complexity.
