<#
.SYNOPSIS
    Validates Virtual Tech Company plugin consistency and optionally rebuilds the plug-and-play export zip.
.EXAMPLE
    .\scripts\lint-plugin.ps1
    .\scripts\lint-plugin.ps1 -RebuildZip -DistRoot "C:\path\to\dist"
#>
param(
    [switch]$RebuildZip,
    [string]$DistRoot = ""
)

$ErrorActionPreference = "Stop"
$pluginRoot = Split-Path -Parent $PSScriptRoot
$errors = New-Object System.Collections.Generic.List[string]
$warnings = New-Object System.Collections.Generic.List[string]

function Add-Err([string]$msg) { $script:errors.Add($msg); Write-Host "[ERROR] $msg" -ForegroundColor Red }
function Add-Warn([string]$msg) { $script:warnings.Add($msg); Write-Host "[WARN]  $msg" -ForegroundColor Yellow }

Write-Host "=== Linting Virtual Tech Company Plugin: $pluginRoot ===" -ForegroundColor Cyan

# 1. Validate plugin.json & model_routing.json
$pluginPath = Join-Path $pluginRoot "plugin.json"
$routingPath = Join-Path $pluginRoot "model_routing.json"

try {
    $plugin = Get-Content $pluginPath -Raw -Encoding UTF8 | ConvertFrom-Json
    Write-Host "[OK] plugin.json: $($plugin.name) v$($plugin.version)" -ForegroundColor Green
} catch {
    Add-Err "Invalid JSON in plugin.json: $_"
}

try {
    $routing = Get-Content $routingPath -Raw -Encoding UTF8 | ConvertFrom-Json
    Write-Host "[OK] model_routing.json: schema v$($routing.version)" -ForegroundColor Green
} catch {
    Add-Err "Invalid JSON in model_routing.json: $_"
}

