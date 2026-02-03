import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  const user = verifyToken(token || '');

  if (!user || user.tipo !== 'professor') {
    return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
  }

  const turmaId = parseInt(req.nextUrl.searchParams.get('turma') || '');
  const matriculas = db.matriculas.filter((m) => m.disciplina_id === turmaId);

  const estudantes = matriculas.map((m) => {
    const est = db.usuarios.find((u) => u.id === m.estudante_id);
    const nota = db.notas.find(
      (n) => n.estudante_id === m.estudante_id && n.disciplina_id === turmaId
    );

    return {
      id: est?.id,
      nome: est?.nome || 'Desconhecido',
      email: est?.email || '',
      nota1: nota?.nota1,
      nota2: nota?.nota2,
      nota3: nota?.nota3,
    };
  });

  return NextResponse.json(estudantes);
}
