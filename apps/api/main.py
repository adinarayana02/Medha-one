"""Vercel FastAPI service entrypoint."""

import sys
import traceback
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

try:
    from src.main import app, create_app
except Exception:
    traceback.print_exc()
    raise

__all__ = ["app", "create_app"]
