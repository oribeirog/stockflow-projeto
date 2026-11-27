"""Independent readers, test-generated artifacts only. Never saves a workbook."""
import csv
import io
import json
import sys
import zipfile
from pathlib import Path
from decimal import Decimal
from xml.etree import ElementTree as ET
import openpyxl

def verify_lists(workbook, expected=None, unique=True):
    sheet = workbook["Produtos"]
    values = workbook["Valores permitidos"]
    assert [values.cell(r, 4).value for r in [2, 3]] == ["ATIVO", "INATIVO"]
    for column, name, key, source_column in [
        ("G", "MNR_Categorias", "categorias", 2),
        ("H", "MNR_Marcas", "marcas", 3),
        ("I", "MNR_Unidades", None, 1),
        ("L", "MNR_Status", None, 4),
    ]:
        defined = workbook.defined_names.get(name)
        options = []
        if defined is not None:
            destinations = list(defined.destinations)
            assert len(destinations) == 1
            title, address = destinations[0]
            assert title == "Valores permitidos"
            min_col, min_row, max_col, max_row = openpyxl.utils.cell.range_boundaries(address)
            options = [cell.value for row in workbook[title].iter_rows(min_row=min_row, max_row=max_row, min_col=min_col, max_col=max_col) for cell in row]
            assert options and all(isinstance(value, str) and value for value in options)
            assert len(options) == len(set(options))
            assert (min_col, min_row, max_col, max_row) == (source_column, 2, source_column, len(options) + 1)
        if expected is not None and key:
            assert options == expected[key]
        for row in [3, 2500, 5002]:
            rules = [rule for rule in sheet.data_validations.dataValidation if f"{column}{row}" in rule]
            if options:
                assert rules
                if unique:
                    assert len(rules) == 1, (column, row, [(str(rule.sqref), rule.formula1) for rule in rules])
                # ExcelJS re-saving an edited workbook expands ranges to cells and
                # may emit equivalent overlaps. Check every rule, not just the first.
                for rule in rules:
                    assert rule.type == "list" and rule.formula1 == name
                    assert rule.showDropDown is not True
                    if key:
                        assert rule.showErrorMessage is False and rule.errorStyle == "warning"
                        assert rule.allowBlank is True
            else:
                assert not rules

if len(sys.argv) == 3 and sys.argv[1] == "--listas":
    cases = json.loads(Path(sys.argv[2]).read_text(encoding="utf-8"))
    for case in cases:
        workbook = openpyxl.load_workbook(case["path"], data_only=False)
        verify_lists(workbook, case)
        workbook.close()
        print("CATALOG_DYNAMIC_LISTS_INDEPENDENT_OK", case["path"])
    sys.exit(0)

report = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
files = report["planilhasAudit"]["files"]
columns = ["Origem", "ID", "SKU", "CodigoBarras", "Nome", "Descricao", "Categoria", "Marca", "Unidade", "PrecoVenda", "EstoqueMinimo", "Status"]
for key in ["model", "filled", "exported", "changed"]:
    path = Path(files[key])
    with zipfile.ZipFile(path) as archive:
        assert archive.testzip() is None
        assert not any("externalLinks" in n or "vbaProject" in n for n in archive.namelist())
        for name in archive.namelist():
            if name.endswith(".xml"):
                xml = ET.fromstring(archive.read(name))
                assert not any(e.tag.rsplit("}", 1)[-1] == "f" for e in xml.iter())
    workbook = openpyxl.load_workbook(path, data_only=False)
    verify_lists(workbook, unique=key in ["model", "exported"])
    assert workbook.sheetnames == ["Produtos", "Instruções", "Valores permitidos"]
    sheet = workbook["Produtos"]
    assert sheet["A1"].value == "MNR-CATALOGO-V1"
    assert [sheet.cell(2, i).value for i in range(1, 13)] == columns
    assert sheet.freeze_panes == "A3"
    assert sheet.auto_filter.ref
    products = [r for r in sheet.iter_rows(min_row=3, max_col=12) if r[2].value]
    for row in products:
        assert row[2].data_type == "s"
        assert row[3].value is None or row[3].data_type == "s"
        assert row[9].data_type == "n" and row[9].number_format == "0.00"
        cents = Decimal(str(row[9].value)) * 100
        assert cents == cents.to_integral_value()
    if key == "model":
        assert not products
        assert sheet.auto_filter.ref == "A2:L5002"
        assert any("I5002" in validation for validation in sheet.data_validations.dataValidation)
        assert [workbook["Valores permitidos"].cell(r, 1).value for r in range(2, 8)] == ["UN", "CX", "PCT", "KIT", "PAR", "FR"]
    elif key == "filled":
        assert len(products) == 5
        assert products[0][3].value == "000000000000"
    else:
        assert len(products) == report["planilhasAudit"]["completeExport"]
        assert any(r[11].value == "INATIVO" for r in products)
        assert any(r[4].value == "=Nome literal" and r[4].data_type == "s" for r in products)
    workbook.close()
    print("CATALOG_XLSX_INDEPENDENT_OK", key, len(products))
raw = Path(files["csv"]).read_bytes()
assert raw.startswith(b"\xef\xbb\xbf")
rows = list(csv.reader(io.StringIO(raw.decode("utf-8-sig")), delimiter=";", strict=True))
assert rows[0] == ["MNR-CATALOGO-V1/CSV-TEXTO-V1"] and rows[1] == columns
assert len(rows[2:]) == report["planilhasAudit"]["completeExport"]
assert all(len(r) == 12 and all(c.startswith("'") for c in r) for r in rows[2:])
assert any(r[3][1:] == "000000000000" for r in rows[2:])
assert any(r[4][1:] == "=Nome literal" for r in rows[2:])
print("CATALOG_CSV_INDEPENDENT_OK", len(rows) - 2)
