param(
    [string]$TargetUrl = "http://127.0.0.1:8080/actuator/health/readiness",
    [int]$DurationSeconds = 60,
    [int]$IntervalMs = 250
)

$ErrorActionPreference = "Continue"
$EndTime = (Get-Date).AddSeconds($DurationSeconds)
$Results = @()

Write-Host "Probing $TargetUrl for ${DurationSeconds}s every ${IntervalMs}ms..."
while ((Get-Date) -lt $EndTime) {
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    $ts = (Get-Date).ToString("o")
    $status = 0
    $ok = $false
    try {
        $resp = Invoke-WebRequest -Uri $TargetUrl -TimeoutSec 3 -UseBasicParsing
        $status = [int]$resp.StatusCode
        $ok = ($status -eq 200)
    } catch {
        if ($_.Exception.Response) {
            $status = [int]$_.Exception.Response.StatusCode
        }
    }
    $sw.Stop()
    $Results += [PSCustomObject]@{
        timestamp  = $ts
        status     = $status
        ok         = $ok
        latency_ms = [math]::Round($sw.Elapsed.TotalMilliseconds, 2)
    }
    Start-Sleep -Milliseconds $IntervalMs
}

$Total = $Results.Count
$Failures = ($Results | Where-Object { -not $_.ok }).Count
$AvgMs = [math]::Round(($Results | Measure-Object -Property latency_ms -Average).Average, 2)
$MaxMs = [math]::Round(($Results | Measure-Object -Property latency_ms -Maximum).Maximum, 2)
Write-Host "Total probes: $Total | Failures: $Failures | Avg: ${AvgMs}ms | Max: ${MaxMs}ms"
$OutFile = Join-Path $PSScriptRoot "..\benchmarks\resilience-$(Get-Date -Format 'yyyyMMdd-HHmmss').csv"
New-Item -ItemType Directory -Force -Path (Split-Path $OutFile) | Out-Null
$Results | Export-Csv -NoTypeInformation -Path $OutFile
Write-Host "Saved raw probe log to: $OutFile"
