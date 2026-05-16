import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import api from '../services/api';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import { TRAILER_TYPES, TRAILER_ETATS } from '../utils/labels';

const empty = {
  numeroRemorque: '',
  immatriculation: '',
  type: 'normale',
  capacite: '',
  etat: 'bon_etat',
  disponibilite: true,
};

export default function Trailers() {
  const { isAdmin } = useAuth();
  const [trailers, setTrailers] = useState([]);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);

  const load = () => {
    api.get('/trailers', { params: search ? { search } : {} }).then((r) => setTrailers(r.data));
  };
  useEffect(() => { load(); }, [search]);

  const save = async (e) => {
    e.preventDefault();
    const data = { ...form, capacite: Number(form.capacite) };
    if (editId) await api.put(`/trailers/${editId}`, data);
    else await api.post('/trailers', data);
    setModal(false);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Remorques</h1>
        <button onClick={() => { setForm(empty); setEditId(null); setModal(true); }} className="btn-primary">
          <Plus className="h-4 w-4" /> Ajouter
        </button>
      </div>
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input className="input-field pl-10" placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {trailers.map((t) => (
          <div key={t._id} className="card">
            <div className="mb-3 flex items-start justify-between">
              <div>
                <p className="font-bold">{t.numeroRemorque}</p>
                <p className="text-sm text-slate-500">{t.immatriculation}</p>
              </div>
              <span className={`badge ${t.disponibilite ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                {t.disponibilite ? 'Disponible' : 'Occupée'}
              </span>
            </div>
            <p className="text-sm"><span className="text-slate-500">Type:</span> {TRAILER_TYPES[t.type]}</p>
            <p className="text-sm"><span className="text-slate-500">Capacité:</span> {t.capacite} t</p>
            <p className="text-sm"><span className="text-slate-500">État:</span> {TRAILER_ETATS[t.etat]}</p>
            <div className="mt-4 flex gap-2">
              <button onClick={() => { setForm({ ...t, capacite: String(t.capacite) }); setEditId(t._id); setModal(true); }} className="btn-secondary flex-1 text-xs">
                <Pencil className="h-3 w-3" /> Modifier
              </button>
              {isAdmin && (
                <button onClick={async () => { if (confirm('Supprimer ?')) { await api.delete(`/trailers/${t._id}`); load(); } }} className="btn-danger !px-3">
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      {modal && (
        <Modal title={editId ? 'Modifier remorque' : 'Nouvelle remorque'} onClose={() => setModal(false)}>
          <form onSubmit={save} className="space-y-4">
            <input className="input-field" placeholder="N° remorque" value={form.numeroRemorque} onChange={(e) => setForm({ ...form, numeroRemorque: e.target.value })} required />
            <input className="input-field" placeholder="Immatriculation" value={form.immatriculation} onChange={(e) => setForm({ ...form, immatriculation: e.target.value })} required />
            <select className="input-field" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {Object.entries(TRAILER_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <input type="number" className="input-field" placeholder="Capacité (tonnes)" value={form.capacite} onChange={(e) => setForm({ ...form, capacite: e.target.value })} required />
            <select className="input-field" value={form.etat} onChange={(e) => setForm({ ...form, etat: e.target.value })}>
              {Object.entries(TRAILER_ETATS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.disponibilite} onChange={(e) => setForm({ ...form, disponibilite: e.target.checked })} />
              Disponible
            </label>
            <button type="submit" className="btn-primary w-full">Enregistrer</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
