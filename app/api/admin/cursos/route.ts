import { NextRequest, NextResponse } from 'next/server';
import { db, getNextId } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  const user = verifyToken(token || '');

  if (!user || (user.tipo !== 'admin' && user.tipo !== 'secretario')) {
    return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
  }

  return NextResponse.json(db.cursos);
}

export async function POST(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  const user = verifyToken(token || '');

  if (!user || user.tipo !== 'admin') {
    return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
  }

  const data = await req.json();
  const newCurso = {
    id: getNextId('cursos'),
    ...data,
  };

  db.cursos.push(newCurso);
  return NextResponse.json(newCurso);
}

export async function PUT(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  const user = verifyToken(token || '');

  if (!user || user.tipo !== 'admin') {
    return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
  }

  const data = await req.json();
  const index = db.cursos.findIndex((c) => c.id === data.id);

  if (index !== -1) {
    db.cursos[index] = { ...db.cursos[index], ...data };
    return NextResponse.json(db.cursos[index]);
  }

  return NextResponse.json({ erro: 'Curso não encontrado' }, { status: 404 });
}

export async function DELETE(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  const user = verifyToken(token || '');

  if (!user || user.tipo !== 'admin') {
    return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
  }

  const id = parseInt(req.nextUrl.searchParams.get('id') || '');
  const index = db.cursos.findIndex((c) => c.id === id);

  if (index !== -1) {
    db.cursos.splice(index, 1);
    return NextResponse.json({ sucesso: true });
  }

  return NextResponse.json({ erro: 'Curso não encontrado' }, { status: 404 });
}
