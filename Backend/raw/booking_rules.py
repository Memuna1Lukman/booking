def should_reopen_slot(slot_status, has_other_confirmed_booking):
    """A cancelled booking may reopen a slot only when it still owns it."""
    status_value = getattr(slot_status, "value", slot_status)
    return status_value == "booked" and not has_other_confirmed_booking
