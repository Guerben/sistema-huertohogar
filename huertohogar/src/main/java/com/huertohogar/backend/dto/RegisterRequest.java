package com.huertohogar.backend.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Datos necesarios para registrar un nuevo usuario en el sistema")
public class RegisterRequest {

    @Schema(description = "Nombre completo del usuario", example = "Juan Pérez", required = true)
    private String nombre;

    @Schema(description = "Correo electrónico del usuario", example = "juan.perez@example.com", required = true)
    private String email;

    @Schema(description = "Contraseña del usuario (mínimo 6 caracteres)", example = "password123", required = true)
    private String password;

    @Schema(description = "Número de teléfono del usuario", example = "+56912345678")
    private String telefono;

    @Schema(description = "Dirección (calle y número)", example = "Av. Libertador 123")
    private String direccion;

    @Schema(description = "RUT del usuario (formato chileno)", example = "12345678-9")
    private String rut;

    @Schema(description = "Región donde reside el usuario", example = "Región Metropolitana")
    private String region;

    @Schema(description = "Comuna donde reside el usuario", example = "Santiago")
    private String comuna;

    @Schema(description = "País donde reside el usuario", example = "Chile", defaultValue = "Chile")
    private String pais;

    @Schema(description = "ID del rol del usuario (opcional, por defecto se asigna CLIENTE)", example = "2")
    private Long rolId;

    public RegisterRequest() {
    }

    public RegisterRequest(String nombre, String email, String password, String telefono, String direccion, String rut,
            String region, String comuna, String pais, Long rolId) {
        this.nombre = nombre;
        this.email = email;
        this.password = password;
        this.telefono = telefono;
        this.direccion = direccion;
        this.rut = rut;
        this.region = region;
        this.comuna = comuna;
        this.pais = pais;
        this.rolId = rolId;
    }

    public String getNombre() {
        return this.nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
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

    public String getTelefono() {
        return this.telefono;
    }

    public void setTelefono(String telefono) {
        this.telefono = telefono;
    }

    public String getDireccion() {
        return this.direccion;
    }

    public void setDireccion(String direccion) {
        this.direccion = direccion;
    }

    public Long getRolId() {
        return this.rolId;
    }

    public void setRolId(Long rolId) {
        this.rolId = rolId;
    }

    public String getRut() {
        return this.rut;
    }

    public void setRut(String rut) {
        this.rut = rut;
    }

    public String getRegion() {
        return this.region;
    }

    public void setRegion(String region) {
        this.region = region;
    }

    public String getComuna() {
        return this.comuna;
    }

    public void setComuna(String comuna) {
        this.comuna = comuna;
    }

    public String getPais() {
        return this.pais;
    }

    public void setPais(String pais) {
        this.pais = pais;
    }

}
