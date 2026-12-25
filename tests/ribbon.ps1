# Opt-in integration test. Only use a fresh, temporary per-user registration.
$ErrorActionPreference='Stop'
Set-Location "$PSScriptRoot\.."
foreach ($path in @('HKCU:\Software\Classes\Kasra.Word','HKCU:\Software\Classes\CLSID\{790BD0FE-A437-4DBC-B87A-EFFEDECFD9DA}','HKCU:\Software\Microsoft\Office\Word\Addins\Kasra.Word')) {
    if(Test-Path -LiteralPath $path) {throw 'Already installed. Skipping registration test.'}
}
try {
    & .\out\word-addin.ps1
    $word=New-Object -ComObject Word.Application
    $doc=$word.Documents.Add()
    $addin=$word.COMAddIns.Item('Kasra.Word')
    if(!$addin.Connect) {throw 'Word did not load Kasra.'}
    Write-Output 'OK Word loaded Kasra.Word'
} finally {
    if($doc) {[void]$doc.Close(0)}
    if($word) {[void]$word.Quit(0)}
    Start-Sleep -Seconds 3
    & .\out\word-addin.ps1 -Uninstall
}
