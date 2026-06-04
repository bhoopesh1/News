$response = Invoke-WebRequest -Uri "https://newsdata.io/api/1/latest?apikey=pub_03009d1dc0d34c3eb60f4be9c6ea6aee&country=in&language=english&category=top" -UseBasicParsing
$data = $response.Content | ConvertFrom-Json
Write-Host "Status: $($data.status)"
Write-Host "Total: $($data.totalResults)"
if ($data.results -and $data.results.Count -gt 0) {
    Write-Host "First headline: $($data.results[0].title)"
    Write-Host "Source: $($data.results[0].source_id)"
} else {
    Write-Host "Error: $($data.message)"
}
