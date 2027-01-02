#!/usr/bin/env bash
# Remove CallFlow lab namespaces cleanly without touching host services.
set -euo pipefail

echo "Deleting Argo CD applications (if installed)..."
kubectl delete application callflow-lab callflow-monitoring -n argocd --ignore-not-found

echo "Deleting lab namespaces..."
kubectl delete namespace callflow-lab --ignore-not-found
kubectl delete namespace monitoring --ignore-not-found

echo "Lab namespaces removed."
echo "To remove Argo CD too: kubectl delete namespace argocd --ignore-not-found"
echo "To uninstall K3s completely: /usr/local/bin/k3s-uninstall.sh"
