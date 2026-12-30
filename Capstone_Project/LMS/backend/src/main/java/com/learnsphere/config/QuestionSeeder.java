package com.learnsphere.config;

import com.learnsphere.course.Course;
import com.learnsphere.course.CourseRepository;
import com.learnsphere.questionbank.Question;
import com.learnsphere.questionbank.Question.Difficulty;
import com.learnsphere.questionbank.Question.QuestionType;
import com.learnsphere.questionbank.QuestionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.DependsOn;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Backfills the five sample courses with meaningful, course-specific questions when
 * their bank is below 15. Questions are written to MongoDB with a deterministic
 * content key so repeated starts do not duplicate them. Existing instructor-authored
 * questions are never deleted.
 */
@Slf4j
@Component
@RequiredArgsConstructor
@DependsOn("courseSeeder")
public class QuestionSeeder implements CommandLineRunner {

    private static final int MIN_QUESTIONS_PER_COURSE = 15;

    private final CourseSeeder courseSeeder;
    private final CourseRepository courseRepository;
    private final QuestionRepository questionRepository;

    @Value("${app.bootstrap.seed-courses:true}")
    private boolean seedCourses;

    @Value("${app.bootstrap.seed-questions:true}")
    private boolean seedQuestions;

    @Override
    public void run(String... args) {
        if (!seedCourses || !seedQuestions) return;
        try {
            courseSeeder.seedIfEmpty();
            seedSampleCourses();
        } catch (Exception e) {
            log.warn("Question seeding skipped: {}", e.getMessage());
        }
    }

    void seedSampleCourses() {
        for (SampleCourse spec : SAMPLE_COURSES) {
            Optional<Course> courseOpt = courseRepository.findByCode(spec.code());
            if (courseOpt.isEmpty()) {
                log.warn("Sample course {} not found; skipping question seed", spec.code());
                continue;
            }
            Course course = courseOpt.get();
            long existing = questionRepository.countByCourseId(course.getId());
            if (existing >= MIN_QUESTIONS_PER_COURSE) continue;

            Set<String> existingKeys = questionRepository.findByCourseId(course.getId()).stream()
                    .map(QuestionSeeder::contentKey)
                    .collect(Collectors.toSet());
            int needed = MIN_QUESTIONS_PER_COURSE - (int) existing;
            int added = 0;
            for (Question question : spec.questions()) {
                if (added >= needed) break;
                question.setCourseId(course.getId());
                String key = contentKey(question);
                if (existingKeys.contains(key)) continue;
                questionRepository.save(question);
                existingKeys.add(key);
                added++;
            }
            if (added < needed) {
                log.warn("Course {} needs {} more questions but only {} new unique questions were available",
                        course.getId(), needed, added);
            }
        }
    }

    private static String contentKey(Question question) {
        return question.getTopic() + "\u0000" + question.getType() + "\u0000" + question.getText();
    }

    private record SampleCourse(String code, String title, List<Question> questions) {}

    private static SampleCourse sampleCourse(String code, String title, Question... questions) {
        return new SampleCourse(code, title, List.of(questions));
    }

    private static Question mcq(String topic, Difficulty difficulty, String text,
                                List<String> options, String correct, String explanation, double marks) {
        return Question.builder()
                .topic(topic)
                .type(QuestionType.MCQ)
                .difficulty(difficulty)
                .text(text)
                .options(options)
                .correctAnswers(List.of(correct))
                .marks(marks)
                .explanation(explanation)
                .createdBy("SYSTEM_SEEDER")
                .build();
    }

    private static Question multi(String topic, Difficulty difficulty, String text,
                                  List<String> options, List<String> correct,
                                  String explanation, double marks) {
        return Question.builder()
                .topic(topic)
                .type(QuestionType.MULTI_SELECT)
                .difficulty(difficulty)
                .text(text)
                .options(options)
                .correctAnswers(correct)
                .marks(marks)
                .explanation(explanation)
                .createdBy("SYSTEM_SEEDER")
                .build();
    }

