import * as mammoth from 'mammoth';
import * as pdfjs from 'pdfjs-dist';

// Configure PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

interface PDFTextItem {
  str: string;
}

interface PDFTextContent {
  items: (PDFTextItem | unknown)[];
}

export async function processDocument(file: File): Promise<string> {
  const extension = file.name.split('.').pop()?.toLowerCase();

  try {
    if (extension === 'pdf') {
      return await parsePDF(file);
    } else if (extension === 'docx') {
      return await parseDOCX(file);
    } else if (extension === 'txt') {
      return await file.text();
    } else {
      throw new Error('Unsupported file type. Please upload .pdf, .docx, or .txt');
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error during document processing';
    console.error('Document processing error:', error);
    throw new Error(`Failed to read ${extension?.toUpperCase()} file: ${message}`);
  }
}

async function parsePDF(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
  let fullText = '';

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = (await page.getTextContent()) as unknown as PDFTextContent;
    const strings = content.items
      .filter((item): item is PDFTextItem => typeof (item as PDFTextItem).str === 'string')
      .map((item) => item.str);
    fullText += strings.join(' ') + '\n';
  }

  return fullText;
}

async function parseDOCX(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value;
}
