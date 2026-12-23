"""Heavy jobs take turns (2026-12-23): a run works on two Shorts at once, and the cloud machine has four cores.

The voice, the stills, the animator's strips, the model sheets and the full render each use every core, so two at
once only slow each other (and two renders of one video would speak the same lines twice). `turn()` lets one of them
run at a time on this machine; the others wait and say whom they wait for. Writing, reviewing and coding never wait.
The lock is the operating system's, so a job that dies gives its turn back. `HEAVY_TURNS=0` switches it off."""
from __future__ import annotations

import os
import tempfile
import time
from contextlib import contextmanager
from pathlib import Path
from typing import Iterator

HEAVY = ("voice", "render", "strips", "models")   # `python -m generator.run` commands that take a turn
POLL = 5.0                                        # seconds between tries


def lock_path() -> Path:
    return Path(os.environ.get("HEAVY_LOCK") or Path(tempfile.gettempdir()) / "video-heavy.lock")


def _try(fd: int) -> bool:
    """Take the lock without waiting. -> whether we hold it."""
    try:
        if os.name == "nt":
            import msvcrt
            os.lseek(fd, 0, os.SEEK_SET)
            msvcrt.locking(fd, msvcrt.LK_NBLCK, 1)
        else:
            import fcntl
            fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
        return True
    except OSError:
        return False


def _release(fd: int) -> None:
    try:
        if os.name == "nt":
            import msvcrt
            os.lseek(fd, 0, os.SEEK_SET)
            msvcrt.locking(fd, msvcrt.LK_UNLCK, 1)
        else:
            import fcntl
            fcntl.flock(fd, fcntl.LOCK_UN)
    except OSError:
        pass


@contextmanager
def turn(what: str, poll: float = POLL) -> Iterator[float]:
    """Hold the machine for one heavy job, waiting for the one before it. Yields the seconds waited."""
    if os.environ.get("HEAVY_TURNS") == "0":
        yield 0.0
        return
    path = lock_path()
    who = path.with_suffix(".who")          # who holds it, for the one waiting (a separate file: the lock byte is locked)
    path.parent.mkdir(parents=True, exist_ok=True)
    fd = os.open(path, os.O_RDWR | os.O_CREAT)
    if os.fstat(fd).st_size == 0:
        os.write(fd, b"\0")                 # Windows locks a byte that must exist
    started, told = time.monotonic(), False
    try:
        while not _try(fd):
            if not told:
                try:
                    holder = who.read_text(encoding="utf-8").strip()
                except OSError:
                    holder = ""
                print(f"waiting for a turn: {holder or 'another heavy job'} is using the machine "
                      f"(voice, stills, strips, model sheets and renders run one at a time)", flush=True)
                told = True
            time.sleep(poll)
        waited = time.monotonic() - started
        if told:
            print(f"its turn now, after {waited:.0f} s", flush=True)
        try:
            who.write_text(what, encoding="utf-8")
        except OSError:
            pass
        try:
            yield waited
        finally:
            try:
                who.unlink()
            except OSError:
                pass
            _release(fd)
    finally:
        os.close(fd)
