param(
    [int]$Port = 8080
)

$Root = $PSScriptRoot
$Prefix = "http://localhost:$Port/"

$MimeTypes = @{
    '.html'        = 'text/html; charset=utf-8'
    '.css'         = 'text/css; charset=utf-8'
    '.js'          = 'application/javascript; charset=utf-8'
    '.mjs'         = 'application/javascript; charset=utf-8'
    '.json'        = 'application/json; charset=utf-8'
    '.webmanifest' = 'application/manifest+json; charset=utf-8'
    '.svg'         = 'image/svg+xml'
    '.png'         = 'image/png'
    '.jpg'         = 'image/jpeg'
    '.jpeg'        = 'image/jpeg'
    '.ico'         = 'image/x-icon'
}

$Listener = New-Object System.Net.HttpListener
$Listener.Prefixes.Add($Prefix)
$Listener.Start()

Write-Host "Umroh Pocket preview server berjalan di $Prefix" -ForegroundColor Green
Write-Host "Folder: $Root" -ForegroundColor Cyan
Write-Host "Tekan Ctrl+C untuk menghentikan." -ForegroundColor Yellow

try {
    while ($Listener.IsListening) {
        $Context = $Listener.GetContext()
        $RelPath = [System.Uri]::UnescapeDataString($Context.Request.Url.AbsolutePath.TrimStart('/'))
        if ([string]::IsNullOrWhiteSpace($RelPath)) { $RelPath = 'index.html' }

        # Prevent directory traversal
        $FullPath = [System.IO.Path]::GetFullPath((Join-Path $Root $RelPath))
        if (-not $FullPath.StartsWith($Root, [System.StringComparison]::OrdinalIgnoreCase)) {
            $Context.Response.StatusCode = 403
            $Context.Response.Close()
            continue
        }

        if (Test-Path $FullPath -PathType Leaf) {
            $Ext = [System.IO.Path]::GetExtension($FullPath).ToLowerInvariant()
            $Mime = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { 'application/octet-stream' }
            $Bytes = [System.IO.File]::ReadAllBytes($FullPath)
            $Context.Response.ContentType = $Mime
            $Context.Response.ContentLength64 = $Bytes.Length
            $Context.Response.Headers.Add('Cache-Control', 'no-cache')
            $Context.Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
        } else {
            $Context.Response.StatusCode = 404
            $NotFound = [System.Text.Encoding]::UTF8.GetBytes('404 Not Found')
            $Context.Response.OutputStream.Write($NotFound, 0, $NotFound.Length)
        }
        $Context.Response.Close()
    }
} finally {
    $Listener.Stop()
    $Listener.Close()
}
