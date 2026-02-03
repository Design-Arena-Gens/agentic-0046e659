'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const [tipo, setTipo] = useState('estudante');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senha, tipo }),
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        router.push(`/dashboard/${tipo}`);
      } else {
        setErro(data.erro || 'Erro ao fazer login');
      }
    } catch (error) {
      setErro('Erro de conexão. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <div className="logo-section">
          <h1>IICAEG</h1>
          <p>Instituto Industrial e de Computação Armando Emílio Guebuza</p>
          <p style={{ marginTop: '10px', fontSize: '16px', fontWeight: 600 }}>Sistema de Gestão Académica</p>
        </div>

        {erro && <div className="error">{erro}</div>}

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Tipo de Usuário</label>
            <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
              <option value="estudante">Estudante</option>
              <option value="professor">Professor</option>
              <option value="admin">Administrador</option>
              <option value="secretario">Secretário</option>
            </select>
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="seu.email@exemplo.com"
            />
          </div>

          <div className="form-group">
            <label>Senha</label>
            <input
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
              placeholder="••••••••"
            />
          </div>

          <button type="submit" className="btn" disabled={loading}>
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '13px', color: '#666' }}>
          <p><strong>Contas de Demonstração:</strong></p>
          <p>Admin: admin@iicaeg.ac.mz / admin123</p>
          <p>Professor: professor@iicaeg.ac.mz / prof123</p>
          <p>Estudante: estudante@iicaeg.ac.mz / est123</p>
          <p>Secretário: secretario@iicaeg.ac.mz / sec123</p>
        </div>
      </div>
    </div>
  );
}
