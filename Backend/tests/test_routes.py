import sys
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path

import test_setup  # noqa: F401, E402


BACKEND_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND_DIR / "raw"))

import models  # noqa: E402
import oauth  # noqa: E402
import schemas  # noqa: E402
from fastapi import HTTPException  # noqa: E402
from routes import bookings, slots  # noqa: E402


class QueryStub:
    def __init__(self, first_value=None, all_value=None):
        self.first_value = first_value
        self.all_value = all_value or []

    def filter(self, *args):
        return self

    def join(self, *args):
        return self

    def order_by(self, *args):
        return self

    def with_for_update(self):
        return self

    def first(self):
        return self.first_value

    def all(self):
        return self.all_value


class DbStub:
    def __init__(self, *queries):
        self.queries = list(queries)
        self.added = []
        self.commits = 0

    def query(self, model):
        return self.queries.pop(0)

    def add(self, value):
        self.added.append(value)

    def commit(self):
        self.commits += 1

    def refresh(self, value):
        return value

    def rollback(self):
        return None


def future_time(hours=2):
    return datetime.now(timezone.utc) + timedelta(hours=hours)


class BookingRouteTests(unittest.TestCase):
    def setUp(self):
        self.user = models.Users(id=7, is_admin=False)
        self.other_user = models.Users(id=8, is_admin=False)

    def test_cancel_confirmed_booking_reopens_owned_slot(self):
        booking = models.Bookings(id=1, slot_id=3, user_id=7, status=models.BookingStatus.confirmed)
        slot = models.AvailabilitySlot(id=3, status=models.SlotStatus.booked)
        db = DbStub(QueryStub(booking), QueryStub(slot), QueryStub(None))

        bookings.delete_booking(1, db, self.user)

        self.assertEqual(booking.status, models.BookingStatus.cancelled)
        self.assertEqual(slot.status, models.SlotStatus.open)
        self.assertEqual(db.commits, 1)

    def test_cancel_does_not_reopen_when_newer_booking_exists(self):
        booking = models.Bookings(id=1, slot_id=3, user_id=7, status=models.BookingStatus.confirmed)
        newer = models.Bookings(id=2, slot_id=3, user_id=8, status=models.BookingStatus.confirmed)
        slot = models.AvailabilitySlot(id=3, status=models.SlotStatus.booked)
        db = DbStub(QueryStub(booking), QueryStub(slot), QueryStub(newer))

        bookings.delete_booking(1, db, self.user)

        self.assertEqual(booking.status, models.BookingStatus.cancelled)
        self.assertEqual(slot.status, models.SlotStatus.booked)

    def test_double_cancellation_is_rejected(self):
        booking = models.Bookings(id=1, slot_id=3, user_id=7, status=models.BookingStatus.cancelled)
        db = DbStub(QueryStub(booking))

        with self.assertRaisesRegex(HTTPException, "already cancelled"):
            bookings.delete_booking(1, db, self.user)

        self.assertEqual(db.commits, 0)

    def test_other_users_booking_is_not_cancellable(self):
        db = DbStub(QueryStub(None))

        with self.assertRaises(HTTPException) as error:
            bookings.delete_booking(1, db, self.user)

        self.assertEqual(error.exception.status_code, 404)

    def test_cancelled_slot_can_be_rebooked_after_cancellation(self):
        slot = models.AvailabilitySlot(id=3, start_time=future_time(), status=models.SlotStatus.open)
        db = DbStub(QueryStub(slot))

        created = bookings.create_bookings(schemas.CreateBooking(slot_id=3), db, self.other_user)

        self.assertEqual(created.slot_id, 3)
        self.assertEqual(created.user_id, 8)
        self.assertEqual(slot.status, models.SlotStatus.booked)


class AuthenticationAndSlotTests(unittest.TestCase):
    def test_missing_cookie_is_rejected(self):
        with self.assertRaisesRegex(HTTPException, "Could not validate credentials"):
            oauth.get_current_user(None, DbStub())

    def test_non_admin_is_rejected(self):
        with self.assertRaisesRegex(HTTPException, "Admins Only"):
            oauth.get_current_admin(DbStub(), models.Users(id=5, is_admin=False))

    def test_past_slot_is_rejected(self):
        service = models.Services(id=2)
        db = DbStub(QueryStub(service))
        payload = schemas.CreateSlots(
            service_id=2,
            start_time=datetime.now(timezone.utc) - timedelta(hours=1),
            end_time=datetime.now(timezone.utc) - timedelta(minutes=30),
        )

        with self.assertRaisesRegex(HTTPException, "future"):
            slots.create_slots(payload, db, models.Users(id=1, is_admin=True))

    def test_overlapping_slot_is_rejected(self):
        service = models.Services(id=2)
        existing = models.AvailabilitySlot(id=10)
        db = DbStub(QueryStub(service), QueryStub(existing))
        payload = schemas.CreateSlots(
            service_id=2,
            start_time=future_time(),
            end_time=future_time(3),
        )

        with self.assertRaisesRegex(HTTPException, "overlaps"):
            slots.create_slots(payload, db, models.Users(id=1, is_admin=True))


if __name__ == "__main__":
    unittest.main()
