"""Sketch a software architecture and print it as a readable diagram."""

from ai_architect.model import Architecture, Component, load_data, load_json, validate
from ai_architect.render import render

__version__ = "0.1.0"

__all__ = [
    "Architecture",
    "Component",
    "load_data",
    "load_json",
    "render",
    "validate",
    "__version__",
]
