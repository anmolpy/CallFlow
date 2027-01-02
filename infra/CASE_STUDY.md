# CallFlow Infrastructure Lab — Engineering Case Study

> **Status:** Scaffolding complete on branch `infra/k8s-lab`. Live K3s deployment, Argo CD sync, HPA runs, and pod-failure measurements are **pending server bootstrap**. Only verified measurements are listed below.

## 1. Environment

- **Host:** Headless Ubuntu `26.04.1 LTS` (`resolute`, kernel `7.0.0-48-generic`), `4 vCPU`, `11 GiB RAM` (`~10 GiB` free), `73G` free on NVMe SSD.
- **Orchestration:** Single-node K3s (Traefik disabled, `local-path` PVC, `metrics-server` enabled).
- **Access Model:** SSH via Cloudflare Access (`ssh.anmoljoshi.com.np`); dashboards accessed solely through SSH port-forwarding.

## 2. Verified Standalone Baseline (Existing JMeter Suite, Non-K3s)

From `performance-tests/README.md` (`callflow-backend-1.0.0.jar`, Java `21.0.6`, HikariCP `max-pool-size: 10`, isolated `postgres:16-alpine`):

| Scenario | Samples | Errors | Avg (ms) | Median (ms) | P95 (ms) | Throughput (req/s) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `01-concurrent-call-creation` | 13,668 | 0.00% | 50.04 | 47.0 | 79.0 | 428.99 |
| `02-customer-search-retrieval` | 30,570 | 0.00% | 26.80 | 23.0 | 51.0 | 970.66 |
| `03-call-assignment` | 23,630 | 0.00% | 23.05 | 22.0 | 30.0 | 751.42 |
| `04-complete-call-lifecycle` | 29,930 | 0.00% | 13.63 | 14.0 | 18.0 | 947.81 |
| `05-analytics-performance` | 18,450 | 0.00% | 37.25 | 37.0 | 49.0 | 585.57 |

## 3. K3s Lab Benchmark Matrix (Pending Execution)

| Config | Scenario | Run | Avg (ms) | P95 (ms) | P99 (ms) | Throughput (req/s) | Error % | Peak DB Conns |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 replica | `01-concurrent-call-creation` | 1 | TBD | TBD | TBD | TBD | TBD | TBD |
| 2 replicas | `01-concurrent-call-creation` | 1 | TBD | TBD | TBD | TBD | TBD | TBD |
| HPA (1–4) | `01-concurrent-call-creation` | 1 | TBD | TBD | TBD | TBD | TBD | TBD |

## 4. Resilience Drills (Pending Execution)

| Drill | Target | Failed Probes | Recovery Time (s) | Notes |
| --- | --- | ---: | ---: | --- |
| Backend pod deletion | 2 replicas | TBD | TBD | Measure `readinessProbe` + `kube-proxy` endpoint drain |
| Rolling update (`maxSurge=1, maxUnavailable=0`) | 2 replicas | TBD | TBD | Compare against baseline latency |
| GitOps rollback via Argo CD | `callflow-lab` | TBD | TBD | Revert image tag commit in `kustomization.yaml` |

## 5. Known Tradeoffs & Limitations

- Single-node K3s does not provide node fault tolerance or database HA.
- Horizontal scaling of backend pods increases aggregate HikariCP pressure on the single PostgreSQL instance.
- All numbers above marked `TBD` must be populated from retained raw `.jtl` / CSV logs before being cited in any résumé bullet.
