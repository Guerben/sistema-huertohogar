package com.huertohogar.backend.exception;

/**
 * Excepción lanzada cuando un usuario no tiene permisos para realizar una
 * acción
 * Típicamente resulta en un error HTTP 403 Forbidden
 */
public class ForbiddenException extends RuntimeException {
    public ForbiddenException(String message) {
        super(message);
    }

    public ForbiddenException(String message, Throwable cause) {
        super(message, cause);
    }
}
