# LearnSphere – System Architecture

## 1. Project Overview

**LearnSphere** is an AI-powered Learning Management and Placement Preparation Platform designed to provide an integrated digital learning environment for students, instructors and administrators.

The platform combines online course management, examinations, AI-assisted learning, coding practice, attendance tracking, discussion forums and placement preparation in a single application.

LearnSphere follows a three-tier architecture consisting of:

1. Presentation Layer – React frontend.
2. Application Layer – Spring Boot REST API backend.
3. Data Layer – MongoDB database.

The application uses role-based access control to provide different functionalities to Students, Instructors and Administrators.

## 2. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, JavaScript |
| Styling | Tailwind CSS |
| UI Icons | Lucide React |
| Routing | React Router |
| API Communication | Axios, REST APIs |
| Backend | Java 17, Spring Boot 3.4.5 |
| Security | Spring Security, JWT |
| Password Encryption | BCrypt |
| Database | MongoDB Atlas |
| Database Integration | Spring Data MongoDB |
| AI Integration | AI Provider API, Retrieval-Augmented Generation (RAG) |
| Document Processing | Apache PDFBox |
| Backend Testing | JUnit, Mockito, Spring Boot Test |
| Frontend Testing | Vitest, React Testing Library |
| API Testing | Postman |
| Frontend Deployment | Vercel |
| Backend Deployment | Render / AWS |

## 3. High-Level System Architecture

LearnSphere uses a client-server architecture. The React frontend communicates with the Spring Boot backend through REST APIs. The backend processes requests, applies authentication and authorization, interacts with MongoDB and integrates with external services when required.

```mermaid
flowchart TB
    U[Users]
    subgraph Roles
        S[Student]
        I[Instructor]
        A[Administrator]
    end

    U --> S
    U --> I
    U --> A

    S --> FE[React Frontend]
    I --> FE
    A --> FE

    FE --> API[Spring Boot REST API]

    API --> SEC[Spring Security and JWT]
    SEC --> MOD[Application Modules]

    MOD --> DB[(MongoDB Atlas)]
    MOD --> AI[AI Provider and RAG]
    MOD --> PDF[PDF Processing]
    MOD --> CR[External Code Runner]

    FE --> HOST[Frontend Hosting]
    API --> BH[Backend Hosting]
```

## 4. Frontend Architecture

The frontend is developed using React 18 and Vite. It provides responsive user interfaces for all three user roles.

### Main Frontend Responsibilities

- Display the public landing page.
- Handle user registration and authentication.
- Provide role-specific dashboards.
- Display courses and learning materials.
- Support online examinations.
- Provide AI-powered learning features.
- Display coding and placement preparation tools.
- Manage user profiles and notifications.
- Communicate with backend REST APIs.

### Frontend Structure

