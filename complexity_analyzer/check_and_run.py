#!/usr/bin/env python3
import sys
import subprocess

# 1. Check Python version
print("=" * 60)
print("Step 1: Python Version")
print("=" * 60)
print(f"Python {sys.version}")
print()

# 2. Check Flask
print("=" * 60)
print("Step 2: Checking Flask Installation")
print("=" * 60)
try:
    import flask
    print(f"Flask {flask.__version__} is installed")
except ImportError:
    print("Flask not installed. Installing requirements...")
    subprocess.check_call([sys.executable, "-m", "pip", "install", "-q", "-r", "requirements.txt"])
    import flask
    print(f"Flask {flask.__version__} installed successfully")
print()

# 3. Start the server
print("=" * 60)
print("Step 3: Starting Flask Server")
print("=" * 60)
print("Server running on http://127.0.0.1:5000")
print("Press Ctrl+C to stop\n")

# Import and run
from gui.server import app
app.run(debug=True, port=5000, use_reloader=False, host='127.0.0.1')
