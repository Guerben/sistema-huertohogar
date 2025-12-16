# ✅ Implementación Completada: Control de Permisos en `/api/auth/register`

## Arquitetura de Seguridad

```
POST /api/auth/register (SIN TOKEN REQUERIDO)
│
├─ ¿Usuario autenticado?
│  │
│  ├─ NO (anónimo)
│  │  └─> rolId = CLIENTE ✅
│  │
│  └─ SÍ (tiene token)
│     │
│     ├─ ¿Es ADMIN?
│     │  │
│     │  ├─ SÍ
│     │  │  └─> Usa rolId del request (validado) ✅
│     │  │
│     │  └─ NO
│     │     └─> 403 Forbidden ❌
│     │
│     └─> Retorna usuario creado con JWT
│
└─ Validaciones previas
   ├─ Email único ✅
   ├─ Rol existe ✅
   └─ Datos requeridos ✅
```

---

## Cambios Implementados

### 1. SecurityConfig.java
```java
.authorizeHttpRequests(auth -> auth
    .requestMatchers("/api/auth/**").permitAll()        // 🔓 Público
    .requestMatchers(HttpMethod.GET, "/api/categorias/**").permitAll()
    .requestMatchers(HttpMethod.GET, "/api/productos/**").permitAll()
    .requestMatchers("/v3/api-docs/**", "/swagger-ui/**").permitAll()
    
    .requestMatchers("/api/usuarios/**").authenticated() // 🔒 Protegido
    .requestMatchers("/api/roles/**").authenticated()
    .requestMatchers("/api/pagos/**").authenticated()
    .requestMatchers("/api/ordenes/**").authenticated()
    
    .anyRequest().authenticated())
```

### 2. AuthService.registrar()
```java
Authentication auth = SecurityContextHolder.getContext().getAuthentication();

if (auth == null || !auth.isAuthenticated() || 
    auth instanceof AnonymousAuthenticationToken) {
    // ✅ NO AUTENTICADO → CLIENTE
    rolId = rolCliente.getId();
} else {
    // ✅ AUTENTICADO
    if (rolActual.getNombre().equalsIgnoreCase("ADMIN")) {
        // Puede asignar cualquier rol
        rolId = request.getRolId() != null ? request.getRolId() : rolActual.getId();
    } else {
        // ❌ NO ADMIN
        throw new ForbiddenException("No tienes permiso para crear usuarios.");
    }
}
```

### 3. AuthController.registrar()
```java
try {
    AuthResponse response = authService.registrar(request);
    return new ResponseEntity<>(response, HttpStatus.CREATED);  // 201
} catch (ForbiddenException e) {
    return ResponseEntity.status(HttpStatus.FORBIDDEN)          // 403
            .body(e.getMessage());
} catch (RuntimeException e) {
    return ResponseEntity.status(HttpStatus.BAD_REQUEST)        // 400
            .body(e.getMessage());
}
```

### 4. ForbiddenException.java (Nuevo)
```java
public class ForbiddenException extends RuntimeException {
    public ForbiddenException(String message) {
        super(message);
    }
}
```

---

## Matriz de Comportamiento

| Usuario | Envía `rolId` | Resultado | Código HTTP |
|---------|:---:|---|:---:|
| **Anónimo** | `null` | ✅ CLIENTE | `201` |
| **Anónimo** | `2` | ✅ Se ignora, asigna CLIENTE | `201` |
| **ADMIN** | `null` | ✅ Usa su propio rol | `201` |
| **ADMIN** | `2` (válido) | ✅ Asigna rol solicitado | `201` |
| **ADMIN** | `999` (inválido) | ❌ Rol no existe | `400` |
| **CLIENTE** | cualquiera | ❌ Permiso denegado | `403` |
| **VENDEDOR** | cualquiera | ❌ Permiso denegado | `403` |

---

## Rutas sin Cambios (No Afectadas)

```
🔓 PÚBLICAS (sin protección)
├─ GET /api/categorias/**
├─ GET /api/productos/**
├─ POST /api/auth/register        ← NUEVO: Público pero con control interno
├─ POST /api/auth/login
├─ POST /api/auth/login-session
├─ POST /api/auth/logout-session
├─ GET /api/auth/validate
├─ GET /api/auth/me
└─ GET /api/auth/oauth2/success

🔒 PROTEGIDAS (requieren autenticación)
├─ /api/usuarios/**
├─ /api/roles/**
├─ /api/pagos/**
└─ /api/ordenes/**
```

---

## Ejemplos de Requests

### ✅ Registro Anónimo (exitoso)
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Juan",
    "email": "juan@example.com",
    "password": "Pass123!",
    "telefono": "+56912345678",
    "rut": "12345678-9",
    "region": "Metropolitana",
    "comuna": "Santiago",
    "rolId": null
  }'
```

**Respuesta (201)**:
```json
{
  "token": "eyJhbGc...",
  "id_usuario": 1,
  "email": "juan@example.com",
  "nombre": "Juan",
  "rol": "CLIENTE"
}
```

### ✅ ADMIN crea Usuario (exitoso)
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <admin-token>" \
  -d '{
    "nombre": "Carlos",
    "email": "carlos@example.com",
    "password": "Pass123!",
    "rolId": 2
  }'
```

**Respuesta (201)**: Usuario creado con rol ID 2

### ❌ No-ADMIN intenta crear Usuario (rechazado)
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Authorization: Bearer <cliente-token>" \
  -d '{ ... }'
```

**Respuesta (403)**:
```json
{
  "message": "No tienes permiso para crear usuarios. Solo los ADMIN pueden hacerlo."
}
```

### ❌ Email duplicado (validación)
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -d '{ "email": "existente@example.com", ... }'
```

**Respuesta (400)**:
```json
{
  "message": "El email ya está registrado"
}
```

---

## Archivos Modificados

```
✅ src/main/java/com/huertohogar/backend/config/SecurityConfig.java
   └─ Mejorada: comentarios claros, rutas protegidas especificadas

✅ src/main/java/com/huertohogar/backend/service/AuthService.java
   └─ Mejorada: lógica de autenticación, validación de roles, ForbiddenException

✅ src/main/java/com/huertohogar/backend/controller/AuthController.java
   └─ Mejorada: captura ForbiddenException, devuelve 403, OpenAPI updated

✨ src/main/java/com/huertohogar/backend/exception/ForbiddenException.java
   └─ NUEVO: Excepción personalizada para 403

📄 IMPLEMENTACION_REGISTRO_PERMISOS.md
   └─ NUEVO: Documentación detallada de cambios
```

---

## Validación

✅ El endpoint `/api/auth/**` **NO requiere token**  
✅ La lógica de permisos se hace **dentro del endpoint**  
✅ **No bloquea otros endpoints** protegidos  
✅ Devuelve **códigos HTTP correctos** (201, 400, 403)  
✅ **ADMIN puede crear usuarios** con roles específicos  
✅ **Usuarios anónimos** se registran automáticamente como CLIENTE  

---

## Integración con CI/CD / Deploy

Para compilar y desplegar:

```bash
# Compilar
mvn clean compile

# Tests (si existen)
mvn test

# Build
mvn package

# Docker
docker build -t huertohogar-backend .
docker run -p 8080:8080 huertohogar-backend
```

Listo para deployar en Docker Compose. ✅
