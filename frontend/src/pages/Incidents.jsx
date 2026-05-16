import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import api from '../services/api';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import { INCIDENT_TYPES, RESOLUTION_ETATS } from '../utils/labels';

export default function Incidents() {
  const { canManage } = useAuth();
  const [incidents, setIncidents] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ shipment: '', type: 'retard', description: '' });
  const [photos, setPhotos] = useState([]);

  const load = () => api.get('/incidents').then((r) => setIncidents(r.data));

  useEffect(() => {
    load();
    if (canManage) api.get('/shipments').then((r) => setShipments(r.data));
  }, [canManage]);

  const submit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('shipment', form.shipment);
    fd.append('type', form.type);
    fd.append('description', form.description);
    photos.forEach((f) => fd.append('photos', f));
    await api.post('/incidents', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    setModal(false);
    load();
  };

  const updateResolution = async (id, etat) => {
    await api.patch(`/incidents/${id}/resolution`, { etat });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Incidents</h1>
        {canManage && (
          <button onClick={() => setModal(true)} className="btn-primary">
            <Plus className="h-4 w-4" /> Déclarer
          </button>
        )}
      </div>
      <div className="space-y-4">
        {incidents.map((inc) => (
          <div key={inc._id} className="card">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="badge bg-red-100 text-red-700">{INCIDENT_TYPES[inc.type]}</span>
              <span className={`badge ${inc.resolution?.etat === 'resolu' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>
                {RESOLUTION_ETATS[inc.resolution?.etat] || 'Ouvert'}
              </span>
            </div>
            <p className="font-medium">{inc.shipment?.numeroConteneur}</p>
            <p className="mt-1 text-sm text-slate-600">{inc.description}</p>
            <p className="mt-2 text-xs text-slate-400">{new Date(inc.date).toLocaleString('fr-FR')}</p>
            {canManage && inc.resolution?.etat !== 'resolu' && (
              <div className="mt-3 flex gap-2">
                <button onClick={() => updateResolution(inc._id, 'en_cours')} className="btn-secondary text-xs">En cours</button>
                <button onClick={() => updateResolution(inc._id, 'resolu')} className="btn-primary text-xs">Résolu</button>
              </div>
            )}
          </div>
        ))}
        {incidents.length === 0 && <p className="text-center text-slate-500">Aucun incident</p>}
      </div>
      {modal && (
        <Modal title="Déclarer un incident" onClose={() => setModal(false)}>
          <form onSubmit={submit} className="space-y-4">
            <select className="input-field" value={form.shipment} onChange={(e) => setForm({ ...form, shipment: e.target.value })} required>
              <option value="">Expédition</option>
              {shipments.map((s) => <option key={s._id} value={s._id}>{s.numeroConteneur}</option>)}
            </select>
            <select className="input-field" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {Object.entries(INCIDENT_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <textarea className="input-field" rows={3} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
            <input type="file" multiple accept="image/*" onChange={(e) => setPhotos([...e.target.files])} />
            <button type="submit" className="btn-primary w-full">Déclarer</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
