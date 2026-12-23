"""Add occupied bed counts and audited inventory workflows.

Revision ID: ef8c2a94210b
Revises: 4296ec3777ba
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "ef8c2a94210b"
down_revision: Union[str, Sequence[str], None] = "4296ec3777ba"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute(
        "ALTER TYPE health_center_type "
        "ADD VALUE IF NOT EXISTS 'MEDICAL_COLLEGE'"
    )
    op.add_column(
        "health_centers",
        sa.Column(
            "occupied_beds",
            sa.Integer(),
            nullable=False,
            server_default="0",
        ),
    )
    op.create_check_constraint(
        "ck_health_centers_occupied_beds_capacity",
        "health_centers",
        "occupied_beds >= 0 AND occupied_beds <= total_beds",
    )
    op.create_table(
        "stock_movements",
        sa.Column("inventory_id", sa.UUID(), nullable=False),
        sa.Column("movement_type", sa.String(length=20), nullable=False),
        sa.Column("quantity", sa.Integer(), nullable=False),
        sa.Column("actor", sa.String(length=100), nullable=False),
        sa.Column("notes", sa.String(length=500), nullable=True),
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("quantity > 0", name="ck_stock_movement_positive_quantity"),
        sa.ForeignKeyConstraint(
            ["inventory_id"], ["medicine_inventory.id"]
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "ix_stock_movements_inventory_id",
        "stock_movements",
        ["inventory_id"],
    )
    op.create_table(
        "redistribution_requests",
        sa.Column("donor_inventory_id", sa.UUID(), nullable=False),
        sa.Column("recipient_inventory_id", sa.UUID(), nullable=False),
        sa.Column("quantity", sa.Integer(), nullable=False),
        sa.Column("status", sa.String(length=20), nullable=False),
        sa.Column("requested_by", sa.String(length=100), nullable=False),
        sa.Column("decided_by", sa.String(length=100), nullable=True),
        sa.Column("decision_note", sa.String(length=500), nullable=True),
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint(
            "quantity > 0", name="ck_redistribution_positive_quantity"
        ),
        sa.CheckConstraint(
            "donor_inventory_id <> recipient_inventory_id",
            name="ck_redistribution_distinct_inventory",
        ),
        sa.ForeignKeyConstraint(
            ["donor_inventory_id"], ["medicine_inventory.id"]
        ),
        sa.ForeignKeyConstraint(
            ["recipient_inventory_id"], ["medicine_inventory.id"]
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "ix_redistribution_requests_donor_inventory_id",
        "redistribution_requests",
        ["donor_inventory_id"],
    )
    op.create_index(
        "ix_redistribution_requests_recipient_inventory_id",
        "redistribution_requests",
        ["recipient_inventory_id"],
    )


def downgrade() -> None:
    op.drop_index(
        "ix_redistribution_requests_recipient_inventory_id",
        table_name="redistribution_requests",
    )
    op.drop_index(
        "ix_redistribution_requests_donor_inventory_id",
        table_name="redistribution_requests",
    )
    op.drop_table("redistribution_requests")
    op.drop_index(
        "ix_stock_movements_inventory_id", table_name="stock_movements"
    )
    op.drop_table("stock_movements")
    op.drop_constraint(
        "ck_health_centers_occupied_beds_capacity",
        "health_centers",
        type_="check",
    )
    op.drop_column("health_centers", "occupied_beds")
