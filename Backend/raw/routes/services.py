from fastapi import APIRouter,HTTPException,status,Depends
from sqlalchemy.exc import IntegrityError
import models,schemas,oauth
from database import get_db
from sqlalchemy.orm import Session
from typing import List


router = APIRouter(
    tags=["Services"],
    prefix="/services"
)


@router.post("", response_model=schemas.AddServices, status_code=status.HTTP_201_CREATED)
def created_services(service:schemas.PostServices,db:Session = Depends(get_db),current_user:models.Users = Depends(oauth.get_current_admin)):
    services_dict = service.model_dump()
    add_services = models.Services(**services_dict)
    try:
        db.add(add_services)
        db.commit()
        db.refresh(add_services)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT,detail="there is a conflict")
    return add_services    


@router.get("", response_model=List[schemas.AddServices])
@router.get("/", response_model=List[schemas.AddServices])
def get_services(db:Session = Depends(get_db)):
    # check services exist that is does the user have any services

    services = db.query(models.Services).all()
    return services

@router.get("/{id}",response_model=schemas.AddServices)
def get_unique_service(id:int,db:Session = Depends(get_db)):
    # check whether the service with that id exist
    service = db.query(models.Services).filter(models.Services.id == id).first()
    if not service:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,detail="Service Not Found")
    return service


@router.patch("/{id}", response_model=schemas.AddServices)
def update_service(
    id: int,
    service_update: schemas.UpdateService,
    db: Session = Depends(get_db),
    current_user: models.Users = Depends(oauth.get_current_admin),
):
    service = db.query(models.Services).filter(models.Services.id == id).first()
    if not service:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Service not found")
    has_confirmed_booking = db.query(models.Bookings).join(
        models.AvailabilitySlot,
        models.Bookings.slot_id == models.AvailabilitySlot.id,
    ).filter(
        models.AvailabilitySlot.service_id == id,
        models.Bookings.status == models.BookingStatus.confirmed,
    ).first()
    if has_confirmed_booking:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Cannot edit a service with confirmed bookings")
    for field, value in service_update.model_dump(exclude_unset=True).items():
        setattr(service, field, value)
    try:
        db.commit()
        db.refresh(service)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Could not update service")
    return service


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_service(
    id: int,
    db: Session = Depends(get_db),
    current_user: models.Users = Depends(oauth.get_current_admin),
):
    service = db.query(models.Services).filter(models.Services.id == id).first()
    if not service:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Service not found")
    if db.query(models.AvailabilitySlot).filter(models.AvailabilitySlot.service_id == id).first():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Delete the service's slots first")
    db.delete(service)
    db.commit()
    return
