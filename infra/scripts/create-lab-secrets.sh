#!/usr/bin/env bash
# Generate random runtime Secrets directly inside K3s without committing them to Git.
set -euo pipefail

DB_USER="callflow_user"
DB_NAME="callflow"
DB_PASS="$(openssl rand -hex 20)"
JWT_SECRET="$(openssl rand -hex 32)"
ADMIN_PASS="$(openssl rand -hex 12)"
AGENT_PASS="$(openssl rand -hex 12)"
GRAFANA_PASS="$(openssl rand -hex 12)"

kubectl create namespace callflow-lab --dry-run=client -o yaml | kubectl apply -f -
kubectl create namespace monitoring --dry-run=client -o yaml | kubectl apply -f -

kubectl create secret generic callflow-secrets \
  --namespace callflow-lab \
  --from-literal=POSTGRES_DB="$DB_NAME" \
  --from-literal=POSTGRES_USER="$DB_USER" \
  --from-literal=POSTGRES_PASSWORD="$DB_PASS" \
  --from-literal=DB_USERNAME="$DB_USER" \
  --from-literal=DB_PASSWORD="$DB_PASS" \
  --from-literal=JWT_SECRET="$JWT_SECRET" \
  --from-literal=CALLFLOW_DEV_ADMIN_PASSWORD="$ADMIN_PASS" \
  --from-literal=CALLFLOW_DEV_AGENT_PASSWORD="$AGENT_PASS" \
  --dry-run=client -o yaml | kubectl apply -f -

kubectl create secret generic postgres-exporter-secret \
  --namespace monitoring \
  --from-literal=DATA_SOURCE_NAME="postgresql://${DB_USER}:${DB_PASS}@postgres.callflow-lab.svc.cluster.local:5432/${DB_NAME}?sslmode=disable" \
  --dry-run=client -o yaml | kubectl apply -f -

kubectl create secret generic grafana-admin-secret \
  --namespace monitoring \
  --from-literal=GF_SECURITY_ADMIN_USER="admin" \
  --from-literal=GF_SECURITY_ADMIN_PASSWORD="$GRAFANA_PASS" \
  --dry-run=client -o yaml | kubectl apply -f -

echo "Secrets created/updated in callflow-lab and monitoring."
echo "Save these credentials locally in a password manager (they are NOT stored in Git):"
echo "  CallFlow Admin Email : admin@callflow.local"
echo "  CallFlow Admin Pass  : $ADMIN_PASS"
echo "  CallFlow Agent Email : agent@callflow.local"
echo "  CallFlow Agent Pass  : $AGENT_PASS"
echo "  Grafana Admin User   : admin"
echo "  Grafana Admin Pass   : $GRAFANA_PASS"
