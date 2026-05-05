from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from .. import models, schemas
from ..database import get_db

router = APIRouter(tags=["jobs"])


def get_job_or_404(db: Session, job_id: int):
    job = (
        db.query(models.Job)
        .options(joinedload(models.Job.company))
        .filter(models.Job.id == job_id)
        .first()
    )
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
    return job


@router.get("/jobs", response_model=list[schemas.Job])
def list_jobs(
    search: Optional[str] = None,
    location: Optional[str] = None,
    employment_type: Optional[str] = None,
    work_mode: Optional[str] = None,
    min_salary: Optional[float] = Query(default=None, ge=0),
    max_salary: Optional[float] = Query(default=None, ge=0),
    db: Session = Depends(get_db),
):
    query = db.query(models.Job).join(models.Company).options(joinedload(models.Job.company))

    if search:
        term = f"%{search}%"
        query = query.filter(
            or_(
                models.Job.title.ilike(term),
                models.Job.description.ilike(term),
                models.Company.name.ilike(term),
                models.Job.location.ilike(term),
            )
        )
    if location:
        query = query.filter(models.Job.location.ilike(f"%{location}%"))
    if employment_type:
        query = query.filter(models.Job.employment_type == employment_type)
    if work_mode:
        query = query.filter(models.Job.work_mode == work_mode)
    if min_salary is not None:
        query = query.filter(models.Job.salary_max >= min_salary)
    if max_salary is not None:
        query = query.filter(models.Job.salary_min <= max_salary)

    return query.order_by(models.Job.created_at.desc()).all()


@router.get("/jobs/{job_id}", response_model=schemas.Job)
def read_job(job_id: int, db: Session = Depends(get_db)):
    return get_job_or_404(db, job_id)


@router.post("/jobs", response_model=schemas.Job, status_code=status.HTTP_201_CREATED)
def create_job(job: schemas.JobCreate, db: Session = Depends(get_db)):
    company = db.query(models.Company).filter(models.Company.id == job.company_id).first()
    if not company:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Company not found")

    db_job = models.Job(**job.model_dump())
    db.add(db_job)
    db.commit()
    db.refresh(db_job)
    return get_job_or_404(db, db_job.id)


@router.put("/jobs/{job_id}", response_model=schemas.Job)
def update_job(job_id: int, payload: schemas.JobUpdate, db: Session = Depends(get_db)):
    db_job = get_job_or_404(db, job_id)
    updates = payload.model_dump(exclude_unset=True)

    if "company_id" in updates:
        company = db.query(models.Company).filter(models.Company.id == updates["company_id"]).first()
        if not company:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Company not found")

    for key, value in updates.items():
        setattr(db_job, key, value)

    db.commit()
    db.refresh(db_job)
    return get_job_or_404(db, job_id)


@router.delete("/jobs/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_job(job_id: int, db: Session = Depends(get_db)):
    db_job = get_job_or_404(db, job_id)
    db.delete(db_job)
    db.commit()
    return None

