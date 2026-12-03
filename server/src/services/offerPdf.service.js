import PDFDocument from 'pdfkit';

const date = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
// pdfkit's built-in fonts have no rupee glyph, so amounts are written as "INR 10,00,000"
const money = (o) => `${o.currency} ${o.annualSalary.toLocaleString('en-IN')} per annum`;

// Streams a one-page offer letter built ONLY from stored, recruiter-approved fields.
export function streamOfferPdf(res, { offer, company, candidate, issuer, jobTitle }) {
  const doc = new PDFDocument({ size: 'A4', margin: 60, info: { Title: `Offer letter - ${candidate.name}` } });
  doc.pipe(res);

  if (offer.status === 'draft') {
    doc.save().rotate(-35, { origin: [300, 420] }).fontSize(80).fillColor('#e5e0d8').text('DRAFT', 120, 380).restore();
  }
  doc.fillColor('#222');
  doc.font('Helvetica-Bold').fontSize(20).text(company.name);
  doc.font('Helvetica').fontSize(10).fillColor('#666').text([company.location, company.website].filter(Boolean).join('  |  '));
  doc.moveDown(0.6).strokeColor('#cfc8bd').moveTo(60, doc.y).lineTo(535, doc.y).stroke().moveDown(1.2);

  doc.fillColor('#222').fontSize(11).text(`Date: ${date(offer.issuedAt || new Date())}`);
  doc.moveDown().font('Helvetica-Bold').text(`Dear ${candidate.name},`);
  doc.moveDown(0.6).font('Helvetica').text(
    `We are pleased to offer you the position of ${offer.designation} at ${company.name}, following your application for "${jobTitle}". The key terms of this offer are set out below.`,
    { align: 'justify' }
  );

  doc.moveDown();
  const rows = [
    ['Position', offer.designation],
    ['Annual compensation', money(offer)],
    ['Date of joining', date(offer.joiningDate)],
    ['Work location', offer.workLocation],
    ['Probation period', offer.probationMonths ? `${offer.probationMonths} month(s)` : 'None'],
    ['Offer valid until', date(offer.validUntil)],
  ];
  rows.forEach(([k, v]) => {
    const y = doc.y;
    doc.font('Helvetica-Bold').text(k, 60, y, { width: 160 });
    doc.font('Helvetica').text(v, 230, y, { width: 305 });
    doc.moveDown(0.5);
  });

  if (offer.benefits.length) {
    doc.moveDown(0.4).font('Helvetica-Bold').text('Benefits', 60);
    doc.font('Helvetica');
    offer.benefits.forEach((b) => doc.text(`•  ${b}`, 70));
  }
  if (offer.notes) doc.moveDown().font('Helvetica-Bold').text('Additional notes', 60).font('Helvetica').text(offer.notes, { align: 'justify' });

  doc.moveDown().fontSize(10).fillColor('#555').text(
    'This offer is subject to successful completion of any background and reference verification and to the company policies in force. Please confirm your decision on HireSphere before the expiry date above.',
    60, doc.y, { align: 'justify' }
  );
  doc.moveDown(2).fillColor('#222').fontSize(11).text('Sincerely,').moveDown(1.5).font('Helvetica-Bold').text(issuer.name).font('Helvetica').text(company.name);
  doc.end();
}