# 2. Validate every agent in model_routing.json matches agents/<id>.md frontmatter
if ($routing -and $routing.agents) {
    $routingIds = @()
    foreach ($prop in $routing.agents.PSObject.Properties) {
        $id = $prop.Name
        $cfg = $prop.Value
        $routingIds += $id
        $agentFile = Join-Path $pluginRoot "agents\$id.md"
        if (-not (Test-Path $agentFile)) {
            Add-Err "Missing agent file for '$id': $agentFile"
            continue
        }
        $raw = Get-Content $agentFile -Raw -Encoding UTF8
        if ($raw -notmatch '(?s)^---\r?\n(.*?)\r?\n---') {
            Add-Err "Malformed YAML frontmatter in agents\$id.md"
            continue
        }
        $fm = $Matches[1]
        if ($fm -match '(?m)^model:\s*(.+)$') {
            $fmModel = $Matches[1].Trim().Trim('"')
            if ($fmModel -ne $cfg.runtime_model_id) {
                Add-Err "agents\$id.md model '$fmModel' != model_routing.json '$($cfg.runtime_model_id)'"
            }
        } else {
            Add-Err "Missing 'model:' field in agents\$id.md"
        }

        if ($fm -match '(?m)^modelDisplayName:\s*(.+)$') {
            $fmDisp = $Matches[1].Trim().Trim('"')
            if ($fmDisp -ne $cfg.display_model) {
                Add-Err "agents\$id.md modelDisplayName '$fmDisp' != model_routing.json '$($cfg.display_model)'"
            }
        } else {
            Add-Err "Missing 'modelDisplayName:' field in agents\$id.md"
        }

        if ($fm -match '(?m)^subagentModel:\s*(.+)$') {
            $fmSub = $Matches[1].Trim().Trim('"')
            if ($fmSub -ne $cfg.subagent_model) {
                Add-Err "agents\$id.md subagentModel '$fmSub' != model_routing.json '$($cfg.subagent_model)'"
            }
        } else {
            Add-Err "Missing 'subagentModel:' field in agents\$id.md"
        }
    }

    # Check orphan agent files not registered in model_routing.json
    Get-ChildItem (Join-Path $pluginRoot "agents") -Filter "*.md" | ForEach-Object {
        $stem = $_.BaseName
        if ($routingIds -notcontains $stem) {
            Add-Warn "Agent file agents\$($_.Name) is not listed in model_routing.json"
        }
    }

    # 3. Validate init_company.ps1 & init_company.sh match model_routing.json
    $expectedPool = @{
        "qa-lead"        = $routing.agents.vc_qa_automation_agent.runtime_model_id
        "qa-retester"    = $routing.agents.vc_qa_retester_agent.runtime_model_id
        "junior-coder-1" = $routing.agents.vc_junior_coder_agent.runtime_model_id
        "intern-coder-1" = $routing.agents.vc_intern_coder_agent.runtime_model_id
    }
    foreach ($scriptRel in @("skills\company\scripts\init_company.ps1", "skills\company\scripts\init_company.sh")) {
        $scriptFull = Join-Path $pluginRoot $scriptRel
        if (-not (Test-Path $scriptFull)) {
            Add-Err "Missing init script: $scriptRel"
            continue
        }
        $content = Get-Content $scriptFull -Raw -Encoding UTF8
        foreach ($slot in $expectedPool.Keys) {
            $expectedModel = [regex]::Escape($expectedPool[$slot])
            $slotEsc = [regex]::Escape($slot)
            if ($content -notmatch """$slotEsc""[^`r`n]*$expectedModel") {
                Add-Err "$scriptRel slot '$slot' does not match model_routing.json ('$($expectedPool[$slot])')"
            }
        }
    }
}

# 4. Validate skills/*/SKILL.md frontmatter
$skillsDir = Join-Path $pluginRoot "skills"
Get-ChildItem $skillsDir -Directory | ForEach-Object {
    $skillMd = Join-Path $_.FullName "SKILL.md"
    if (-not (Test-Path $skillMd)) {
        Add-Err "Skill folder '$($_.Name)' is missing SKILL.md"
    } else {
        $raw = Get-Content $skillMd -Raw -Encoding UTF8
        if ($raw -notmatch '(?s)^---\r?\n(.*?)\r?\n---') {
            Add-Err "Malformed YAML frontmatter in skills\$($_.Name)\SKILL.md"
        } elseif ($Matches[1] -notmatch '(?m)^name:\s*\S+') {
            Add-Err "Missing 'name:' in skills\$($_.Name)\SKILL.md"
        }
    }
}

# 4b. Validate design_skills_catalog.json
$catalogPath = Join-Path $pluginRoot "design_skills_catalog.json"
if (-not (Test-Path $catalogPath)) {
    Add-Err "Missing design_skills_catalog.json"
} else {
    try {
        $catalog = Get-Content $catalogPath -Raw -Encoding UTF8 | ConvertFrom-Json
        foreach ($group in @($catalog.ui_design_skills, $catalog.ux_animation_skills)) {
            foreach ($item in $group) {
                if ($item.skill_path) {
                    $fullSkillPath = Join-Path $pluginRoot ($item.skill_path -replace '/', '\')
                    if (-not (Test-Path $fullSkillPath)) {
                        Add-Err "design_skills_catalog.json references missing file: $($item.skill_path)"
                    }
                }
            }
        }
        Write-Host "[OK] design_skills_catalog.json: $($catalog.ui_design_skills.Count) UI options, $($catalog.ux_animation_skills.Count) UX Motion options" -ForegroundColor Green
    } catch {
        Add-Err "Invalid JSON in design_skills_catalog.json: $_"
    }
}

# 4c. Ensure no legacy tool names remain in agents/*.md frontmatter
Get-ChildItem (Join-Path $pluginRoot "agents") -Filter "*.md" | ForEach-Object {
    $raw = Get-Content $_.FullName -Raw -Encoding UTF8
    if ($raw -match '(?s)^---\r?\n(.*?)\r?\n---') {
        $fm = $Matches[1]
        if ($fm -match 'view_file|write_to_file|replace_file_content|multi_replace_file_content|list_dir|grep_search|find_by_name') {
            Add-Err "Legacy tool name in frontmatter of agents\$($_.Name)"
        }
    }
}

# 5. Check retired / locked model references outside fallback_chains & canvas-design
$retiredHits = Get-ChildItem $pluginRoot -Recurse -File |
    Where-Object { $_.FullName -notmatch 'skills\\canvas-design\\' -and $_.Name -ne 'lint-plugin.ps1' } |
    Select-String -Pattern 'claude-sonnet-4-6|gemini-4-argon|gemini-3\.8-flash' |
    Where-Object { $_.Path -notmatch 'model_routing\.json$' }
foreach ($hit in $retiredHits) {
    Add-Err "Retired model ref at $($hit.Path):$($hit.LineNumber): $($hit.Line.Trim())"
}

Write-Host ""
Write-Host "Summary: $($errors.Count) error(s), $($warnings.Count) warning(s)." -ForegroundColor $(if ($errors.Count -eq 0) { "Green" } else { "Red" })
if ($errors.Count -gt 0) { exit 1 }

# 6. Optional dist sync & zip rebuild
if ($RebuildZip) {
    if ([string]::IsNullOrWhiteSpace($DistRoot)) {
        Add-Err "-RebuildZip requires -DistRoot"
        exit 1
    }
    $bundleDir = Join-Path $DistRoot "virtual-tech-company-plug-and-play"
    $dest = Join-Path $bundleDir "virtual-tech-company"
    $zipPath = Join-Path $DistRoot "virtual-tech-company-v$($plugin.version).zip"

    robocopy $pluginRoot $dest /MIR /NFL /NDL /NJH /NJS /NC /NS | Out-Null
    if (Test-Path $zipPath) { Remove-Item $zipPath -Force }
    Push-Location $bundleDir
    tar.exe -a -c -f $zipPath *
    $tarExit = $LASTEXITCODE
    Pop-Location
    if ($tarExit -ne 0) {
        Add-Err "tar.exe failed with exit code $tarExit"
        exit $tarExit
    }
    $zipInfo = Get-Item $zipPath
    Write-Host "[OK] Built zip: $($zipInfo.FullName) ($([math]::Round($zipInfo.Length / 1KB, 1)) KB)" -ForegroundColor Green
}
