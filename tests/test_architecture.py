import json
from importlib.resources import files
from pathlib import Path

import pytest

from ai_architect.cli import main
from ai_architect.model import load_json, validate
from ai_architect.render import render

EXAMPLE = Path("examples/bookstore.json")


def test_bookstore_diagram_groups_layers_and_dependencies() -> None:
    architecture = load_json(EXAMPLE.read_text(encoding="utf-8"), source=str(EXAMPLE))
    assert validate(architecture) == []
    assert render(architecture) == (
        "Bookstore\n"
        "A small shop that lists books and takes orders.\n"
        "\n"
        "[client]\n"
        "  Storefront\n"
        "    Browse the catalog and place an order.\n"
        "    -> Shop API\n"
        "\n"
        "[application]\n"
        "  Shop API\n"
        "    Catalog, cart, and checkout.\n"
        "    -> Catalog\n"
        "    -> Orders\n"
        "    -> Payments\n"
        "\n"
        "[data]\n"
        "  Catalog\n"
        "    Book titles, prices, and stock.\n"
        "\n"
        "  Orders\n"
        "    Placed orders and their status.\n"
        "\n"
        "[external]\n"
        "  Payments\n"
        "    Card charges handled by a payment provider.\n"
    )


def test_packaged_demo_matches_the_example_file() -> None:
    packaged = files("ai_architect").joinpath("data/bookstore.json").read_text(encoding="utf-8")
    assert json.loads(packaged) == json.loads(EXAMPLE.read_text(encoding="utf-8"))


def test_unknown_dependency_and_cycle_are_reported() -> None:
    architecture = load_json(
        json.dumps(
            {
                "name": "Loop",
                "summary": "Two services that call each other.",
                "components": [
                    {
                        "name": "Billing",
                        "layer": "application",
                        "responsibility": "Invoices.",
                        "depends_on": ["Ledger", "Missing"],
                    },
                    {
                        "name": "Ledger",
                        "layer": "data",
                        "responsibility": "Balances.",
                        "depends_on": ["Billing"],
                    },
                ],
            }
        )
    )
    issues = validate(architecture)
    assert any("Missing" in issue for issue in issues)
    assert any(issue.startswith("Dependency cycle:") for issue in issues)


def test_show_rejects_an_invalid_file(tmp_path: Path, capsys: pytest.CaptureFixture[str]) -> None:
    path = tmp_path / "bad.json"
    path.write_text(
        json.dumps(
            {
                "name": "Draft",
                "summary": "Not ready.",
                "components": [
                    {
                        "name": "Web",
                        "layer": "browser",
                        "responsibility": "Pages.",
                        "depends_on": [],
                    }
                ],
            }
        ),
        encoding="utf-8",
    )
    assert main(["show", str(path)]) == 1
    captured = capsys.readouterr()
    assert captured.out == ""
    assert "browser" in captured.err


def test_check_accepts_the_bookstore(capsys: pytest.CaptureFixture[str]) -> None:
    assert main(["check", str(EXAMPLE)]) == 0
    assert "Bookstore: ok (5 components)" in capsys.readouterr().out


def test_demo_prints_the_bookstore(capsys: pytest.CaptureFixture[str]) -> None:
    assert main(["demo"]) == 0
    assert "Storefront" in capsys.readouterr().out


def test_broken_json_returns_a_read_error(tmp_path: Path, capsys: pytest.CaptureFixture[str]) -> None:
    path = tmp_path / "broken.json"
    path.write_text("{", encoding="utf-8")
    assert main(["show", str(path)]) == 2
    assert "not valid JSON" in capsys.readouterr().err
