import fs from 'node:fs';
import path from 'node:path';

const outDir = path.resolve('public/sample-docs');
fs.mkdirSync(outDir, { recursive: true });

function buildSimplePdf(title, subtitle, lines) {
  const esc = (s) =>
    s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');

  let content = `q\n`;
  // Top black header bar
  content += `0.067 0.067 0.067 rg 0 742 612 50 re f\n`;
  // Yellow accent bar
  content += `1 0.816 0 rg 0 736 612 6 re f\n`;
  // Header text
  content += `BT /F2 16 Tf 1 1 1 rg 48 760 Td (${esc('GEN Z FOR MK — OFFICIAL SAMPLE PLACEHOLDER DOCUMENT')}) Tj ET\n`;
  // Title
  content += `BT /F2 18 Tf 0.067 0.067 0.067 rg 48 692 Td (${esc(title)}) Tj ET\n`;
  content += `BT /F1 11 Tf 0.35 0.35 0.38 rg 48 672 Td (${esc(subtitle)}) Tj ET\n`;

  // Body lines
  let y = 635;
  for (const line of lines) {
    content += `BT /F1 11 Tf 0.12 0.12 0.14 rg 48 ${y} Td (${esc(line)}) Tj ET\n`;
    y -= 20;
  }

  // Footer
  content += `0.92 0.92 0.94 rg 48 68 516 1 re f\n`;
  content += `BT /F1 9 Tf 0.4 0.4 0.45 rg 48 50 Td (${esc('TEMPLATE PLACEHOLDER — Replace via the GEN Z FOR MK Executive Administration Portal.')}) Tj ET\n`;
  content += `Q\n`;

  const objects = [
    `1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`,
    `2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n`,
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n`,
    `4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n`,
    `5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n`,
    `6 0 obj\n<< /Length ${Buffer.byteLength(content, 'utf8')} >>\nstream\n${content}endstream\nendobj\n`,
  ];

  let pdf = `%PDF-1.4\n`;
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }
  const xrefStart = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += `0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  return pdf;
}

const docs = [
  {
    file: 'sample-quarterly-mobilisation-report.pdf',
    title: 'Quarterly Youth Mobilisation Framework Report [Placeholder]',
    subtitle: 'Category: Activity Reports | Status: Editable Organisational Placeholder',
    lines: [
      'NOTICE: This PDF is a structured placeholder template for GEN Z FOR MK.',
      'No unverified statistics, endorsements, or official records are asserted herein.',
      '',
      '1. Executive Summary Placeholder',
      '   Authorised administrators can upload verified PDF activity reports directly',
      '   through the Executive Portal -> Reports Management module.',
      '',
      '2. Regional Coordination Overview Template',
      '   - Central, Eastern, Northern, and Western coordination summaries',
      '   - Youth participation milestones and community service documentation',
      '   - Verified attendance and action items approved for public release',
    ],
  },
  {
    file: 'sample-annual-organisational-review.pdf',
    title: 'Annual Organisational Structure & Review Template [Placeholder]',
    subtitle: 'Category: Annual Reports | Status: Editable Organisational Placeholder',
    lines: [
      'NOTICE: Official annual report content must be uploaded by authorised executives.',
      '',
      'Included Template Sections:',
      '   - Message from the National Secretariat [To be supplied]',
      '   - Mobilise, Organise, Transform — Strategic Pillar Progress',
      '   - Community Engagement & Civic Responsibility Highlights',
      '   - Governance, Accountability, and Financial Stewardship Summary',
    ],
  },
  {
    file: 'sample-chapter-coordination-guidelines.pdf',
    title: 'Chapter Coordination & Conduct Guidelines [Placeholder]',
    subtitle: 'Category: Organisational Guidelines | Version: Template v1.0',
    lines: [
      'NOTICE: Sample placeholder resource for the Documents & Resources Centre.',
      '',
      '1. Purpose of Guidelines',
      '   Establishes standard operating procedures for regional, district, and',
      '   campus chapters operating under GEN Z FOR MK.',
      '',
      '2. Core Conduct Principles',
      '   - Discipline, patriotism, integrity, and inclusive youth participation',
      '   - Respectful community engagement and lawful civic assembly',
      '   - Accurate communication aligned with verified secretariat directives',
    ],
  },
  {
    file: 'sample-membership-privacy-policy.pdf',
    title: 'Data Protection & Membership Privacy Notice [Placeholder]',
    subtitle: 'Category: Policies | Version: Template v1.0',
    lines: [
      'NOTICE: Replace with council-approved Data Protection & Privacy Policy.',
      '',
      '1. Privacy Commitment',
      '   Submitted membership and event registration records are strictly confidential',
      '   and protected by Row Level Security (RLS) controls.',
      '',
      '2. Authorised Processing',
      '   Personal contact details are never published on public pages and are',
      '   accessible solely to authorised administrators for movement coordination.',
    ],
  },
  {
    file: 'sample-youth-assembly-resolution.pdf',
    title: 'National Youth Assembly Resolution Template [Placeholder]',
    subtitle: 'Category: Resolutions | Version: Template v1.0',
    lines: [
      'NOTICE: Official resolutions should be uploaded as signed PDFs via the Portal.',
      '',
      'Resolution Template Structure:',
      '   - Preamble & Convening Authority [Placeholder]',
      '   - Key Youth Development & Civic Participation Resolutions [Placeholder]',
      '   - Action Mandate for Regional & District Structures [Placeholder]',
    ],
  },
];

for (const d of docs) {
  fs.writeFileSync(path.join(outDir, d.file), buildSimplePdf(d.title, d.subtitle, d.lines));
}
console.log('Generated', docs.length, 'sample PDFs in', outDir);
