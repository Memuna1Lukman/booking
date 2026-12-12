"""add service price

Revision ID: b7f2e3c4d5a6
Revises: a202b61a84ff
Create Date: 2026-12-10

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "b7f2e3c4d5a6"
down_revision: Union[str, Sequence[str], None] = "a202b61a84ff"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "services",
        sa.Column("price", sa.Numeric(10, 2), nullable=False, server_default="0"),
    )


def downgrade() -> None:
    op.drop_column("services", "price")
