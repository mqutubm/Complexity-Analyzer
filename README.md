# AlienX · Algorithm Complexity Analyzer

Paste a code snippet to get a breakdown of its loops, recursion, and estimated time and space complexity. AlienX includes a Flask web interface, a command-line interface, and a desktop interface.

The analyzer uses a Python syntax tree for Python and pattern matching for C, C++, Java, JavaScript, and pseudocode. Its estimates are best used as a starting point for checking the complexity of a program by hand.

## Run locally

From the repository root, create and activate a Python 3.11 or newer virtual environment, then install the dependencies.

```sh
python -m venv .venv
python -m pip install -r complexity_analyzer/requirements.txt
```

| Interface | Command |
| --- | --- |
| Web | `python app.py`, then open `http://127.0.0.1:5000` |
| Terminal | `python complexity_analyzer/main.py` |
| Desktop | `python complexity_analyzer/app_gui.py` |

## Try an example

Choose **Bubble Sort** from the web interface’s built-in examples, or paste this snippet and select Python.

```python
for i in range(n):
    for j in range(n):
        pass
```

The nested loops have **O(n²)** worst-case time and **O(1)** auxiliary space. Open the breakdown to see how the loop nesting contributes to the estimate.

The [analyzer documentation](complexity_analyzer/README.md) covers terminal commands, recognized patterns, and the analysis pipeline.
