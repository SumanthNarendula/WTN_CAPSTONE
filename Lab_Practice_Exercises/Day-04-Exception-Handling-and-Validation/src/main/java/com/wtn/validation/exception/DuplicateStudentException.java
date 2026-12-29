package com.wtn.validation.exception;

public class DuplicateStudentException extends RuntimeException {
    public DuplicateStudentException(String email) {
        super("Student already exists with email: " + email);
    }
}
