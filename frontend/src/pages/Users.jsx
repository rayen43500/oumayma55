import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import api from '../services/api';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { ROLES } from '../utils/labels';

const emptyForm = { nom: '', prenom: '', email: '', telephone: '', motDePasse: '', role: 'client' };

export default function Users() {
  const { isAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  if (!isAdmin) return <Navigate to="/" replace />;
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);

  const load = () => {
    const params = {};
    if (search) params.search = search;
    if (roleFilter) params.role = roleFilter;
    api.get('/users', { params }).then((res) => setUsers(res.data.users));
  };

  useEffect(() => { load(); }, [search, roleFilter]);

  const openCreate = () => {
    setForm(emptyForm);
    setEditId(null);
    setModal(true);
  };

  const openEdit = (u) => {
    setForm({ nom: u.nom, prenom: u.prenom, email: u.email, telephone: u.telephone || '', role: u.role, motDePasse: '' });
    setEditId(u._id);
    setModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form };
    if (!payload.motDePasse) delete payload.motDePasse;
    if (editId) {
      delete payload.motDePasse;
      await api.put(`/users/${editId}`, payload);
    } else {
      await api.post('/users', payload);
    }
    setModal(false);
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cet utilisateur ?')) return;
    await api.delete(`/users/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Utilisateurs</h1>
        <button onClick={openCreate} className="btn-primary"><Plus className="h-4 w-4" /> Ajouter</button>
      </div>
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input className="input-field pl-10" placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input-field w-auto" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="">Tous les rôles</option>
          {Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-slate-500">
              <th className="pb-3 pr-4">Nom</th>
              <th className="pb-3 pr-4">Email</th>
              <th className="pb-3 pr-4">Téléphone</th>
              <th className="pb-3 pr-4">Rôle</th>
              <th className="pb-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-b border-slate-100">
                <td className="py-3 pr-4 font-medium">{u.prenom} {u.nom}</td>
                <td className="py-3 pr-4">{u.email}</td>
                <td className="py-3 pr-4">{u.telephone || '—'}</td>
                <td className="py-3 pr-4"><span className="badge bg-marine-100 text-marine-700">{ROLES[u.role]}</span></td>
                <td className="py-3 flex gap-2">
                  <button onClick={() => openEdit(u)} className="text-marine-600 hover:text-marine-800"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => handleDelete(u._id)} className="text-red-600 hover:text-red-800"><Trash2 className="h-4 w-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {modal && (
        <Modal title={editId ? 'Modifier utilisateur' : 'Nouvel utilisateur'} onClose={() => setModal(false)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <input className="input-field" placeholder="Nom" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} required />
              <input className="input-field" placeholder="Prénom" value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })} required />
            </div>
            <input type="email" className="input-field" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            <input className="input-field" placeholder="Téléphone" value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} />
            {!editId && <input type="password" className="input-field" placeholder="Mot de passe" value={form.motDePasse} onChange={(e) => setForm({ ...form, motDePasse: e.target.value })} required={!editId} minLength={6} />}
            <select className="input-field" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              {Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <button type="submit" className="btn-primary w-full">Enregistrer</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
