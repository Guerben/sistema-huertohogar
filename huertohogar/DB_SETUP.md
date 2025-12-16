# Crear la base de datos localmente (HuertoHogar)

Este documento explica cómo crear una base de datos nueva y conectarla al backend para desarrollo local (Windows).

## 1) Crear la base de datos y el usuario
- Abre Command Prompt y ve a la carpeta del backend:

  cd C:\Users\guerb\OneDrive\Escritorio\sistema-huertohogar\huertohogar

- Ejecuta el script con el cliente MySQL (te pedirá la contraseña de root):

  mysql -u root -p < scripts\create_database_and_user.sql

Esto creará la BD `tienda_huerto_hogar_v2` y el usuario `huertohogar` con contraseña `huertohogar_pw`.

> Cambia la contraseña antes de usarlo en entornos no locales.

### EC2 quick setup
Si vas a usar una instancia EC2 (Ubuntu), puedes ejecutar el script `scripts/setup_ec2.sh` para preparar la máquina (instalar Java, crear usuario `huertohogar` y crear el service template). Ejemplo (en la EC2 como root):

  # descargar el repo y situarse en la carpeta
  git clone <tu-repo-url> /opt/huertohogar-repo
  cd /opt/huertohogar-repo/huertohogar

  # ejecutar script (si deseas que MySQL se instale en la instancia omite --skip-mysql)
  sudo bash scripts/setup_ec2.sh

  # editar /etc/huertohogar/huertohogar.env con las variables de producción
  sudo cp huertohogar.env.example /etc/huertohogar/huertohogar.env
  sudo nano /etc/huertohogar/huertohogar.env

  # compilar y desplegar (opcional)
  sudo ./mvnw -DskipTests package
  sudo cp target/huertohogar-*.jar /opt/huertohogar/huertohogar.jar
  sudo chown root:huertohogar /opt/huertohogar/huertohogar.jar
  sudo systemctl daemon-reload
  sudo systemctl start huertohogar
  sudo journalctl -u huertohogar -f

> Nota: Si prefieres usar una base administrada (RDS/Cloud SQL) no instales MySQL en EC2; en ese caso configura la cadena de conexión en `/etc/huertohogar/huertohogar.env` apuntando al host remoto.

## 2) Ejecutar las migraciones (opcional)
- He incluido las migraciones en `src/main/resources/db/migration` (V1__init.sql y V2__add_user_profile_fields.sql).
- Añadí Flyway al `pom.xml`, por lo que si arrancas la aplicación con las credenciales apuntando a la nueva DB, Spring Boot aplicará las migraciones automáticamente.

Ejemplo (desde la carpeta `huertohogar`):

  set SPRING_DATASOURCE_URL=jdbc:mysql://127.0.0.1:3306/tienda_huerto_hogar_v2
  set SPRING_DATASOURCE_USERNAME=huertohogar
  set SPRING_DATASOURCE_PASSWORD=huertohogar_pw
  mvnw.cmd spring-boot:run -DskipTests

Si prefieres ejecutar las migraciones manualmente (sin Flyway):

  mysql -u huertohogar -p tienda_huerto_hogar_v2 < src\main\resources\db\migration\V1__init.sql
  mysql -u huertohogar -p tienda_huerto_hogar_v2 < src\main\resources\db\migration\V2__add_user_profile_fields.sql

## 3) Probar la conexión
- Una vez la app arranque, prueba:
  - http://localhost:8080/api/productos
  - http://localhost:8080/swagger-ui/index.html (si tienes Swagger habilitado)

## Notas
- Si usas Docker más adelante, podemos actualizar `docker-compose.yml` para crear la base y usar las credenciales nuevas.
- Para producción, usa contraseñas seguras y restringe el host permitido para el usuario MySQL (por ejemplo 'huertohogar'@'localhost' o a la red específica).
