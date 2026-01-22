/**
 * Converts up to the first N pages of a PDF file to Base64 image strings.
 * This allows Gemini to "see" more context (e.g. signature pages, annexes).
 */
export const convertPdfToImages = async (file: File, maxPages: number = 3): Promise<string[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async function () {
      try {
        const typedarray = new Uint8Array(this.result as ArrayBuffer);

        // Load the PDF file using the global window.pdfjsLib
        const loadingTask = window.pdfjsLib.getDocument(typedarray);
        const pdf = await loadingTask.promise;

        const numPagesToRender = Math.min(pdf.numPages, maxPages);
        const images: string[] = [];

        for (let pageNum = 1; pageNum <= numPagesToRender; pageNum++) {
            const page = await pdf.getPage(pageNum);
            
            // Increased scale to 2.0 for better OCR on small text/numbers
            const scale = 2.0; 
            const viewport = page.getViewport({ scale });

            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.height = viewport.height;
            canvas.width = viewport.width;

            if (!context) continue;

            const renderContext = {
              canvasContext: context,
              viewport: viewport,
            };
            
            await page.render(renderContext).promise;

            // Convert to JPEG with 0.8 quality to balance token usage vs clarity
            const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
            images.push(dataUrl);
        }

        resolve(images);
      } catch (error) {
        console.error('Error parsing PDF:', error);
        reject(error);
      }
    };
    reader.onerror = (e) => reject(e);
    reader.readAsArrayBuffer(file);
  });
};