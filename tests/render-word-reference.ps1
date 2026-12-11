param([string]$Directory='test-results/word-documents',[string]$Filter='*.docx',[switch]$Show,[switch]$SkipPdf,[switch]$RenderPdf)
$ErrorActionPreference='Stop'
$target=(Resolve-Path -LiteralPath $Directory).Path
$referenceFile=Join-Path $target 'reference.json'
$reference=if(Test-Path -LiteralPath $referenceFile){Get-Content -LiteralPath $referenceFile -Raw | ConvertFrom-Json}else{@()}
$results=@()
$word=New-Object -ComObject Word.Application
$word.Visible=[bool]$Show
$word.DisplayAlerts=0
$word.AutomationSecurity=3
# Use the local virtual driver's metrics only in this test instance. Never set
# Application.ActivePrinter: that would also change the Windows default printer.
$wordBasic=$word.WordBasic
[void]$wordBasic.GetType().InvokeMember('FilePrintSetup',[Reflection.BindingFlags]::InvokeMethod,$null,$wordBasic,[object[]]@('Microsoft Print to PDF',1),$null,$null,[string[]]@('Printer','DoNotSetAsSysDefault'))
try {
 foreach($file in Get-ChildItem -LiteralPath $target -Filter $Filter){
  $document=$null
  try {
   Write-Output ('Opening '+$file.Name)
   $document=$word.Documents.OpenNoRepairDialog($file.FullName,$false,$true,$false)
   Write-Output ('Opened '+$file.Name)

   $pageCount=$document.ComputeStatistics(2)
   Write-Output ($file.Name+' -> '+$pageCount+' pages')
   $expected=$reference | Where-Object id -EQ $file.BaseName
   if($expected -and $expected.pages -ne $pageCount){throw ('Page count mismatch: '+$file.Name+': '+$pageCount+'; reference '+$expected.pages)}
   $range=$document.Content.Duplicate
   $editable=$range.Find.Execute('ANA MARIA PRUEBA')
   if($editable){$original=$range.Text;$range.Text=$original+' EDITABLE';$editable=$range.Text.EndsWith(' EDITABLE');$range.Text=$original}
   if($expected -and -not $editable){throw ('Text editing failed: '+$file.Name)}
   $tables=$document.Tables.Count;$tableEditable=$false
   if($tables -gt 0){$cellRange=$document.Tables.Item(1).Cell(2,1).Range.Duplicate;$cellRange.End=$cellRange.Start+1;$original=$cellRange.Text;$cellRange.Text='X';$tableEditable=$cellRange.Text -eq 'X';$cellRange.Text=$original}
   $rowCount=0;foreach($table in $document.Tables){$rowCount+=$table.Rows.Count}
   if($expected -and $file.BaseName -like 'amortization*'){
    $expectedRows=if($file.BaseName -eq 'amortization-long'){120+$expected.pages}else{12+$expected.pages}
    if($rowCount -ne $expectedRows){throw ('Native Word rows mismatch: '+$file.Name)}
    $lastTable=$document.Tables.Item($document.Tables.Count);$balance=$lastTable.Cell($lastTable.Rows.Count,$lastTable.Columns.Count).Range.Text.Replace([string][char]7,'').Trim()
    if($balance -ne 'RD$ 0.00'){throw ('Native Word final balance mismatch: '+$file.Name)}
   }
   foreach($shape in $document.Shapes){
    $frame=$null
    try{if($shape.TextFrame.HasText -ne 0){$frame=$shape.TextFrame}}catch{continue}
    if($null -eq $frame){continue}
    if($frame.Overflowing){throw ('Text overflow in shape: '+$file.Name)}
    $tables+=$frame.TextRange.Tables.Count
    if($frame.TextRange.Tables.Count -gt 0){$cellRange=$frame.TextRange.Tables.Item(1).Cell(2,1).Range.Duplicate;$cellRange.End=$cellRange.Start+1;$original=$cellRange.Text;$cellRange.Text='X';$tableEditable=$cellRange.Text -eq 'X';$cellRange.Text=$original}
   }
   if(($file.BaseName -like 'amortization*' -or $file.BaseName -eq 'checklist') -and -not $tableEditable){throw ('Native table editing failed: '+$file.Name)}
   $results+=@{file=$file.Name;pages=$pageCount;editable=$editable;tableEditable=$tableEditable;tables=$tables;tableRows=$rowCount;wordVersion=$word.Version;wordBuild=$word.Build;pdfRendered=([bool]$RenderPdf -and -not $SkipPdf)}
   if($RenderPdf -and -not $SkipPdf){
    $pdf=Join-Path $target ($file.BaseName+'-word.pdf')
    $document.ExportAsFixedFormat($pdf,17,$false,0,0,1,$pageCount,0,$false,$false,0,$false,$true,$false)
   }
  } finally {if($null -ne $document){$document.Close(0);[void][Runtime.InteropServices.Marshal]::ReleaseComObject($document)}}
 }
 $results | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath (Join-Path $target 'word-verification.json') -Encoding UTF8
} finally {$word.Quit();[void][Runtime.InteropServices.Marshal]::ReleaseComObject($word)}
