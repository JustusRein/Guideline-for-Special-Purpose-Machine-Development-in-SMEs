#!/usr/bin/env sh
# Start System-Kanban (Linux/macOS). Creates a virtual environment on the first start.
cd "$(dirname "$0")" || exit 1
if [ ! -d .venv ]; then
  python3 -m venv .venv || exit 1
  .venv/bin/pip install --quiet -r requirements.txt || exit 1
fi
exec .venv/bin/python run.py "$@"
