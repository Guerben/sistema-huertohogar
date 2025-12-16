package com.huertohogar.backend.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Credenciales para iniciar sesión")
public class LoginRequest {

    @Schema(description = "Email del usuario", example = "juan.perez@example.com", required = true)
    private String email;

    @Schema(description = "Contraseña del usuario", example = "password123", required = true)
    private String password;

    public LoginRequest() {
    }

    public LoginRequest(String email, String password) {
        this.email = email;
        this.password = password;
    }

    public String getEmail() {
        return this.email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return this.password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

}
