# AI Architect

A small Python command-line tool that reads a JSON sketch of a system and prints the pieces grouped by layer, with the dependencies between them.

## Run

Requires Python 3.11 or newer.

With [uv](https://docs.astral.sh/uv/):

```bash
uv sync --extra dev
uv run ai-architect demo
uv run ai-architect show examples/bookstore.json
uv run ai-architect check examples/bookstore.json
uv run pytest
```

On Windows, from `D:\AI-Architect`, the same commands work in PowerShell. Without uv:

```powershell
python -m venv .venv
.venv\Scripts\python -m pip install -e ".[dev]"
.venv\Scripts\ai-architect demo
.venv\Scripts\pytest
```

## Architecture file

`examples/bookstore.json` is a complete sketch you can copy. Each component has a name, a layer, a one-line responsibility, and the names of the components it depends on.

```json
{
  "name": "Bookstore",
  "summary": "A small shop that lists books and takes orders.",
  "components": [
    {
      "name": "Storefront",
      "layer": "client",
      "responsibility": "Browse the catalog and place an order.",
      "depends_on": ["Shop API"]
    }
  ]
}
```

Layers, from top to bottom: `client`, `edge`, `application`, `domain`, `data`, `external`.

`show` prints the diagram when the file is valid. `check` only reports whether names, layers, and dependencies hold together. Both commands exit with status 1 when the sketch has problems, and status 2 when the file cannot be read.
