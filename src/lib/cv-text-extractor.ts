type ExtractionResult = {
  text: string;
  fileName: string;
  fileType: "pdf" | "docx";
  pageCount?: number;
};

function extractDocxText(arrayBuffer: ArrayBuffer): Promise<string> {
  return import("mammoth").then((mammoth) =>
    mammoth.extractRawText({ arrayBuffer }).then((r) => r.value),
  );
}

// SECURITY NOTE (H6): pdfjs-dist 6.x does not evaluate code from PDFs (the
// `isEvalSupported` option was removed upstream, and the build contains no
// eval/new Function), so there is nothing to disable here. Keep it at
// >= 6.2.108 (GHSA-hq66-cqwq-w95j: JS execution from a malicious PDF).
async function extractPdfText(
  arrayBuffer: ArrayBuffer,
): Promise<{ text: string; pageCount: number }> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString();

  const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
  const pages: string[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const lines: string[] = [];
    let currentLine = "";
    let lastY: number | null = null;

    for (const item of content.items) {
      if (!("str" in item)) continue;
      const text = item.str;
      const y = Array.isArray(item.transform) ? Number(item.transform[5]) : null;
      const hasEOL = "hasEOL" in item && Boolean(item.hasEOL);

      const yChanged = lastY !== null && y !== null && Math.abs(y - lastY) > 3;
      if (yChanged && currentLine.trim()) {
        lines.push(currentLine.replace(/[ \t]+/g, " ").trim());
        currentLine = "";
      }

      if (text) {
        currentLine += currentLine && !currentLine.endsWith(" ") && !text.startsWith(" ")
          ? ` ${text}`
          : text;
      }

      if (hasEOL && currentLine.trim()) {
        lines.push(currentLine.replace(/[ \t]+/g, " ").trim());
        currentLine = "";
      }

      if (y !== null && text.trim()) lastY = y;
    }

    if (currentLine.trim()) {
      lines.push(currentLine.replace(/[ \t]+/g, " ").trim());
    }

    const pageText = lines.join("\n").trim();
    if (pageText) pages.push(pageText);
  }

  return { text: pages.join("\n\n"), pageCount: pdf.numPages };
}

export async function extractCvText(file: File): Promise<ExtractionResult> {
  const arrayBuffer = await file.arrayBuffer();
  const fileName = file.name;
  const mime = file.type.toLowerCase();
  const ext = fileName.split(".").pop()?.toLowerCase();

  if (ext === "docx" || mime.includes("docx") || mime.includes("officedocument")) {
    const text = await extractDocxText(arrayBuffer);
    return { text, fileName, fileType: "docx" };
  }

  if (ext === "pdf" || mime === "application/pdf") {
    const { text, pageCount } = await extractPdfText(arrayBuffer);
    return { text, fileName, fileType: "pdf", pageCount };
  }

  throw new Error("Format file tidak didukung. Unggah file PDF atau DOCX.");
}

/**
 * Render halaman PDF menjadi array base64 PNG (untuk OCR via AI multimodal).
 * Hanya dipanggil saat ekstraksi teks biasa gagal (PDF gambar/scanned).
 * Max 5 halaman untuk menjaga performa.
 */
export async function renderPdfToImages(file: File): Promise<string[]> {
  const arrayBuffer = await file.arrayBuffer();
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString();

  const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
  const maxPages = Math.min(pdf.numPages, 10);
  const images: string[] = [];

  for (let i = 1; i <= maxPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: 1.5 });
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d")!;
    canvas.width = viewport.width;
    canvas.height = viewport.height;

    await page.render({ canvas, canvasContext: ctx, viewport }).promise;
    // JPEG jauh lebih kecil dari PNG; ai-extract-text membatasi ±2 MB per halaman
    const base64 = canvas.toDataURL("image/jpeg", 0.85).replace(/^data:image\/jpeg;base64,/, "");
    images.push(base64);
  }

  return images;
}

export function validateCvFile(file: File): string | null {
  const validExtensions = [".pdf", ".docx"];
  const validMimes = [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/msword",
  ];

  const ext = "." + file.name.split(".").pop()?.toLowerCase();
  const mime = file.type.toLowerCase();

  if (!validExtensions.includes(ext) && !validMimes.some((v) => mime.includes(v) || v === mime)) {
    return "Hanya file PDF dan DOCX yang didukung.";
  }

  const maxSize = 10 * 1024 * 1024;
  if (file.size > maxSize) {
    return "Ukuran file maksimal 10MB.";
  }

  if (file.size === 0) {
    return "File kosong.";
  }

  return null;
}
