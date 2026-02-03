import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  const user = verifyToken(token || '');

  if (!user || user.tipo !== 'estudante') {
    return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
  }

  const notas = db.notas
    .filter((n) => n.estudante_id === user.id)
    .map((n) => {
      const disc = db.disciplinas.find((d) => d.id === n.disciplina_id);
      return {
        ...n,
        disciplina: disc?.nome || 'Desconhecida',
      };
    });

  return NextResponse.json(notas);
}
