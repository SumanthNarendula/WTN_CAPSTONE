package com.wtn.validation.exception;

public class InvalidMarksException extends RuntimeException {
    public InvalidMarksException(Double marks) {
        super("Invalid marks value: " + marks + ". Marks must be between 0 and 100.");
    }
}
