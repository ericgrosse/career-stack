from .database import Base, SessionLocal, engine
from .models import Company, Job, User


USERS = [
    {"email": "candidate@careerstack.dev", "password_hash": "demo-hash", "role": "job_seeker"},
    {"email": "employer@careerstack.dev", "password_hash": "demo-hash", "role": "employer"},
]

COMPANIES = [
    {
        "name": "Northstar Analytics",
        "description": "A data intelligence firm helping operations teams make faster planning decisions.",
        "website": "https://northstar.example.com",
        "location": "Toronto, ON",
    },
    {
        "name": "Monochrome Labs",
        "description": "A product studio building focused workflow software for growing teams.",
        "website": "https://monochromelabs.example.com",
        "location": "New York, NY",
    },
    {
        "name": "Harbor Health",
        "description": "A digital health company improving patient access and care coordination.",
        "website": "https://harborhealth.example.com",
        "location": "Boston, MA",
    },
    {
        "name": "SignalWorks",
        "description": "An infrastructure company building reliable communications tools for enterprises.",
        "website": "https://signalworks.example.com",
        "location": "Austin, TX",
    },
]

JOBS = [
    ("Northstar Analytics", "Data Analyst", "Turn messy operational data into dashboards, reports, and practical recommendations for client teams.", "Toronto, ON", "full_time", "hybrid", 72000, 92000),
    ("Northstar Analytics", "Senior Backend Engineer", "Build Python services, data pipelines, and internal APIs that power analytics workflows.", "Remote", "full_time", "remote", 130000, 165000),
    ("Northstar Analytics", "Customer Insights Associate", "Interview customers, synthesize product feedback, and partner with sales on account health.", "Toronto, ON", "full_time", "onsite", 62000, 78000),
    ("Northstar Analytics", "Business Intelligence Intern", "Support dashboard QA, documentation, and lightweight SQL analysis for the BI team.", "Toronto, ON", "internship", "hybrid", 24000, 32000),
    ("Northstar Analytics", "Product Operations Manager", "Improve launch processes, define metrics, and coordinate roadmap execution across product squads.", "Remote", "full_time", "remote", 105000, 132000),
    ("Monochrome Labs", "Frontend Developer", "Craft crisp React interfaces, improve component quality, and collaborate closely with design.", "New York, NY", "full_time", "hybrid", 105000, 138000),
    ("Monochrome Labs", "UX Researcher", "Plan research studies, run interviews, and translate findings into product direction.", "Remote", "contract", "remote", 85000, 118000),
    ("Monochrome Labs", "Growth Marketing Manager", "Own lifecycle campaigns, landing page experiments, and conversion reporting.", "New York, NY", "full_time", "onsite", 90000, 120000),
    ("Monochrome Labs", "QA Automation Engineer", "Create end-to-end test coverage and strengthen release confidence across web products.", "Remote", "full_time", "remote", 95000, 125000),
    ("Monochrome Labs", "Studio Project Coordinator", "Keep client delivery organized with schedules, notes, scope tracking, and clear handoffs.", "New York, NY", "part_time", "hybrid", 42000, 62000),
    ("Harbor Health", "Clinical Product Manager", "Lead patient-facing product work with clinicians, engineers, and compliance partners.", "Boston, MA", "full_time", "hybrid", 125000, 158000),
    ("Harbor Health", "Care Operations Specialist", "Coordinate patient onboarding, troubleshoot scheduling issues, and improve support playbooks.", "Boston, MA", "full_time", "onsite", 56000, 72000),
    ("Harbor Health", "Security Engineer", "Protect health data through cloud security reviews, monitoring, and incident response readiness.", "Remote", "full_time", "remote", 135000, 170000),
    ("Harbor Health", "Content Strategist", "Write patient education content and maintain a consistent voice across digital care journeys.", "Remote", "contract", "remote", 70000, 98000),
    ("Harbor Health", "Implementation Consultant", "Guide new clinic partners through configuration, training, and launch readiness.", "Boston, MA", "full_time", "hybrid", 88000, 112000),
    ("SignalWorks", "DevOps Engineer", "Operate deployment pipelines, observability tooling, and cloud infrastructure for critical systems.", "Austin, TX", "full_time", "hybrid", 120000, 155000),
    ("SignalWorks", "Technical Support Lead", "Coach support engineers, handle escalations, and turn recurring issues into product improvements.", "Austin, TX", "full_time", "onsite", 82000, 104000),
    ("SignalWorks", "Platform Engineer", "Build shared backend services, improve developer tooling, and reduce production friction.", "Remote", "full_time", "remote", 140000, 176000),
    ("SignalWorks", "Sales Development Representative", "Research accounts, qualify prospects, and create pipeline for the enterprise sales team.", "Austin, TX", "full_time", "onsite", 52000, 76000),
    ("SignalWorks", "Technical Writing Intern", "Create developer documentation, tutorials, and release notes with engineering guidance.", "Remote", "internship", "remote", 22000, 30000),
]


def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        for user in USERS:
            if not db.query(User).filter(User.email == user["email"]).first():
                db.add(User(**user))

        for company in COMPANIES:
            if not db.query(Company).filter(Company.name == company["name"]).first():
                db.add(Company(**company))

        db.commit()

        companies_by_name = {company.name: company for company in db.query(Company).all()}
        for company_name, title, description, location, employment_type, work_mode, salary_min, salary_max in JOBS:
            company = companies_by_name[company_name]
            existing = (
                db.query(Job)
                .filter(Job.company_id == company.id, Job.title == title, Job.location == location)
                .first()
            )
            if existing:
                continue
            db.add(
                Job(
                    company_id=company.id,
                    title=title,
                    description=description,
                    location=location,
                    employment_type=employment_type,
                    work_mode=work_mode,
                    salary_min=salary_min,
                    salary_max=salary_max,
                )
            )

        db.commit()
        print("Seed complete: demo users, companies, and jobs are ready.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
