#!/usr/bin/env bash
# Single-node K3s bootstrap for the CallFlow infrastructure lab.
# Run interactively as a user with sudo on the Ubuntu server (e.g. maili).
# Disables Traefik so ports 80/443 are NOT exposed publicly.
set -euo pipefail

echo "Installing single-node K3s (Traefik disabled, metrics-server + local-path enabled)..."
curl -sfL https://get.k3s.io | INSTALL_K3S_EXEC="--disable traefik --write-kubeconfig-mode 644" sh -

echo "Waiting for node to become Ready..."
sudo k3s kubectl wait --for=condition=Ready node --all --timeout=120s

mkdir -p "$HOME/.kube"
sudo cp /etc/rancher/k3s/k3s.yaml "$HOME/.kube/config"
sudo chown "$(id -u):$(id -g)" "$HOME/.kube/config"
chmod 600 "$HOME/.kube/config"

echo "K3s installed successfully:"
kubectl get nodes -o wide
kubectl get pods -n kube-system
