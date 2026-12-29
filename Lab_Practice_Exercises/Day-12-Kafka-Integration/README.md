# Exercise 12: Event-Driven Microservices with Apache Kafka

## Objective
Set up a Kafka topic `student-events`, create a producer and consumer, send a student
registration event, and receive/display it. Integrate Kafka with the Student and Marks
services conceptually (producer in Student Service, consumer in Marks Service).

## Implementation
- `EventPublisher` sends JSON to `student-events` via `KafkaTemplate`.
- `EventConsumer` listens on `student-events` (group `marks-service`) and stores the
  message in `ReceivedEventStore`.
- `POST /api/events/student` publishes an event; the consumer logs and retains it.
- `application.properties` uses `localhost:9092` by default (override with
  `KAFKA_BOOTSTRAP_SERVERS`).

## Run
1. Start a Kafka broker (e.g. Docker/Kafka) on localhost:9092 and create topic
   `student-events` (the demo auto-creates with default config if allowed).
2. Run `mvn spring-boot:run` in `kafka-demo`.
3. POST a student event and inspect the consumer log/`GET /api/events/received`.

## Verified Test
`KafkaIntegrationTest` uses `@EmbeddedKafka`, posts an event, and asserts that the
consumer receives it within 15 seconds (PASSED).

## Integration with Student/Marks Services
In a full deployment, the Student Service publishes a `StudentRegistered` event after
creating a student, and the Marks Service consumes it to initialize a student profile.
The demo isolates the producer/consumer contract so it can be wired into either service.
