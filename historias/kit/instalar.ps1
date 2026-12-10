python -m pip install -q playwright numpy pillow sherpa-onnx
python -m playwright install chromium
if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) {
    Write-Host "Falta ffmpeg: winget install Gyan.FFmpeg"
}
Write-Host "Windows: corre los scripts con python (no python3). La voz se baja sola la primera vez."
