# Doubts

### 1\. `__init__.py`

It marks the parent folder as a regular Python package.

For example:

```text
src/
└── backend/
    ├── __init__.py
    ├── main.py
    ├── database.py
    └── init_db.py
```

Here, `backend` is the package.

### 2\. The command

```bash
uv run python -m backend.init_db
```


* `uv run` → Runs the command using your project's Python environment.

* `python` → Invokes Python.

* `-m` → Executes a module by its importable name.

* `backend.init_db` → Finds `init_db.py` inside the `backend` package and executes it.

And yes, you run this from the outer `backend` project directory.

One important distinction: `init_db.py` is a module inside the backend package, not a separate package itself.


one-to-many relationship:
foreign key