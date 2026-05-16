import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Eye } from 'lucide-react';
import api from '../services/api';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { SHIPMENT_TYPES, SHIPMENT_MODES, TRAILER_TYPES, STATUTS } from '../utils/labels';
import PageHeader from '../components/PageHeader';

const empty = {
  client: '',
  typeMarchandise: '',
  numeroConteneur: '',
  typeRemorque: 'normale',
  dateExpedition: '',
  portDepart: '',
  portArrivee: '',
  type: 'export',
  mode: 'FTL',
};

export default function Shipments() {
  const { canManage } = useAuth();
  const [shipments, setShipments] = useState([]);
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ type: '', statut: '' });
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(empty);

  const load = () => {
    const params = { ...filters };
    if (search) params.search = search;
    api.get('/shipments', { params }).then((r) => {
      setShipments(Array.isArray(r.data) ? r.data : r.data.data || []);
    });
  };

  useEffect(() => {
    load();
    if (canManage) api.get('/users/clients').then((r) => setClients(r.data));
  }, [search, filters, canManage]);

  const save = async (e) => {
    e.preventDefault();
    await api.post('/shipments', form);
    setModal(false);
    setForm(empty);
    load();
  };

  return (
    <div className="page-shell">
      <PageHeader
        title="Expéditions"
        subtitle="Créez, filtrez et suivez toutes les opérations import / export."
        action={
          canManage ? (
            <button type="button" onClick={() => setModal(true)} className="btn-primary">
              <Plus className="h-4 w-4" /> Nouvelle expédition
            </button>
          ) : null
        }
      />
      <div className="flex flex-wrap gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input className="input-field pl-10" placeholder="Rechercher conteneur, port..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input-field w-auto" value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}>
          <option value="">Import/Export</option>
          {Object.entries(SHIPMENT_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select className="input-field w-auto" value={filters.statut} onChange={(e) => setFilters({ ...filters, statut: e.target.value })}>
          <option value="">Tous statuts</option>
          {Object.entries(STATUTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      <div className="table-shell">
        <table className="data-table">
          <thead>
            <tr>
              <th>Conteneur</th>
              <th>Client</th>
              <th>Trajet</th>
              <th>Type</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {shipments.map((s) => (
              <tr key={s._id} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="py-3 pr-4 font-mono font-medium">{s.numeroConteneur}</td>
                <td className="py-3 pr-4">{s.client?.prenom} {s.client?.nom}</td>
                <td className="py-3 pr-4">{s.portDepart} → {s.portArrivee}</td>
                <td className="py-3 pr-4 capitalize">{SHIPMENT_TYPES[s.type]} / {s.mode}</td>
                <td className="py-3 pr-4"><StatusBadge statut={s.statut} /></td>
                <td className="py-3">
                  <Link to={`/shipments/${s._id}`} className="text-marine-600 hover:text-marine-800">
                    <Eye className="h-4 w-4" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {shipments.length === 0 && <p className="py-12 text-center text-slate-500">Aucune expédition</p>}
      </div>
      {modal && (
        <Modal title="Nouvelle expédition" onClose={() => setModal(false)} wide>
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <select className="input-field sm:col-span-2" value={form.client} onChange={(e) => setForm({ ...form, client: e.target.value })} required>
              <option value="">Sélectionner client</option>
              {clients.map((c) => <option key={c._id} value={c._id}>{c.prenom} {c.nom}</option>)}
            </select>
            <input className="input-field" placeholder="N° conteneur" value={form.numeroConteneur} onChange={(e) => setForm({ ...form, numeroConteneur: e.target.value })} required />
            <input className="input-field" placeholder="Type marchandise" value={form.typeMarchandise} onChange={(e) => setForm({ ...form, typeMarchandise: e.target.value })} required />
            <input type="date" className="input-field" value={form.dateExpedition} onChange={(e) => setForm({ ...form, dateExpedition: e.target.value })} required />
            <select className="input-field" value={form.typeRemorque} onChange={(e) => setForm({ ...form, typeRemorque: e.target.value })}>
              {Object.entries(TRAILER_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <input className="input-field" placeholder="Port départ" value={form.portDepart} onChange={(e) => setForm({ ...form, portDepart: e.target.value })} required />
            <input className="input-field" placeholder="Port arrivée" value={form.portArrivee} onChange={(e) => setForm({ ...form, portArrivee: e.target.value })} required />
            <select className="input-field" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {Object.entries(SHIPMENT_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <select className="input-field" value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })}>
              {Object.entries(SHIPMENT_MODES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <button type="submit" className="btn-primary sm:col-span-2">Créer</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
