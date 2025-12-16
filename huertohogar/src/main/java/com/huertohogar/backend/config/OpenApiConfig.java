package com.huertohogar.backend.config;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import io.swagger.v3.oas.models.tags.Tag;

@Configuration
public class OpenApiConfig {

        @Value("${OPENAPI_SERVER_URL:http://localhost:8080}")
        private String openapiServerUrl;

        @Bean
        public OpenAPI customOpenAPI() {
                final String securitySchemeName = "bearerAuth";

                return new OpenAPI()
                                // Security configuration
                                .addSecurityItem(new SecurityRequirement().addList(securitySchemeName))
                                .components(new Components()
                                                .addSecuritySchemes(securitySchemeName,
                                                                new SecurityScheme()
                                                                                .name(securitySchemeName)
                                                                                .type(SecurityScheme.Type.HTTP)
                                                                                .scheme("bearer")
                                                                                .bearerFormat("JWT")
                                                                                .description("Ingresa el token JWT obtenido del endpoint /api/auth/login")))

                                // API Information
                                .info(new Info()
                                                .title("HuertoHogar API")
                                                .version("1.0.0")
                                                .description("""
                                                                API REST para la gestión del sistema HuertoHogar.

                                                                ## Autenticación
                                                                La mayoría de los endpoints requieren autenticación JWT.
                                                                Para autenticarte:
                                                                1. Registra un usuario en `/api/auth/register`
                                                                2. Inicia sesión en `/api/auth/login` para obtener el token
                                                                3. Haz clic en el botón 'Authorize' arriba y pega el token

                                                                ## Roles
                                                                - **CLIENTE**: Usuario estándar con acceso a productos y pedidos
                                                                - **ADMIN**: Administrador con acceso completo al sistema
                                                                """)
                                                .contact(new Contact()
                                                                .name("Equipo HuertoHogar")
                                                                .email("dev@huertohogar.local")
                                                                .url("https://huertohogar.local"))
                                                .license(new License()
                                                                .name("MIT License")
                                                                .url("https://opensource.org/licenses/MIT")))

                                // Servers
                                .servers(List.of(
                                                new Server()
                                                                .url(openapiServerUrl)
                                                                .description("Servidor de Desarrollo"),
                                                new Server()
                                                                .url("https://api.huertohogar.com")
                                                                .description("Servidor de Producción")))

                                // Tags for grouping endpoints
                                .tags(List.of(
                                                new Tag()
                                                                .name("Autenticación")
                                                                .description("Endpoints para registro, login y gestión de sesiones"),
                                                new Tag()
                                                                .name("Productos")
                                                                .description("Gestión del catálogo de productos"),
                                                new Tag()
                                                                .name("Pedidos")
                                                                .description("Gestión de pedidos de clientes"),
                                                new Tag()
                                                                .name("Usuarios")
                                                                .description("Gestión de usuarios (solo ADMIN)"),
                                                new Tag()
                                                                .name("Categorías")
                                                                .description("Gestión de categorías de productos")));
        }
}
