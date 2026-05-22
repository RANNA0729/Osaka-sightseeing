# 毎週土曜 9:00（日本時間）に weekly-osaka-events を実行するタスクを登録
# 管理者 PowerShell で実行: .\scripts\register-scheduled-task.ps1

$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$NodePath = (Get-Command node -ErrorAction Stop).Source
$RunScript = Join-Path $ProjectRoot "src\run.mjs"
$TaskName = "WeeklyOsakaEventsMail"

$Action = New-ScheduledTaskAction -Execute $NodePath -Argument "`"$RunScript`"" -WorkingDirectory $ProjectRoot
$Trigger = New-ScheduledTaskTrigger -Weekly -DaysOfWeek Saturday -At "09:00"
$Settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -ExecutionTimeLimit (New-TimeSpan -Hours 1)

# ログオンしているユーザーで実行（Gmail .env を読むため）
$Principal = New-ScheduledTaskPrincipal -UserId $env:USERNAME -LogonType Interactive -RunLevel Limited

Register-ScheduledTask `
  -TaskName $TaskName `
  -Action $Action `
  -Trigger $Trigger `
  -Settings $Settings `
  -Principal $Principal `
  -Description "大阪観光イベント週次メール（OSAKA-INFO → PNG → Gmail）" `
  -Force

Write-Host "登録完了: $TaskName"
Write-Host "  実行: 毎週土曜 9:00"
Write-Host "  作業フォルダ: $ProjectRoot"
Write-Host ""
Write-Host "手動テスト: schtasks /Run /TN $TaskName"
Write-Host "削除: Unregister-ScheduledTask -TaskName $TaskName -Confirm:`$false"
