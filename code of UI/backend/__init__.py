import sys
from pathlib import Path

# Ensure backend directory and vendor directory are in sys.path
backend_dir = Path(__file__).resolve().parent
vendor_dir = backend_dir / "vendor"

if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

if vendor_dir.exists() and str(vendor_dir) not in sys.path:
    sys.path.insert(0, str(vendor_dir))
