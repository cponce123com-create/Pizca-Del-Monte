import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@pizca/database';
import { requireAdmin } from '@/lib/auth/require-admin';
import { z } from 'zod';

const schema = z.object({
  reason: z.string().trim().min(5, { message: 'Motivo mínimo 5 caracteres' }).max(500),
});

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    const { id } = await params;
    const body = await request.json();
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Datos inválidos', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { reason } = parsed.data;

    const document = await prisma.document.findUnique({
      where: { id },
      include: { order: true },
    });

    if (!document) {
      return NextResponse.json({ error: 'Documento no encontrado' }, { status: 404 });
    }

    if (document.sunatStatus === 'ANULADO') {
      return NextResponse.json({ error: 'El documento ya está anulado' }, { status: 400 });
    }

    if (document.sunatStatus !== 'ACEPTADO') {
      return NextResponse.json({ error: 'Solo se pueden anular documentos aceptados por SUNAT' }, { status: 400 });
    }

    return NextResponse.json({
      error: 'La anulación requiere integración activa con NubeFact; no se modificó el documento.',
    }, { status: 501 });
  } catch (error) {
    console.error('Error voiding document:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
