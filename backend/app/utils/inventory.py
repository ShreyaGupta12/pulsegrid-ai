from datetime import date

from app.core.enums import InventoryStatus


def calculate_inventory_status(
    current_stock: int,
    reorder_level: int,
    expiry_date: date | None,
) -> InventoryStatus:
    """
    Automatically determine inventory status.
    """

    today = date.today()

    if expiry_date and expiry_date < today:
        return InventoryStatus.EXPIRED

    if current_stock <= 0:
        return InventoryStatus.OUT_OF_STOCK

    if current_stock <= reorder_level:
        return InventoryStatus.LOW

    return InventoryStatus.NORMAL