```text
Frontend/
├── public/
├── src/
│   ├── components/
│   ├── context/
│   ├── hooks/
│   ├── layouts/
│   ├── pages/
│   │   ├── admin/
│   │   ├── instructor/
│   │   ├── student/
│   │   └── auth/
│   ├── services/
│   ├── utils/
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

*The directory structure represents the logical organization of the frontend; exact filenames may vary.*

### Frontend Modules

**Authentication Module**
- Student login and registration.
- Instructor login.
- Admin login.
- Forgot password and password reset.
- Protected routes and role verification.

**Student Module**
- Student dashboard.
- Course enrollment and learning materials.
- Online examinations.
- AI learning assistant.
- Notes summarization.
- Coding practice.
- Placement preparation.
- Attendance and discussion forum.

**Instructor Module**
- Course and lesson management.
- Question bank management.
- Examination creation.
- Student submission review.
- Manual grading and result release.
- Attendance management.
- Exam monitoring.

**Admin Module**
- Admin dashboard.
- User management.
- Course management.
- Moderation and audits.
- Forum management.
- Platform settings.

## 5. Backend Architecture

The backend is developed using Java 17 and Spring Boot 3.4.5.

It follows a layered architecture to separate business logic, API handling, database operations and security responsibilities.

### Backend Layers

1. Controller Layer – Receives HTTP requests and returns API responses.
2. Service Layer – Contains business logic and application workflows.
3. Repository Layer – Handles MongoDB database operations.
4. Model Layer – Defines application entities and data structures.
5. Security Layer – Handles JWT authentication and role-based authorization.
6. Configuration Layer – Manages application configuration and integrations.

### Backend Structure

```text
Backend/
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── com/learnsphere/
│   │   │       ├── config/
│   │   │       ├── controller/
│   │   │       ├── service/
│   │   │       ├── repository/
│   │   │       ├── model/
│   │   │       ├── dto/
│   │   │       ├── security/
│   │   │       └── exception/
│   │   └── resources/
│   │       └── application.yml
│   └── test/
├── pom.xml
└── mvnw
```

*This is a logical overview. Refer to the actual source tree for the exact package names.*

## 6. Database Architecture

LearnSphere uses MongoDB Atlas as its cloud database.

MongoDB stores application information in collections containing JSON-like BSON documents.

### Main Data Domains

| Data Domain | Purpose |
|---|---|
| Users | User accounts, roles and profile information |
| Courses | Course details and publishing information |
| Lessons | Course topics and learning content |
| Enrollments | Student course enrollment and progress |
| Questions | Examination question bank |
| Exams | Examination details and configurations |
| Attempts | Student examination attempts and answers |
| Attendance | Attendance sessions and student records |
| Notifications | User notifications |
| Forums | Discussion posts, replies and moderation |
| Refresh Tokens | Secure session refresh management |
| Password Reset Tokens | Secure password-reset workflow |
| Audit Logs | Administrative activity records |

The actual collection names and document relationships are defined by the backend MongoDB model classes and repository configurations.

### Database Connection

The backend connects to MongoDB Atlas using the MongoDB connection URI configured through environment variables.

Database name:

`learnsphere_db`

Sensitive database credentials are maintained outside the source code and should never be committed to the GitHub repository.

## 7. Authentication and Security Architecture

LearnSphere implements secure authentication and role-based access control.

### Authentication Workflow

1. The user submits login credentials through the frontend.
2. The backend validates the submitted credentials.
3. BCrypt is used to verify the stored password hash.
4. The backend issues a JWT access token and a refresh token.
5. The frontend uses the authentication mechanism implemented by the application for subsequent API requests.
6. Spring Security validates authentication and authorization for protected endpoints.

### Role-Based Access Control

**Student**
- Access enrolled courses.
- Take examinations.
- View released results.
- Use learning and placement tools.

**Instructor**
- Manage authorized courses.
- Create and manage examinations.
- Review student submissions.
- Grade descriptive and coding answers.
- Manage attendance.

**Administrator**
- Manage users.
- Manage courses.
- Access administrative analytics and settings.
- Review moderation and audit activities.

Public registration is restricted to the Student role. Instructor and Administrator access is controlled through authorized administrative processes.

### Password Reset Workflow

1. User requests a password reset using their registered email.
2. Backend generates a secure reset token.
3. A hashed version of the token is stored.
4. The reset link is delivered through configured SMTP email.
5. The user opens the link and enters a new password.
6. Backend validates the token and its expiration.
7. The password is updated using BCrypt.
8. Used reset tokens are invalidated and existing refresh tokens are revoked.

Reset tokens are single-use and time-limited.

## 8. AI Integration Architecture

LearnSphere integrates AI capabilities to improve the learning experience.

### AI Learning Assistant

The AI assistant helps students understand educational topics, clarify doubts and receive learning guidance.

### Notes Summarization

Students can submit supported PDF learning materials. The backend extracts text using Apache PDFBox and processes it for summarization.

### Retrieval-Augmented Generation (RAG)

The RAG workflow uses authorized learning content as context for AI-generated answers.

```mermaid
flowchart TD
    U[Student Question]
    Q[Backend Request]
    P[Access Permission Validation]
    R[Retrieve Relevant Learning Content]
    C[Build Context]
    AI[AI Provider]
    O[Generated Answer]
    U --> Q --> P --> R --> C --> AI --> O
```

The system must enforce document and course access permissions before retrieving learning content.

## 9. Course Management Architecture

Course management supports the creation and delivery of structured learning content.

### Course Workflow

1. Authorized user creates a course.
2. Course information and lessons are stored in MongoDB.
3. Course can be edited and published.
4. Students browse available published courses.
5. Students enroll in courses.
6. Learning progress is tracked.
7. Students access lessons and learning materials.

## 10. Examination Architecture

The examination module provides online assessments with automated and instructor-based grading.

### Examination Workflow

```mermaid
flowchart TD
    A[Instructor Creates Exam]
    B[Question Bank]
    C[Exam Published]
    D[Student Starts Exam]
    E[Answers Auto Saved]
    F[Student Submits Exam]
    G[Objective Auto Grading]
    H[Instructor Reviews Descriptive Answers]
    I[Final Grade Calculated]
    J[Results Released]
    A --> B --> C --> D --> E --> F
    F --> G --> H --> I --> J
