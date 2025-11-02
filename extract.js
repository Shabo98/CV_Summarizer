// extract.js
import fs from 'fs';
import path from 'path';
import mammoth from 'mammoth';
// IMPORTANT: use the legacy build in Node.js
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

async function extractPdfText(filepath) {
  // pdfjs expects Uint8Array for data in Node
  const data = new Uint8Array(fs.readFileSync(filepath));
  const loadingTask = getDocument({ data });
  const pdf = await loadingTask.promise;

  let text = '';
  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const pageText = content.items.map(item => item.str).join(' ');
    text += pageText + '\n';
  }
  console.log("Extracted PDF text length:", text.length);
  return text.trim();

}

export async function extractText(filepath) {
  if (typeof filepath !== 'string' || filepath.trim() === '') {
    throw new Error('Invalid filepath: must be a non-empty string');
  }

  const ext = path.extname(filepath).toLowerCase();

  if (ext === '.pdf') {
    return await extractPdfText(filepath);
  }

  if (ext === '.docx') {
    const fileBuffer = fs.readFileSync(filepath);
    const { value } = await mammoth.extractRawText({ buffer: fileBuffer });
    return (value || '').trim();
  }

  throw new Error(`Unsupported file type: ${ext || '(none)'} — supported: .pdf, .docx`);
}
