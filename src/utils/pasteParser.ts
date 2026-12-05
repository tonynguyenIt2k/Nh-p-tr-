/**
 * Utility functions for smart parsing of pasted dates and prices
 */

export function parseSmartDate(rawText: string): string | null {
  if (!rawText) return null;
  const clean = rawText.trim();

  // 1. Try DD/MM/YYYY, DD-MM-YYYY, DD.MM.YYYY (supports 1-2 digit day & month, e.g. 5/9/2026 or 29/09/2026)
  const dmyMatch = clean.match(/(?:^|[^\d])(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})(?:$|[^\d])/);
  if (dmyMatch) {
    const day = parseInt(dmyMatch[1], 10);
    const month = parseInt(dmyMatch[2], 10);
    const year = parseInt(dmyMatch[3], 10);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31 && year >= 1990 && year <= 2100) {
      return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }
  }

  // 2. Try YYYY/MM/DD, YYYY-MM-DD, YYYY.MM.DD
  const ymdMatch = clean.match(/(?:^|[^\d])(\d{4})[/\-.](\d{1,2})[/\-.](\d{1,2})(?:$|[^\d])/);
  if (ymdMatch) {
    const year = parseInt(ymdMatch[1], 10);
    const month = parseInt(ymdMatch[2], 10);
    const day = parseInt(ymdMatch[3], 10);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31 && year >= 1990 && year <= 2100) {
      return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }
  }

  // 3. Try 8-digit strings: DDMMYYYY (e.g. 29092026) or YYYYMMDD (e.g. 20260929)
  const eightDigits = clean.match(/\b(\d{8})\b/);
  if (eightDigits) {
    const s = eightDigits[1];
    // Check YYYYMMDD
    const y1 = parseInt(s.slice(0, 4), 10);
    const m1 = parseInt(s.slice(4, 6), 10);
    const d1 = parseInt(s.slice(6, 8), 10);
    if (y1 >= 2000 && y1 <= 2100 && m1 >= 1 && m1 <= 12 && d1 >= 1 && d1 <= 31) {
      return `${y1}-${String(m1).padStart(2, '0')}-${String(d1).padStart(2, '0')}`;
    }
    // Check DDMMYYYY
    const d2 = parseInt(s.slice(0, 2), 10);
    const m2 = parseInt(s.slice(2, 4), 10);
    const y2 = parseInt(s.slice(4, 8), 10);
    if (y2 >= 2000 && y2 <= 2100 && m2 >= 1 && m2 <= 12 && d2 >= 1 && d2 <= 31) {
      return `${y2}-${String(m2).padStart(2, '0')}-${String(d2).padStart(2, '0')}`;
    }
  }

  // 4. Fallback native Date.parse
  const parsed = Date.parse(clean);
  if (!isNaN(parsed)) {
    const d = new Date(parsed);
    const year = d.getFullYear();
    if (year >= 1990 && year <= 2100) {
      return d.toISOString().split('T')[0];
    }
  }

  return null;
}

export function parseSmartPrice(rawText: string): number | null {
  if (!rawText) return null;
  // Clean currency symbols, spaces, commas, dots
  // Handle Vietnamese text like "25 triệu" -> 25000000
  const lower = rawText.toLowerCase().trim();
  const trieuMatch = lower.match(/^([\d.,]+)\s*(?:tr|trieu|triệu)\b/);
  if (trieuMatch) {
    const numPart = parseFloat(trieuMatch[1].replace(',', '.'));
    if (!isNaN(numPart) && numPart > 0) {
      return Math.round(numPart * 1_000_000);
    }
  }

  // Standard digits extraction
  const cleanNumbers = rawText.replace(/[^\d]/g, '');
  const num = Number(cleanNumbers);
  if (!isNaN(num) && num > 0) {
    return num;
  }

  return null;
}

export function formatDateToVN(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return isoDate;
}

export function formatVNToIso(vnDate: string): string | null {
  return parseSmartDate(vnDate);
}
