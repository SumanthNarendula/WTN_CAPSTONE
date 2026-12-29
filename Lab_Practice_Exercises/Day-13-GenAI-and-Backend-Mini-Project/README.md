# Day 13: GenAI Exercises and Backend Mini-Project

## Objective
Complete the GenAI exercises (test-case generation and evaluation prompts) and run the
backend mini-project covering the Student/Course/Marks services, database scripts, and an
end-to-end Postman flow.

## Contents
- `genai-exercises/` — GenAI README, evaluation prompts/answers, and the backend mini-project
  (including its Docker Compose file and runbook).
- `Postman/Microservices-Integration.postman_collection.json` — end-to-end gateway/integration
  requests.
- `Backend-Guide.md` — backend architecture and evaluation guide.
- `Architecture-Diagrams.md` — monolithic and microservices diagrams, plus the Kafka event flow.

## Verification
The GenAI prompts and mini-project runbook are documented. Docker Compose was not executed
(the daemon was not available), and the gateway/monolith live E2E is blocked by the port 8080
conflict; both are recorded as pending manual verification in `FINAL-COMPLETION-REPORT.md`.
