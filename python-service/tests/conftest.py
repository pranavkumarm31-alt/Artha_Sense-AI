import sys
from pathlib import Path

python_service_dir = Path(__file__).resolve().parent.parent
if str(python_service_dir) not in sys.path:
    sys.path.insert(0, str(python_service_dir))
