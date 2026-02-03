import { NextRequest, NextResponse } from 'next/server';
import { db, getNextId } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  const user = verifyToken(token || '');

  if (!user || user.tipo !== 'secretario') {
    return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
  }

  const matriculas = db.matriculas.map((m) => {
    const est = db.usuarios.find((u) => u.id === m.estudante_id);
    const disc = db.disciplinas.find((d) => d.id === m.disciplina_id);

    return {
      id: m.id,
      estudante: est?.nome || 'Desconhecido',
      disciplina: disc?.nome || 'Desconhecida',
      semestre: m.semestre,
      ano: m.ano,
    };
  });

  return NextResponse.json(matriculas);
}

export async function POST(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  const user = verifyToken(token || '');

  if (!user || user.tipo !== 'secretario') {
    return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
  }

  const data = await req.json();
  const newMatricula = {
    id: getNextId('matriculas'),
    estudante_id: parseInt(data.estudante_id),
    disciplina_id: parseInt(data.disciplina_id),
    semestre: parseInt(data.semestre),
    ano: parseInt(data.ano),
  };

  db.matriculas.push(newMatricula);
  return NextResponse.json(newMatricula);
}

export async function DELETE(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  const user = verifyToken(token || '');

  if (!user || user.tipo !== 'secretario') {
    return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
  }

  const id = parseInt(req.nextUrl.searchParams.get('id') || '');
  const index = db.matriculas.findIndex((m) => m.id === id);

  if (index !== -1) {
    db.matriculas.splice(index, 1);
    return NextResponse.json({ sucesso: true });
  }

  return NextResponse.json({ erro: 'Matrícula não encontrada' }, { status: 404 });
}
