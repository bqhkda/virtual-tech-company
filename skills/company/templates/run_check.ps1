param(
    [Parameter(Mandatory=$true)]
    [string]$Command,
    [string]$WorkDir = ".",
    [int]$TimeoutSec = 90
)

$ErrorActionPreference = "Stop"
$resolvedDir = (Resolve-Path $WorkDir).Path
$stamp = [System.Guid]::NewGuid().ToString("N").Substring(0, 8)
$outFile = Join-Path $env:TEMP "vtc-check-out-$stamp.log"
$errFile = Join-Path $env:TEMP "vtc-check-err-$stamp.log"

$psi = New-Object System.Diagnostics.ProcessStartInfo
$psi.FileName = "cmd.exe"
$psi.Arguments = "/d /c $Command"
$psi.WorkingDirectory = $resolvedDir
$psi.UseShellExecute = $false
$psi.RedirectStandardOutput = $true
$psi.RedirectStandardError = $true
$psi.CreateNoWindow = $true

$proc = New-Object System.Diagnostics.Process
$proc.StartInfo = $psi

try {
    [void]$proc.Start()
    $outTask = $proc.StandardOutput.ReadToEndAsync()
    $errTask = $proc.StandardError.ReadToEndAsync()

    $finished = $proc.WaitForExit($TimeoutSec * 1000)
    if (-not $finished) {
        # Kill entire child process tree (dart.exe, node.exe, python.exe, etc.)
        & taskkill.exe /PID $proc.Id /T /F 2>&1 | Out-Null
        Start-Sleep -Milliseconds 300
        try { $proc.WaitForExit(2000) | Out-Null } catch {}

        $stdout = if ($outTask.IsCompleted) { $outTask.Result } else { "" }
        $stderr = if ($errTask.IsCompleted) { $errTask.Result } else { "" }
        $combined = ($stdout + "`n" + $stderr).Trim()
        if ($combined) {
            $lines = $combined -split "`r?`n"
            $tail = ($lines | Select-Object -Last 40) -join "`n"
            Write-Host $tail
        }
        [Console]::Error.WriteLine("[TIMEOUT] Killed hung process tree after ${TimeoutSec}s (workDir: $resolvedDir): $Command")
        exit 124
    }

    $proc.WaitForExit()
    $stdout = $outTask.GetAwaiter().GetResult()
    $stderr = $errTask.GetAwaiter().GetResult()
    if ($stdout) { Write-Host $stdout.TrimEnd() }
    if ($stderr) { Write-Host $stderr.TrimEnd() }
    exit $proc.ExitCode
} finally {
    Remove-Item -Force -ErrorAction SilentlyContinue $outFile, $errFile
    if ($proc) { $proc.Dispose() }
}
