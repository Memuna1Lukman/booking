from fastapi import APIRouter,HTTPException,status,Depends
from sqlalchemy.exc import IntegrityError
import models,schemas,oauth
from database import get_db
from sqlalchemy.orm import Session
from typing import List
from datetime import date,datetime,time,timezone
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError
from fastapi import Query


router = APIRouter(
    tags=["Slots"],
    prefix="/slots"
)

@router.post("", response_model=schemas.AddSlots, status_code=status.HTTP_201_CREATED)
def create_slots(slot:schemas.CreateSlots,db:Session = Depends(get_db),current_user:models.Users = Depends(oauth.get_current_admin)):
    # confirm the referenced service actually exists
    service = db.query(models.Services).filter(models.Services.id == slot.service_id).first()
    if not service:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Service not found")
    slot_dict = slot.model_dump()
    start_time = slot_dict["start_time"]
    end_time = slot_dict["end_time"]
    now = datetime.now(timezone.utc)

    if start_time.tzinfo is None or end_time.tzinfo is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Slot times must include a timezone",
        )
    if start_time >= end_time:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="End time must be after start time")
    if start_time <= now:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Slot must start in the future")

    overlapping_slot = db.query(models.AvailabilitySlot).filter(
        models.AvailabilitySlot.start_time < end_time,
        models.AvailabilitySlot.end_time > start_time,
    ).first()
    if overlapping_slot:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Slot overlaps an existing slot")

    add_slots = models.AvailabilitySlot(**slot_dict)
    try:
        db.add(add_slots)
        db.commit()
        db.refresh(add_slots)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Could not create slot")
    return add_slots


@router.get("", response_model=List[schemas.AddSlots])
def get_slots(
    db: Session = Depends(get_db),
    date_filter: date | None = None,
    service_id: int | None = None,
    timezone_name: str = Query("UTC", alias="timezone"),
):
    # only get all the slots that are still open
    query = db.query(models.AvailabilitySlot).filter(
        models.AvailabilitySlot.status == models.SlotStatus.open,
        models.AvailabilitySlot.start_time > datetime.now(timezone.utc),
    )
    if date_filter is not None:
        try:
            requested_zone = ZoneInfo(timezone_name)
        except ZoneInfoNotFoundError:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid timezone")
        start_of_day = datetime.combine(date_filter, time.min, tzinfo=requested_zone).astimezone(timezone.utc)
        end_of_day = datetime.combine(date_filter, time.max, tzinfo=requested_zone).astimezone(timezone.utc)
        query = query.filter(
            models.AvailabilitySlot.start_time>=start_of_day,
            models.AvailabilitySlot.start_time <= end_of_day,
        )
    if service_id is not None:
        query = query.filter(models.AvailabilitySlot.service_id == service_id)
    query_slots = query.all()
    return query_slots   
 
  


@router.get("/{id}",response_model=schemas.AddSlots)
def get_specific_slot(id:int,db:Session = Depends(get_db)):
    # check whether id exist
    slot = db.query(models.AvailabilitySlot).filter(models.AvailabilitySlot.id == id).first()
    if not slot:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,detail="Slot Not Found")
    return slot


@router.patch("/{id}", response_model=schemas.AddSlots)
def update_slot(
    id: int,
    slot_update: schemas.UpdateSlots,
    db: Session = Depends(get_db),
    current_user: models.Users = Depends(oauth.get_current_admin),
):
    slot = db.query(models.AvailabilitySlot).filter(models.AvailabilitySlot.id == id).first()
    if not slot:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Slot Not Found")

    if db.query(models.Bookings).filter(
        models.Bookings.slot_id == id,
        models.Bookings.status == models.BookingStatus.confirmed,
    ).first():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Cannot edit a slot with a confirmed booking")

    values = slot_update.model_dump(exclude_unset=True)
    service_id = values.get("service_id", slot.service_id)
    start_time = values.get("start_time", slot.start_time)
    end_time = values.get("end_time", slot.end_time)
    if start_time.tzinfo is None or end_time.tzinfo is None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Slot times must include a timezone")
    if start_time >= end_time:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="End time must be after start time")
    if start_time <= datetime.now(timezone.utc):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Slot must start in the future")
    if not db.query(models.Services).filter(models.Services.id == service_id).first():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Service not found")
    overlap = db.query(models.AvailabilitySlot).filter(
        models.AvailabilitySlot.id != id,
        models.AvailabilitySlot.start_time < end_time,
        models.AvailabilitySlot.end_time > start_time,
    ).first()
    if overlap:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Slot overlaps an existing slot")
    for field, value in values.items():
        setattr(slot, field, value)
    db.commit()
    db.refresh(slot)
    return slot


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_slot(
    id: int,
    db: Session = Depends(get_db),
    current_user: models.Users = Depends(oauth.get_current_admin),
):
    slot = db.query(models.AvailabilitySlot).filter(models.AvailabilitySlot.id == id).first()
    if not slot:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Slot Not Found")
    if db.query(models.Bookings).filter(models.Bookings.slot_id == id).first():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Cannot delete a slot with booking history")
    db.delete(slot)
    db.commit()
    return
