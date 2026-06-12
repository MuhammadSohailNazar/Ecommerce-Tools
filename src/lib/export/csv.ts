import type { ExportData } from '@/types/calculator';

export function exportCSV(data: ExportData): void {
  const rows: string[][] = [
    [data.title],
    data.subtitle ? [data.subtitle] : [],
    ['Generated', data.timestamp],
    [],
    ['--- INPUTS ---'],
    ...data.inputs.map(r => [r.label, r.value]),
    [],
    ['--- RESULTS ---'],
    ...data.outputs.map(r => [r.label, r.value]),
  ].filter(r => r.length > 0);

  const csv = rows.map(row =>
    row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
  ).join('\r\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href     = url;
  link.download = `${data.title.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
