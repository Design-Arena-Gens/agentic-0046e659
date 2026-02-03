import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  const user = verifyToken(token || '');

  if (!user || user.tipo !== 'admin') {
    return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
  }

  const stats = {
    totalEstudantes: db.usuarios.filter((u) => u.tipo === 'estudante').length,
    totalProfessores: db.usuarios.filter((u) => u.tipo === 'professor').length,
    totalCursos: db.cursos.length,
    totalDisciplinas: db.disciplinas.length,
  };

  return NextResponse.json(stats);
}