    private static Question aptitude(String topic, Difficulty difficulty, String text,
                                    List<String> options, String correct, String explanation, double marks) {
        return Question.builder()
                .topic(topic)
                .type(QuestionType.APTITUDE)
                .difficulty(difficulty)
                .text(text)
                .options(options)
                .correctAnswers(List.of(correct))
                .marks(marks)
                .explanation(explanation)
                .createdBy("SYSTEM_SEEDER")
                .build();
    }

    private static Question descriptive(String topic, Difficulty difficulty, String text,
                                        List<String> keyPoints, String explanation, double marks) {
        return Question.builder()
                .topic(topic)
                .type(QuestionType.DESCRIPTIVE)
                .difficulty(difficulty)
                .text(text)
                .options(List.of())
                .correctAnswers(List.of())
                .marks(marks)
                .explanation(explanation + " Key points: " + String.join("; ", keyPoints))
                .createdBy("SYSTEM_SEEDER")
                .build();
    }

    private static final List<SampleCourse> SAMPLE_COURSES = List.of(
            sampleCourse("CS101", "Java Programming",
                    // Java Basics
                    mcq("Java Basics", Difficulty.EASY,
                            "What is the primary role of the JVM?",
                            List.of("Execute Java bytecode", "Compile Java source to bytecode",
                                    "Store relational data", "Manage SQL transactions"),
                            "Execute Java bytecode",
                            "The JVM executes bytecode; the compiler produces bytecode from source.",
                            2),
                    multi("Java Basics", Difficulty.MEDIUM,
                            "Which are characteristics of Java?",
                            List.of("Object-oriented", "Platform-independent through bytecode",
                                    "Statically typed", "Runs only in a browser"),
                            List.of("Object-oriented", "Platform-independent through bytecode", "Statically typed"),
                            "Java is object-oriented, statically typed, and runs on the JVM via bytecode.",
                            3),
                    aptitude("Java Basics", Difficulty.HARD,
                            "What is the output of: int x = 5; x += 3; System.out.println(x * 2);",
                            List.of("14", "16", "18", "20"),
                            "16",
                            "x becomes 8, and 8 * 2 is 16.",
                            2),

                    // Variables and Types
                    mcq("Variables and Types", Difficulty.MEDIUM,
                            "Which is a Java primitive type?",
                            List.of("String", "int", "ArrayList", "void"),
                            "int",
                            "int is primitive; String, ArrayList, and void are reference/special types.",
                            2),
                    descriptive("Variables and Types", Difficulty.EASY,
                            "Explain primitive versus reference types with one example.",
                            List.of("Primitives hold values", "Reference types refer to objects",
                                    "String is a reference type"),
                            "Primitive types store values directly; reference types point to objects.",
                            5),
                    multi("Variables and Types", Difficulty.HARD,
                            "Which statements about integer arithmetic are true?",
                            List.of("7 / 2 is 3", "7 % 2 is 1", "7 / 2 is 3.5", "7.0 / 2 is 3.5"),
                            List.of("7 / 2 is 3", "7 % 2 is 1", "7.0 / 2 is 3.5"),
                            "Integer division truncates; modulo gives the remainder; doubles keep the fraction.",
                            3),

                    // Control Flow
                    mcq("Control Flow", Difficulty.HARD,
                            "Which loop always runs its body at least once?",
                            List.of("while", "do-while", "for", "if"),
                            "do-while",
                            "A do-while checks its condition after the body, so it runs once.",
                            2),
                    descriptive("Control Flow", Difficulty.EASY,
                            "Describe when to use for, while, and do-while loops.",
                            List.of("for for a known count", "while for an unknown condition",
                                    "do-while when the body must run first"),
                            "Choose the loop whose iteration pattern matches the problem.",
                            5),
                    multi("Control Flow", Difficulty.MEDIUM,
                            "Which statements about break and continue are true?",
                            List.of("break exits the innermost loop",
                                    "continue skips the current iteration",
                                    "break terminates the JVM",
                                    "continue exits the method"),
                            List.of("break exits the innermost loop", "continue skips the current iteration"),
                            "break exits the innermost loop; continue skips the current iteration.",
                            3),

                    // Methods and Arrays
                    mcq("Methods and Arrays", Difficulty.MEDIUM,
                            "Which expression accesses the last element of a 5-element array?",
                            List.of("values[5]", "values[4]", "values.length()", "values[-1]"),
                            "values[4]",
                            "Array indexes are zero-based, so the last of five elements is index 4.",
                            2),
                    descriptive("Methods and Arrays", Difficulty.EASY,
                            "Explain method parameters, return values, and array iteration with a small example.",
                            List.of("Parameters accept inputs", "Return values send results back",
                                    "for-each or indexed loops traverse arrays"),
                            "Methods take inputs, process them, and return a result; arrays are traversed by index or for-each.",
                            5),
                    multi("Methods and Arrays", Difficulty.HARD,
                            "Which statements about Java arrays are true?",
                            List.of("Indexes are zero-based", "length is a field",
                                    "length() is a method", "Out-of-bounds access throws an exception"),
                            List.of("Indexes are zero-based", "length is a field",
                                    "Out-of-bounds access throws an exception"),
                            "Arrays have a length field and zero-based indexes; bad indexes throw.",
                            3),

                    // Object-Oriented Java
                    mcq("Object-Oriented Java", Difficulty.MEDIUM,
                            "What is the main benefit of encapsulation?",
                            List.of("Bundling data and methods", "Inheriting everything",
                                    "Global mutable state", "Manual memory management"),
                            "Bundling data and methods",
                            "Encapsulation hides implementation details and controls access.",
                            2),
                    aptitude("Object-Oriented Java", Difficulty.HARD,
                            "A base-class reference refers to a subclass object and calls an overridden instance method. Which method runs?",
                            List.of("The subclass override", "The base method",
                                    "A compile error", "A static method"),
                            "The subclass override",
                            "Instance method dispatch uses the runtime object type.",
                            2),
                    descriptive("Object-Oriented Java", Difficulty.EASY,
                            "Explain encapsulation, inheritance, polymorphism, and abstraction with one example each.",
                            List.of("Encapsulation hides state", "Inheritance reuses behavior",
                                    "Polymorphism allows multiple forms", "Abstraction focuses on essentials"),
                            "These four pillars support modular, reusable, and maintainable designs.",
                            5)),

            sampleCourse("CS201", "Data Structures and Algorithms",
                    // Arrays and Lists
                    mcq("Arrays and Lists", Difficulty.EASY,
                            "Which is a characteristic of a Java array?",
                            List.of("Fixed size", "Dynamically resized", "Linked nodes", "Hash-based"),
                            "Fixed size",
                            "Arrays have a fixed length once created.",
                            2),
                    descriptive("Arrays and Lists", Difficulty.MEDIUM,
                            "Compare arrays and ArrayList, including when to use each.",
                            List.of("Arrays are fixed and low-level",
                                    "ArrayList is resizable and convenient",
                                    "Use arrays for tight numeric loops"),
                            "Arrays are fixed and memory-efficient; ArrayList supports dynamic resizing.",
                            5),
                    multi("Arrays and Lists", Difficulty.HARD,
                            "Which are true about ArrayList?",
                            List.of("It is resizable", "Indexed access is O(1)",
                                    "It stores elements in a hash table", "It can hold null values"),
                            List.of("It is resizable", "Indexed access is O(1)", "It can hold null values"),
                            "ArrayList is a resizable array with indexed access and nullable elements.",
                            3),

                    // Stacks and Queues
                    mcq("Stacks and Queues", Difficulty.MEDIUM,
                            "Which structure follows LIFO?",
                            List.of("Stack", "Queue", "Deque", "Tree"),
                            "Stack",
                            "A stack pops the most recently added element.",
                            2),
                    descriptive("Stacks and Queues", Difficulty.EASY,
                            "Describe stack operations and a parentheses-checking use case.",
                            List.of("push/pop and peek", "Push opening brackets",
                                    "Pop and match closing brackets"),
                            "A stack tracks the most recent opening bracket for matching.",
                            5),
                    multi("Stacks and Queues", Difficulty.HARD,
                            "Which operation pairs is typical of a queue?",
                            List.of("enqueue at rear and dequeue from front",
                                    "push and pop",
                                    "offer at rear and poll from front",
                                    "both 1 and 3"),
                            List.of("both 1 and 3"),
                            "A queue adds at the rear and removes from the front; offer/poll are queue variants.",
                            3),

                    // Linked Lists
                    mcq("Linked Lists", Difficulty.HARD,
                            "What is the time complexity of accessing the nth element in a singly linked list?",
                            List.of("O(1)", "O(n)", "O(log n)", "O(n^2)"),
                            "O(n)",
                            "A singly linked list must traverse from the head to reach an index.",
                            2),
                    aptitude("Linked Lists", Difficulty.MEDIUM,
                            "A linked list has 1000 nodes. How many nodes must be traversed to reach the 500th node (1-indexed)?",
                            List.of("499", "500", "501", "1000"),
                            "500",
                            "Starting at the head, the first node is 1; the 500th requires 500 nodes.",
                            2),
                    descriptive("Linked Lists", Difficulty.EASY,
                            "Explain inserting a node after a given node in a singly linked list.",
                            List.of("Save the next node", "Set the new node's next",
                                    "Update the current node's next"),
                            "Update the new node's next pointer, then the current node's next pointer.",
                            5),

                    // Searching and Sorting
                    mcq("Searching and Sorting", Difficulty.HARD,
                            "Why does binary search require sorted data?",
                            List.of("It halves the search range", "It requires hashing",
                                    "It uses a stack", "It requires a linked list"),
                            "It halves the search range",
                            "Binary search compares the middle and discards half the unsorted range.",
                            2),
                    descriptive("Searching and Sorting", Difficulty.EASY,
                            "Compare bubble sort and merge sort on time complexity and memory.",
                            List.of("Bubble sort is O(n^2) generally",
                                    "Merge sort is O(n log n)",
                                    "Merge sort needs extra space"),
                            "Bubble sort is simple but slow; merge sort is efficient but uses auxiliary space.",
                            5),
                    multi("Searching and Sorting", Difficulty.MEDIUM,
                            "Which are sorting algorithms?",
                            List.of("Bubble sort", "Merge sort", "Quick sort", "Linear search"),
                            List.of("Bubble sort", "Merge sort", "Quick sort"),
                            "Linear search searches; the other three sort.",
                            3),

                    // Hash Tables and Recursion
                    mcq("Hash Tables and Recursion", Difficulty.MEDIUM,
                            "What is the average lookup time in a good HashMap?",
                            List.of("O(1)", "O(n)", "O(log n)", "O(n^2)"),
                            "O(1)",
                            "A good hash distributes keys and makes average bucket lookup constant.",
                            2),
                    aptitude("Hash Tables and Recursion", Difficulty.HARD,
                            "Two keys hash to the same bucket. What is this called?",
                            List.of("Collision", "Recursion", "Overload", "Stack overflow"),
                            "Collision",
                            "A hash collision occurs when distinct keys map to the same bucket.",
                            2),
                    descriptive("Hash Tables and Recursion", Difficulty.EASY,
                            "Explain recursion base cases and why a missing base case causes a stack overflow.",
                            List.of("A base case stops recursion",
                                    "Each call adds a stack frame",
                                    "Infinite recursion exhausts the stack"),
                            "A missing or unreachable base case leads to unbounded stack growth.",
                                                        5)),
            sampleCourse("DS301", "Database Systems",
                    // Relational Modeling
                    mcq("Relational Modeling", Difficulty.EASY,
                            "What does a primary key ensure?",
                            List.of("Uniqueness and non-null", "Fast indexing only",
                                    "Encryption", "A foreign key"),
                            "Uniqueness and non-null",
                            "A primary key uniquely identifies each row and cannot be null.",
                            2),
                    descriptive("Relational Modeling", Difficulty.MEDIUM,
                            "Explain normalization and how it reduces update anomalies.",
                            List.of("Breaking data into related tables",
                                    "Removing redundant storage",
                                    "Consistency across updates"),
                            "Normalization organizes data to reduce duplication and update anomalies.",
                            5),
                    multi("Relational Modeling", Difficulty.HARD,
                            "Which constraints help enforce referential and domain integrity?",
                            List.of("PRIMARY KEY", "FOREIGN KEY", "UNIQUE", "CHECK"),
                            List.of("PRIMARY KEY", "FOREIGN KEY", "UNIQUE", "CHECK"),
                            "These constraints enforce key, reference, uniqueness, and value-domain rules.",
                            3),

                    // SQL Queries
                    mcq("SQL Queries", Difficulty.MEDIUM,
                            "Which clause filters rows?",
                            List.of("WHERE", "GROUP BY", "ORDER BY", "HAVING"),
                            "WHERE",
                            "WHERE filters rows before grouping; HAVING filters groups.",
                            2),
                    descriptive("SQL Queries", Difficulty.EASY,
                            "Write a SQL query that lists each course with the number of enrolled students, including zero.",
                            List.of("LEFT JOIN enrollments to courses",
                                    "GROUP BY course",
                                    "COUNT enrollments with COALESCE"),
                            "Use a left join and count to include courses with no enrollments.",
                            5),
                    multi("SQL Queries", Difficulty.HARD,
                            "Which clauses can be used in a single SELECT query?",
                            List.of("SELECT", "WHERE", "GROUP BY", "ORDER BY"),
                            List.of("SELECT", "WHERE", "GROUP BY", "ORDER BY"),
                            "These clauses form a standard SELECT query; HAVING can also follow GROUP BY.",
                            3),

                    // Indexes and Constraints
                    mcq("Indexes and Constraints", Difficulty.HARD,
                            "What is the main trade-off of adding an index?",
                            List.of("Faster reads, slower writes", "Faster writes only",
                                    "No effect", "Only uses memory"),
                            "Faster reads, slower writes",
                            "Indexes speed lookups but add write and storage overhead.",
                            2),
                    aptitude("Indexes and Constraints", Difficulty.MEDIUM,
                            "A query filters a 1,000,000-row table by an unindexed column and scans every row. What is the likely execution plan?",
                            List.of("Full table scan", "Index-only scan",
                                    "Hash join", "Recursive query"),
                            "Full table scan",
                            "Without an index, the database may inspect every row.",
                            2),
                    descriptive("Indexes and Constraints", Difficulty.EASY,
                            "Explain PRIMARY KEY, FOREIGN KEY, UNIQUE, and NOT NULL with an example.",
                            List.of("Primary key identifies a row",
                                    "Foreign key references another table",
                                    "Unique prevents duplicates; not null forbids blanks"),
                            "Constraints protect data integrity at the database level.",
                            5),

                    // Transactions
                    mcq("Transactions", Difficulty.MEDIUM,
                            "Which ACID property means all transaction steps succeed or fail together?",
                            List.of("Atomicity", "Isolation", "Durability", "Consistency"),
                            "Atomicity",
                            "Atomicity makes a transaction all-or-nothing.",
                            2),
                    aptitude("Transactions", Difficulty.HARD,
                            "A transaction transfers $100 from A to B. The update to A succeeds but the update to B fails before commit. What should happen?",
                            List.of("Rollback the A update", "Commit both",
                                    "Leave A debited", "Delete A"),
                            "Rollback the A update",
                            "Without commit, the transaction must be rolled back to preserve atomicity.",
                            2),
                    descriptive("Transactions", Difficulty.EASY,
                            "Explain COMMIT, ROLLBACK, and the ACID properties.",
                            List.of("COMMIT finalizes changes",
                                    "ROLLBACK discards them",
                                    "Atomicity, consistency, isolation, durability"),
                            "Transactions provide reliable, isolated, durable unit-of-work semantics.",
                            5),

                    // Database Security and Performance
                    mcq("Database Security and Performance", Difficulty.EASY,
                            "What is the principle of least privilege?",
                            List.of("Grant only required access", "Grant all privileges to users",
                                    "Disable audit logs", "Avoid backups"),
                            "Grant only required access",
                            "Least privilege limits access to what a user or process needs.",
                            2),
                    descriptive("Database Security and Performance", Difficulty.MEDIUM,
                            "Describe backup/restore and the trade-offs of indexing.",
                            List.of("Backups protect against data loss",
                                    "Restore verifies recovery",
                                    "Indexes speed reads but add write cost"),
                            "Regular backups and tested restores support recovery; indexes improve read performance.",
                            5),
                    multi("Database Security and Performance", Difficulty.HARD,
                            "Which can improve query performance?",
                            List.of("Adding an appropriate index",
                                    "Filtering with selective WHERE clauses",
                                    "Using EXPLAIN to identify a full scan",
                                    "Selecting every column with SELECT *"),
                            List.of("Adding an appropriate index",
                                    "Filtering with selective WHERE clauses",
                                    "Using EXPLAIN to identify a full scan"),
                            "Indexes, selective filters, and query plans help; SELECT * adds unnecessary data movement.",
                            3)),

            sampleCourse("WD101", "Web Development with React",
                    // Components and Props
                    mcq("Components and Props", Difficulty.EASY,
                            "In React, props are...",
                            List.of("Read-only inputs", "Mutable state",
                                    "Database records", "Cookies"),
                            "Read-only inputs",
                            "Props flow from parent to child and are read-only.",
                            2),
                    descriptive("Components and Props", Difficulty.MEDIUM,
                            "Explain component composition and how props flow.",
                            List.of("Components nest inside other components",
                                    "Parents pass props to children",
                                    "Children can render slots or composition"),
                            "Composition builds UIs from small components; props are parent-to-child inputs.",
                            5),
                    multi("Components and Props", Difficulty.HARD,
                            "Which are React hooks?",
                            List.of("useState", "useEffect", "useRef", "useReducer"),
                            List.of("useState", "useEffect", "useRef", "useReducer"),
                            "All four are built-in React hooks.",
                            3),

                    // State and Events
                    mcq("State and Events", Difficulty.MEDIUM,
                            "What typically causes a component to re-render after a state update?",
                            List.of("State change", "CSS class name",
                                    "HTML comment", "HTTP header"),
                            "State change",
                            "A state update schedules a re-render when the component is mounted.",
                            2),
                    aptitude("State and Events", Difficulty.HARD,
                            "A button click should update a counter. Which pattern is correct?",
                            List.of("Call the setter with a new value",
                                    "Mutate state directly",
                                    "Use a global variable",
                                    "Ignore state"),
                            "Call the setter with a new value",
                            "Use the state setter to trigger a controlled update.",
                            2),
                    descriptive("State and Events", Difficulty.EASY,
                            "Explain controlled versus uncontrolled form inputs.",
                            List.of("Controlled inputs use state and onChange",
                                    "Uncontrolled inputs use the DOM/ref",
                                    "Controlled values are React-driven"),
                            "Controlled inputs keep form state in React; uncontrolled inputs rely on the DOM.",
                            5),

                    // Forms and Lists
                    mcq("Forms and Lists", Difficulty.HARD,
                            "Why do list items need stable keys?",
                            List.of("Help React identify items",
                                    "Make them global",
                                    "Add styling",
                                    "Prevent routing"),
                            "Help React identify items",
                            "Keys help React reconcile list items efficiently.",
                            2),
                    multi("Forms and Lists", Difficulty.MEDIUM,
                            "Which are true about controlled inputs?",
                            List.of("The input value comes from state",
                                    "Changes update state",
                                    "The DOM is the only source of value",
                                    "The handler updates state"),
                            List.of("The input value comes from state",
                                    "Changes update state",
                                    "The handler updates state"),
                            "Controlled inputs derive values from state and update it through handlers.",
                            3),
                    descriptive("Forms and Lists", Difficulty.EASY,
                            "Build a simple signup form with validation; describe the flow.",
                            List.of("Controlled fields and state",
                                    "Validate on submit or change",
                                    "Show errors and submit"),
                            "A controlled form keeps values in state and validates before submission.",
                            5),

                    // Hooks and Effects
                    mcq("Hooks and Effects", Difficulty.MEDIUM,
                            "What does an empty dependency array mean in useEffect?",
                            List.of("Run once after mount", "Run every render",
                                    "Never run", "Run only on unmount"),
                            "Run once after mount",
                            "An empty dependency array runs after the initial mount and skips later runs.",
                            2),
                    aptitude("Hooks and Effects", Difficulty.HARD,
                            "An effect sets an interval and returns a cleanup. What happens if a dependency changes?",
                            List.of("Cleanup runs, then the effect runs again",
                                    "The interval leaks forever",
                                    "The component unmounts",
                                    "The timer is ignored"),
                            "Cleanup runs, then the effect runs again",
                            "React runs the cleanup before re-running the effect for changed dependencies.",
                            2),
                    descriptive("Hooks and Effects", Difficulty.EASY,
                            "Explain useEffect dependencies and cleanup with an example.",
                            List.of("Dependencies control re-runs",
                                    "Cleanup handles unmount or re-runs",
                                    "Examples: timers, subscriptions"),
                            "Effects synchronize external systems and must clean up after themselves.",
                            5),

                    // Routing and Data Fetching
                    mcq("Routing and Data Fetching", Difficulty.EASY,
                            "Which library is commonly used for client-side routing in React?",
                            List.of("React Router", "Mongoose", "Express", "jQuery"),
                            "React Router",
                            "React Router provides client-side routes and navigation.",
                            2),
                    descriptive("Routing and Data Fetching", Difficulty.MEDIUM,
                            "Explain loading, error, and empty states when fetching data.",
                            List.of("Show loading while waiting",
                                    "Show a recoverable error on failure",
                                    "Show an empty state when no data"),
                            "Clear loading, error, and empty states improve usability.",
                            5),
                    multi("Routing and Data Fetching", Difficulty.HARD,
                            "Which are good practices for data fetching?",
                            List.of("Track loading and error states",
                                    "Handle failures gracefully",
                                    "Cancel or ignore stale responses",
                                    "Use only hard-coded data"),
                            List.of("Track loading and error states",
                                    "Handle failures gracefully",
                                    "Cancel or ignore stale responses"),
                            "Robust fetching handles states, failures, and out-of-order responses.",
                            3)),

            sampleCourse("PL101", "Placement Preparation",
                    // Resume and STAR
                    mcq("Resume and STAR", Difficulty.EASY,
                            "What does STAR stand for?",
                            List.of("Situation, Task, Action, Result",
                                    "Start, Test, Analyze, Repeat",
                                    "Story, Task, Ask, Review",
                                    "Situation, Target, Action, Result"),
                            "Situation, Task, Action, Result",
                            "STAR structures behavioral answers around context, task, action, and result.",
                            2),
                    descriptive("Resume and STAR", Difficulty.MEDIUM,
                            "Explain how to write a resume bullet with a measurable result.",
                            List.of("Use an action verb",
                                    "Include the task or context",
                                    "Add a measurable outcome"),
                            "Strong bullets show what you did and the measurable impact.",
                            5),
                    multi("Resume and STAR", Difficulty.HARD,
                            "Which improve a resume bullet?",
                            List.of("Measurable impact", "Action verb",
                                    "Relevant context", "Personal hobbies"),
                            List.of("Measurable impact", "Action verb", "Relevant context"),
                            "Impact, action verbs, and context make bullets credible and specific.",
                            3),

                    // Aptitude
                    mcq("Aptitude", Difficulty.MEDIUM,
                            "What is a good strategy for a timed aptitude test?",
                            List.of("Prioritize easier marks and revisit hard items",
                                    "Stall on one question",
                                    "Guess randomly without a strategy",
                                    "Skip all review"),
                            "Prioritize easier marks and revisit hard items",
                            "Time management maximizes attempted marks; review remains useful.",
                            2),
                    aptitude("Aptitude", Difficulty.HARD,
                            "A series: 2, 6, 18, 54, ?",
                            List.of("108", "162", "216", "270"),
                            "162",
                            "Each term is multiplied by 3; 54 * 3 = 162.",
                            2),
                    descriptive("Aptitude", Difficulty.EASY,
                            "How should you review mistakes after an aptitude test?",
                            List.of("Identify the underlying gap",
                                    "Practice similar questions",
                                    "Track recurring errors"),
                            "Review turns mistakes into targeted practice.",
                            5),

                    // Communication
                    mcq("Communication", Difficulty.HARD,
                            "Which is a good group-discussion contribution?",
                            List.of("Listening and building on others",
                                    "Talking over everyone",
                                    "Only personal stories",
                                    "Ignoring the topic"),
                            "Listening and building on others",
                            "Good discussion contributions listen, clarify, and build on ideas.",
                            2),
                    aptitude("Communication", Difficulty.MEDIUM,
                            "An interviewer asks you to clarify a vague question. What is the best response?",
                            List.of("Ask clarifying questions and restate the goal",
                                    "Start answering immediately",
                                    "Refuse to answer",
                                    "Change the subject"),
                            "Ask clarifying questions and restate the goal",
                            "Clarifying requirements leads to a more accurate answer.",
                            2),
                    descriptive("Communication", Difficulty.EASY,
                            "Explain STAR with a behavioral example.",
                            List.of("Situation and task set context",
                                    "Action describes your steps",
                                    "Result states the outcome"),
                            "STAR turns a behavioral experience into a clear, structured answer.",
                            5),

                    // Technical Interviews
                    mcq("Technical Interviews", Difficulty.EASY,
                            "What should you do before writing code in an interview?",
                            List.of("Clarify requirements and examples",
                                    "Start typing immediately",
                                    "Ask for the answer",
                                    "Skip edge cases"),
                            "Clarify requirements and examples",
                            "Clarifying inputs, outputs, and constraints prevents rework.",
                            2),
                    aptitude("Technical Interviews", Difficulty.HARD,
                            "A solution is O(n^2) for n=10,000. Roughly how many operations?",
                            List.of("About 10,000", "About 100,000",
                                    "About 1,000,000", "About 100,000,000"),
                            "About 100,000,000",
                            "n^2 for 10,000 is 100,000,000 operations.",
                            2),
                    descriptive("Technical Interviews", Difficulty.MEDIUM,
                            "Describe a structured approach to a coding interview.",
                            List.of("Clarify requirements",
                                    "Discuss examples and edge cases",
                                    "Design, code, test, and explain complexity"),
                            "A structured approach communicates reasoning and produces reliable code.",
                            5),

                    // Mock Interviews and Feedback
                    mcq("Mock Interviews and Feedback", Difficulty.MEDIUM,
                            "What is the best use of mock interview feedback?",
                            List.of("Target one improvement at a time",
                                    "Ignore repeated gaps",
                                    "Only repeat the same mock",
                                    "Avoid practice"),
                            "Target one improvement at a time",
                            "Focused practice on specific gaps leads to measurable improvement.",
                            2),
                    aptitude("Mock Interviews and Feedback", Difficulty.EASY,
                            "Which improves an interview plan most?",
                            List.of("Practice, feedback, and rechecks",
                                    "A wish list",
                                    "No follow-up",
                                    "Only reading"),
                            "Practice, feedback, and rechecks",
                            "Iterative practice with feedback and review improves readiness.",
                            2),
                    descriptive("Mock Interviews and Feedback", Difficulty.HARD,
                            "Describe how to build a feedback loop from mock interviews.",
                            List.of("Record or note gaps",
                                    "Practice targeted improvements",
                                    "Re-test and compare"),
                            "A feedback loop turns mock results into repeatable improvement.",
                            5)));}
