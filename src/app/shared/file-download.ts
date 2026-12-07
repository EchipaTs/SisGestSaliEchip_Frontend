// Declanșează descărcarea unui conținut text ca fișier, direct din browser (fără backend)
export function downloadTextFile(content: string, fileName: string, mimeType: string): void {
  downloadBlob(new Blob([content], { type: mimeType }), fileName);
}

// Declanșează descărcarea unui Blob primit deja de la server (ex. fișierul .ics generat de backend)
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
