#!/usr/bin/env bash
set -euo pipefail

# setup_ec2.sh
# Usage: sudo ./setup_ec2.sh [--skip-mysql]
# This script prepares an Ubuntu EC2 instance to run the HuertoHogar backend.

SKIP_MYSQL=false
while [[ $# -gt 0 ]]; do
  case $1 in
    --skip-mysql) SKIP_MYSQL=true; shift ;;
    *) echo "Unknown arg: $1"; exit 1 ;;
  esac
done

echo "Updating packages..."
apt-get update -y
apt-get upgrade -y

echo "Installing base packages (git, curl, unzip)..."
apt-get install -y git curl unzip build-essential

# Java 21 install (Temurin) - use apt if available
if ! java -version &>/dev/null; then
  echo "Installing OpenJDK 21..."
  apt-get install -y openjdk-21-jdk
fi

if [ "$SKIP_MYSQL" = false ]; then
  echo "Installing MySQL server..."
  DEBIAN_FRONTEND=noninteractive apt-get install -y mysql-server
  echo "MySQL installed. Make sure to secure the server and set a strong root password or use a managed DB."
fi

# Create service user and directory
APP_USER=huertohogar
APP_HOME=/opt/huertohogar
mkdir -p "$APP_HOME"
if ! id -u $APP_USER &>/dev/null; then
  useradd -r -s /bin/false -d "$APP_HOME" $APP_USER || true
fi
chown -R $APP_USER:$APP_USER "$APP_HOME"

# Create directory for env files
mkdir -p /etc/huertohogar
chown root:$APP_USER /etc/huertohogar
chmod 750 /etc/huertohogar

# Copy sample env if doesn't exist
if [ ! -f /etc/huertohogar/huertohogar.env ]; then
  cat > /etc/huertohogar/huertohogar.env <<'EOF'
# SPRING_DATASOURCE_URL=jdbc:mysql://127.0.0.1:3306/tienda_huerto_hogar_v2?allowPublicKeyRetrieval=true&useSSL=false
# SPRING_DATASOURCE_USERNAME=huertohogar
# SPRING_DATASOURCE_PASSWORD=huertohogar_pw
# JWT_SECRET=replace_with_secure_value
# SPRING_JPA_HIBERNATE_DDL_AUTO=update
EOF
  chown root:$APP_USER /etc/huertohogar/huertohogar.env
  chmod 640 /etc/huertohogar/huertohogar.env
  echo "/etc/huertohogar/huertohogar.env created (edit to set production variables)"
fi

# Create systemd service template
SERVICE_FILE=/etc/systemd/system/huertohogar.service
if [ ! -f "$SERVICE_FILE" ]; then
  cat > "$SERVICE_FILE" <<'EOF'
[Unit]
Description=HuertoHogar backend
After=network.target

[Service]
Type=simple
User=huertohogar
WorkingDirectory=/opt/huertohogar
EnvironmentFile=/etc/huertohogar/huertohogar.env
ExecStart=/usr/bin/java -jar /opt/huertohogar/huertohogar.jar
Restart=on-failure
RestartSec=5
StandardOutput=syslog
StandardError=syslog
SyslogIdentifier=huertohogar

[Install]
WantedBy=multi-user.target
EOF
  systemctl daemon-reload
  systemctl enable huertohogar.service || true
  echo "Systemd service created at $SERVICE_FILE. Edit /etc/huertohogar/huertohogar.env and put the built jar at /opt/huertohogar/huertohogar.jar"
fi

# Install Maven wrapper dependencies if needed
# The repo already contains the mvnw wrapper; repo cloning will handle it.

echo "EC2 setup script finished. Next steps:
 - edit /etc/huertohogar/huertohogar.env with production env vars
 - deploy the application jar to /opt/huertohogar/huertohogar.jar or use the deploy script
 - start with: systemctl start huertohogar.service
 - check logs with: journalctl -u huertohogar -f
"
