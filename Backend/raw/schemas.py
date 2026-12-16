from pydantic import BaseModel,EmailStr,ConfigDict,Field
from typing import Optional
from datetime import datetime
from decimal import Decimal
from models import SlotStatus,BookingStatus

class TokenData(BaseModel):
    id: Optional[int]= None


# =====================USER SCHEMAS=====================
class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str = Field(min_length=6)


class UserOut(BaseModel):
    id: int
    username: str
    email: EmailStr
    is_admin: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


#=====================  Services Schema======================
class PostServices(BaseModel):
    name: str
    duration_minutes: int = Field(gt=0)
    price: Decimal = Field(default=Decimal("0.00"), ge=0)


class UpdateService(BaseModel):
    name: Optional[str] = None
    duration_minutes: Optional[int] = Field(default=None, gt=0)
    price: Optional[Decimal] = Field(default=None, ge=0)


class AddServices(BaseModel):
    id: Optional[int]= None
    name: str
    duration_minutes: int
    price: Decimal
    created_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True) 


# =====================SLOTS SCHEMAS====================

class CreateSlots(BaseModel):
    service_id : int
    start_time: datetime
    end_time: datetime


class UpdateSlots(BaseModel):
    service_id: Optional[int] = None
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    status: Optional[SlotStatus] = None

class AddSlots(BaseModel):
    id: Optional[int]= None
    service_id : int
    start_time: datetime
    end_time: datetime
    status : SlotStatus    
    created_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True) 



class BookingSlotOut(BaseModel):
    id: int
    service_id: int
    start_time: datetime
    end_time: datetime
    status: SlotStatus
    service: AddServices

    model_config = ConfigDict(from_attributes=True)


#===============BOOKING SCHEMAS==============
class CreateBooking(BaseModel):
    slot_id :int
    
    

class AddBooking(BaseModel):
    id: Optional[int]= None
    slot_id :int
    user_id:int
    status: BookingStatus  
    created_at: Optional[datetime] = None
    slot: BookingSlotOut
    model_config = ConfigDict(from_attributes=True) 

 
