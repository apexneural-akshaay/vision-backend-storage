"""
Mac Mini Agent — entry point.
Runs on boot via launchd. Starts heartbeat + poller loops.
"""
import json
import platform
import subprocess
import threading
import time
import logging
from pathlib import Path

from register import register_agent
from heartbeat import heartbeat_loop
from poller import poller_loop

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
log = logging.getLogger("main")

CONFIG_PATH = Path(__file__).parent / "config.json"


def load_config() -> dict:
    with open(CONFIG_PATH) as f:
        cfg = json.load(f)
    # Auto-detect serial if placeholder
    if cfg.get("mac_serial", "").startswith("<"):
        try:
            out = subprocess.check_output(
                ["system_profiler", "SPHardwareDataType"], text=True
            )
            for line in out.splitlines():
                if "Serial Number" in line:
                    cfg["mac_serial"] = line.split(":")[-1].strip()
                    break
        except Exception:
            cfg["mac_serial"] = platform.node()
    return cfg


def main():
    cfg = load_config()
    log.info("Starting Vision AI Mac Mini Agent")
    log.info(f"Server: {cfg['server_url']}")
    log.info(f"Branch: {cfg['branch_id']}")

    # Register on first boot (idempotent — server ignores if already registered)
    register_agent(cfg)

    # Start heartbeat thread (every 30s)
    hb_thread = threading.Thread(
        target=heartbeat_loop, args=(cfg,), daemon=True, name="heartbeat"
    )
    hb_thread.start()

    # Start poller thread (every 10s) — blocks main thread
    poller_loop(cfg)


if __name__ == "__main__":
    main()
