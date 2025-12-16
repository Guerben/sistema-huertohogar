package com.huertohogar.backend.dto;

import java.time.LocalDateTime;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Información completa del usuario")
public class UsuarioDTO {

    @Schema(description = "ID único del usuario", example = "1")
    private Long id;

    @Schema(description = "Nombre completo del usuario", example = "Juan Pérez")
    private String nombre;

    @Schema(description = "Email del usuario", example = "juan.perez@example.com")
    private String email;

    @Schema(description = "Contraseña del usuario (nunca se devuelve en respuestas)", hidden = true)
    private String password;

    @Schema(description = "Número de teléfono", example = "+56912345678")
    private String telefono;

    @Schema(description = "Dirección completa", example = "Av. Libertador 123")
    private String direccion;

    @Schema(description = "RUT del usuario", example = "12345678-9")
    private String rut;

    @Schema(description = "Región", example = "Región Metropolitana")
    private String region;

    @Schema(description = "Comuna", example = "Santiago")
    private String comuna;

    @Schema(description = "País", example = "Chile")
    private String pais;

    @Schema(description = "ID del rol", example = "2")
    private Long rolId;

    @Schema(description = "Nombre del rol", example = "CLIENTE", allowableValues = { "CLIENTE", "ADMIN" })
    private String rolNombre;

    @Schema(description = "Fecha de creación del usuario", example = "2024-01-15T10:30:00")
    private LocalDateTime fechaCreacion;

    public UsuarioDTO() {
    }

    public UsuarioDTO(Long id, String nombre, String email, String password, String telefono, String direccion,
            String rut, String region, String comuna, String pais, Long rolId, String rolNombre,
            LocalDateTime fechaCreacion) {
        this.id = id;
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
        this.rolNombre = rolNombre;
        this.fechaCreacion = fechaCreacion;
    }

    public Long getId() {
        return this.id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public String getRolNombre() {
        return this.rolNombre;
    }

    public void setRolNombre(String rolNombre) {
        this.rolNombre = rolNombre;
    }

    public LocalDateTime getFechaCreacion() {
        return this.fechaCreacion;
    }

    public void setFechaCreacion(LocalDateTime fechaCreacion) {
        this.fechaCreacion = fechaCreacion;
    }

    // Compatibility alias for older code/tests that expect Spanish-style getter
    public Long getId_usuario() {
        return this.id;
    }

    public void setId_usuario(Long id) {
        this.id = id;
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
