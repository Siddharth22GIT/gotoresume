import mammoth from 'mammoth';

export async function extractTextFromUploadedFile(file: File): Promise<{
  text: string;
  fileName: string;
  fileType: string;
}> {
  const fileName = file.name || 'resume.pdf';
  const lower = fileName.toLowerCase();
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (lower.endsWith('.pdf') || file.type === 'application/pdf') {
    const pdfParse = (await import('pdf-parse')).default;
    const parsed = await pdfParse(buffer);
    return {
      text: (parsed.text || '').trim(),
      fileName,
      fileType: 'pdf',
    };
  }

  if (
    lower.endsWith('.docx') ||
    file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    const result = await mammoth.extractRawText({ buffer });
    return {
      text: (result.value || '').trim(),
      fileName,
      fileType: 'docx',
    };
  }

  // Fallback for .txt, .md, etc.
  return {
    text: buffer.toString('utf-8').trim(),
    fileName,
    fileType: 'txt',
  };
}
