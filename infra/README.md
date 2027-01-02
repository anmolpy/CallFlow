# CallFlow Infrastructure Lab — Setup, GitOps & Teardown Runbook

All lab resources live on branch `infra/k8s-lab` inside `infra/`. Existing `main`, `docker-compose.yml`, and production demo files remain untouched.

## 1. Prerequisites & Server Bootstrap (Interactive SSH)

Run on the Ubuntu host (`maili`) using your **interactive SSH session** (the restricted automation key disables PTY and SSH forwarding):

```bash
# 1. Inspect and run the single-node K3s installer (Traefik disabled)
chmod +x infra/scripts/bootstrap-k3s.sh
./infra/scripts/bootstrap-k3s.sh

# 2. Generate strong runtime Secrets directly into K3s (never committed to Git)
chmod +x infra/scripts/create-lab-secrets.sh
./infra/scripts/create-lab-secrets.sh
```

## 2. Deploy CallFlow & Monitoring

```bash
# Apply CallFlow workloads (namespace: callflow-lab)
kubectl apply -k infra/k8s/callflow-lab

# Apply Prometheus, postgres_exporter, and Grafana (namespace: monitoring)
kubectl apply -k infra/k8s/monitoring

# Verify rollout
kubectl get pods -n callflow-lab
kubectl get pods -n monitoring
```

## 3. Install Argo CD (GitOps)

```bash
kubectl create namespace argocd
kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml
kubectl wait --for=condition=Available deployment --all -n argocd --timeout=180s

# Register CallFlow lab & monitoring Applications tracking branch infra/k8s-lab
kubectl apply -f infra/k8s/argocd/application-callflow-lab.yaml
kubectl apply -f infra/k8s/argocd/application-monitoring.yaml
```

> If the GHCR images are private, create an `imagePullSecret` in `callflow-lab` named `ghcr-creds` and reference it on the Deployments (or make the lab packages public in GitHub).

## 4. Secure Dashboard Access (SSH Tunnel Only)

On your **interactive SSH session** (not the forwarding-disabled automation key):

```bash
# Open local forwards on the server bound to localhost
ssh -L 3000:127.0.0.1:3000 -L 3001:127.0.0.1:3001 -L 8080:127.0.0.1:8080 -L 9090:127.0.0.1:9090 -L 8443:127.0.0.1:8443 maili@ssh.anmoljoshi.com.np
```

Inside that session, start the forwards you need:

```bash
kubectl port-forward -n callflow-lab svc/frontend 3000:80 &
kubectl port-forward -n callflow-lab svc/backend 8080:8080 &
kubectl port-forward -n monitoring svc/grafana 3001:3000 &
kubectl port-forward -n monitoring svc/prometheus 9090:9090 &
kubectl port-forward -n argocd svc/argocd-server 8443:443 &
```

## 5. GitOps Update & Rollback Demo

1. Push a change on `infra/k8s-lab` → GitHub Actions builds and pushes `ghcr.io/anmolpy/callflow-backend:<short-sha>`.
2. Update `images[0].newTag` in `infra/k8s/callflow-lab/kustomization.yaml` to `<short-sha>` and commit/push.
3. Argo CD detects drift and rolls out the new image (`maxSurge: 1, maxUnavailable: 0`).
4. **Rollback:** Revert the commit (or set `newTag` back to the previous SHA) and push; Argo CD reconciles cleanly back to the prior revision.

## 6. Benchmarks & Resilience Drills (Windows)

With `kubectl port-forward -n callflow-lab svc/backend 8080:8080` tunneled to `127.0.0.1:8080`:

```powershell
# 1 replica baseline vs 2+ replicas
kubectl scale -n callflow-lab deployment/backend --replicas=1
.\infra\scripts\benchmark-compare.ps1 -Replicas 1 -RunNumber 1 -AuthPassword "<ADMIN_PASS>"

kubectl scale -n callflow-lab deployment/backend --replicas=2
.\infra\scripts\benchmark-compare.ps1 -Replicas 2 -RunNumber 1 -AuthPassword "<ADMIN_PASS>"

# Controlled failure probe during pod deletion
.\infra\scripts\resilience-drill.ps1 -DurationSeconds 60
```

## 7. Teardown

```bash
./infra/scripts/teardown.sh
```
