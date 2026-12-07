import PDFDocument from 'pdfkit';
import { Decimal } from 'decimal.js';
import { formatPEN } from '@/lib/format';

export interface OrderRequestLine {
  name: string;
  quantity: number;
  unitPrice: Decimal;
}

interface OrderRequest {
  reference: string;
  date: Date;
  demo: boolean;
  test?: boolean;
  lines: OrderRequestLine[];
}

export async function createOrderRequestPdf({ reference, date, demo, test = false, lines }: OrderRequest) {
  const doc = new PDFDocument({
    size: 'A4',
    margin: 48,
    info: { Title: `Pizca del Monte · ${reference}` },
  });
  const output = new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = [];
    doc.on('data', chunk => chunks.push(chunk));
    doc.once('error', reject);
    doc.once('end', () => resolve(Buffer.concat(chunks)));
  });
  const subtotal = lines.reduce((sum, line) => sum.plus(line.unitPrice.times(line.quantity)), new Decimal(0));
  const formattedDate = new Intl.DateTimeFormat('es-PE', {
    dateStyle: 'long',
    timeZone: 'America/Lima',
  }).format(date);

  doc.fillColor('#23533e').font('Helvetica-Bold').fontSize(23).text('Pizca del Monte');
  doc.moveDown(0.5).fillColor('#222222').fontSize(16).text(demo ? 'Pedido de demostración' : test ? 'Solicitud de prueba' : 'Solicitud de pedido');
  doc.moveDown(0.5).font('Helvetica').fontSize(11).text(`Referencia: ${reference}`);
  doc.text(`Fecha: ${formattedDate}`);
  doc.moveDown(0.5).font('Helvetica-Bold').text(demo ? 'Precios referenciales' : test ? 'PRUEBA · Sin cobro ni despacho' : 'Pago pendiente de coordinación');

  const width = doc.page.width - doc.page.margins.left - doc.page.margins.right;
  const nameWidth = width - 164;
  const left = doc.page.margins.left;
  const bottom = () => doc.page.height - doc.page.margins.bottom;
  const columns = (name: string, quantity: string, price: string, total: string, y: number) => {
    doc.text(name, left, y, { width: nameWidth - 10 });
    doc.text(quantity, left + nameWidth, y, { width: 27, align: 'right' });
    doc.text(price, left + nameWidth + 27, y, { width: 67, align: 'right' });
    doc.text(total, left + nameWidth + 94, y, { width: 70, align: 'right' });
  };
  const header = (y: number) => {
    doc.font('Helvetica-Bold').fontSize(10).fillColor('#23533e');
    columns('Producto', 'Cant.', 'Precio unit.', 'Importe', y);
    doc.strokeColor('#d4ded7').moveTo(left, y + 15).lineTo(left + width, y + 15).stroke();
    doc.font('Helvetica').fillColor('#222222');
    return y + 22;
  };

  let y = header(doc.y + 24);
  for (const line of lines) {
    const rowHeight = Math.max(20, doc.heightOfString(line.name, { width: nameWidth - 10 }) + 8);
    if (y + rowHeight > bottom()) {
      doc.addPage();
      y = header(doc.page.margins.top);
    }
    columns(line.name, String(line.quantity), formatPEN(line.unitPrice), formatPEN(line.unitPrice.times(line.quantity)), y);
    y += rowHeight;
  }

  if (y + 105 > bottom()) {
    doc.addPage();
    y = doc.page.margins.top;
  }
  doc.font('Helvetica-Bold').fontSize(13).fillColor('#23533e')
    .text(`Subtotal de productos: ${formatPEN(subtotal)}`, left, y + 12, { width, align: 'right' });
  doc.moveDown().font('Helvetica').fontSize(10).fillColor('#222222').text(
    demo
      ? 'Documento de demostración. Los productos y precios son de referencia.'
      : test
        ? 'Documento para verificar el flujo de WhatsApp. No genera un pedido, pago ni despacho.'
        : 'Adjunta este PDF en WhatsApp para confirmar la disponibilidad, la entrega y el importe final con la tienda.',
    left,
    doc.y,
    { width },
  );
  doc.moveDown(0.5).text('Este documento no acredita un pago ni tiene validez fiscal.', { width });
  doc.end();
  return output;
}
