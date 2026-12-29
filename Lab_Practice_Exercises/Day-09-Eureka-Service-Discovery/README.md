# Exercise 09: Netflix OSS and Spring Cloud (Eureka + OpenFeign + LoadBalancer)

## Objective
Create a Eureka discovery server, register the Student/Course/Marks services, verify them
on the Eureka dashboard, and demonstrate service-to-service communication with OpenFeign
and Spring Cloud LoadBalancer.

## Components
- `eureka-server/` (port 8761): `@EnableEurekaServer`; `/eureka/apps` and the dashboard at
  `http://localhost:8761`.
- `feign-loadbalancer-client/` (port 8084): `@EnableFeignClients`, a `StudentClient` Feign interface
  for `student-service`, and `GET /api/demo/students/{id}` that delegates through Feign.

## Registering the 08 services with Eureka
Add the Eureka client to each service (already included in the 08 module poms) and ensure:
```properties
eureka.client.service-url.defaultZone=http://localhost:8761/eureka/
eureka.instance.prefer-ip-address=true
```
Start Eureka first, then the Student/Course/Marks services. On the dashboard, the three
service names should appear under "Instances currently registered".

## Feign/LoadBalancer
The client demo uses a Feign client named `student-service`. When Eureka is available,
remove the `url` attribute and let Spring Cloud LoadBalancer resolve the service instance:
```java
@FeignClient(name = "student-service")
public interface StudentClient { ... }
```
With the `url` property set (default `http://localhost:8081`), the demo runs standalone for
the exercise without requiring discovery.

## Run and Test
```powershell
cd eureka-server
mvn spring-boot:run

cd ../feign-loadbalancer-client
mvn spring-boot:run
```
Test the client demo with the Student Service running on 8081:
```powershell
curl http://localhost:8084/api/demo/students/1
```

## Verified Tests
| Module | Test | Result |
|--------|------|--------|
| eureka-server | `EurekaServerTest` (`/eureka/apps` returns 200) | PASSED |
| feign-loadbalancer-client | `DemoControllerTest` (Feign client delegation) | PASSED |

Run with `mvn test` in each module.

## Notes
A full live registration demo requires Eureka and the three services running together.
The automated tests verify the Eureka server endpoint and the Feign client wiring
(with a mocked Feign client) independently.
