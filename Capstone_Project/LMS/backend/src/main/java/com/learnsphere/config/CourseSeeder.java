package com.learnsphere.config;

import com.learnsphere.course.Course;
import com.learnsphere.course.CourseRepository;
import com.learnsphere.lesson.Lesson;
import com.learnsphere.lesson.LessonRepository;
import com.learnsphere.user.Role;
import com.learnsphere.user.User;
import com.learnsphere.user.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

/**
 * Seeds five published sample courses with a small full curriculum only when the
 * courses collection is empty. If the sample courses already exist, missing lessons
 * are added and sample lesson content is refreshed; lessons are never duplicated.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class CourseSeeder implements CommandLineRunner {

    private final CourseRepository courseRepository;
    private final LessonRepository lessonRepository;
    private final UserRepository userRepository;

    @Value("${app.bootstrap.seed-courses:true}")
    private boolean seedCourses;

    @Override
    public void run(String... args) {
        if (!seedCourses) return;
        try {
            seedIfEmpty();
        } catch (Exception e) {
            log.warn("Course seeding skipped: {}", e.getMessage());
        }
    }

    public void seedIfEmpty() {
        if (courseRepository.count() > 0) {
            enrichSampleCourses();
            return;
        }

        User owner = userRepository.findByRole(Role.INSTRUCTOR, PageRequest.of(0, 1))
                .getContent().stream().findFirst().orElse(null);
        if (owner == null) {
            owner = userRepository.findByRole(Role.ADMIN, PageRequest.of(0, 1))
                    .getContent().stream().findFirst().orElse(null);
        }
        String ownerId = owner != null ? owner.getId() : "system";
        String ownerName = owner != null ? owner.getFullName() : "LearnSphere Team";

        int created = 0;
        for (CourseSpec spec : CURRICULUM) {
            if (courseRepository.existsByCode(spec.code())) continue;
            Course course = courseRepository.save(Course.builder()
                    .title(spec.title())
                    .code(spec.code())
                    .description(spec.description())
                    .category(spec.category())
                    .level(spec.level())
                    .instructorId(ownerId)
                    .instructorName(ownerName)
                    .status(Course.CourseStatus.PUBLISHED)
                    .tags(List.of(spec.category().toLowerCase().replace(" ", "-")))
                    .learningOutcomes(List.of("Understand the core concepts", "Solve practice exercises", "Build a small project"))
                    .estimatedHours(spec.hours())
                    .build());

            int order = 0;
            for (LessonSpec lesson : spec.lessons()) {
                lessonRepository.save(buildLesson(course, lesson, order++));
            }
            created++;
        }
        log.info("Course seeding complete: {} sample courses with full curricula", created);
    }

    private void enrichSampleCourses() {
        int updated = 0;
        int added = 0;
        for (CourseSpec spec : CURRICULUM) {
            Optional<Course> courseOpt = courseRepository.findByCode(spec.code());
            if (courseOpt.isEmpty()) continue;
            Course course = courseOpt.get();
            List<Lesson> existing = lessonRepository.findByCourseIdOrderByOrderIndexAscCreatedAtAsc(course.getId());
            java.util.Map<String, Lesson> byKey = new java.util.HashMap<>();
            for (Lesson lesson : existing) byKey.put(lesson.getSectionTitle() + "\u0000" + lesson.getTitle(), lesson);

            int order = existing.size();
            for (LessonSpec lesson : spec.lessons()) {
                Lesson found = byKey.get(lesson.section() + "\u0000" + lesson.title());
                if (found != null) {
                    found.setDescription(lesson.description());
                    found.setContent(lesson.content());
                    found.setLearningObjectives(lesson.objectives());
                    found.setSummary(lesson.summary());
                    found.setExercises(lesson.exercises());
                    found.setCodeExamples(lesson.codeExamples());
                    found.setQuiz(lesson.quiz().stream()
                            .map(q -> Lesson.QuizQuestion.builder()
                                    .question(q.question())
                                    .options(q.options())
                                    .correctIndex(q.correctIndex())
                                    .explanation(q.explanation())
                                    .build())
                            .toList());
                    lessonRepository.save(found);
                    updated++;
                } else {
                    lessonRepository.save(buildLesson(course, lesson, order++));
                    added++;
                }
            }
        }
        log.info("Course curriculum sync complete: {} sample lessons refreshed, {} added", updated, added);
    }

    private Lesson buildLesson(Course course, LessonSpec spec, int order) {
        return Lesson.builder()
                .courseId(course.getId())
                .sectionTitle(spec.section())
                .title(spec.title())
                .description(spec.description())
                .content(spec.content())
                .contentType("TEXT")
                .orderIndex(order)
                .durationMinutes(15)
                .learningObjectives(spec.objectives())
                .summary(spec.summary())
                .exercises(spec.exercises())
                .codeExamples(spec.codeExamples())
                .quiz(spec.quiz().stream()
                        .map(q -> Lesson.QuizQuestion.builder()
                                .question(q.question())
                                .options(q.options())
                                .correctIndex(q.correctIndex())
                                .explanation(q.explanation())
                                .build())
                        .toList())
                .build();
    }

    private static final List<CourseSpec> CURRICULUM = List.of(
            course("CS101", "Java Programming Foundations", "Computer Science", "BEGINNER",
                    "Core Java syntax, object-oriented programming, collections and exception handling with hands-on exercises.",
                    12,
                    lesson("Getting Started", "Welcome to Java Programming",
                            "An introduction to Java, the JDK/JRE/JVM, and compiling and running a first program.",
                            "Java is a general-purpose, object-oriented language that runs on the JVM. Install a JDK, compile with javac and run the resulting class with java. Every standalone program starts at main.",
                            List.of("Explain what Java is and where its code runs", "Identify the JDK, JRE and JVM", "Compile and run Hello World"),
                            "Java programs are compiled to bytecode and executed by the JVM; main is the entry point.",
                            "Install a JDK, compile and run Hello World, then change the output and rerun it.",
                            List.of("public class Hello {\n  public static void main(String[] args) {\n    System.out.println(\"Hello, LearnSphere!\");\n  }\n}"),
                            quiz("Which command compiles a Java source file?", new String[]{"javac", "java", "run"}, 0, "javac produces bytecode."),
                            quiz("Where does a standard Java application start execution?", new String[]{"main", "init", "start"}, 0, "The JVM calls main(String[] args).")),
                    lesson("Getting Started", "Variables, Types and Operators",
                            "Primitive types, reference types, casting and the operators used to build expressions.",
                            "Java has eight primitive types and reference types such as String and arrays. Choose the smallest type that fits, cast explicitly when narrowing, and remember that integer division discards the remainder.",
                            List.of("Declare and use primitive and reference variables", "Apply arithmetic, comparison and logical operators", "Perform safe explicit casting"),
                            "Type choice controls memory and precision; casting and operator rules determine expression results.",
                            "Predict the output of mixed arithmetic and boolean expressions, then print the results.",
                            List.of("int a = 7;\nint b = 2;\nSystem.out.println(a / b);      // 3\nSystem.out.println(a % b);      // 1"),
                            quiz("What is the result of 7 / 2 with int operands?", new String[]{"3", "3.5", "4"}, 0, "Integer division discards the fraction."),
                            quiz("Which is a valid Java primitive type?", new String[]{"String", "int", "ArrayList"}, 1, "int is primitive; the others are reference types.")),
                    lesson("Control Flow and Methods", "Conditionals and Loops",
                            "Branching with if/else and switch, and repetition with for, while and do-while.",
                            "Conditionals choose a path based on a boolean expression. Loops repeat a block while a condition holds. Use for for a known count, while for a condition, and do-while when the body must run once. break exits a loop; continue skips an iteration.",
                            List.of("Write branching logic with if/else and switch", "Choose the right loop for a task", "Use break and continue safely"),
                            "Control flow selects and repeats work; loop conditions and update statements prevent infinite loops.",
                            "Print the numbers 1-10, then print only the even numbers using a loop and a conditional.",
                            List.of("for (int i = 1; i <= 10; i++) {\n  if (i % 2 == 0) System.out.println(i);\n}"),
                            quiz("Which loop always runs its body at least once?", new String[]{"while", "do-while", "for"}, 1, "A do-while tests the condition after the body."),
                            quiz("What does continue do inside a loop?", new String[]{"Exits the loop", "Skips the current iteration", "Ends the program"}, 1, "continue skips to the next iteration.")),
                    lesson("Control Flow and Methods", "Methods and Arrays",
                            "Defining reusable methods, parameters, return values, scope and array processing.",
                            "Methods bundle behavior under a name and can accept parameters and return a value. Arrays store fixed-size sequences; use length (not length()) and loop with an index or enhanced for. Keep methods focused and descriptively named.",
                            List.of("Define and call methods with parameters and return values", "Create, iterate and search arrays", "Explain method scope and reuse"),
                            "Methods reduce duplication; arrays hold ordered collections and need bounds-aware iteration.",
                            "Write a method that returns the largest value in an int array, then print it for two arrays.",
                            List.of("static int max(int[] values) {\n  int best = values[0];\n  for (int v : values) if (v > best) best = v;\n  return best;\n}"),
                            quiz("Which expression accesses the last element of an array with 5 elements?", new String[]{"values[5]", "values[4]", "values.length()"}, 1, "Indexes are zero-based, so the last index is length - 1."),
                            quiz("What is the return type of a method that returns nothing?", new String[]{"void", "null", "static"}, 0, "voidmeansnovalueisreturned."))),

            course("CS201", "Data Structures and Algorithms", "Computer Science", "INTERMEDIATE",
                    "Arrays, lists, stacks, queues, trees, graphs and the algorithms that operate on them.",
                    15,
                    lesson("Core Data Structures", "Arrays, Lists and Stacks",
                            "Static arrays, dynamic ArrayList, and stack/queue abstractions with complexity trade-offs.",
                            "Arrays provide O(1) index access but fixed size. ArrayList grows dynamically. A stack is last-in-first-out; a queue is first-in-first-out. Choose a structure based on access, insertion and memory patterns.",
                            List.of("Compare arrays, ArrayList, stacks and queues", "Perform common operations and estimate cost", "Choose a structure for a requirement"),
                            "Data structure choice determines performance; arrays favor indexing, lists dynamic sizing, stacks/queues ordering.",
                            "Implement a simple stack and use it to check whether parentheses are balanced.",
                            List.of("Deque<Integer> stack = new ArrayDeque<>();\nstack.push(1);\nint top = stack.pop(); // 1"),
                            quiz("What is the average time complexity of ArrayList.get(index)?", new String[]{"O(1)", "O(n)", "O(log n)"}, 0, "Backing arrays allow direct index access."),
                            quiz("Which structure follows first-in-first-out?", new String[]{"Stack", "Queue", "Tree"}, 1, "A queue serves elements in insertion order.")),
                    lesson("Core Data Structures", "Queues and Linked Lists",
                            "Queue/Deque operations, singly and doubly linked lists, and when linked structures beat arrays.",
                            "A queue supports enqueue at the rear and dequeue from the front; a deque supports both ends. Linked lists store nodes with references, making insertion/deletion at known positions efficient without shifting elements, at the cost of extra memory and no O(1) random access.",
                            List.of("Use queue/deque operations correctly", "Describe linked-list insertion and deletion", "Compare linked and array structures"),
                            "Queues model ordering and linked lists model efficient structural changes; each has trade-offs.",
                            "Implement a queue using a linked list and enqueue/dequeue three values.",
                            List.of("class Node<T> { T value; Node<T> next; }"),
                            quiz("Which operation is typical at the rear of a queue?", new String[]{"dequeue", "enqueue", "pop"}, 1, "Enqueue adds at the rear; dequeue removes from the front."),
                            quiz("A linked list is a poor choice when you need many...", new String[]{"structural insertions", "random accesses", "appends"}, 1, "Random access requires traversal, O(n).")),
                    lesson("Algorithm Thinking", "Searching and Sorting",
                            "Linear/binary search and common sorting algorithms with complexity analysis.",
                            "Binary search requires sorted data and runs in O(log n). Simple sorts are O(n^2); merge sort and quicksort are O(n log n) on average. Stability and memory use differ.",
                            List.of("Apply linear and binary search", "Explain how common sorts work", "Compare sorting algorithms by complexity"),
                            "Search and sort algorithms trade simplicity for speed; sorted data enables fast binary search.",
                            "Sort a list of scores and use binary search to find a target; explain the comparisons made.",
                            List.of("Arrays.sort(values);\nint index = Arrays.binarySearch(values, target);"),
                            quiz("Why does binary search require sorted data?", new String[]{"It halves the search range", "It needs hashing", "It uses a stack"}, 0, "The midpoint decision assumes order."),
                            quiz("Which is generally O(n log n)?", new String[]{"Bubble sort", "Merge sort", "Linear search"}, 1, "Merge sort divides and conquers in O(n log n).")),
                    lesson("Algorithm Thinking", "Hash Tables and Recursion",
                            "Hash maps/sets, hash functions, collision handling, and recursive methods with base cases.",
                            "HashMap provides average O(1) lookup/insertion by hashing keys; collisions are handled internally. Recursion solves a problem by calling itself on a smaller input with a base case. Every recursive method needs a base case and progress to avoid infinite recursion.",
                            List.of("Use HashMap/HashSet effectively", "Explain hashing and collisions", "Write recursive methods with base cases"),
                            "Hash tables trade memory for fast lookup; recursion requires a base case and shrinking input.",
                            "Count word frequencies with a HashMap, then write a recursive factorial with a base case.",
                            List.of("Map<String, Integer> counts = new HashMap<>();\ncounts.merge(word, 1, Integer::sum);"),
                            quiz("What is the average lookup time in a good HashMap?", new String[]{"O(1)", "O(n)", "O(log n)"}, 0, "Hashing maps keys to buckets on average."),
                            quiz("What happens if a recursive method lacks a base case?", new String[]{"Infinite recursion/stack overflow", "Automatic memoization", "Compiler error always"}, 0, "Without abasecaserecursionneverstops."))),

            course("DS301", "Database Systems and SQL", "Database", "BEGINNER",
                    "Relational modeling, normalization, SQL queries, constraints, transactions and operations.",
                    10,
                    lesson("Relational Foundations", "Relational Modeling and SQL",
                            "Entities, relationships, keys, normalization and defining tables with DDL.",
                            "A relational database stores data in relations (tables) with rows and columns. A primary key uniquely identifies a row; foreign keys reference other tables. Normalization reduces redundancy and update anomalies. DDL defines tables, types and constraints.",
                            List.of("Model entities and relationships", "Use primary/foreign keys correctly", "Create tables with DDL and constraints"),
                            "Good modeling makes data consistent; keys and constraints protect integrity.",
                            "Design a minimal university schema with students, courses and enrollments, including keys.",
                            List.of("CREATE TABLE student (id INTEGER PRIMARY KEY, name TEXT NOT NULL);"),
                            quiz("What does a primary key ensure?", new String[]{"Uniqueness and non-null", "Fast indexing only", "Encryption"}, 0, "A primary key is unique and not null."),
                            quiz("A foreign key establishes...", new String[]{"A relationship to another table", "A calculation", "A view"}, 0, "It references a primary key in another table.")),
                    lesson("Relational Foundations", "SQL Queries",
                            "SELECT, filtering, sorting, limiting, joins and aggregation.",
                            "Queries retrieve and transform data. WHERE filters rows, ORDER BY sorts, LIMIT restricts rows, JOIN combines tables, and GROUP BY/HAVING aggregate groups. Select only the columns you need and be explicit about join conditions.",
                            List.of("Write SELECT/WHERE/ORDER BY queries", "Combine tables with JOIN", "Aggregate data with GROUP BY/HAVING"),
                            "SQL queries describe data requirements; filtering, joining and aggregation answer most reporting questions.",
                            "List each course with the number of enrolled students, including courses with zero enrollments.",
                            List.of("SELECT c.title, COUNT(e.student_id)\nFROM course c\nLEFT JOIN enrollment e ON e.course_id = c.id\nGROUP BY c.id, c.title;"),
                            quiz("Which clause filters rows?", new String[]{"WHERE", "GROUP BY", "ORDER BY"}, 0, "WHERE filters rows before aggregation."),
                            quiz("Which clause filters grouped rows?", new String[]{"HAVING", "WHERE", "LIMIT"}, 0, "HAVING filters groups after aggregation.")),
                    lesson("Integrity and Performance", "Indexes, Constraints and Transactions",
                            "Indexes, constraints, ACID properties, commit/rollback and transaction boundaries.",
                            "Indexes speed reads but add write/storage cost. Constraints enforce uniqueness, foreign keys, checks and not-null rules. A transaction groups operations so they commit together or roll back, preserving ACID properties. Keep transactions short.",
                            List.of("Create and use indexes appropriately", "Apply integrity constraints", "Manage transactions and rollback"),
                            "Indexes and constraints trade write cost for read speed and integrity; transactions protect consistency.",
                            "Add a unique email constraint, create an index on a lookup column, and demonstrate a rollback.",
                            List.of("CREATE INDEX idx_student_name ON student(name);\nBEGIN; UPDATE student SET name='A' WHERE id=1; ROLLBACK;"),
                            quiz("What is the main trade-off of adding an index?", new String[]{"Faster reads, slower writes", "Faster writes only", "No effect"}, 0, "Indexes add maintenance overhead on writes."),
                            quiz("Which property means all transaction steps succeed or fail together?", new String[]{"Atomicity", "Isolation", "Durability"}, 0, "Atomicity is all-or-nothing.")),
                    lesson("Integrity and Performance", "Backup, Security and Performance",
                            "Backups/restore, users and privileges, EXPLAIN plans, and indexing/query trade-offs.",
                            "Backups protect against data loss and should be tested for restore. Privileges follow least privilege. EXPLAIN shows how a query executes; missing indexes or bad predicates can cause full scans. Add indexes selectively and measure.",
                            List.of("Describe backup/restore and least privilege", "Read a basic query plan", "Identify performance improvement opportunities"),
                            "Operations depend on reliable backups, least-privilege access and measured query performance.",
                            "Create a read-only user for reporting, explain a slow query, and propose one index.",
                            List.of("GRANT SELECT ON bank.* TO reporter;"),
                            quiz("What is the principle of least privilege?", new String[]{"Grant only needed access", "Grant all to admins", "Disable logs"}, 0, "Users receive only the access they require."),
                            quiz("What does EXPLAIN help with?", new String[]{"Query execution plan", "Data backup", "Schema migration"}, 0, "It shows how thedatabasemayexecutethequery."))),

            course("WD101", "React for Web Developers", "Web Development", "BEGINNER",
                    "Components, props, state, hooks, forms, routing and building small single-page applications.",
                    12,
                    lesson("React Foundations", "Components, Props and State",
                            "JSX, function components, props, useState and rendering UI.",
                            "React describes UI as a function of state. Components return JSX; props are read-only inputs; state changes with useState and triggers re-rendering. Keep components small and compose them.",
                            List.of("Build and compose function components", "Pass and use props", "Manage local state with useState"),
                            "React renders UI from components and state; props flow down, state is local.",
                            "Build a counter component and a profile card that receives props.",
                            List.of("function Counter() {\n  const [n, setN] = useState(0);\n  return <button onClick={() => setN(n + 1)}>{n}</button>;\n}"),
                            quiz("In React, props are...", new String[]{"Read-only inputs", "Mutable state", "Database records"}, 0, "Props are passed parent to child and read-only."),
                            quiz("Which hook adds local state?", new String[]{"useState", "useEffect", "useRef"}, 0, "useState declares state.")),
                    lesson("React Foundations", "Events, Forms and Lists",
                            "Event handling, controlled forms, lists and keys, and conditional rendering.",
                            "Events are handled with props like onClick. Controlled inputs keep form values in state. Render lists with map and a stable key; use conditional rendering for empty/loading states. Keys help React identify items efficiently.",
                            List.of("Handle events and controlled forms", "Render lists with stable keys", "Use conditional rendering appropriately"),
                            "Forms and lists are core interaction patterns; controlled state and keys keep UI consistent.",
                            "Build a simple signup form with validation and a to-do list with keys.",
                            List.of("{items.map(item => <li key={item.id}>{item.label}</li>)}"),
                            quiz("Why should list items have a stable key?", new String[]{"Help React identify items", "Make them global", "Add styling"}, 0, "Keys help reconciliation."),
                            quiz("A controlled input's value comes from...", new String[]{"Component state", "The DOM only", "A cookie"}, 0, "State drives the value and handlers update it.")),
                    lesson("Hooks and Apps", "Hooks and Effects",
                            "useEffect, dependency arrays, cleanup, and when to use useRef/useMemo.",
                            "Hooks let function components use state and side effects. useEffect runs after render based on dependencies; return a cleanup function for subscriptions/timers. Avoid unnecessary dependencies and side effects during render.",
                            List.of("Use useEffect for side effects", "Configure dependencies and cleanup", "Choose refs/memo where appropriate"),
                            "Hooks connect rendering to lifecycle behavior; correct dependencies prevent stale or repeated effects.",
                            "Load data from an API in useEffect and clean up a timer on unmount.",
                            List.of("useEffect(() => {\n  const id = setInterval(tick, 1000);\n  return () => clearInterval(id);\n}, []);"),
                            quiz("When does useEffect with an empty dependency array run?", new String[]{"After the first render", "On every render", "Never"}, 0, "Empty deps run once after mount."),
                            quiz("What should a useEffect cleanup do?", new String[]{"Remove subscriptions/timers", "Set state unconditionally", "Fetch again"}, 0, "Cleanup prevents leaks and stale work.")),
                    lesson("Hooks and Apps", "Routing and Data Fetching",
                            "React Router routes, loading remote data, and handling loading/error states.",
                            "React Router maps URLs to components and supports nested routes. Fetch data in effects/event handlers and track loading, error and empty states. Keep API calls centralized and handle failures gracefully.",
                            List.of("Configure routes and navigate", "Fetch and display remote data", "Handle loading/error/empty states"),
                            "Routing provides structure; data fetching requires explicit states for reliable UX.",
                            "Add a details route that fetches a course and shows loading/error states.",
                            List.of("const [data, setData] = useState(null);\nconst [error, setError] = useState(null);"),
                            quiz("Which library is commonly used for client-side routing in React?", new String[]{"React Router", "Mongoose", "Express"}, 0, "React Router handles routes."),
                            quiz("What should a fetch implementation handle on failure?", new String[]{"An error state", "Only success", "A page reload"}, 0, "Errors andemptystatesmustbehandled."))),

            course("PL101", "Placement Interview Preparation", "Placement", "INTERMEDIATE",
                    "Resume, aptitude, communication, technical interviews and mock interview practice.",
                    8,
                    lesson("Interview Fundamentals", "Resume and Interview Basics",
                            "Resume structure, STAR stories, common questions and professional communication.",
                            "A resume is a concise marketing document: summary, skills, projects, experience and education. Use STAR (Situation, Task, Action, Result) for behavioral answers. Research the role and practice clear, concise responses.",
                            List.of("Structure an effective resume", "Answer behavioral questions with STAR", "Prepare role-specific questions"),
                            "Interview performance depends on preparation, clear evidence and professional communication.",
                            "Rewrite one resume bullet with a measurable result and prepare two STAR stories.",
                            List.of("Bullet: Built a study tool that reduced review time by 30% for 40 students."),
                            quiz("What does STAR stand for?", new String[]{"Situation, Task, Action, Result", "Start, Test, Analyze, Repeat", "Story, Task, Ask, Review"}, 0, "STAR structures behavioral answers."),
                            quiz("What should a resume bullet emphasize?", new String[]{"Measurable impact", "Job duties only", "Personal hobbies"}, 0, "Results and impact are persuasive.")),
                    lesson("Interview Fundamentals", "Aptitude and Communication",
                            "Quantitative/logical/verbal practice and clear spoken communication.",
                            "Aptitude tests measure problem speed and accuracy. Practice timed sets, review mistakes, and learn shortcut methods. Communication means structured answers, active listening and appropriate body language; group discussions test collaboration and reasoning.",
                            List.of("Solve timed aptitude questions efficiently", "Structure spoken answers", "Participate effectively in group discussions"),
                            "Aptitude improves with deliberate practice; communication improves with structure and feedback.",
                            "Take a 20-minute timed set, review errors, and summarize one answer aloud in three sentences.",
                            List.of("Approach: read all questions, solve easy ones first, then revisit hard items."),
                            quiz("What is a good strategy for a timed aptitude test?", new String[]{"Prioritize easier marks, revisit hard items", "Stall on one question", "Guess randomly without strategy"}, 0, "Pace and prioritize."),
                            quiz("In a group discussion, a good contribution includes...", new String[]{"Listening and building on others", "Talking over everyone", "Only personal stories"}, 0, "Collaborative, relevant contributions matter.")),
                    lesson("Technical and Behavioral", "Technical Interview Practice",
                            "Explaining approaches, pseudocode/code walkthroughs, testing and questions to ask.",
                            "Technical interviews test problem-solving: clarify requirements, explore examples, propose an approach, discuss complexity, then implement/test. Talk aloud, consider edge cases, and ask clarifying questions. Prepare a few projects to explain in depth.",
                            List.of("Clarify and structure a problem-solving approach", "Explain time/space complexity", "Discuss projects and ask good questions"),
                            "A structured approach and clear communication matter as much as the final code.",
                            "Take one coding problem, state assumptions, write pseudocode, then implement and test edge cases.",
                            List.of("Clarify input ranges, duplicates, and expected output before coding."),
                            quiz("What should you do before writing code in an interview?", new String[]{"Clarify requirements and examples", "Start typing immediately", "Ask for the answer"}, 0, "Clarification prevents rework."),
                            quiz("Complexity analysis usually considers...", new String[]{"Time and space", "Only lines of code", "Only variable names"}, 0, "Both resources matter.")),
                    lesson("Technical and Behavioral", "Mock Interviews and Feedback",
                            "Run mock interviews, gather feedback, and build an improvement plan.",
                            "Mock interviews simulate pressure and reveal gaps. After each mock, review the answer, note strengths/weaknesses, and practice one improvement at a time. Track recurring issues and behavioral stories in a feedback log.",
                            List.of("Run a structured mock interview", "Extract actionable feedback", "Build a repeated practice plan"),
                            "Mock interviews convert experience into confidence; a feedback loop turns gaps into improvement.",
                            "Complete a 30-minute mock, list three strengths and three improvements, and schedule follow-ups.",
                            List.of("Feedback log: issue -> practice -> evidence -> recheck."),
                            quiz("What is the best use of mock interview feedback?", new String[]{"Target one improvement at a time", "Ignore repeated gaps", "Only repeat the same mock"}, 0, "Targeted practice with evidence works."),
                            quiz("A behavioral improvement plan should include...", new String[]{"Practice, evidence and rechecks", "Only a wish list", "No follow-up"}, 0, "Track and recheck improvements.")))
    );

    private static CourseSpec course(String code, String title, String category, String level, String description,
                                    int hours, LessonSpec... lessons) {
        return new CourseSpec(code, title, category, level, description, hours, List.of(lessons));
    }

    private static LessonSpec lesson(String section, String title, String description, String content,
                                    List<String> objectives, String summary, String exercises,
                                    List<String> codeExamples, QuizSpec... quiz) {
        return new LessonSpec(section, title, description, content, objectives, summary, exercises, codeExamples, List.of(quiz));
    }

    private static QuizSpec quiz(String question, String[] options, int correctIndex, String explanation) {
        return new QuizSpec(question, List.of(options), correctIndex, explanation);
    }

    private record CourseSpec(String code, String title, String category, String level, String description,
                             int hours, List<LessonSpec> lessons) {
    }

    private record LessonSpec(String section, String title, String description, String content,
                             List<String> objectives, String summary, String exercises,
                             List<String> codeExamples, List<QuizSpec> quiz) {
    }

    private record QuizSpec(String question, List<String> options, int correctIndex, String explanation) {
    }
}
