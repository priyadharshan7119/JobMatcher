import * as pdfjs from "pdfjs-dist/legacy/build/pdf";
import mammoth from "mammoth";

/**
 * Robust text extraction from PDF and Word documents
 */
export async function extractText(buffer: Buffer, mimetype: string): Promise<string> {
  if (mimetype === "application/pdf") {
    try {
      // Convert buffer to Uint8Array for PDF.js
      const data = new Uint8Array(buffer);
      const loadingTask = pdfjs.getDocument({
        data: data,
        useWorkerFetch: false,
        isEvalSupported: false,
        useSystemFonts: true,
      });

      const pdf = await loadingTask.promise;
      let fullText = "";

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item: any) => item.str)
          .join(" ");
        fullText += pageText + "\n";
      }

      return fullText.trim();
    } catch (error: any) {
      console.error("PDF Extraction Error:", error.message);
      throw new Error(`Failed to parse PDF: ${error.message}`);
    }
  }
  
  if (
    mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    mimetype === "application/msword"
  ) {
    try {
      const result = await mammoth.extractRawText({ buffer });
      return result.value;
    } catch (error: any) {
      throw new Error(`Failed to parse Word document: ${error.message}`);
    }
  }

  throw new Error("Unsupported file type for text extraction.");
}
