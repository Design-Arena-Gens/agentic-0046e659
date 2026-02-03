'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminDashboard() {
  const [user, setUser] = useState<any>(null);
  const [tab, setTab] = useState('estatisticas');
  const [stats, setStats] = useState<any>({});
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [cursos, setCursos] = useState<any[]>([]);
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
    if (u.tipo !== 'admin') {
      router.push('/');
      return;
    }
    setUser(u);
    loadData();
  }, []);

  const loadData = async () => {
    const token = localStorage.getItem('token');

    const [statsRes, usersRes, cursosRes, discRes] = await Promise.all([
      fetch('/api/admin/stats', { headers: { Authorization: `Bearer ${token}` } }),
      fetch('/api/admin/usuarios', { headers: { Authorization: `Bearer ${token}` } }),
      fetch('/api/admin/cursos', { headers: { Authorization: `Bearer ${token}` } }),
      fetch('/api/admin/disciplinas', { headers: { Authorization: `Bearer ${token}` } }),
    ]);

    if (statsRes.ok) setStats(await statsRes.json());
    if (usersRes.ok) setUsuarios(await usersRes.json());
    if (cursosRes.ok) setCursos(await cursosRes.json());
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

    let endpoint = '';
    if (modal.includes('usuario')) endpoint = '/api/admin/usuarios';
    if (modal.includes('curso')) endpoint = '/api/admin/cursos';
    if (modal.includes('disciplina')) endpoint = '/api/admin/disciplinas';

    const method = modal.includes('add') ? 'POST' : 'PUT';

    const res = await fetch(endpoint, {
      method,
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

  const handleDelete = async (type: string, id: number) => {
    if (!confirm('Tem certeza que deseja excluir?')) return;

    const token = localStorage.getItem('token');
    let endpoint = '';
    if (type === 'usuario') endpoint = `/api/admin/usuarios?id=${id}`;
    if (type === 'curso') endpoint = `/api/admin/cursos?id=${id}`;
    if (type === 'disciplina') endpoint = `/api/admin/disciplinas?id=${id}`;

    const res = await fetch(endpoint, {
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
            <h1>Painel Administrativo</h1>
            <p>Instituto Industrial e de Computação Armando Emílio Guebuza</p>
          </div>
          <div className="user-info">
            <span>Bem-vindo, {user.nome}</span>
            <button className="btn-logout" onClick={handleLogout}>Sair</button>
          </div>
        </div>

        <div className="dashboard-content">
          {tab === 'estatisticas' && (
            <>
              <h2 style={{ marginBottom: '20px' }}>Estatísticas Gerais</h2>
              <div className="stats-grid">
                <div className="stat-card">
                  <h3>Total de Estudantes</h3>
                  <p>{stats.totalEstudantes || 0}</p>
                </div>
                <div className="stat-card">
                  <h3>Total de Professores</h3>
                  <p>{stats.totalProfessores || 0}</p>
                </div>
                <div className="stat-card">
                  <h3>Total de Cursos</h3>
                  <p>{stats.totalCursos || 0}</p>
                </div>
                <div className="stat-card">
                  <h3>Total de Disciplinas</h3>
                  <p>{stats.totalDisciplinas || 0}</p>
                </div>
              </div>
            </>
          )}

          <div className="tabs">
            <button className={`tab ${tab === 'estatisticas' ? 'active' : ''}`} onClick={() => setTab('estatisticas')}>
              Estatísticas
            </button>
            <button className={`tab ${tab === 'usuarios' ? 'active' : ''}`} onClick={() => setTab('usuarios')}>
              Usuários
            </button>
            <button className={`tab ${tab === 'cursos' ? 'active' : ''}`} onClick={() => setTab('cursos')}>
              Cursos
            </button>
            <button className={`tab ${tab === 'disciplinas' ? 'active' : ''}`} onClick={() => setTab('disciplinas')}>
              Disciplinas
            </button>
          </div>

          {tab === 'usuarios' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2>Gestão de Usuários</h2>
                <button className="btn" style={{ width: 'auto', padding: '10px 20px' }} onClick={() => openModal('add-usuario')}>
                  + Adicionar Usuário
                </button>
              </div>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nome</th>
                      <th>Email</th>
                      <th>Tipo</th>
                      <th>Status</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usuarios.map((u) => (
                      <tr key={u.id}>
                        <td>{u.id}</td>
                        <td>{u.nome}</td>
                        <td>{u.email}</td>
                        <td>{u.tipo}</td>
                        <td>
                          <span className={`badge ${u.ativo ? 'badge-active' : 'badge-inactive'}`}>
                            {u.ativo ? 'Ativo' : 'Inativo'}
                          </span>
                        </td>
                        <td>
                          <button className="btn-small btn-edit" onClick={() => openModal('edit-usuario', u)}>Editar</button>
                          <button className="btn-small btn-delete" onClick={() => handleDelete('usuario', u.id)}>Excluir</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'cursos' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2>Gestão de Cursos</h2>
                <button className="btn" style={{ width: 'auto', padding: '10px 20px' }} onClick={() => openModal('add-curso')}>
                  + Adicionar Curso
                </button>
              </div>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nome</th>
                      <th>Código</th>
                      <th>Duração</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cursos.map((c) => (
                      <tr key={c.id}>
                        <td>{c.id}</td>
                        <td>{c.nome}</td>
                        <td>{c.codigo}</td>
                        <td>{c.duracao_anos} anos</td>
                        <td>
                          <button className="btn-small btn-edit" onClick={() => openModal('edit-curso', c)}>Editar</button>
                          <button className="btn-small btn-delete" onClick={() => handleDelete('curso', c.id)}>Excluir</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'disciplinas' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2>Gestão de Disciplinas</h2>
                <button className="btn" style={{ width: 'auto', padding: '10px 20px' }} onClick={() => openModal('add-disciplina')}>
                  + Adicionar Disciplina
                </button>
              </div>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nome</th>
                      <th>Código</th>
                      <th>Créditos</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {disciplinas.map((d) => (
                      <tr key={d.id}>
                        <td>{d.id}</td>
                        <td>{d.nome}</td>
                        <td>{d.codigo}</td>
                        <td>{d.creditos}</td>
                        <td>
                          <button className="btn-small btn-edit" onClick={() => openModal('edit-disciplina', d)}>Editar</button>
                          <button className="btn-small btn-delete" onClick={() => handleDelete('disciplina', d.id)}>Excluir</button>
                        </td>
                      </tr>
                    ))}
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
            <h2>{modal.includes('add') ? 'Adicionar' : 'Editar'} {modal.includes('usuario') ? 'Usuário' : modal.includes('curso') ? 'Curso' : 'Disciplina'}</h2>
            <button className="close-modal" onClick={closeModal}>&times;</button>
          </div>
          <form onSubmit={handleSubmit}>
            {modal.includes('usuario') && (
              <>
                <div className="form-group">
                  <label>Nome Completo</label>
                  <input
                    type="text"
                    value={formData.nome || ''}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Tipo de Usuário</label>
                  <select
                    value={formData.tipo || 'estudante'}
                    onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                  >
                    <option value="estudante">Estudante</option>
                    <option value="professor">Professor</option>
                    <option value="admin">Administrador</option>
                    <option value="secretario">Secretário</option>
                  </select>
                </div>
                {modal === 'add-usuario' && (
                  <div className="form-group">
                    <label>Senha</label>
                    <input
                      type="password"
                      value={formData.senha || ''}
                      onChange={(e) => setFormData({ ...formData, senha: e.target.value })}
                      required
                    />
                  </div>
                )}
              </>
            )}

            {modal.includes('curso') && (
              <>
                <div className="form-group">
                  <label>Nome do Curso</label>
                  <input
                    type="text"
                    value={formData.nome || ''}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Código</label>
                  <input
                    type="text"
                    value={formData.codigo || ''}
                    onChange={(e) => setFormData({ ...formData, codigo: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Duração (anos)</label>
                  <input
                    type="number"
                    value={formData.duracao_anos || ''}
                    onChange={(e) => setFormData({ ...formData, duracao_anos: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Descrição</label>
                  <textarea
                    value={formData.descricao || ''}
                    onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                  />
                </div>
              </>
            )}

            {modal.includes('disciplina') && (
              <>
                <div className="form-group">
                  <label>Nome da Disciplina</label>
                  <input
                    type="text"
                    value={formData.nome || ''}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Código</label>
                  <input
                    type="text"
                    value={formData.codigo || ''}
                    onChange={(e) => setFormData({ ...formData, codigo: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Créditos</label>
                  <input
                    type="number"
                    value={formData.creditos || ''}
                    onChange={(e) => setFormData({ ...formData, creditos: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Descrição</label>
                  <textarea
                    value={formData.descricao || ''}
                    onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                  />
                </div>
              </>
            )}

            <button type="submit" className="btn">
              {modal.includes('add') ? 'Adicionar' : 'Atualizar'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
