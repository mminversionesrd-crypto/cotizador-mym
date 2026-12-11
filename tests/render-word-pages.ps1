param([string]$Directory='test-results/word-final-acceptance',[string]$Output='test-results/word-comparison',[string]$Filter='*.docx')
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
Add-Type @'
using System;
using System.Runtime.InteropServices;
public static class WordComparisonProcess {
 [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr window, out uint process);
}
'@
$source=(Resolve-Path -LiteralPath $Directory).Path
$outputPath=[IO.Path]::GetFullPath((Join-Path $PWD $Output))
[void][IO.Directory]::CreateDirectory($outputPath)
$before=@(Get-Process WINWORD -ErrorAction SilentlyContinue | ForEach-Object Id)
$app=New-Object -ComObject Word.Application
$app.Visible=$false;$app.DisplayAlerts=0;$app.AutomationSecurity=3
$wordBasic=$app.WordBasic
[void]$wordBasic.GetType().InvokeMember('FilePrintSetup',[Reflection.BindingFlags]::InvokeMethod,$null,$wordBasic,[object[]]@('Microsoft Print to PDF',1),$null,$null,[string[]]@('Printer','DoNotSetAsSysDefault'))
Write-Output ('Reference driver: '+$app.ActivePrinter)
$results=@()
try {
 foreach($file in Get-ChildItem -LiteralPath $source -Filter $Filter){
  $doc=$null
  try {
   $doc=$app.Documents.OpenNoRepairDialog($file.FullName,$false,$true,$false)
   [uint32]$ownedWordProcess=0
   [void][WordComparisonProcess]::GetWindowThreadProcessId([IntPtr]$app.ActiveWindow.Hwnd,[ref]$ownedWordProcess)
   if($ownedWordProcess -and $ownedWordProcess -notin $before){[IO.File]::WriteAllText((Join-Path $outputPath 'owned-word-process.txt'),[string]$ownedWordProcess)}
   $app.ActiveWindow.View.Type=3
   $count=$doc.ComputeStatistics(2)
   Write-Output ($file.Name+': '+$count+' page(s)')
   $pages=$app.ActiveWindow.ActivePane.Pages
   for($i=1;$i -le $count;$i++){
    $page=$pages.Item($i)
    $name=$file.BaseName+'-'+$i
    [byte[]]$bytes=$page.EnhMetaFileBits
    [IO.File]::WriteAllBytes((Join-Path $outputPath ($name+'.emf')),$bytes)
    $stream=New-Object IO.MemoryStream(,$bytes)
    $metafile=New-Object Drawing.Imaging.Metafile($stream)
    $width=[int][Math]::Round([double]$page.Width*2);$height=[int][Math]::Round([double]$page.Height*2)
    $bitmap=New-Object Drawing.Bitmap($width,$height)
    $graphics=[Drawing.Graphics]::FromImage($bitmap)
    try {$graphics.Clear([Drawing.Color]::White);$graphics.DrawImage($metafile,0,0,$width,$height);$bitmap.Save((Join-Path $outputPath ($name+'.png')),[Drawing.Imaging.ImageFormat]::Png)}
    finally {$graphics.Dispose();$bitmap.Dispose();$metafile.Dispose();$stream.Dispose()}
    $rectangles=@();$segments=@();$seen=@{}
    foreach($rectangle in $page.Rectangles){
     $text='';$range=$null;try{$range=$rectangle.Range;$text=$range.Text}catch{}
     $rectangles+=@{x=[double]$rectangle.Left;y=[double]$rectangle.Top;width=[double]$rectangle.Width;height=[double]$rectangle.Height;text=$text}
     if($null -eq $range -or -not $text){continue}
     foreach($match in [regex]::Matches($text,'[^\t\r\n\u0007]+')){
      try{
       $span=$range.Duplicate;$span.SetRange($range.Start+$match.Index,$range.Start+$match.Index+$match.Length)
       $key=[string]$span.StoryType+':'+$span.Start+':'+$span.End
       if($seen.ContainsKey($key) -or $span.Information(3) -ne $i){continue};$seen[$key]=$true
       $segments+=@{text=$match.Value;x=[double]$span.Information(5);y=[double]$span.Information(6);font=$span.Font.Name;size=[double]$span.Font.Size;start=$span.Start;end=$span.End}
      }catch{}
     }
    }
    $results+=@{document=$file.BaseName;page=$i;pageCount=$count;width=[double]$page.Width;height=[double]$page.Height;image=$name+'.png';rectangles=$rectangles;segments=$segments;driver=$app.ActivePrinter;wordBuild=$app.Build}
    Write-Output ('Rendered '+$name)
    $results | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath (Join-Path $outputPath 'word-pages.json') -Encoding UTF8
   }
  }finally{if($null -ne $doc){$doc.Close(0);[void][Runtime.InteropServices.Marshal]::ReleaseComObject($doc)}}
 }
}finally{$app.Quit();[void][Runtime.InteropServices.Marshal]::ReleaseComObject($app)}
