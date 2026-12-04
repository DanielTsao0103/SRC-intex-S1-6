param(
    [switch]$UseExistingFrontendBuild,
    [ValidateSet('off', 'hosted', 'live')][string]$ZeffyMode = 'hosted'
)
$ErrorActionPreference = 'Stop'

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$prototype = Join-Path $repoRoot 'prototype'
if (-not $UseExistingFrontendBuild) {
    Push-Location $prototype
    $previousPublishingMode = $env:VITE_WEBSITE_API
    $previousInquiryMode = $env:VITE_WORK_WITH_US_API
    $previousLoginMode = $env:VITE_REQUIRE_STAFF_LOGIN
    $previousGivingMode = $env:VITE_ZEFFY_MODE
    $previousCampaign = $env:VITE_ZEFFY_DONATION_URL
    try {
        $env:VITE_REQUIRE_STAFF_LOGIN = 'true'
        $env:VITE_WEBSITE_API = 'true'
        $env:VITE_WORK_WITH_US_API = 'true'
        # Public campaign only. Zeffy controls eligibility and all payment fields.
        $env:VITE_ZEFFY_MODE = $ZeffyMode
        $env:VITE_ZEFFY_DONATION_URL = 'https://www.zeffy.com/en-US/donation-form/solomon-rise-and-care'
        npm.cmd ci
        if ($LASTEXITCODE -ne 0) { throw 'Frontend dependency install failed.' }
        npm.cmd run typecheck
        if ($LASTEXITCODE -ne 0) { throw 'Frontend type check failed.' }
        npm.cmd exec -- vite build --configLoader runner
        if ($LASTEXITCODE -ne 0) { throw 'Frontend build failed.' }
        npm.cmd exec -- vite build --config vite.field.config.ts --configLoader runner
        if ($LASTEXITCODE -ne 0) { throw 'Field build failed.' }
    } finally {
        $env:VITE_REQUIRE_STAFF_LOGIN = $previousLoginMode
        $env:VITE_WEBSITE_API = $previousPublishingMode
        $env:VITE_WORK_WITH_US_API = $previousInquiryMode
        $env:VITE_ZEFFY_MODE = $previousGivingMode
        $env:VITE_ZEFFY_DONATION_URL = $previousCampaign
        Pop-Location
    }
}

$dist = Join-Path $prototype 'dist'
if (-not (Test-Path -LiteralPath (Join-Path $dist 'index.html'))) {
    throw 'Missing built frontend. Run this script without -UseExistingFrontendBuild.'
}

Add-Type -AssemblyName System.IO.Compression.FileSystem
$output = New-Item -ItemType Directory -Force -Path (Join-Path $PSScriptRoot 'out')
# Keep Vite's original assets for browsers that loaded the prior page during
# this transition. The field PWA owns its separate service worker and cache.
$releasePage = Join-Path $output.FullName 'index.html'
node (Join-Path $PSScriptRoot 'release-page.mjs') $dist $releasePage
if ($LASTEXITCODE -ne 0) { throw 'Website entry assembly failed.' }
$zip = Join-Path $output.FullName ('intex-rds-probe-{0}.zip' -f [DateTime]::UtcNow.ToString('yyyyMMddHHmmss'))
$bundle = [System.IO.Compression.ZipFile]::Open($zip, 'Create')
try {
    foreach ($entry in @('Procfile', 'package.json', 'package-lock.json', 'server.mjs', 'staticFiles.mjs', 'fieldWorkflow.mjs', 'fieldPayload.mjs', 'fieldSecurity.mjs', 'auth.mjs', 'cognito-staff.mjs', 'cognito-in-app.mjs', 'staff-invitations.mjs', 'database.mjs', 'field.mjs', 'inquiries.mjs', 'inquiry-mail.mjs', 'mail-preferences.mjs', 'reviewed-mail.mjs', 'partnership.mjs', 'ai.mjs', 'ai-provider.mjs', 'editor.mjs', 'editor-images.mjs', 'photo-reviews.mjs', 'consents.mjs', 'consent-practice.mjs',
        'website-entry.mjs', 'ai-budget.mjs', 'ai-intake.mjs', '.ebextensions/10-db-target.config', '.ebextensions/20-field-operations.config', '.ebextensions/30-ai-assistance.config', '.ebextensions/40-staff-mfa.config', 'certs/us-west-1-bundle.pem')) {

        $file = Join-Path $PSScriptRoot $entry
        [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($bundle, $file, $entry)
    }
    # Keep the compressed copy outside the static tree. The app negotiates the representation.
    [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($bundle, ($releasePage + '.br'), 'website.br')
    $startups = Join-Path $prototype 'src/data/startups.ts'
    [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($bundle, $startups, 'startups.ts')
    $numbers = Join-Path $prototype 'src/data/siteNumbers.ts'
    [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($bundle, $numbers, 'siteNumbers.ts')
    $questions = Join-Path $prototype 'src/data/partnershipFields.ts'
    [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($bundle, $questions, 'partnershipFields.ts')
    foreach ($name in @('model.ts', 'photoConsent.ts', 'elementLayout.ts', 'registryData.ts')) {
        $source = Join-Path $prototype "src/editor/$name"
        [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($bundle, $source, "editor/$name")
    }
    foreach ($file in Get-ChildItem -LiteralPath $dist -File -Recurse) {
        $relative = $file.FullName.Substring($dist.Length + 1).Replace('\', '/')
        $source = if ($relative -eq 'index.html') { $releasePage } else { $file.FullName }
        [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($bundle, $source, "dist/$relative")
    }
    foreach ($feature in @('field-training.mjs', 'measurement-tickers.mjs', 'site-numbers.mjs', 'impact-samples.mjs', 'startups.mjs', 'public-accountability.mjs')) {
        $file = Join-Path $PSScriptRoot $feature
        [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($bundle, $file, $feature)
    }
} finally {
    $bundle.Dispose()
}
Get-FileHash -Algorithm SHA256 -LiteralPath $zip
