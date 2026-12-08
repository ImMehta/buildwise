# Buildwise

Buildwise is a construction and interiors marketplace. Homeowners price a job from a city rate card, compare full-scope bids, and fund the work one stage at a time.

The homeowner app lives in `buildwise/`. See [buildwise/README.md](buildwise/README.md) for how to run it.

```bash
cd buildwise
npm install
npm run dev
```

The app serves at [http://127.0.0.1:43123](http://127.0.0.1:43123). The sign-in code is `482916` until SMS is connected.

## Also in this repo

`ai-architect` is a small Python command-line tool that reads a JSON sketch of a system and prints the pieces grouped by layer, with the dependencies between them.

Requires Python 3.11 or newer.

```bash
uv sync --extra dev
uv run ai-architect demo
uv run ai-architect show examples/bookstore.json
uv run ai-architect check examples/bookstore.json
uv run pytest
```

`examples/bookstore.json` is a complete sketch you can copy. Each component has a name, a layer, a one-line responsibility, and the names of the components it depends on. Layers, from top to bottom: `client`, `edge`, `application`, `domain`, `data`, `external`.

`show` prints the diagram when the file is valid. `check` only reports whether names, layers, and dependencies hold together. Both commands exit with status 1 when the sketch has problems, and status 2 when the file cannot be read.
