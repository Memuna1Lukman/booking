"""allow cancelled slots to be booked again

Revision ID: c8d4e5f6a7b8
Revises: b7f2e3c4d5a6
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "c8d4e5f6a7b8"
down_revision: Union[str, Sequence[str], None] = "b7f2e3c4d5a6"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.drop_constraint("bookings_slot_id_key", "bookings", type_="unique")


def downgrade() -> None:
    """Restore the old constraint only when the data can support it.

    Cancelled history can contain multiple rows for one slot after this
    migration. Deleting that history during downgrade would be unsafe, so the
    downgrade stops with a useful error instead of silently destroying data.
    """
    connection = op.get_bind()
    duplicate = connection.execute(sa.text(
        """
        SELECT slot_id
        FROM bookings
        GROUP BY slot_id
        HAVING COUNT(*) > 1
        LIMIT 1
        """
    )).first()
    if duplicate:
        raise RuntimeError(
            "Cannot downgrade c8d4e5f6a7b8 safely: bookings contains multiple "
            "rows for one slot. Archive/remove duplicate booking history only "
            "after a verified backup, then retry the downgrade."
        )
    op.create_unique_constraint("bookings_slot_id_key", "bookings", ["slot_id"])
