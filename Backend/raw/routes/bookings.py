from fastapi import APIRouter,HTTPException,status,Depends
from sqlalchemy.exc import IntegrityError
import models,schemas,oauth
from booking_rules import should_reopen_slot
from database import get_db
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timezone


router = APIRouter(
    tags=["Bookings"],
    prefix="/bookings"
)

@router.post("", response_model=schemas.AddBooking, status_code=status.HTTP_201_CREATED)
@router.post("/", response_model=schemas.AddBooking, status_code=status.HTTP_201_CREATED)
def create_bookings(booking:schemas.CreateBooking,db:Session = Depends(get_db),current_user:models.Users = Depends(oauth.get_current_user)):
    # does the slot exist?
    # Lock the slot while checking and changing its state. Cancelled booking rows
    # remain as history, so availability is represented by the slot status.
    slots = db.query(models.AvailabilitySlot).filter(
        models.AvailabilitySlot.id == booking.slot_id
    ).with_for_update().first()
    if not slots:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,detail="Not found")
    if slots.start_time <= datetime.now(timezone.utc):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Slot is in the past")
    # is it still opened?
    if slots.status != models.SlotStatus.open:
        
        raise HTTPException(status_code=status.HTTP_409_CONFLICT,detail="can not book")
    add_bookings = models.Bookings(
        slot_id=booking.slot_id,
        user_id=current_user.id
    )
    try:
        db.add(add_bookings)
        slots.status = models.SlotStatus.booked
        db.commit()
        db.refresh(add_bookings)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT,detail="Conflict")    
    return add_bookings


@router.get("", response_model=List[schemas.AddBooking])
@router.get("/", response_model=List[schemas.AddBooking])
def get_all_bookings(db:Session = Depends(get_db),current_user:models.Users = Depends(oauth.get_current_user)):
    # Keep cancelled rows as history. The response includes the related slot and
    # service through AddBooking.slot, so the UI can distinguish past history.
    return db.query(models.Bookings).filter(
        models.Bookings.user_id == current_user.id,
    ).order_by(models.Bookings.created_at.desc(), models.Bookings.id.desc()).all()


@router.get("/admin", response_model=List[schemas.AddBooking])
def get_all_bookings_for_admin(
    db: Session = Depends(get_db),
    current_user: models.Users = Depends(oauth.get_current_admin),
):
    return db.query(models.Bookings).order_by(models.Bookings.created_at.desc()).all()



@router.get("/{id}",response_model=schemas.AddBooking)
def get_unique_booking(id:int,db:Session = Depends(get_db),current_user:models.Users = Depends(oauth.get_current_user)):
    bookings = db.query(models.Bookings).filter(
        models.Bookings.user_id == current_user.id,
        models.Bookings.id == id
    ).first()
    if not bookings:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,detail="Not Found")
    return bookings



@router.delete("/{id}",status_code=status.HTTP_204_NO_CONTENT)
def delete_booking(id:int,db:Session = Depends(get_db),current_user:models.Users = Depends(oauth.get_current_user)):
    del_bookings = db.query(models.Bookings).filter(
        models.Bookings.user_id == current_user.id,
        models.Bookings.id == id
    ).with_for_update().first()
    if not del_bookings:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,detail="Not Found")

    if del_bookings.status != models.BookingStatus.confirmed:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Booking is already cancelled")

    slot = db.query(models.AvailabilitySlot).filter(
        models.AvailabilitySlot.id == del_bookings.slot_id
    ).with_for_update().first()
    if not slot:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Booking slot no longer exists")

    newer_confirmed_booking = db.query(models.Bookings).filter(
        models.Bookings.slot_id == slot.id,
        models.Bookings.status == models.BookingStatus.confirmed,
        models.Bookings.id != del_bookings.id,
        models.Bookings.id > del_bookings.id,
    ).order_by(models.Bookings.id.desc()).with_for_update().first()
    del_bookings.status = models.BookingStatus.cancelled   
    if should_reopen_slot(slot.status, newer_confirmed_booking is not None):
        slot.status = models.SlotStatus.open
    db.commit()
    return
