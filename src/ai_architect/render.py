"""Turn an architecture into a plain-text diagram."""

from __future__ import annotations

from ai_architect.model import LAYERS, Architecture


def render(architecture: Architecture) -> str:
    """Group components by layer and list what each one depends on."""
    lines = [architecture.name, architecture.summary, ""]
    grouped = {layer: [] for layer in LAYERS}
    for component in architecture.components:
        grouped.setdefault(component.layer, []).append(component)

    layer_order = list(LAYERS) + [layer for layer in grouped if layer not in LAYERS]
    for layer in layer_order:
        components = grouped.get(layer, [])
        if not components:
            continue
        lines.append(f"[{layer}]")
        for index, component in enumerate(components):
            if index:
                lines.append("")
            lines.append(f"  {component.name}")
            lines.append(f"    {component.responsibility}")
            for dependency in component.depends_on:
                lines.append(f"    -> {dependency}")
        lines.append("")

    if not architecture.components:
        lines.append("No components yet.")
        lines.append("")
    return "\n".join(lines).rstrip() + "\n"
