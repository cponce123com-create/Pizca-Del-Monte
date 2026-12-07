import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@pizca/database';
import { auth } from '@/lib/auth/config';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }

    const { id } = await params;

    const document = await prisma.document.findUnique({
      where: { id },
      include: {
        order: {
          include: {
            user: true,
            Customer: true,
            items: true,
          },
        },
      },
    });

    if (!document) {
      return NextResponse.json({ error: 'Documento no encontrado' }, { status: 404 });
    }

    // Verificar permisos
    const isAdmin = (session.user as any).roles?.some((r: any) => ['SUPERADMIN', 'ADMIN', 'ACCOUNTING', 'SALES'].includes(r.name));
    if (document.order?.userId !== session.user.id && !isAdmin) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
    }

    const format = request.nextUrl.searchParams.get('format');
    if (format === 'xml' && document.xmlContent) {
      return new NextResponse(document.xmlContent, {
        headers: {
          'Content-Type': 'application/xml; charset=utf-8',
          'Content-Disposition': `attachment; filename="${document.series}-${document.number}.xml"`,
          'Cache-Control': 'private, no-store',
        },
      });
    }

    return NextResponse.json({
      document: {
        id: document.id,
        type: document.type,
        series: document.series,
        number: document.number,
        sunatId: document.sunatId,
        sunatStatus: document.sunatStatus,
        pdfUrl: document.pdfUrl,
        createdAt: document.createdAt,
        signedAt: document.signedAt,
        sentAt: document.sentAt,
        voidedAt: document.voidedAt,
        voidReason: document.voidReason,
      },
    });
  } catch (error) {
    console.error('Error fetching document:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }

    const isAdmin = (session.user as any).roles?.some((r: any) => ['SUPERADMIN', 'ADMIN', 'ACCOUNTING'].includes(r.name));
    if (!isAdmin) {
      return NextResponse.json({ error: 'Solo administradores pueden anular documentos' }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();
    const { reason } = body;

    if (!reason || reason.trim().length < 5) {
      return NextResponse.json({ error: 'Debe proporcionar un motivo válido (mínimo 5 caracteres)' }, { status: 400 });
    }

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
