from ratelimit import RateLimiter


class Clock:
    def __init__(self) -> None:
        self.now = 1000.0

    def __call__(self) -> float:
        return self.now


def test_allows_up_to_the_limit_then_blocks():
    limiter = RateLimiter(limit=3, window_seconds=60, clock=Clock())
    assert [limiter.allow("1.2.3.4") for _ in range(4)] == [True, True, True, False]


def test_allows_again_after_the_window_passes():
    clock = Clock()
    limiter = RateLimiter(limit=1, window_seconds=60, clock=clock)
    assert limiter.allow("a")
    assert not limiter.allow("a")
    clock.now += 61
    assert limiter.allow("a")


def test_clients_are_counted_separately():
    limiter = RateLimiter(limit=1, window_seconds=60, clock=Clock())
    assert limiter.allow("a")
    assert limiter.allow("b")
    assert not limiter.allow("a")


def test_retry_after_is_seconds_until_oldest_request_expires():
    clock = Clock()
    limiter = RateLimiter(limit=1, window_seconds=60, clock=clock)
    limiter.allow("a")
    clock.now += 20
    assert limiter.retry_after("a") == 40


def test_idle_clients_are_forgotten():
    clock = Clock()
    limiter = RateLimiter(limit=1, window_seconds=60, clock=clock)
    limiter.allow("a")
    clock.now += 61
    limiter.allow("b")
    assert "a" not in limiter.clients()
