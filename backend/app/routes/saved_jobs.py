from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from .. import models, schemas
from ..database import get_db

router = APIRouter(tags=["saved jobs"])
DEMO_JOB_SEEKER_ID = 1


@router.post("/jobs/{job_id}/save", response_model=schemas.SavedJob, status_code=status.HTTP_201_CREATED)
def save_job(job_id: int, db: Session = Depends(get_db)):
    job = db.query(models.Job).filter(models.Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")

    existing = (
        db.query(models.SavedJob)
        .options(joinedload(models.SavedJob.job).joinedload(models.Job.company))
        .filter(models.SavedJob.user_id == DEMO_JOB_SEEKER_ID, models.SavedJob.job_id == job_id)
        .first()
    )
    if existing:
        return existing

    saved = models.SavedJob(user_id=DEMO_JOB_SEEKER_ID, job_id=job_id)
    db.add(saved)
    db.commit()
    db.refresh(saved)
    return (
        db.query(models.SavedJob)
        .options(joinedload(models.SavedJob.job).joinedload(models.Job.company))
        .filter(models.SavedJob.id == saved.id)
        .first()
    )


@router.delete("/jobs/{job_id}/save", status_code=status.HTTP_204_NO_CONTENT)
def unsave_job(job_id: int, db: Session = Depends(get_db)):
    saved = (
        db.query(models.SavedJob)
        .filter(models.SavedJob.user_id == DEMO_JOB_SEEKER_ID, models.SavedJob.job_id == job_id)
        .first()
    )
    if not saved:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Saved job not found")

    db.delete(saved)
    db.commit()
    return None


@router.get("/saved-jobs", response_model=list[schemas.SavedJob])
def list_saved_jobs(db: Session = Depends(get_db)):
    return (
        db.query(models.SavedJob)
        .options(joinedload(models.SavedJob.job).joinedload(models.Job.company))
        .filter(models.SavedJob.user_id == DEMO_JOB_SEEKER_ID)
        .order_by(models.SavedJob.created_at.desc())
        .all()
    )

