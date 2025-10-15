const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");
const QRCode = require("qrcode");

/**
 * Generates a PDF certificate for a registration.
 * @param {Object} reg - Registration object
 * @param {string} outPath - Output file path
 * @param {string} signaturePath - Path to signature image
 */
async function generateCertificate(reg, outPath, signaturePath) {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: "A4", margin: 50 });
      const stream = fs.createWriteStream(outPath);
      doc.pipe(stream);

      // Title
      doc.fontSize(28).text("Buganda Convention 2025", { align: "center" });
      doc.moveDown(0.5);
      doc.fontSize(20).text("Certificate of Registration", { align: "center" });
      doc.moveDown(2);

      // Registration Info
      doc.fontSize(14);
      doc.text(`Registration No: ${reg.reg_no}`);
      doc.text(`Name: ${reg.fullname}`);
      doc.text(`Passport: ${reg.passport || "N/A"}`);
      doc.text(`Ticket Type: ${reg.ticket_type}`);
      doc.text(`Amount Paid: €${reg.amount}`);
      doc.text(`Date: ${new Date(reg.created_at).toLocaleDateString()}`);
      doc.moveDown(2);

      // Signature
      if (fs.existsSync(signaturePath)) {
        try {
          doc.image(signaturePath, doc.page.margins.left, doc.y, { width: 150 });
        } catch (err) {
          console.warn("Failed to add signature image:", err.message);
        }
      } else {
        console.warn("Signature file not found:", signaturePath);
      }

      // QR Code
      try {
        const qrData = `https://bugandaconvention.org/verify/${reg.security_token}`;
        const qrImage = await QRCode.toDataURL(qrData);
        const qrBuffer = Buffer.from(qrImage.split(",")[1], "base64");
        doc.image(qrBuffer, doc.page.width - 150 - doc.page.margins.right, doc.y - 70, { width: 100 });
      } catch (err) {
        console.warn("Failed to generate QR code:", err.message);
      }

      doc.end();

      stream.on("finish", () => resolve());
      stream.on("error", (err) => reject(err));
    } catch (err) {
      reject(err);
    }
  });
}

module.exports = { generateCertificate };
