import unittest

import test_setup  # noqa: F401

from raw.booking_rules import should_reopen_slot


class BookingCancellationRulesTest(unittest.TestCase):
    def test_confirmed_owner_reopens_booked_slot(self):
        self.assertTrue(should_reopen_slot("booked", False))

    def test_old_booking_does_not_reopen_slot_owned_by_new_booking(self):
        self.assertFalse(should_reopen_slot("booked", True))

    def test_non_booked_slot_is_not_reopened(self):
        self.assertFalse(should_reopen_slot("open", False))


if __name__ == "__main__":
    unittest.main()
