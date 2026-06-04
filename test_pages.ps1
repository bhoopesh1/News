$pages = @('/search', '/chat', '/alerts', '/profile', '/article/1')
foreach ($page in $pages) {
    try {
        $status = (Invoke-WebRequest -Uri "http://localhost:3000$page" -UseBasicParsing -TimeoutSec 20).StatusCode
        Write-Host "$page => $status"
    } catch {
        Write-Host "$page => ERROR: $($_.Exception.Message)"
    }
}
