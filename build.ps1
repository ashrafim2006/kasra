param([switch]$Test,[switch]$WordTest,[switch]$Package,[switch]$WebOnly)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$framework = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319"
$compiler = "$framework\csc.exe"
New-Item -ItemType Directory -Force .deps,out,out\web | Out-Null
function Get-PackageFile($Url,$File,$Hash) {
    if (!(Test-Path $File)) {
        Invoke-WebRequest -UseBasicParsing $Url -OutFile $File
    }
    if ((Get-FileHash $File).Hash -ne $Hash) { throw "Checksum mismatch: $File" }
}
Get-PackageFile 'https://registry.npmjs.org/mathlive/-/mathlive-0.111.4.tgz' .deps/mathlive.tgz '57D3F88A39F1029928B1CE5F1A939E76BCE06BD49153F776CC00E7A7779EA979'
Get-PackageFile 'https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.4402.50/microsoft.web.webview2.1.0.4402.50.nupkg' .deps/wv.zip 'CE932A5FC2E49A050839434EEC3D31F8FF0B7CB8E2FFCC79CB541B256F4B1F2B'
tar -xf .deps/mathlive.tgz -C .deps
if ($LASTEXITCODE) {throw 'MathLive extraction failed'}
if (!(Test-Path .deps/wv/lib/net462/Microsoft.Web.WebView2.Wpf.dll)) { Expand-Archive .deps/wv.zip .deps/wv -Force }
if (!$WebOnly) {
    Copy-Item .deps/wv/lib/net462/Microsoft.Web.WebView2.Core.dll,.deps/wv/lib/net462/Microsoft.Web.WebView2.Wpf.dll,.deps/wv/runtimes/win-x64/native/WebView2Loader.dll,.deps/wv/LICENSE.txt,.deps/wv/NOTICE.txt out -Force
}
Copy-Item .deps/package/mathlive.min.js,.deps/package/mathlive-static.css,.deps/package/mathlive-fonts.css,.deps/package/LICENSE.txt,.deps/package/fonts,web/* out/web -Recurse -Force
Copy-Item word-addin.ps1 out -Force
$refs = @("System.Xaml","System.Xml.Linq","System.Web.Extensions","Microsoft.CSharp") | ForEach-Object { "/r:$_.dll" }
$refs += @("WindowsBase","PresentationFramework","PresentationCore") | ForEach-Object { "/r:$framework\WPF\$_.dll" }
$refs += @("Core","Wpf") | ForEach-Object { "/r:out\Microsoft.Web.WebView2.$_.dll" }
if (!$WebOnly) {
    & $compiler /nologo /codepage:65001 /target:library /out:out\Kasra.Word.dll office\Ribbon.cs
    if ($LASTEXITCODE) {throw 'Ribbon build failed'}
    & $compiler /nologo /codepage:65001 /target:winexe /platform:x64 /optimize+ /out:out\Kasra.exe @refs app\*.cs
    if ($LASTEXITCODE) {throw 'Editor build failed'}
}
if ($Test -or $WordTest) {
    & $compiler /nologo /codepage:65001 /target:exe /platform:x64 /main:Tests /out:out\Tests.exe @refs app\*.cs tests\*.cs
    if ($LASTEXITCODE) {throw 'Test build failed'}
    if ($Test) {
        & .\out\Tests.exe
        if ($LASTEXITCODE) {throw 'Tests failed'}
    }
    if ($WordTest) {
        node tests/formula.cjs --word-fixture
        if ($LASTEXITCODE) {throw 'Failed to prepare math samples'}
        & .\out\Tests.exe --word
        if ($LASTEXITCODE) {throw 'Word tests failed'}
    }
}
if ($Package) {
    $files = @('out\Kasra.exe','out\Kasra.Word.dll','out\Microsoft.Web.WebView2.Core.dll',
      'out\Microsoft.Web.WebView2.Wpf.dll','out\WebView2Loader.dll','out\LICENSE.txt',
      'out\NOTICE.txt','out\word-addin.ps1','out\web','README.md')
    Compress-Archive -Path $files -DestinationPath out\Kasra-win-x64.zip -Force
}
