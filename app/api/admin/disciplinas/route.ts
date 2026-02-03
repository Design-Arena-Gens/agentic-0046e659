import { NextRequest, NextResponse } from 'next/server';
import { db, getNextId } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  const user = verifyToken(token || '');

  if (!user) {
    return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
  }

  return NextResponse.json(db.disciplinas);
}

export async function POST(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  const user = verifyToken(token || '');

  if (!user || user.tipo !== 'admin') {
    return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
  }

  const data = await req.json();
  const newDisciplina = {
    id: getNextId('disciplinas'),
    ...data,
  };

  db.disciplinas.push(newDisciplina);
  return NextResponse.json(newDisciplina);
}

export async function PUT(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  const user = verifyToken(token || '');

  if (!user || user.tipo !== 'admin') {
    return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
  }

  const data = await req.json();
  const index = db.disciplinas.findIndex((d) => d.id === data.id);

  if (index !== -1) {
    db.disciplinas[index] = { ...db.disciplinas[index], ...data };
    return NextResponse.json(db.disciplinas[index]);
  }

  return NextResponse.json({ erro: 'Disciplina não encontrada' }, { status: 404 });
}

export async function DELETE(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  const user = verifyToken(token || '');

  if (!user || user.tipo !== 'admin') {
    return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
  }

  const id = parseInt(req.nextUrl.searchParams.get('id') || '');
  const index = db.disciplinas.findIndex((d) => d.id === id);

  if (index !== -1) {
    db.disciplinas.splice(index, 1);
    return NextResponse.json({ sucesso: true });
  }

  return NextResponse.json({ erro: 'Disciplina não encontrada' }, { status: 404 });
}
