'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ProfessorDashboard() {
  const [user, setUser] = useState<any>(null);
  const [tab, setTab] = useState('turmas');
  const [turmas, setTurmas] = useState<any[]>([]);
  const [estudantes, setEstudantes] = useState<any[]>([]);
  const [selectedTurma, setSelectedTurma] = useState<number | null>(null);
  const [modal, setModal] = useState('');
  const [notaData, setNotaData] = useState<any>({});
  const router = useRouter();

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      router.push('/');
      return;
    }
    const u = JSON.parse(userData);
    if (u.tipo !== 'professor') {
      router.push('/');
      return;
    }
    setUser(u);
    loadTurmas();
  }, []);

  const loadTurmas = async () => {
    const token = localStorage.getItem('token');
    const res = await fetch('/api/professor/turmas', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      setTurmas(data);
    }
  };

  const loadEstudantes = async (turmaId: number) => {
    const token = localStorage.getItem('token');
    const res = await fetch(`/api/professor/estudantes?turma=${turmaId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      setEstudantes(data);
      setSelectedTurma(turmaId);
      setTab('estudantes');
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push('/');
  };

  const openNotaModal = (estudante: any) => {
    setNotaData({
      estudante_id: estudante.id,
      disciplina_id: selectedTurma,
      estudante_nome: estudante.nome,
      nota1: estudante.nota1 || 0,
      nota2: estudante.nota2 || 0,
      nota3: estudante.nota3 || 0,
    });
    setModal('notas');
  };

  const closeModal = () => {
    setModal('');
    setNotaData({});
  };

  const handleSubmitNotas = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    const res = await fetch('/api/professor/notas', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(notaData),
    });

    if (res.ok) {
      closeModal();
      if (selectedTurma) loadEstudantes(selectedTurma);
    }
  };

  if (!user) return <div>Carregando...</div>;

  return (
    <div className="container">
      <div className="dashboard">
        <div className="dashboard-header">
          <div>
            <h1>Portal do Professor</h1>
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
              <h3>Turmas Atribuídas</h3>
              <p>{turmas.length}</p>
            </div>
            <div className="stat-card">
              <h3>Total de Estudantes</h3>
              <p>{turmas.reduce((acc, t) => acc + (t.total_estudantes || 0), 0)}</p>
            </div>
          </div>

          <div className="tabs">
            <button
              className={`tab ${tab === 'turmas' ? 'active' : ''}`}
              onClick={() => setTab('turmas')}
            >
              Minhas Turmas
            </button>
            {selectedTurma && (
              <button
                className={`tab ${tab === 'estudantes' ? 'active' : ''}`}
                onClick={() => setTab('estudantes')}
              >
                Estudantes
              </button>
            )}
          </div>

          {tab === 'turmas' && (
            <div>
              <h2 style={{ marginBottom: '20px' }}>Turmas Atribuídas</h2>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Código</th>
                      <th>Disciplina</th>
                      <th>Curso</th>
                      <th>Estudantes</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {turmas.map((t) => (
                      <tr key={t.id}>
                        <td>{t.codigo}</td>
                        <td>{t.disciplina}</td>
                        <td>{t.curso}</td>
                        <td>{t.total_estudantes || 0}</td>
                        <td>
                          <button
                            className="btn-small btn-view"
                            onClick={() => loadEstudantes(t.id)}
                          >
                            Ver Estudantes
                          </button>
                        </td>
                      </tr>
                    ))}
                    {turmas.length === 0 && (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', padding: '40px' }}>
                          Nenhuma turma atribuída
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'estudantes' && (
            <div>
              <h2 style={{ marginBottom: '20px' }}>Estudantes da Turma</h2>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Nome</th>
                      <th>Email</th>
                      <th>1ª Avaliação</th>
                      <th>2ª Avaliação</th>
                      <th>3ª Avaliação</th>
                      <th>Média</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {estudantes.map((e) => {
                      const media =
                        ((e.nota1 || 0) + (e.nota2 || 0) + (e.nota3 || 0)) / 3;
                      return (
                        <tr key={e.id}>
                          <td>{e.nome}</td>
                          <td>{e.email}</td>
                          <td>{e.nota1 ? e.nota1.toFixed(1) : '-'}</td>
                          <td>{e.nota2 ? e.nota2.toFixed(1) : '-'}</td>
                          <td>{e.nota3 ? e.nota3.toFixed(1) : '-'}</td>
                          <td>
                            <strong>
                              {e.nota1 || e.nota2 || e.nota3
                                ? media.toFixed(1)
                                : '-'}
                            </strong>
                          </td>
                          <td>
                            <button
                              className="btn-small btn-edit"
                              onClick={() => openNotaModal(e)}
                            >
                              Lançar Notas
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {estudantes.length === 0 && (
                      <tr>
                        <td colSpan={7} style={{ textAlign: 'center', padding: '40px' }}>
                          Nenhum estudante matriculado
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

      <div className={`modal ${modal ? 'active' : ''}`}>
        <div className="modal-content">
          <div className="modal-header">
            <h2>Lançar Notas - {notaData.estudante_nome}</h2>
            <button className="close-modal" onClick={closeModal}>
              &times;
            </button>
          </div>
          <form onSubmit={handleSubmitNotas}>
            <div className="form-group">
              <label>1ª Avaliação (0-20)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="20"
                value={notaData.nota1 || ''}
                onChange={(e) =>
                  setNotaData({ ...notaData, nota1: parseFloat(e.target.value) })
                }
                required
              />
            </div>
            <div className="form-group">
              <label>2ª Avaliação (0-20)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="20"
                value={notaData.nota2 || ''}
                onChange={(e) =>
                  setNotaData({ ...notaData, nota2: parseFloat(e.target.value) })
                }
                required
              />
            </div>
            <div className="form-group">
              <label>3ª Avaliação (0-20)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="20"
                value={notaData.nota3 || ''}
                onChange={(e) =>
                  setNotaData({ ...notaData, nota3: parseFloat(e.target.value) })
                }
                required
              />
            </div>
            <button type="submit" className="btn">
              Salvar Notas
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
