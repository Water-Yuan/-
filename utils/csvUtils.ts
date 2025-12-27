import { TranslationRecord, QuizItem } from "../types";

export const generateCSV = (data: TranslationRecord[]): string => {
  const headers = ["Original", "Translation"];
  const rows = data.map(row => {
    // Escape quotes and wrap in quotes to handle commas/newlines within text
    const safeOriginal = `"${row.original.replace(/"/g, '""')}"`;
    const safeTranslation = `"${row.translation.replace(/"/g, '""')}"`;
    return `${safeOriginal},${safeTranslation}`;
  });
  
  return [headers.join(","), ...rows].join("\n");
};

export const downloadCSV = (content: string, filename: string) => {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const parseCSV = (csvText: string): QuizItem[] => {
  const lines = csvText.split(/\r?\n/).filter(line => line.trim() !== "");
  const items: QuizItem[] = [];
  
  // Simple parser assuming "Original,Translation" format
  // Skipping header if it looks like a header
  let startIndex = 0;
  if (lines.length > 0 && lines[0].toLowerCase().includes("original")) {
    startIndex = 1;
  }

  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i];
    
    // Regex to handle quoted strings containing commas
    const matches = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g);
    // Fallback simple split if regex fails or for simple CSVs
    let parts = matches ? matches.map(m => m.replace(/^"|"$/g, '').replace(/""/g, '"')) : line.split(",");
    
    // If the regex method missed the last element because of no trailing comma
    if (!matches && line.includes(',')) {
         // A more robust manual parse for "val1","val2" or val1,val2
         const rawParts = [];
         let current = '';
         let inQuote = false;
         for (let charIndex = 0; charIndex < line.length; charIndex++) {
             const char = line[charIndex];
             if (char === '"') {
                 inQuote = !inQuote;
             } else if (char === ',' && !inQuote) {
                 rawParts.push(current);
                 current = '';
                 continue;
             }
             current += char;
         }
         rawParts.push(current);
         parts = rawParts.map(p => p.trim().replace(/^"|"$/g, '').replace(/""/g, '"'));
    }

    if (parts.length >= 2) {
      items.push({
        id: `q-${Date.now()}-${i}`,
        question: parts[0],
        correctAnswer: parts[1],
        userAnswer: "",
        isSubmitted: false
      });
    }
  }
  return items;
};