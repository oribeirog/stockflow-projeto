param(
  [string]$Manifest = '.cache/planilhas/listas-fixtures.json',
  [string]$Result = '.cache/planilhas/listas-excel.json'
)
# Optional development check using a separate, hidden Microsoft Excel instance.
# Reads only isolated test fixtures; never attaches to the operator's open Excel.
$ErrorActionPreference = 'Stop'
$workspace = (Get-Location).Path
$testRoot = [IO.Path]::GetFullPath((Join-Path $workspace '.local-data/test')) + [IO.Path]::DirectorySeparatorChar
$cases = Get-Content -LiteralPath $Manifest -Raw -Encoding utf8 | ConvertFrom-Json
$excel = $null
$book = $null
$results = @()
try {
  $excel = New-Object -ComObject Excel.Application
  $excel.Visible = $false
  $excel.DisplayAlerts = $false
  $excel.EnableEvents = $false
  $excel.AskToUpdateLinks = $false
  $excel.AutomationSecurity = 3
  foreach ($case in $cases) {
    $source = [IO.Path]::GetFullPath($case.path)
    if (-not $source.StartsWith($testRoot, [StringComparison]::OrdinalIgnoreCase)) {
      throw 'Excel verification accepts only isolated fixtures under .local-data/test.'
    }
    $sourceHash = (Get-FileHash -LiteralPath $source -Algorithm SHA256).Hash
    # The Excel object model defaults CorruptLoad to xlNormalLoad (no recovery).
    # Supplying Missing for all optional COM arguments is not portable in PowerShell.
    $book = $excel.Workbooks.Open($source, 0, $true)
    if ($book.FileFormat -ne 51) { throw 'Workbook was not normal XLSX.' }
    $sheet = $book.Worksheets.Item('Produtos')
    foreach ($spec in @(@('G', 'categorias', 'MNR_Categorias'), @('H', 'marcas', 'MNR_Marcas'))) {
      $column, $key, $name = $spec
      $options = @($case.$key)
      foreach ($line in @(3, 2500, 5002)) {
        $cell = $sheet.Range("$column$line")
        if ($options.Count) {
          if ($book.Names.Item($name).RefersToRange.Cells.Count -ne $options.Count) {
            throw 'Named list was truncated in Excel.'
          }
          if ($cell.Validation.Type -ne 3 -or $cell.Validation.Formula1 -ne "=$name" -or
              $cell.Validation.ShowError -or -not $cell.Validation.InCellDropdown) {
            throw "Unexpected validation at $column$line"
          }
          foreach ($option in @($options[0], $options[-1])) {
            $cell.Value2 = $option
            if (-not $cell.Validation.Value) { throw 'An existing option was rejected.' }
          }
          $cell.ClearContents()
        } else {
          $hasRule = $false
          try { $hasRule = $cell.Validation.Type -eq 3 } catch { }
          if ($hasRule) { throw 'Empty suggestions must leave the cell unrestricted.' }
        }
      }
    }
    $values = @('', '', 'EXCEL-LISTAS', '', 'Produto editado no Excel', '', 'Categoria digitada no Excel', 'Marca digitada no Excel', 'UN', 189.9, 0, 'ATIVO')
    for ($i = 0; $i -lt $values.Count; $i++) {
      $cell = $sheet.Range(([char](65 + $i)).ToString() + '3')
      if ($i -eq 9 -or $i -eq 10) { $cell.Value2 = [double]$values[$i] }
      else { $cell.Value2 = [string]$values[$i] }
    }
    $copy = Join-Path ([IO.Path]::GetDirectoryName($source)) ('excel-' + [guid]::NewGuid().ToString('N') + '.xlsx')
    if (Test-Path -LiteralPath $copy) { throw 'Refusing to overwrite a test artifact.' }
    $book.SaveCopyAs($copy)
    $results += [pscustomobject]@{
      source = $source; path = $copy; categorias = @($case.categorias); marcas = @($case.marcas)
      excelVersion = $excel.Version; excelBuild = $excel.Build; corruptLoad = 'xlNormalLoad (documented object model default)'
      sourceSha256 = $sourceHash
      existingOptionsAccepted = $true; newNamesSaved = $true
    }
    $book.Close($false)
    [void][Runtime.InteropServices.Marshal]::FinalReleaseComObject($book)
    $book = $null
    if ((Get-FileHash -LiteralPath $source -Algorithm SHA256).Hash -ne $sourceHash) { throw 'Source fixture changed unexpectedly.' }
  }
  $results | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath $Result -Encoding utf8
  Write-Output "MICROSOFT_EXCEL_LISTS_OK $($results.Count) workbooks; version $($excel.Version), build $($excel.Build)"
} finally {
  if ($book) { $book.Close($false); [void][Runtime.InteropServices.Marshal]::FinalReleaseComObject($book) }
  if ($excel) { $excel.Quit(); [void][Runtime.InteropServices.Marshal]::FinalReleaseComObject($excel) }
}
