'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function SecretarioDashboard() {
  const [user, setUser] = useState<any>(null);
  const [tab, setTab] = useState('matriculas');
  const [matriculas, setMatriculas] = useState<any[]>([]);
  const [estudantes, setEstudantes] = useState<any[]>([]);
  const [disciplinas, setDisciplinas] = useState<any[]>([]);
  const [modal, setModal] = useState('');
  const [formData, setFormData] = useState<any>({});
  const router = useRouter();

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      router.push('/');
      return;
    }
    const u = JSON.parse(userData);
    if (u.tipo !== 'secretario') {
      router.push('/');
      return;
    }
    setUser(u);
    loadData();
  }, []);

  const loadData = async () => {
    const token = localStorage.getItem('token');

    const [matRes, estRes, discRes] = await Promise.all([
      fetch('/api/secretario/matriculas', { headers: { Authorization: `Bearer ${token}` } }),
      fetch('/api/secretario/estudantes', { headers: { Authorization: `Bearer ${token}` } }),
      fetch('/api/admin/disciplinas', { headers: { Authorization: `Bearer ${token}` } }),
    ]);

    if (matRes.ok) setMatriculas(await matRes.json());
    if (estRes.ok) setEstudantes(await estRes.json());
    if (discRes.ok) setDisciplinas(await discRes.json());
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push('/');
  };

  const openModal = (type: string, data: any = {}) => {
    setModal(type);
    setFormData(data);
  };

  const closeModal = () => {
    setModal('');
    setFormData({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    const res = await fetch('/api/secretario/matriculas', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(formData),
    });

    if (res.ok) {
      closeModal();
      loadData();
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir esta matrícula?')) return;

    const token = localStorage.getItem('token');
    const res = await fetch(`/api/secretario/matriculas?id=${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (res.ok) loadData();
  };

  if (!user) return <div>Carregando...</div>;

  return (
    <div className="container">
      <div className="dashboard">
        <div className="dashboard-header">
          <div>
            <h1>Portal da Secretaria</h1>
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
              <h3>Total de Matrículas</h3>
              <p>{matriculas.length}</p>
            </div>
            <div className="stat-card">
              <h3>Estudantes Ativos</h3>
              <p>{estudantes.filter(e => e.ativo).length}</p>
            </div>
          </div>

          <div className="tabs">
            <button
              className={`tab ${tab === 'matriculas' ? 'active' : ''}`}
              onClick={() => setTab('matriculas')}
            >
              Matrículas
            </button>
            <button
              className={`tab ${tab === 'estudantes' ? 'active' : ''}`}
              onClick={() => setTab('estudantes')}
            >
              Estudantes
            </button>
          </div>

          {tab === 'matriculas' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2>Gestão de Matrículas</h2>
                <button
                  className="btn"
                  style={{ width: 'auto', padding: '10px 20px' }}
                  onClick={() => openModal('add-matricula')}
                >
                  + Nova Matrícula
                </button>
              </div>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Estudante</th>
                      <th>Disciplina</th>
                      <th>Semestre</th>
                      <th>Ano</th>
                      <th>Status</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {matriculas.map((m) => (
                      <tr key={m.id}>
                        <td>{m.estudante}</td>
                        <td>{m.disciplina}</td>
                        <td>{m.semestre}º</td>
                        <td>{m.ano}</td>
                        <td>
                          <span className="badge badge-active">Ativo</span>
                        </td>
                        <td>
                          <button
                            className="btn-small btn-delete"
                            onClick={() => handleDelete(m.id)}
                          >
                            Excluir
                          </button>
                        </td>
                      </tr>
                    ))}
                    {matriculas.length === 0 && (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: '40px' }}>
                          Nenhuma matrícula encontrada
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
              <h2 style={{ marginBottom: '20px' }}>Lista de Estudantes</h2>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nome</th>
                      <th>Email</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {estudantes.map((e) => (
                      <tr key={e.id}>
                        <td>{e.id}</td>
                        <td>{e.nome}</td>
                        <td>{e.email}</td>
                        <td>
                          <span className={`badge ${e.ativo ? 'badge-active' : 'badge-inactive'}`}>
                            {e.ativo ? 'Ativo' : 'Inativo'}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {estudantes.length === 0 && (
                      <tr>
                        <td colSpan={4} style={{ textAlign: 'center', padding: '40px' }}>
                          Nenhum estudante encontrado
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
            <h2>Nova Matrícula</h2>
            <button className="close-modal" onClick={closeModal}>
              &times;
            </button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Estudante</label>
              <select
                value={formData.estudante_id || ''}
                onChange={(e) => setFormData({ ...formData, estudante_id: e.target.value })}
                required
              >
                <option value="">Selecione um estudante</option>
                {estudantes.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.nome}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Disciplina</label>
              <select
                value={formData.disciplina_id || ''}
                onChange={(e) => setFormData({ ...formData, disciplina_id: e.target.value })}
                required
              >
                <option value="">Selecione uma disciplina</option>
                {disciplinas.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.nome}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Semestre</label>
                <select
                  value={formData.semestre || ''}
                  onChange={(e) => setFormData({ ...formData, semestre: e.target.value })}
                  required
                >
                  <option value="">Selecione</option>
                  <option value="1">1º Semestre</option>
                  <option value="2">2º Semestre</option>
                </select>
              </div>
              <div className="form-group">
                <label>Ano</label>
                <input
                  type="number"
                  value={formData.ano || new Date().getFullYear()}
                  onChange={(e) => setFormData({ ...formData, ano: e.target.value })}
                  required
                />
              </div>
            </div>
            <button type="submit" className="btn">
              Matricular
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
