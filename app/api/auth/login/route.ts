import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { generateToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { email, senha, tipo } = await req.json();

    const user = db.usuarios.find(
      (u) => u.email === email && u.senha === senha && u.tipo === tipo && u.ativo
    );

    if (!user) {
      return NextResponse.json(
        { erro: 'Credenciais inválidas' },
        { status: 401 }
      );
    }

    const token = generateToken(user);

    return NextResponse.json({
      token,
      user: {
        id: user.id,
        nome: user.nome,
        email: user.email,
        tipo: user.tipo,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { erro: 'Erro ao processar login' },
      { status: 500 }
    );
  }
}
