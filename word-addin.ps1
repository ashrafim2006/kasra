param([switch]$Uninstall)
$ErrorActionPreference='Stop'
$clsid='{790BD0FE-A437-4DBC-B87A-EFFEDECFD9DA}'
$root='HKCU:\Software\Classes'
$key="$root\CLSID\$clsid"
$addin='HKCU:\Software\Microsoft\Office\Word\Addins\Kasra.Word'
if (Get-Process WINWORD -ErrorAction SilentlyContinue) { Write-Warning 'Changes take effect in new Word instances.' }
if ($Uninstall) {
    foreach ($path in @($addin,$key,"$root\Kasra.Word")) {
        if (Test-Path -LiteralPath $path) { Remove-Item -LiteralPath $path -Recurse -Force }
    }
    return
}
$dll=(Resolve-Path "$PSScriptRoot\Kasra.Word.dll").Path
$asm=[Reflection.AssemblyName]::GetAssemblyName($dll)
function Set-KasraKey($Path,$Value) {
    New-Item -Path $Path -Force | Out-Null
    Set-Item -LiteralPath $Path -Value $Value
}
Set-KasraKey "$root\Kasra.Word\CLSID" $clsid
Set-KasraKey "$key\ProgID" 'Kasra.Word'
$server="$key\InprocServer32"
Set-KasraKey $server 'mscoree.dll'
@{Class='Kasra.Ribbon';Assembly=$asm.FullName;RuntimeVersion='v4.0.30319';ThreadingModel='Both';CodeBase=([Uri]$dll).AbsoluteUri}.GetEnumerator() | ForEach-Object {
    New-ItemProperty $server -Name $_.Key -Value $_.Value -Force | Out-Null
}
New-Item -Path $addin -Force | Out-Null
New-ItemProperty $addin -Name FriendlyName -Value 'Kasra' -Force | Out-Null
New-ItemProperty $addin -Name LoadBehavior -Value 3 -PropertyType DWord -Force | Out-Null
