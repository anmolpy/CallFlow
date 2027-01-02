# CallFlow Infrastructure Lab — Architecture & Service Discovery

## Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["Developer Workstation / Phone"]
        SSH["Interactive SSH Tunnel (ssh -L)"]
        JMETER["JMeter 5.6.3 Load Runner"]
    end

    subgraph GH["GitHub"]
        REPO["anmolpy/CallFlow (branch: infra/k8s-lab)"]
        GHA["GitHub Actions CI (build, test, push)"]
        GHCR["GHCR (callflow-backend / callflow-frontend)"]
        REPO --> GHA --> GHCR
    end

    subgraph Host["Ubuntu 26.04.1 LTS Host (maili, 4 vCPU, 11 GiB RAM, 73G free NVMe)"]
        subgraph K3S["Single-Node K3s (Traefik disabled, no public ingress)"]
            subgraph NS_ARGO["namespace: argocd"]
                ARGO["Argo CD Controller"]
            end

            subgraph NS_APP["namespace: callflow-lab"]
                FE_SVC["Service: frontend (ClusterIP :80)"]
                FE["Deployment: frontend (Nginx + React)"]
                BE_SVC["Service: backend (ClusterIP :8080)"]
                BE["Deployment: backend (Spring Boot 3.4.5)"]
                HPA["HPA (1..4 pods @ 60% CPU)"]
                PG_SVC["Service: postgres (ClusterIP :5432)"]
                PG["StatefulSet: postgres (1 replica + local-path 5Gi PVC)"]
                FE_SVC --> FE
                FE -- "proxy_pass http://backend:8080" --> BE_SVC
                BE_SVC --> BE
                HPA -. "scales" .-> BE
                BE --> PG_SVC --> PG
            end

            subgraph NS_MON["namespace: monitoring"]
                PROM["Prometheus (:9090, 7d retention)"]
                PGEXP["postgres_exporter (:9187)"]
                GRAF["Grafana (:3000, ClusterIP only)"]
                GRAF --> PROM
                PROM -- "GET /actuator/prometheus" --> BE
                PROM --> PGEXP
                PGEXP -- "NetworkPolicy allowed" --> PG_SVC
            end
        end
    end

    ARGO -- "reconciles" --> NS_APP
    ARGO -- "reconciles" --> NS_MON
    GHCR -. "pulls images" .-> K3S
    SSH -. "kubectl port-forward" .-> FE_SVC
    SSH -. "kubectl port-forward" .-> GRAF
    SSH -. "kubectl port-forward" .-> PROM
    SSH -. "kubectl port-forward" .-> ARGO
    JMETER -. "via SSH tunnel" .-> BE_SVC
```

## Service Discovery & Routing

- **Internal DNS (CoreDNS):** Every Service in `callflow-lab` resolves as `<service>.callflow-lab.svc.cluster.local` (and short name `<service>` within the same namespace).
- **Frontend → Backend:** `frontend/nginx.conf` proxies `/api/` and Swagger routes to `http://backend:8080`, which automatically load-balances across all Ready backend pod endpoints managed by K3s `kube-proxy`.
- **Backend → PostgreSQL:** Spring Boot connects to `jdbc:postgresql://postgres:5432/callflow` via `callflow-config`.
- **Network Isolation:** `NetworkPolicy` `postgres-ingress` allows TCP `5432` **only** from `app=backend` pods in `callflow-lab` and the `monitoring` namespace (`postgres_exporter`).
- **No Public Exposure:** K3s is installed with `--disable traefik`, and all Services are `ClusterIP`. External access happens strictly over an authenticated SSH tunnel + `kubectl port-forward`.

## Explicit Limitations

- **No Database High Availability (HA):** PostgreSQL runs as a single-replica `StatefulSet` backed by a node-local `local-path` PVC (`5Gi`). Pod restarts preserve data on disk, but node loss or pod rescheduling causes downtime.
- **Connection Pool Multiplication:** Each backend pod uses HikariCP `maximum-pool-size: 10`. Scaling backend replicas to `N` allows up to `10 × N` concurrent DB connections against a single PostgreSQL instance (`max_connections=100` by default).
- **Single-Node Cluster:** All workloads share the same `4 vCPU / 11 GiB RAM` host, so CPU/I/O contention between the database, backend replicas, and monitoring stack affects benchmark numbers.
