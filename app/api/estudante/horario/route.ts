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
  const horarios = db.horarios
    .filter((h) => matriculas.some((m) => m.disciplina_id === h.disciplina_id))
    .map((h) => {
      const disc = db.disciplinas.find((d) => d.id === h.disciplina_id);
      const turma = db.turmas.find((t) => t.disciplina_id === h.disciplina_id);
      const prof = turma ? db.usuarios.find((u) => u.id === turma.professor_id) : null;

      return {
        ...h,
        disciplina: disc?.nome || 'Desconhecida',
        professor: prof?.nome || 'Não atribuído',
      };
    });

  return NextResponse.json(horarios);
}
