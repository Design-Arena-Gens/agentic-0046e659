import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  const user = verifyToken(token || '');

  if (!user || user.tipo !== 'estudante') {
    return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
  }

  const matriculas = db.matriculas.filter((m) => m.estudante_id === user.id);
  const disciplinas = matriculas.map((m) => {
    const disc = db.disciplinas.find((d) => d.id === m.disciplina_id);
    const turma = db.turmas.find((t) => t.disciplina_id === m.disciplina_id);
    const prof = turma ? db.usuarios.find((u) => u.id === turma.professor_id) : null;

    return {
      ...disc,
      professor: prof?.nome || 'Não atribuído',
    };
  });

  return NextResponse.json(disciplinas);
}
