'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function EstudanteDashboard() {
  const [user, setUser] = useState<any>(null);
  const [tab, setTab] = useState('disciplinas');
  const [disciplinas, setDisciplinas] = useState<any[]>([]);
  const [notas, setNotas] = useState<any[]>([]);
  const [horario, setHorario] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      router.push('/');
      return;
    }
    const u = JSON.parse(userData);
    if (u.tipo !== 'estudante') {
      router.push('/');
      return;
    }
    setUser(u);
    loadData();
  }, []);

  const loadData = async () => {
    const token = localStorage.getItem('token');

    const [discRes, notasRes, horarioRes] = await Promise.all([
      fetch('/api/estudante/disciplinas', { headers: { Authorization: `Bearer ${token}` } }),
      fetch('/api/estudante/notas', { headers: { Authorization: `Bearer ${token}` } }),
      fetch('/api/estudante/horario', { headers: { Authorization: `Bearer ${token}` } }),
    ]);

    if (discRes.ok) setDisciplinas(await discRes.json());
    if (notasRes.ok) setNotas(await notasRes.json());
    if (horarioRes.ok) setHorario(await horarioRes.json());
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push('/');
  };

  const calcularMedia = (nota: any) => {
    const media = (nota.nota1 + nota.nota2 + nota.nota3) / 3;
    return media.toFixed(1);
  };

  const getStatusNota = (media: number) => {
    if (media >= 10) return { text: 'Aprovado', class: 'badge-active' };
    return { text: 'Reprovado', class: 'badge-inactive' };
  };

  if (!user) return <div>Carregando...</div>;

  return (
    <div className="container">
      <div className="dashboard">
        <div className="dashboard-header">
          <div>
            <h1>Portal do Estudante</h1>
            <p>Instituto Industrial e de Computação Armando Emílio Guebuza</p>
          </div>
          <div className="user-info">
            <span>Bem-vindo, {user.nome}</span>
            <button className="btn-logout" onClick={handleLogout}>Sair</button>
          </div>
        </div>

        <div className="dashboard-content">
          <div className="stats-grid">
            <div className="stat-card">
              <h3>Disciplinas Matriculadas</h3>
              <p>{disciplinas.length}</p>
            </div>
            <div className="stat-card">
              <h3>Média Geral</h3>
              <p>
                {notas.length > 0
                  ? (
                      notas.reduce((acc, n) => acc + parseFloat(calcularMedia(n)), 0) /
                      notas.length
                    ).toFixed(1)
                  : '0.0'}
              </p>
            </div>
            <div className="stat-card">
              <h3>Aprovações</h3>
              <p>
                {notas.filter((n) => parseFloat(calcularMedia(n)) >= 10).length}
              </p>
            </div>
            <div className="stat-card">
              <h3>Reprovações</h3>
              <p>
                {notas.filter((n) => parseFloat(calcularMedia(n)) < 10).length}
              </p>
            </div>
          </div>

          <div className="tabs">
            <button
              className={`tab ${tab === 'disciplinas' ? 'active' : ''}`}
              onClick={() => setTab('disciplinas')}
            >
              Minhas Disciplinas
            </button>
            <button
              className={`tab ${tab === 'notas' ? 'active' : ''}`}
              onClick={() => setTab('notas')}
            >
              Notas
            </button>
            <button
              className={`tab ${tab === 'horario' ? 'active' : ''}`}
              onClick={() => setTab('horario')}
            >
              Horário
            </button>
          </div>

          {tab === 'disciplinas' && (
            <div>
              <h2 style={{ marginBottom: '20px' }}>Disciplinas Matriculadas</h2>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Código</th>
                      <th>Disciplina</th>
                      <th>Créditos</th>
                      <th>Professor</th>
                    </tr>
                  </thead>
                  <tbody>
                    {disciplinas.map((d) => (
                      <tr key={d.id}>
                        <td>{d.codigo}</td>
                        <td>{d.nome}</td>
                        <td>{d.creditos}</td>
                        <td>{d.professor}</td>
                      </tr>
                    ))}
                    {disciplinas.length === 0 && (
                      <tr>
                        <td colSpan={4} style={{ textAlign: 'center', padding: '40px' }}>
                          Nenhuma disciplina encontrada
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'notas' && (
            <div>
              <h2 style={{ marginBottom: '20px' }}>Boletim de Notas</h2>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Disciplina</th>
                      <th>1ª Avaliação</th>
                      <th>2ª Avaliação</th>
                      <th>3ª Avaliação</th>
                      <th>Média</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {notas.map((n) => {
                      const media = parseFloat(calcularMedia(n));
                      const status = getStatusNota(media);
                      return (
                        <tr key={n.disciplina_id}>
                          <td>{n.disciplina}</td>
                          <td>{n.nota1.toFixed(1)}</td>
                          <td>{n.nota2.toFixed(1)}</td>
                          <td>{n.nota3.toFixed(1)}</td>
                          <td><strong>{media}</strong></td>
                          <td>
                            <span className={`badge ${status.class}`}>
                              {status.text}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                    {notas.length === 0 && (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: '40px' }}>
                          Nenhuma nota lançada
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'horario' && (
            <div>
              <h2 style={{ marginBottom: '20px' }}>Horário de Aulas</h2>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Dia da Semana</th>
                      <th>Horário</th>
                      <th>Disciplina</th>
                      <th>Professor</th>
                      <th>Sala</th>
                    </tr>
                  </thead>
                  <tbody>
                    {horario.map((h, idx) => (
                      <tr key={idx}>
                        <td>{h.dia_semana}</td>
                        <td>{h.hora_inicio} - {h.hora_fim}</td>
                        <td>{h.disciplina}</td>
                        <td>{h.professor}</td>
                        <td>{h.sala}</td>
                      </tr>
                    ))}
                    {horario.length === 0 && (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', padding: '40px' }}>
                          Nenhum horário cadastrado
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
