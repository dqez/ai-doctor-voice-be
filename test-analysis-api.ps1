#!/usr/bin/env pwsh
# Test script to verify analysis API fixes

Write-Host "🧪 Testing Analysis API Fixes..." -ForegroundColor Cyan
Write-Host ""

$API_URL = "http://localhost:8080/api"
$SESSION_ID = "231c534d-fa7b-4b8c-bbd3-930606b2bc7e"

Write-Host "📋 Test 1: GET /sessions/$SESSION_ID/analysis" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$API_URL/sessions/$SESSION_ID/analysis" -Method GET
    Write-Host "✅ Response received:" -ForegroundColor Green
    $response | ConvertTo-Json -Depth 5 | Write-Host
    
    # Check if icdCodes field exists and is an array
    if ($response.icdCodes -is [Array]) {
        Write-Host "✅ icdCodes is an array" -ForegroundColor Green
    } else {
        Write-Host "❌ icdCodes is NOT an array: $($response.icdCodes.GetType())" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "📋 Test 2: POST /sessions/$SESSION_ID/analysis/trigger" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$API_URL/sessions/$SESSION_ID/analysis/trigger" -Method POST -ContentType "application/json" -Body "{}"
    Write-Host "✅ Response received:" -ForegroundColor Green
    $response | ConvertTo-Json -Depth 5 | Write-Host
    
    # Check if icdCodes field exists
    if ($response.icdCodes) {
        Write-Host "✅ icdCodes field exists" -ForegroundColor Green
    } else {
        Write-Host "⚠️ icdCodes field missing" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "📋 Test 3: GET /sessions/$SESSION_ID/analysis/status" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$API_URL/sessions/$SESSION_ID/analysis/status" -Method GET
    Write-Host "✅ Response received:" -ForegroundColor Green
    $response | ConvertTo-Json -Depth 5 | Write-Host
} catch {
    Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "🏁 Tests completed!" -ForegroundColor Cyan