```

### Examination Capabilities

- Question bank management.
- Dynamic question paper generation.
- Multiple-choice and descriptive questions.
- Timed examination sessions.
- Automatic answer saving.
- Automatic submission.
- Objective question grading.
- Manual descriptive and coding question grading.
- Result release management.
- Full-screen examination mode.
- Examination activity monitoring.

## 11. Coding and Placement Architecture

### Coding Practice

Students can practise programming questions and submit code for evaluation.

The backend communicates with an external code execution service configured through environment variables. Code execution should be isolated from the main application server.

### Placement Preparation

The placement preparation module provides:

- Interview preparation resources.
- Aptitude practice.
- Mock interview functionality.
- Resume analysis.
- Skill gap identification.
- Career preparation resources.

## 12. Attendance and Discussion Forum

### Attendance Management

Instructors can create attendance sessions and share attendance codes with students.

Students submit the attendance code to mark their attendance. Authorized instructors can review attendance records and student rosters.

### Discussion Forum

The forum provides a collaborative environment where users can:

- Create discussion posts.
- Ask questions.
- Reply to discussions.
- Vote on answers.
- Accept helpful answers.
- Report inappropriate content.

Administrative moderation controls help maintain a safe discussion environment.

## 13. API Architecture

The frontend communicates with the backend through RESTful HTTP APIs.

Base API path:

`/api/v1`

The backend uses structured API responses and centralized exception handling.

### Main API Domains

| API Domain | Responsibility |
|---|---|
| Authentication | Login, registration and password reset |
| Users | User profiles and administration |
| Courses | Course creation and management |
| Lessons | Learning materials and lesson content |
| Enrollments | Course enrollment and progress |
| Exams | Examination management |
| Attempts | Student examination submissions |
| Attendance | Attendance sessions and records |
| AI | AI assistant and document processing |
| Coding | Programming question evaluation |
| Forum | Discussion and moderation |
| Notifications | User notifications |
| Analytics | Platform and learning statistics |

The actual endpoint definitions are maintained in the backend controllers and API documentation.

## 14. Deployment Architecture

LearnSphere supports deployment using cloud hosting services.

### Frontend Deployment
The React frontend can be deployed using Vercel.

### Backend Deployment
The Spring Boot backend can be deployed using Render or AWS.

### Database Deployment
MongoDB Atlas provides managed database hosting.

### Deployment Diagram

```mermaid
flowchart TD
    USER[Web Browser]
    VERCEL[Vercel - React Frontend]
    RENDER[Render or AWS - Spring Boot Backend]
    MONGO[(MongoDB Atlas)]
    SMTP[SMTP Email Service]
    AI[AI Provider]
    RUNNER[External Code Runner]

    USER --> VERCEL
    VERCEL --> RENDER
    RENDER --> MONGO
    RENDER --> SMTP
    RENDER --> AI
    RENDER --> RUNNER
```

Deployment configuration is managed through environment variables and hosting platform settings.

## 15. Testing Architecture

LearnSphere uses automated testing to improve application reliability.

### Backend Testing
- JUnit.
- Mockito.
- Spring Boot Test.
- MockMvc integration tests.
- Authentication and authorization tests.
- Service and API workflow tests.

### Frontend Testing
- Vitest.
- React Testing Library.
- Component testing.
- Authentication workflow testing.
- Examination workflow testing.

### API Testing
Postman is used to test REST API requests and responses.

### Build Verification
- Maven tests and package verification.
- npm frontend tests.
- Vite production build.

## 16. Environment Configuration and Security

The application uses environment variables for sensitive configuration.

Examples include:

- MongoDB connection URI.
- JWT signing secret.
- SMTP credentials.
- AI provider API key.
- External code runner URL.
- Frontend and backend deployment URLs.

Actual credentials must be maintained in local environment files or hosting-provider secret settings.

The `.env` file must not be included in the public GitHub repository.

## 17. Conclusion

LearnSphere provides an integrated platform for digital education, assessment and career preparation.

Its modular architecture separates frontend presentation, backend business logic, database operations and external integrations.

The combination of React, Spring Boot, MongoDB Atlas and AI-assisted learning capabilities provides a scalable foundation for managing educational activities across Students, Instructors and Administrators.

The architecture supports future enhancements while maintaining security, maintainability and a clear separation of responsibilities.