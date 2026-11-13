"""Command-line interface for AI Architect."""

from __future__ import annotations

import argparse
import sys
from importlib.resources import files
from pathlib import Path

from ai_architect.model import ArchitectureError, load_json, validate
from ai_architect.render import render


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="ai-architect",
        description="Read a JSON architecture sketch and print it as a readable diagram.",
    )
    subcommands = parser.add_subparsers(dest="command", required=True)

    show = subcommands.add_parser("show", help="Print the diagram for an architecture file.")
    show.add_argument("file", type=Path, help="Path to an architecture JSON file.")
    show.set_defaults(func=_show)

    check = subcommands.add_parser("check", help="Report missing pieces and dependency cycles.")
    check.add_argument("file", type=Path, help="Path to an architecture JSON file.")
    check.set_defaults(func=_check)

    demo = subcommands.add_parser("demo", help="Print the built-in bookstore example.")
    demo.set_defaults(func=_demo)

    args = parser.parse_args(argv)
    try:
        return args.func(args)
    except ArchitectureError as exc:
        print(exc, file=sys.stderr)
        return 2
    except OSError as exc:
        print(exc, file=sys.stderr)
        return 2


def _show(args: argparse.Namespace) -> int:
    architecture = _load_path(args.file)
    issues = validate(architecture)
    if issues:
        _print_issues(issues)
        return 1
    print(render(architecture), end="")
    return 0


def _check(args: argparse.Namespace) -> int:
    architecture = _load_path(args.file)
    issues = validate(architecture)
    if issues:
        _print_issues(issues)
        return 1
    print(f"{architecture.name}: ok ({len(architecture.components)} components)")
    return 0


def _demo(_args: argparse.Namespace) -> int:
    text = files("ai_architect").joinpath("data/bookstore.json").read_text(encoding="utf-8")
    architecture = load_json(text, source="bookstore example")
    issues = validate(architecture)
    if issues:
        _print_issues(issues)
        return 1
    print(render(architecture), end="")
    return 0


def _load_path(path: Path):
    try:
        text = path.read_text(encoding="utf-8")
    except OSError as exc:
        raise ArchitectureError(f"Could not read {path}: {exc.strerror}") from exc
    return load_json(text, source=str(path))


def _print_issues(issues: list[str]) -> None:
    print("This architecture has problems:", file=sys.stderr)
    for issue in issues:
        print(f"- {issue}", file=sys.stderr)
