const PDFDocument = require('pdfkit');
const fs = require('fs');
const QRCode = require('qrcode');

async function generateCertificate(reg, outPath, signaturePath) {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4' });
      const stream = fs.createWriteStream(outPath);
      doc.pipe(stream);

      doc.fontSize(20).text('Buganda Convention 2025 - Registration Receipt', { align: 'center' });
      doc.moveDown();

      doc.fontSize(14).text(`Registration No: ${reg.reg_no}`);
      doc.text(`Name: ${reg.fullname}`);
      doc.text(`Date: ${new Date(reg.created_at).toLocaleString('en-GB')}`);
      doc.text(`Ticket Type: ${reg.ticket_type}`);
      doc.text(`Amount: €${reg.amount}`);
      doc.moveDown();

      if (signaturePath && fs.existsSync(signaturePath)) {
        doc.image(signaturePath, { width: 120 });
        doc.text('Authorized Signature');
      }

      const qrData = `https://your-site.example/verify?token=${reg.security_token}`;
      const qrImg = await QRCode.toDataURL(qrData);
      const qrBuffer = Buffer.from(qrImg.split(',')[1], 'base64');
      doc.image(qrBuffer, { width: 100, align: 'right' });

      doc.fontSize(10).text('Security Token: ' + reg.security_token);
      doc.end();

      stream.on('finish', () => resolve(outPath));
    } catch (err) {
      reject(err);
    }
  });
}

module.exports = { generateCertificate };
