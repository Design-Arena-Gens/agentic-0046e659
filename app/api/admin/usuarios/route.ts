import { NextRequest, NextResponse } from 'next/server';
import { db, getNextId } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  const user = verifyToken(token || '');

  if (!user || user.tipo !== 'admin') {
    return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
  }

  return NextResponse.json(db.usuarios);
}

export async function POST(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  const user = verifyToken(token || '');

  if (!user || user.tipo !== 'admin') {
    return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
  }

  const data = await req.json();
  const newUser = {
    id: getNextId('usuarios'),
    nome: data.nome,
    email: data.email,
    senha: data.senha,
    tipo: data.tipo,
    ativo: true,
  };

  db.usuarios.push(newUser);
  return NextResponse.json(newUser);
}

export async function PUT(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  const user = verifyToken(token || '');

  if (!user || user.tipo !== 'admin') {
    return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
  }

  const data = await req.json();
  const index = db.usuarios.findIndex((u) => u.id === data.id);

  if (index !== -1) {
    db.usuarios[index] = { ...db.usuarios[index], ...data };
    return NextResponse.json(db.usuarios[index]);
  }

  return NextResponse.json({ erro: 'Usuário não encontrado' }, { status: 404 });
}

export async function DELETE(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  const user = verifyToken(token || '');

  if (!user || user.tipo !== 'admin') {
    return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
  }

  const id = parseInt(req.nextUrl.searchParams.get('id') || '');
  const index = db.usuarios.findIndex((u) => u.id === id);

  if (index !== -1) {
    db.usuarios.splice(index, 1);
    return NextResponse.json({ sucesso: true });
  }

  return NextResponse.json({ erro: 'Usuário não encontrado' }, { status: 404 });
}
