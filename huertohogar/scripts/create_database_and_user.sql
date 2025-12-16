-- Create database and dedicated user for HuertoHogar
-- Usage: mysql -u root -p < create_database_and_user.sql

-- Create the database
CREATE DATABASE IF NOT EXISTS tienda_huerto_hogar_v2 CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;

-- Create a dedicated user (change the password in production)
CREATE USER IF NOT EXISTS 'huertohogar'@'%' IDENTIFIED BY 'huertohogar_pw';

-- Grant privileges to the new user
GRANT ALL PRIVILEGES ON tienda_huerto_hogar_v2.* TO 'huertohogar'@'%';
FLUSH PRIVILEGES;

-- Optional: create a read-only user
-- CREATE USER IF NOT EXISTS 'huertohogar_ro'@'%' IDENTIFIED BY 'huertohogar_ro_pw';
-- GRANT SELECT ON tienda_huerto_hogar_v2.* TO 'huertohogar_ro'@'%';
-- FLUSH PRIVILEGES;
