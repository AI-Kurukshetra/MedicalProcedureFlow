import { jsPDF } from "jspdf";

export function generateProcedurePdf(title: string, sections: { title: string; content: string }[]) {
  const pdf = new jsPDF();

  pdf.setFontSize(18);
  pdf.text(title, 20, 20);

  let currentY = 36;

  sections.forEach((section) => {
    pdf.setFontSize(13);
    pdf.text(section.title, 20, currentY);
    currentY += 8;
    pdf.setFontSize(11);
    const lines = pdf.splitTextToSize(section.content, 170);
    pdf.text(lines, 20, currentY);
    currentY += lines.length * 6 + 8;
  });

  return pdf.output("arraybuffer");
}

