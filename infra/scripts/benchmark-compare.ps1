param(
    [Parameter(Mandatory = $true)][int]$Replicas,
    [Parameter(Mandatory = $true)][int]$RunNumber,
    [string]$TargetHost = "127.0.0.1",
    [int]$TargetPort = 8080,
    [string]$AuthEmail = "admin@callflow.local",
    [Parameter(Mandatory = $true)][string]$AuthPassword
)

$ErrorActionPreference = "Stop"
$RepoRoot = Resolve-Path "$PSScriptRoot\..\.."
$Timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$OutDir = Join-Path $RepoRoot "infra\benchmarks\runs\replicas-${Replicas}-run-${RunNumber}-${Timestamp}"
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

$Plans = @(
    "01-concurrent-call-creation.jmx",
    "02-customer-search-retrieval.jmx",
    "03-call-assignment.jmx",
    "04-complete-call-lifecycle.jmx",
    "05-analytics-performance.jmx"
)

foreach ($plan in $Plans) {
    $name = [System.IO.Path]::GetFileNameWithoutExtension($plan)
    $planPath = Join-Path $RepoRoot "performance-tests\test-plans\$plan"
    $jtlPath = Join-Path $OutDir "$name.jtl"
    $reportDir = Join-Path $OutDir "reports\$name"
    Write-Host "=== Running $name (replicas=$Replicas, run=$RunNumber) ==="
    jmeter -n -t $planPath -l $jtlPath -e -o $reportDir `
        -Jhost=$TargetHost -Jport=$TargetPort `
        -JauthEmail=$AuthEmail -JauthPassword=$AuthPassword
    if ($LASTEXITCODE -ne 0) {
        throw "JMeter plan $plan failed with exit code $LASTEXITCODE"
    }
}

Write-Host "Raw JTL logs and HTML reports saved to: $OutDir"
