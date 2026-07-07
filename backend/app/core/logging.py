"""
Centralized logging configuration for PulseGrid AI.
"""

import sys
from pathlib import Path

from loguru import logger

from app.core.config import settings

# -----------------------------------------------------------------------------
# Log Directory
# -----------------------------------------------------------------------------

LOG_DIR = Path("logs")
LOG_DIR.mkdir(exist_ok=True)

# -----------------------------------------------------------------------------
# Remove default logger
# -----------------------------------------------------------------------------

logger.remove()

# -----------------------------------------------------------------------------
# Console Logger
# -----------------------------------------------------------------------------

logger.add(
    sys.stdout,
    level=settings.log_level,
    colorize=True,
    enqueue=True,
    backtrace=True,
    diagnose=True,
    format=(
        "<green>{time:YYYY-MM-DD HH:mm:ss}</green> | "
        "<level>{level: <8}</level> | "
        "<cyan>{name}</cyan>:<cyan>{function}</cyan>:<cyan>{line}</cyan> | "
        "<level>{message}</level>"
    ),
)

# -----------------------------------------------------------------------------
# File Logger
# -----------------------------------------------------------------------------

logger.add(
    LOG_DIR / "pulsegrid.log",
    level=settings.log_level,
    rotation="10 MB",
    retention="30 days",
    compression="zip",
    enqueue=True,
    backtrace=True,
    diagnose=True,
    format=(
        "{time:YYYY-MM-DD HH:mm:ss} | "
        "{level} | "
        "{name}:{function}:{line} | "
        "{message}"
    ),
)

__all__ = ["logger"]
