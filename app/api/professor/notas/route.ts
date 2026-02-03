import { NextRequest, NextResponse } from 'next/server';
import { db, getNextId } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  const user = verifyToken(token || '');

  if (!user || user.tipo !== 'professor') {
    return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
  }

  const data = await req.json();
  const existingIndex = db.notas.findIndex(
    (n) =>
      n.estudante_id === data.estudante_id &&
      n.disciplina_id === data.disciplina_id
  );

  if (existingIndex !== -1) {
    db.notas[existingIndex] = {
      ...db.notas[existingIndex],
      nota1: data.nota1,
      nota2: data.nota2,
      nota3: data.nota3,
    };
    return NextResponse.json(db.notas[existingIndex]);
  } else {
    const newNota = {
      id: getNextId('notas'),
      estudante_id: data.estudante_id,
      disciplina_id: data.disciplina_id,
      nota1: data.nota1,
      nota2: data.nota2,
      nota3: data.nota3,
    };
    db.notas.push(newNota);
    return NextResponse.json(newNota);
  }
}
