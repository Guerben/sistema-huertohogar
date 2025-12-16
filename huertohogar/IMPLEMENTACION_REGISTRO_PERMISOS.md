# Implementación: Control de Permisos en Endpoint POST /api/auth/register

## Resumen de Cambios

Se han implementado los siguientes cambios para permitir que el endpoint `POST /api/auth/register` sea públicamente accesible, pero con control de permisos según el rol del usuario autenticado.

---

## 1. Nueva Clase de Excepción: `ForbiddenException`

**Ubicación**: `src/main/java/com/huertohogar/backend/exception/ForbiddenException.java`

```java
public class ForbiddenException extends RuntimeException {
    public ForbiddenException(String message) {
        super(message);
    }

    public ForbiddenException(String message, Throwable cause) {
        super(message, cause);
    }
}
```

**Propósito**: Distinguir entre errores de validación (400 Bad Request) y errores de permiso (403 Forbidden).

---

## 2. Actualización de `SecurityConfig.java`

**Cambios realizados**:

- ✅ **Ruta `/api/auth/**` completamente pública**: Sin necesidad de token, permite registro anónimo
- ✅ **Rutas GET públicas**: `/api/categorias/**` y `/api/productos/**` (para browsing)
- ✅ **Rutas protegidas especificadas**: `/api/usuarios/**`, `/api/roles/**`, `/api/pagos/**`, `/api/ordenes/**`
- ✅ **Comentarios mejorados**: Claridad en qué rutas son públicas vs protegidas

**Beneficio**: Control granular de qué se protege, evitando bloqueos innecesarios en otros endpoints.

---

## 3. Actualización de `AuthService.registrar()`

**Cambios realizados**:

### a) Detección de Autenticación
```java
Authentication auth = SecurityContextHolder.getContext().getAuthentication();

if (auth == null || !auth.isAuthenticated() || auth instanceof AnonymousAuthenticationToken) {
    // Usuario no autenticado: asignar rol CLIENTE
}
```

### b) Lógica de Permisos por Rol

| Escenario | Comportamiento |
|-----------|---|
| **No autenticado** | ✅ Ignora `rolId`, asigna automáticamente rol `CLIENTE` |
| **Autenticado + ADMIN** | ✅ Puede asignar cualquier rol si proporciona `rolId`, o usar su propio rol |
| **Autenticado + Otro rol** | ❌ Lanza `ForbiddenException` (403) |

### c) Validación de Rol
```java
if (request.getRolId() != null) {
    // Validar que el rol existe antes de asignarlo
    rolRepository.findById(request.getRolId())
        .orElseThrow(() -> new RuntimeException("Rol solicitado no existe"));
    rolId = request.getRolId();
}
```

---

## 4. Actualización de `AuthController.registrar()`

**Cambios realizados**:

- ✅ Importar `ForbiddenException`
- ✅ Capturar `ForbiddenException` y devolver **HTTP 403**
- ✅ Capturar `RuntimeException` y devolver **HTTP 400**
- ✅ Actualizar documentación OpenAPI con código de respuesta 403

```java
@PostMapping("/register")
public ResponseEntity<?> registrar(@RequestBody RegisterRequest request) {
    try {
        AuthResponse response = authService.registrar(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    } catch (ForbiddenException e) {
        return ResponseEntity
                .status(HttpStatus.FORBIDDEN)
                .body(e.getMessage());
    } catch (RuntimeException e) {
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(e.getMessage());
    }
}
```

---

## Flujos de Uso

### 1️⃣ Registro de usuario anónimo (sin token)
```bash
POST /api/auth/register
Content-Type: application/json

{
  "nombre": "Juan Pérez",
  "email": "juan@example.com",
  "password": "securePassword123",
  "telefono": "+56912345678",
  "direccion": "Calle 123",
  "rut": "12345678-9",
  "region": "Metropolitana",
  "comuna": "Santiago",
  "rolId": null  // Se ignora, se asigna CLIENTE automáticamente
}
```

**Respuesta**: `201 Created`
```json
{
  "token": "eyJhbGc...",
  "id_usuario": 1,
  "email": "juan@example.com",
  "nombre": "Juan Pérez",
  "rol": "CLIENTE"
}
```

---

### 2️⃣ ADMIN crea usuario con rol específico (con token)
```bash
POST /api/auth/register
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "nombre": "Carlos Admin",
  "email": "carlos@example.com",
  "password": "adminPass123",
  "rolId": 2  // ID del rol VENDEDOR
}
```

**Respuesta**: `201 Created`

---

### 3️⃣ Usuario no-ADMIN intenta crear usuario (con token)
```bash
POST /api/auth/register
Authorization: Bearer <non-admin-token>
Content-Type: application/json

{
  "nombre": "Intento Usuario",
  "email": "intento@example.com",
  "password": "pass123"
}
```

**Respuesta**: `403 Forbidden`
```json
{
  "message": "No tienes permiso para crear usuarios. Solo los ADMIN pueden hacerlo."
}
```

---

## Impacto en Otros Endpoints

✅ **Sin cambios negativos**:
- `/api/categorias/**` (GET) → Sigue siendo público
- `/api/productos/**` (GET) → Sigue siendo público
- `/api/usuarios/**` → Sigue siendo protegido (requiere autenticación)
- `/api/roles/**` → Sigue siendo protegido
- `/api/pagos/**` → Sigue siendo protegido
- `/api/ordenes/**` → Sigue siendo protegido
- Todos los demás endpoints → Protegidos por defecto

El filtro JWT (`JwtAuthenticationFilter`) **NO está bloqueando** `/api/auth/**`, ya que Spring Security permite que pase sin autenticación.

---

## Archivos Modificados

| Archivo | Cambios |
|---------|---------|
| `SecurityConfig.java` | Comentarios mejorados, rutas protegidas especificadas |
| `AuthService.java` | Lógica de detección de autenticación, validación de roles, lanza `ForbiddenException` |
| `AuthController.java` | Captura `ForbiddenException`, devuelve 403, documentación OpenAPI actualizada |
| `ForbiddenException.java` | **Nuevo archivo** - Excepción personalizada para errores 403 |

---

## Próximos Pasos Opcionales

1. **Añadir validaciones adicionales** en `RegisterRequest` (email válido, password fuerte, etc.)
2. **Implementar rate limiting** para evitar spam en `/api/auth/register`
3. **Registrar auditoría** (quién creó qué usuario y cuándo)
4. **Enviar email de confirmación** tras registro exitoso
5. **Implementar OAuth2** si es necesario social login

---

## Conclusión

El endpoint `/api/auth/register` ahora es:
- ✅ **Accesible públicamente** sin token
- ✅ **Seguro**: Control de permisos basado en rol
- ✅ **Flexible**: Permite ADMIN crear usuarios con roles específicos
- ✅ **No invasivo**: No afecta otros endpoints ni el filtro JWT general
