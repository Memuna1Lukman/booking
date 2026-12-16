"""allow cancelled slots to be booked again

Revision ID: c8d4e5f6a7b8
Revises: b7f2e3c4d5a6
"""
from typing import Sequence, Union

from alembic import op


revision: str = "c8d4e5f6a7b8"
down_revision: Union[str, Sequence[str], None] = "b7f2e3c4d5a6"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.drop_constraint("bookings_slot_id_key", "bookings", type_="unique")


def downgrade() -> None:
    op.create_unique_constraint("bookings_slot_id_key", "bookings", ["slot_id"])
