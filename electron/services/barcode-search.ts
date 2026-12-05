// Column names are fixed by the two official callers, never supplied through IPC.
export function barcodeSearch(column: 'codigo_barras' | 'p.codigo_barras', search: string) {
  const partial = /^[0-9]{4,128}$/.test(search);
  return {
    where: `(${column}=@barcodeInput OR (@barcodePartial=1 AND instr(${column},@barcodeInput)>0))`,
    order: search
      ? `CASE WHEN ${column}=@barcodeInput THEN 0
        WHEN @barcodePartial=1 AND substr(${column},-length(@barcodeInput))=@barcodeInput THEN 1
        WHEN @barcodePartial=1 AND instr(${column},@barcodeInput)>0 THEN 2 ELSE 3 END, `
      : '',
    params: { barcodeInput: search, barcodePartial: Number(partial) },
  };
}
