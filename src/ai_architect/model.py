"""Load and check an architecture description."""

from __future__ import annotations

import json
from dataclasses import dataclass
from typing import Any

LAYERS: tuple[str, ...] = (
    "client",
    "edge",
    "application",
    "domain",
    "data",
    "external",
)


class ArchitectureError(ValueError):
    """The architecture file could not be read or is shaped incorrectly."""


@dataclass(frozen=True)
class Component:
    name: str
    layer: str
    responsibility: str
    depends_on: tuple[str, ...] = ()


@dataclass(frozen=True)
class Architecture:
    name: str
    summary: str
    components: tuple[Component, ...]


def load_json(text: str, *, source: str = "architecture") -> Architecture:
    """Parse an architecture from a JSON string."""
    try:
        data = json.loads(text)
    except json.JSONDecodeError as exc:
        raise ArchitectureError(f"{source} is not valid JSON: {exc.msg}") from exc
    return load_data(data, source=source)


def load_data(data: Any, *, source: str = "architecture") -> Architecture:
    """Build an architecture from an already-parsed JSON object."""
    if not isinstance(data, dict):
        raise ArchitectureError(f"{source} must be a JSON object.")

    name = _required_text(data, "name", source)
    summary = _required_text(data, "summary", source)
    raw_components = data.get("components", [])
    if not isinstance(raw_components, list):
        raise ArchitectureError(f"{source} field 'components' must be a list.")

    components: list[Component] = []
    for index, raw in enumerate(raw_components, start=1):
        components.append(_load_component(raw, index=index, source=source))
    return Architecture(name=name, summary=summary, components=tuple(components))


def validate(architecture: Architecture) -> list[str]:
    """Return human-readable problems. An empty list means the sketch is usable."""
    issues: list[str] = []
    seen: dict[str, int] = {}
    for component in architecture.components:
        seen[component.name] = seen.get(component.name, 0) + 1
        if component.layer not in LAYERS:
            allowed = ", ".join(LAYERS)
            issues.append(
                f"{component.name} uses layer '{component.layer}'. Use one of: {allowed}."
            )

    for name, count in seen.items():
        if count > 1:
            issues.append(f"{name} is listed {count} times. Component names must be unique.")

    known = set(seen)
    for component in architecture.components:
        for dependency in component.depends_on:
            if dependency == component.name:
                issues.append(f"{component.name} depends on itself.")
            elif dependency not in known:
                issues.append(
                    f"{component.name} depends on '{dependency}', which is not in this architecture."
                )

    cycle = _find_cycle(architecture)
    if cycle is not None:
        issues.append("Dependency cycle: " + " -> ".join(cycle) + ".")
    return issues


def _load_component(raw: Any, *, index: int, source: str) -> Component:
    label = f"{source} component {index}"
    if not isinstance(raw, dict):
        raise ArchitectureError(f"{label} must be a JSON object.")
    name = _required_text(raw, "name", label)
    layer = _required_text(raw, "layer", label).lower()
    responsibility = _required_text(raw, "responsibility", label)
    depends_raw = raw.get("depends_on", [])
    if not isinstance(depends_raw, list) or not all(isinstance(item, str) for item in depends_raw):
        raise ArchitectureError(f"{label} field 'depends_on' must be a list of strings.")
    depends_on = tuple(item.strip() for item in depends_raw)
    if any(not item for item in depends_on):
        raise ArchitectureError(f"{label} has an empty name in 'depends_on'.")
    return Component(
        name=name,
        layer=layer,
        responsibility=responsibility,
        depends_on=depends_on,
    )


def _required_text(data: dict[str, Any], key: str, source: str) -> str:
    value = data.get(key)
    if not isinstance(value, str) or not value.strip():
        raise ArchitectureError(f"{source} needs a non-empty string field '{key}'.")
    return value.strip()


def _find_cycle(architecture: Architecture) -> list[str] | None:
    graph = {component.name: component.depends_on for component in architecture.components}
    color: dict[str, int] = {name: 0 for name in graph}
    stack: list[str] = []

    def visit(name: str) -> list[str] | None:
        color[name] = 1
        stack.append(name)
        for dependency in graph.get(name, ()):
            if dependency not in graph:
                continue
            if color[dependency] == 1:
                start = stack.index(dependency)
                return stack[start:] + [dependency]
            if color[dependency] == 0:
                found = visit(dependency)
                if found is not None:
                    return found
        stack.pop()
        color[name] = 2
        return None

    for name in graph:
        if color[name] == 0:
            found = visit(name)
            if found is not None:
                return found
    return None
