package com.huertohogar.backend.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@EnableWebSecurity
@Configuration
@EnableMethodSecurity
public class SecurityConfig {
    @Autowired
    private JwtAuthenticationFilter jwtAuthenticationFilter;

    @Value("${frontend.allowed-origins:http://localhost:3000,http://127.0.0.1:5500}")
    private String frontendAllowedOrigins;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http

                .csrf(csrf -> csrf.disable())
                // Habilitar CORS en la cadena de seguridad para permitir preflight desde el
                // navegador
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))

                // Configurar qué endpoints son públicos y cuáles protegidos
                .authorizeHttpRequests(auth -> auth
                        // === RUTAS PÚBLICAS ===
                        // Autenticación: TODOS los endpoints /api/auth/** son públicos
                        // (el control de permisos se hace dentro del endpoint)
                        .requestMatchers("/api/auth/**").permitAll()

                        // GET públicos para productos y categorías (para browsing)
                        .requestMatchers(HttpMethod.GET, "/api/categorias/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/productos/**").permitAll()

                        // Documentación OpenAPI / Swagger UI
                        .requestMatchers("/v3/api-docs/**", "/swagger-ui/**", "/swagger-ui.html").permitAll()
                        // Permitir preflight OPTIONS a todo el API
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                        // Pagos: endpoints en inglés en el controller — deben estar disponibles según
                        // tests
                        .requestMatchers("/api/payments/**").permitAll()

                        // === RUTAS PROTEGIDAS (requieren autenticación) ===
                        // Usuarios: solo acceso autenticado
                        .requestMatchers("/api/usuarios/**").authenticated()

                        // Roles: solo acceso autenticado
                        .requestMatchers("/api/roles/**").authenticated()

                        // Rutas en español que representan funcionalidades protegidas
                        .requestMatchers("/api/pagos/**").authenticated()
                        .requestMatchers("/api/ordenes/**").authenticated()

                        // Cualquier otra ruta no especificada requiere autenticación
                        .anyRequest().authenticated())

                // Configurar sesiones: permitir sesiones cuando se usen métodos de login
                // basados en sesión
                .sessionManagement(session -> session
                        .sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED))

                // Agregar filtro JWT antes del filtro de autenticación estándar
                .addFilterBefore(jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class);

        // Habilitar OAuth2 login opcional (social login)
        // NOTA: Descomentar cuando tengas configuradas credenciales OAuth2 en
        // application.properties
        // http.oauth2Login(oauth2 -> oauth2
        // .defaultSuccessUrl("/api/auth/oauth2/success", true));

        return http.build();
    }

    // Configuración global de CORS para permitir peticiones desde el frontend
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        // Permitir credenciales (cookies/headers) y usar orígenes explícitos
        configuration.setAllowCredentials(true);

        // Leer orígenes permitidos desde property (coma-separados)
        String[] origins = frontendAllowedOrigins.split(",");
        for (String o : origins) {
            String origin = o.trim();
            if (!origin.isEmpty()) {
                // Usamos allowedOriginPatterns para soportar host.docker.internal o subdominios
                configuration.addAllowedOriginPattern(origin);
            }
        }

        configuration.addAllowedHeader("*");
        configuration.addAllowedMethod("GET");
        configuration.addAllowedMethod("POST");
        configuration.addAllowedMethod("PUT");
        configuration.addAllowedMethod("DELETE");
        configuration.addAllowedMethod("OPTIONS");
        configuration.addExposedHeader("Authorization");

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

}
