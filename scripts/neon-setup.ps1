param(
  [string]$ProjectName = "hammasi-nado",
  [string]$Region = "aws-eu-central-1"
)

$ErrorActionPreference = "Stop"

Write-Host "=== Hammasi Nado (HN) — Настройка Neon PostgreSQL через CLI (neonctl) ==="

# 1. Проверяем авторизацию Neon CLI (или NEON_API_KEY)
if (-not $env:NEON_API_KEY) {
  Write-Host "Проверка текущей сессии neonctl..."
  cmd /c "npx -y neonctl me" 2>$null
  if ($LASTEXITCODE -ne 0) {
    Write-Host "Выполните вход в Neon (откроется браузер) или задайте переменную NEON_API_KEY."
    cmd /c "npx -y neonctl auth"
    if ($LASTEXITCODE -ne 0) { throw "Авторизация в Neon CLI не завершена." }
  }
}

# 2. Создаём проект Neon (или используем существующий)
Write-Host "Создание проекта Neon '$ProjectName' в регионе $Region..."
$json = cmd /c "npx -y neonctl projects create --name $ProjectName --region-id $Region --output json"
$project = $json | ConvertFrom-Json
$projectId = $project.project.id
Write-Host "Проект Neon создан: $projectId"

# 3. Получаем строку подключения
$conn = (cmd /c "npx -y neonctl connection-string --project-id $projectId --pooled").Trim()
if (-not $conn) { throw "Не удалось получить DATABASE_URL из neonctl." }

# 4. Сохраняем DATABASE_URL в .env.local
$envFile = ".env.local"
if (Test-Path $envFile) {
  $lines = Get-Content $envFile | Where-Object { $_ -notmatch "^DATABASE_URL=" }
  $lines += "DATABASE_URL=$conn"
  Set-Content -Path $envFile -Value $lines -Encoding UTF8
} else {
  Copy-Item ".env.example" $envFile -ErrorAction SilentlyContinue
  Add-Content -Path $envFile -Value "`nDATABASE_URL=$conn" -Encoding UTF8
}

Write-Host "DATABASE_URL записан в .env.local"

# 5. Применяем схему Drizzle и заполняем начальными данными
$env:DATABASE_URL = $conn
Write-Host "Применение схемы Drizzle (drizzle-kit push)..."
cmd /c "npx drizzle-kit push --force"

Write-Host "Заполнение базы начальными данными (seed)..."
cmd /c "npm run db:seed"

Write-Host "Готово. База данных Neon готова к работе."
