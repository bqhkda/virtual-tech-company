param(
    [Parameter(Mandatory=$true)]
    [string]$ProjectPath,
    [string]$ProjectName = "New Virtual Company Project"
)

$companyDir = Join-Path $ProjectPath ".company"
if (-not (Test-Path $companyDir)) {
    New-Item -ItemType Directory -Path $companyDir -Force | Out-Null
}

$backlogPath = Join-Path $companyDir "BACKLOG.json"
if (-not (Test-Path $backlogPath)) {
    $initialBacklog = @{
        project_name = $ProjectName
        updated_at = (Get-Date).ToString("o")
        overall_status = "gate_1_discovery"
        self_healing_iteration = 0
        max_retries = 2
        qa_slots = @{
            "qa-lead" = @{ role = "vc_qa_automation_agent"; model = "gemini-4-neon-high"; status = "STANDING BY" }
            "qa-retester" = @{ role = "vc_qa_retester_agent"; model = "gemini-4-hydrogen-high"; status = "STANDING BY" }
        }
        coder_pool = @{
            "junior-coder-1" = @{ role = "vc_junior_coder_agent"; model = "gemini-4-neon-high"; status = "STANDING BY"; current_task = $null }
            "junior-coder-2" = @{ role = "vc_junior_coder_agent"; model = "gemini-4-neon-high"; status = "STANDING BY"; current_task = $null }
            "junior-coder-3" = @{ role = "vc_junior_coder_agent"; model = "gemini-4-neon-high"; status = "STANDING BY"; current_task = $null }
            "intern-coder-1" = @{ role = "vc_intern_coder_agent"; model = "gemini-4-hydrogen-high"; status = "STANDING BY"; current_task = $null }
            "intern-coder-2" = @{ role = "vc_intern_coder_agent"; model = "gemini-4-hydrogen-high"; status = "STANDING BY"; current_task = $null }
        }
        tickets = @()
        bugs = @()
    } | ConvertTo-Json -Depth 6
    [System.IO.File]::WriteAllText($backlogPath, $initialBacklog, (New-Object System.Text.UTF8Encoding $false))
}

$commandQueuePath = Join-Path $companyDir "COMMAND_QUEUE.json"
if (-not (Test-Path $commandQueuePath)) {
    $initialQueue = @{
        updated_at = (Get-Date).ToString("o")
        commands = @()
    } | ConvertTo-Json -Depth 4
    [System.IO.File]::WriteAllText($commandQueuePath, $initialQueue, (New-Object System.Text.UTF8Encoding $false))
}

$activityLogPath = Join-Path $companyDir "ACTIVITY_LOG.jsonl"
if (-not (Test-Path $activityLogPath)) {
    $initLog = @{
        timestamp = (Get-Date).ToString("o")
        agent = "Delivery Director"
        model = "System"
        message = "Khởi tạo không gian quản trị .company/ chuẩn v2.0 (Dual-QA Streaming, Dynamic Coder Pool, Worktree Isolation, Live Telemetry, max_retries: 2)."
    } | ConvertTo-Json -Compress
    [System.IO.File]::WriteAllText($activityLogPath, "$initLog`n", (New-Object System.Text.UTF8Encoding $false))
}

$templateRulesPath = Join-Path $PSScriptRoot "..\templates\RULES.md"
$targetRulesPath = Join-Path $companyDir "RULES.md"
if ((Test-Path $templateRulesPath) -and (-not (Test-Path $targetRulesPath))) {
    Copy-Item -Path $templateRulesPath -Destination $targetRulesPath -Force
}

foreach ($wrapperName in @("run_check.ps1", "run_check.sh")) {
    $srcWrapper = Join-Path $PSScriptRoot "..\templates\$wrapperName"
    $dstWrapper = Join-Path $companyDir $wrapperName
    if (Test-Path $srcWrapper) {
        Copy-Item -Path $srcWrapper -Destination $dstWrapper -Force
    }
}

Write-Output "Initialized .company/ v2.6 workspace at $companyDir (max_retries = 2, OS timeout wrapper = run_check.ps1)"
