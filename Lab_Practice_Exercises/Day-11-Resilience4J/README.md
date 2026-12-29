# Exercise 11: Circuit Breaker with Resilience4J

## Objective
Integrate Resilience4J into a demo service, configure a circuit breaker with failure
threshold, wait duration, and a fallback, then verify OPEN/CLOSED behavior when a
downstream service fails.

## Implementation
- `DownstreamService` calls a configurable URL with `RestClient` and is annotated with
  `@CircuitBreaker(name = "downstream", fallbackMethod = "fallback")`.
- `GET /api/demo/call` returns the downstream result or the fallback string.
- `application.yml` configures a count-based sliding window of 4, 50% failure threshold,
  60s open wait, and 3 half-open permitted calls.

## Run and Test
```powershell
cd resilience-demo
mvn spring-boot:run
```
With the downstream URL pointing to a closed port, repeated `/api/demo/call` requests
return `FALLBACK: downstream unavailable (...)` and the circuit opens.

Automated test: `Resilience4JTest` makes four calls to a closed port and asserts the
fallback response and `CircuitBreaker.State.OPEN` (PASSED).

## Manual States
- CLOSED: downstream calls succeed.
- OPEN: failures exceed the threshold; calls fail fast into the fallback.
- HALF_OPEN: after the wait duration, limited calls probe recovery.
