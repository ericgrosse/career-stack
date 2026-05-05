from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db

router = APIRouter(tags=["applications"])
DEMO_JOB_SEEKER_ID = 1


@router.post("/jobs/{job_id}/apply", response_model=schemas.Application, status_code=status.HTTP_201_CREATED)
def apply_to_job(job_id: int, application: schemas.ApplicationCreate, db: Session = Depends(get_db)):
    job = db.query(models.Job).filter(models.Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")

    db_application = models.Application(
        job_id=job_id,
        user_id=DEMO_JOB_SEEKER_ID,
        status="submitted",
        **application.model_dump(),
    )
    db.add(db_application)
    db.commit()
    db.refresh(db_application)
    return db_application


@router.get("/employer/jobs/{job_id}/applications", response_model=list[schemas.Application])
def list_applications(job_id: int, db: Session = Depends(get_db)):
    job = db.query(models.Job).filter(models.Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")

    return (
        db.query(models.Application)
        .filter(models.Application.job_id == job_id)
        .order_by(models.Application.created_at.desc())
        .all()
    )

