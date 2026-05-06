import fs from "node:fs/promises";
import path from "node:path";
import PDFDocument from "pdfkit";

type PdfNote = {
  _id: unknown;
  format: string;
  description?: string;
  workDate: Date | string;
  material?: string;
  quantity?: number;
  unit?: string;
  hours?: number;
  workers?: { name: string; hours: number }[];
  signed?: boolean;
  signedAt?: Date | string | null;
  signatureData?: string;
  /** Populated user doc or ObjectId depending on query */
  user?: unknown;
  client?: unknown;
  project?: unknown;
};

const pickEmail = (user: unknown) =>
  typeof user === "object" && user !== null && "email" in user
    ? String((user as { email?: string }).email ?? "")
    : "";

const pickName = (doc: unknown) =>
  typeof doc === "object" && doc !== null && "name" in doc
    ? String((doc as { name?: string }).name ?? "")
    : "";

const parseSignatureBuffer = (signatureData?: string) => {
  if (!signatureData) {
    return null;
  }

  const prefixed = /^data:image\/(png|jpeg|jpg);base64,(.+)$/i.exec(signatureData);
  if (prefixed) {
    return Buffer.from(prefixed[2], "base64");
  }

  try {
    return Buffer.from(signatureData, "base64");
  } catch (_error) {
    return null;
  }
};

const buildPdfBuffer = (note: PdfNote) =>
  new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];

    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    doc.fontSize(18).text("Delivery Note", { underline: true });
    doc.moveDown();
    doc.fontSize(12).text(`ID: ${String(note._id)}`);
    doc.text(`Format: ${note.format}`);
    doc.text(`Description: ${note.description || ""}`);
    doc.text(`Work Date: ${new Date(note.workDate).toISOString()}`);
    doc.moveDown();

    doc.text(`User: ${pickEmail(note.user)}`);
    doc.text(`Client: ${pickName(note.client)}`);
    doc.text(`Project: ${pickName(note.project)}`);
    doc.moveDown();

    if (note.format === "material") {
      doc.text(`Material: ${note.material || ""}`);
      doc.text(`Quantity: ${note.quantity ?? 0}`);
      doc.text(`Unit: ${note.unit || ""}`);
    } else {
      doc.text(`Hours: ${note.hours ?? 0}`);
      if (note.workers?.length) {
        doc.moveDown(0.5);
        doc.text("Workers:");
        note.workers.forEach((worker) => {
          doc.text(`- ${worker.name}: ${worker.hours}h`);
        });
      }
    }

    doc.moveDown();
    doc.text(`Signed: ${note.signed ? "Yes" : "No"}`);
    if (note.signedAt) {
      doc.text(`Signed At: ${new Date(note.signedAt).toISOString()}`);
    }

    if (note.signed && note.signatureData) {
      const signatureBuffer = parseSignatureBuffer(note.signatureData);
      if (signatureBuffer) {
        doc.moveDown();
        doc.text("Signature:");
        try {
          doc.image(signatureBuffer, { fit: [220, 120] });
        } catch (_error) {
          doc.text("Signature image could not be rendered.");
        }
      }
    }

    doc.end();
  });

export const pdfService = {
  async generateAndSaveDeliveryNotePdf(note: PdfNote) {
    const pdfBuffer = await buildPdfBuffer(note);
    const relativePath = path.join("uploads", "pdfs", `deliverynote-${String(note._id)}.pdf`);
    const absolutePath = path.join(process.cwd(), relativePath);

    await fs.mkdir(path.dirname(absolutePath), { recursive: true });
    await fs.writeFile(absolutePath, pdfBuffer);

    return { pdfBuffer, relativePath };
  }
};
