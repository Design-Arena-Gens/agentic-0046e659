import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  const user = verifyToken(token || '');

  if (!user || user.tipo !== 'professor') {
    return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
  }

  const turmas = db.turmas
    .filter((t) => t.professor_id === user.id)
    .map((t) => {
      const disc = db.disciplinas.find((d) => d.id === t.disciplina_id);
      const curso = db.cursos.find((c) => c.id === t.curso_id);
      const totalEstudantes = db.matriculas.filter(
        (m) => m.disciplina_id === t.disciplina_id
      ).length;

      return {
        id: t.disciplina_id,
        codigo: disc?.codigo || '',
        disciplina: disc?.nome || 'Desconhecida',
        curso: curso?.nome || 'Desconhecido',
        total_estudantes: totalEstudantes,
      };
    });

  return NextResponse.json(turmas);
}
