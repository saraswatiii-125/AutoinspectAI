#!/usr/bin/env bash
# Ubuntu VM Bootstrap Script for AutoInspect AI (Docker Engine + Compose + Deployment Directory)
# Run on a fresh Ubuntu 22.04/24.04 server as a user with sudo privileges.

set -euo pipefail

echo "[1/4] Updating apt package index and installing prerequisites..."
sudo apt-get update -y
sudo apt-get install -y ca-certificates curl gnupg lsb-release

echo "[2/4] Installing Docker Engine and Docker Compose plugin..."
sudo install -m 0755 -d /etc/apt/keyrings
if [ ! -f /etc/apt/keyrings/docker.gpg ]; then
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
  sudo chmod a+r /etc/apt/keyrings/docker.gpg
fi

ARCH="$(dpkg --print-architecture)"
CODENAME="$(. /etc/os-release && echo "$VERSION_CODENAME")"
echo \
  "deb [arch=${ARCH} signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu ${CODENAME} stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list >/dev/null

sudo apt-get update -y
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

echo "[3/4] Enabling Docker service and adding current user to docker group..."
sudo systemctl enable --now docker
sudo usermod -aG docker "$USER"

echo "[4/4] Creating deployment directory /opt/autoinspect..."
sudo mkdir -p /opt/autoinspect
sudo chown -R "$USER:$USER" /opt/autoinspect

echo "Setup complete. Log out and log back in (or run 'newgrp docker') for group changes to take effect."
echo "Ensure firewall / cloud security group allows TCP 22 (SSH) and TCP 80 (HTTP)."
