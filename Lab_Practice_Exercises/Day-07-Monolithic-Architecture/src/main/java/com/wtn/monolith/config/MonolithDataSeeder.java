package com.wtn.monolith.config;

import com.wtn.monolith.course.Course;
import com.wtn.monolith.department.Department;
import com.wtn.monolith.marks.Marks;
import com.wtn.monolith.student.Student;
import jakarta.persistence.EntityManager;
import jakarta.transaction.Transactional;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class MonolithDataSeeder implements CommandLineRunner {

    private final EntityManager em;

    public MonolithDataSeeder(EntityManager em) {
        this.em = em;
    }

    @Override
    @Transactional
    public void run(String... args) {
        Long studentCount = em.createQuery("SELECT COUNT(s) FROM Student s", Long.class).getSingleResult();
        if (studentCount > 0) return;

        if (em.createQuery("SELECT COUNT(d) FROM Department d WHERE d.code = :code", Long.class)
                .setParameter("code", "CSE").getSingleResult() == 0) {
            em.persist(new Department("CSE", "Computer Science", "Dr. Rao"));
        }
        if (em.createQuery("SELECT COUNT(d) FROM Department d WHERE d.code = :code", Long.class)
                .setParameter("code", "ECE").getSingleResult() == 0) {
            em.persist(new Department("ECE", "Electronics & Communication", "Dr. Menon"));
        }
        if (em.createQuery("SELECT COUNT(d) FROM Department d WHERE d.code = :code", Long.class)
                .setParameter("code", "IT").getSingleResult() == 0) {
            em.persist(new Department("IT", "Information Technology", "Dr. Patel"));
        }

        Student s1 = new Student("Aarav Sharma", "CSE", "aarav.sharma@wtn.edu", 88.5);
        Student s2 = new Student("Priya Nair", "ECE", "priya.nair@wtn.edu", 92.0);
        em.persist(s1);
        em.persist(s2);

        Course c1 = new Course("CS101", "Java & Spring Boot", 4, "CSE");
        Course c2 = new Course("CS102", "Full Stack Web Development", 3, "IT");
        em.persist(c1);
        em.persist(c2);

        em.persist(new Marks(s1.getId(), c1.getId(), 89.0));
        em.persist(new Marks(s2.getId(), c1.getId(), 94.0));
    }
}
