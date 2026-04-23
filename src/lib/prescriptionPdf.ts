import jsPDF from "jspdf";
import type { Patient } from "@/lib/mockData";
import { loadClinicSettings, type ClinicSettings } from "@/lib/clinicSettings";

interface EyeData { sph: string; cyl: string; axis: string; acuity: string; tonometry: string; }

interface PrescriptionPayload {
  patient: Patient;
  doctorName?: string;
  doctorCRM?: string;
  od: EyeData;
  oe: EyeData;
  fundoscopy: string;
  visualField: string;
  observations?: string;
  clinic?: ClinicSettings;
}

// Brand color (matches --primary 205 85% 38% -> approx #0f6fb8)
const BRAND: [number, number, number] = [15, 111, 184];
const TEXT: [number, number, number] = [30, 41, 59];
const MUTED: [number, number, number] = [100, 116, 139];
const BORDER: [number, number, number] = [203, 213, 225];

function buildPrescriptionPdf(data: PrescriptionPayload): jsPDF {
  const clinic = data.clinic ?? loadClinicSettings();
  const doctorName = data.doctorName || clinic.doctorName;
  const doctorCRM = data.doctorCRM || clinic.doctorCRM;

  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 18;
  const today = new Date().toLocaleDateString("pt-BR");

  // ===== Header band =====
  doc.setFillColor(...BRAND);
  doc.rect(0, 0, pageW, 32, "F");

  // Logo mark — first 2 letters of clinic name
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(margin, 9, 14, 14, 2.5, 2.5, "F");
  doc.setTextColor(...BRAND);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(clinic.name.slice(0, 2), margin + 7, 18, { align: "center" });

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text(clinic.name, margin + 20, 16);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(`Clínica Oftalmológica · CNPJ ${clinic.cnpj}`, margin + 20, 22);
  doc.text(`${clinic.address} · ${clinic.phone}`, margin + 20, 27);

  // Title
  let y = 46;
  doc.setTextColor(...TEXT);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("Receita de Óculos", margin, y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  doc.text(`Emitida em ${today}`, pageW - margin, y, { align: "right" });

  // ===== Patient block =====
  y += 8;
  doc.setDrawColor(...BORDER);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, y, pageW - margin * 2, 22, 2, 2, "FD");

  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text("PACIENTE", margin + 4, y + 6);
  doc.text("CPF", margin + 90, y + 6);
  doc.text("NASCIMENTO", margin + 130, y + 6);

  doc.setTextColor(...TEXT);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(data.patient.name, margin + 4, y + 13);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(data.patient.cpf || "—", margin + 90, y + 13);
  doc.text(data.patient.birthDate || "—", margin + 130, y + 13);

  // ===== Refraction table =====
  y += 32;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...TEXT);
  doc.text("Prescrição – Refração", margin, y);

  y += 4;
  const tableX = margin;
  const tableW = pageW - margin * 2;
  const colWidths = [22, (tableW - 22) / 4, (tableW - 22) / 4, (tableW - 22) / 4, (tableW - 22) / 4];
  const colX = [tableX];
  for (let i = 0; i < colWidths.length - 1; i++) colX.push(colX[i] + colWidths[i]);

  // Header
  y += 4;
  doc.setFillColor(...BRAND);
  doc.rect(tableX, y, tableW, 9, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  const headers = ["Olho", "Esférico", "Cilíndrico", "Eixo", "Acuidade"];
  headers.forEach((h, i) => {
    const cx = colX[i] + colWidths[i] / 2;
    doc.text(h, cx, y + 6, { align: "center" });
  });

  // Rows
  const drawRow = (label: string, e: EyeData, rowY: number, alt: boolean) => {
    if (alt) {
      doc.setFillColor(248, 250, 252);
      doc.rect(tableX, rowY, tableW, 11, "F");
    }
    doc.setDrawColor(...BORDER);
    doc.line(tableX, rowY + 11, tableX + tableW, rowY + 11);

    // Label cell tinted
    doc.setFillColor(15, 111, 184);
    doc.setTextColor(...BRAND);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text(label, colX[0] + colWidths[0] / 2, rowY + 7.5, { align: "center" });

    doc.setTextColor(...TEXT);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const values = [e.sph || "—", e.cyl || "—", `${e.axis || "0"}°`, e.acuity || "—"];
    values.forEach((v, i) => {
      const cx = colX[i + 1] + colWidths[i + 1] / 2;
      doc.text(v, cx, rowY + 7.5, { align: "center" });
    });
  };

  y += 9;
  drawRow("OD", data.od, y, false);
  y += 11;
  drawRow("OE", data.oe, y, true);
  y += 11;

  // Table outer border
  doc.setDrawColor(...BORDER);
  doc.rect(tableX, y - 31, tableW, 31);

  // ===== Tonometry =====
  y += 8;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...TEXT);
  doc.text("Tonometria", margin, y);

  y += 6;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(...BORDER);
  doc.roundedRect(margin, y, tableW, 14, 2, 2, "FD");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...MUTED);
  doc.text("OD:", margin + 4, y + 9);
  doc.text("OE:", margin + 70, y + 9);
  doc.setTextColor(...TEXT);
  doc.setFont("helvetica", "bold");
  doc.text(`${data.od.tonometry || "—"} mmHg`, margin + 14, y + 9);
  doc.text(`${data.oe.tonometry || "—"} mmHg`, margin + 80, y + 9);

  // ===== Clinical notes =====
  const writeNote = (title: string, text: string, startY: number): number => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...TEXT);
    doc.text(title, margin, startY);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(...MUTED);
    const wrapped = doc.splitTextToSize(text || "—", tableW);
    doc.text(wrapped, margin, startY + 6);
    return startY + 6 + wrapped.length * 5 + 4;
  };

  y += 22;
  y = writeNote("Fundoscopia", data.fundoscopy, y);
  y = writeNote("Campo visual", data.visualField, y);
  if (data.observations) y = writeNote("Observações", data.observations, y);

  // ===== Signature =====
  const sigY = pageH - 40;
  doc.setDrawColor(...TEXT);
  doc.line(margin + 30, sigY, pageW - margin - 30, sigY);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...TEXT);
  doc.text(doctorName, pageW / 2, sigY + 5, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  doc.text(doctorCRM, pageW / 2, sigY + 10, { align: "center" });

  // Footer
  doc.setDrawColor(...BORDER);
  doc.line(margin, pageH - 20, pageW - margin, pageH - 20);
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text(`${clinic.name} · ${clinic.footerNote}`, pageW / 2, pageH - 14, { align: "center" });
  doc.text(`${clinic.website} · ${clinic.email}`, pageW / 2, pageH - 9, { align: "center" });

  return doc;
}

export function downloadPrescriptionPdf(data: PrescriptionPayload) {
  const doc = buildPrescriptionPdf(data);
  const safeName = data.patient.name.replace(/\s+/g, "_").toLowerCase();
  doc.save(`receita_${safeName}_${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function printPrescriptionPdf(data: PrescriptionPayload) {
  const doc = buildPrescriptionPdf(data);
  const blobUrl = doc.output("bloburl");
  const win = window.open(blobUrl, "_blank");
  if (win) {
    win.addEventListener("load", () => {
      try { win.print(); } catch { /* noop */ }
    });
  }
}
