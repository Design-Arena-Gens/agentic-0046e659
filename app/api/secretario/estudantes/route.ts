import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  const user = verifyToken(token || '');

  if (!user || user.tipo !== 'secretario') {
    return NextResponse.json({ erro: 'Não autorizado' }, { status: 401 });
  }

  const estudantes = db.usuarios.filter((u) => u.tipo === 'estudante');
  return NextResponse.json(estudantes);
}
