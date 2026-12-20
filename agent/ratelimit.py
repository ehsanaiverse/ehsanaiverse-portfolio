"""Sliding-window rate limiter, in memory.

State lives in this process only: it resets on every restart or deploy, and is
not shared between instances. Fine for one free Render instance.
"""
import math
import time
from collections import deque
from collections.abc import Callable


class RateLimiter:
    def __init__(
        self, limit: int, window_seconds: float, clock: Callable[[], float] = time.monotonic
    ) -> None:
        self._limit = limit
        self._window = window_seconds
        self._clock = clock
        self._hits: dict[str, deque[float]] = {}

    def _forget_idle(self, now: float) -> None:
        idle = [key for key, hits in self._hits.items() if hits[-1] <= now - self._window]
        for key in idle:
            del self._hits[key]

    def allow(self, key: str) -> bool:
        now = self._clock()
        self._forget_idle(now)
        hits = self._hits.setdefault(key, deque())
        while hits and hits[0] <= now - self._window:
            hits.popleft()
        if len(hits) >= self._limit:
            return False
        hits.append(now)
        return True

    def retry_after(self, key: str) -> int:
        hits = self._hits.get(key)
        if not hits:
            return 0
        return max(0, math.ceil(hits[0] + self._window - self._clock()))

    def clients(self) -> set[str]:
        return set(self._hits)
