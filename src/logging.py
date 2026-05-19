from __future__ import annotations

import json
import sysconfig
from datetime import datetime, timezone
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
from typing import Any

_stdlib_logging_path = Path(sysconfig.get_path("stdlib")) / "logging" / "__init__.py"
_stdlib_logging_spec = spec_from_file_location("_stdlib_logging", _stdlib_logging_path)
if _stdlib_logging_spec is None or _stdlib_logging_spec.loader is None:
    raise ImportError("Unable to load the standard library logging module.")
_stdlib_logging = module_from_spec(_stdlib_logging_spec)
_stdlib_logging_spec.loader.exec_module(_stdlib_logging)

for _name in dir(_stdlib_logging):
    if _name.startswith("__") and _name not in {"__all__", "__doc__"}:
        continue
    globals()[_name] = getattr(_stdlib_logging, _name)


class PredictionLogger:
    def __init__(self, log_path: str | Path = "logs/predictions.jsonl") -> None:
        self.log_path = Path(log_path)
        self.log_path.parent.mkdir(parents=True, exist_ok=True)

    def log(
        self,
        *,
        endpoint: str,
        model_name: str,
        model_version: str,
        inputs: dict[str, Any] | list[dict[str, Any]],
        outputs: dict[str, Any] | list[dict[str, Any]],
        metadata: dict[str, Any] | None = None,
    ) -> None:
        record = {
            "timestamp_utc": datetime.now(timezone.utc).isoformat(),
            "endpoint": endpoint,
            "model_name": model_name,
            "model_version": model_version,
            "inputs": inputs,
            "outputs": outputs,
            "metadata": metadata or {},
        }
        with self.log_path.open("a", encoding="utf-8") as file:
            file.write(json.dumps(record) + "\n")
