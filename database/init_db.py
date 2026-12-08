"""
Standalone SQLite Initialization Script
-------------------------------------
Creates `database/flood_intelligence.db` from `database/schema.sql` and seeds
it with the sample monitored zones, ML predictions, and demonstration alerts.
"""

import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from backend.database import seed_database


if __name__ == "__main__":
    seed_database(force_reset=True)
    print("SQLite database initialized and seeded at database/flood_intelligence.db")
