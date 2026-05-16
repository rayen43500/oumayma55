import { useEffect, useState } from 'react';
import { Plus, Download, Trash2 } from 'lucide-react';
import api from '../services/api';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import { DOC_TYPES } from '../utils/labels';

export default function Documents() {
  const { canManage } = useAuth();
  const [docs, setDocs] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ shipment: '', type: 'facture', nom: '' });
  const [file, setFile] = useState(null);

  const load = () => api.get('/documents').then((r) => setDocs(r.data));

  useEffect(() => {
    load();
    if (canManage) api.get('/shipments').then((r) => setShipments(r.data));
  }, [canManage]);

  const upload = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('shipment', form.shipment);
    fd.append('type', form.type);
    fd.append('nom', form.nom || file.name);
    fd.append('fichier', file);
    await api.post('/documents', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    setModal(false);
    load();
  };

  const remove = async (id) => {
    if (!confirm('Supprimer ce document ?')) return;
    await api.delete(`/documents/${id}`);
    load();
  };

  const docUrl = (url) => (url.startsWith('http') ? url : `http://localhost:5000${url}`);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Documents</h1>
        {canManage && (
          <button onClick={() => setModal(true)} className="btn-primary">
            <Plus className="h-4 w-4" /> Ajouter
          </button>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {docs.map((d) => (
          <div key={d._id} className="card">
            <p className="font-medium">{d.nom}</p>
            <p className="text-sm text-slate-500">{DOC_TYPES[d.type]}</p>
            <p className="text-xs text-slate-400">{d.shipment?.numeroConteneur}</p>
            <div className="mt-4 flex gap-2">
              <a href={docUrl(d.url)} target="_blank" rel="noreferrer" className="btn-secondary flex-1 text-xs">
                <Download className="h-3 w-3" /> Télécharger
              </a>
              {canManage && (
                <button onClick={() => remove(d._id)} className="btn-danger !px-3">
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      {docs.length === 0 && <p className="text-center text-slate-500">Aucun document</p>}
      {modal && (
        <Modal title="Ajouter un document" onClose={() => setModal(false)}>
          <form onSubmit={upload} className="space-y-4">
            <select className="input-field" value={form.shipment} onChange={(e) => setForm({ ...form, shipment: e.target.value })} required>
              <option value="">Expédition</option>
              {shipments.map((s) => <option key={s._id} value={s._id}>{s.numeroConteneur}</option>)}
            </select>
            <select className="input-field" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {Object.entries(DOC_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <input className="input-field" placeholder="Nom du document" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} />
            <input type="file" required onChange={(e) => setFile(e.target.files[0])} />
            <button type="submit" className="btn-primary w-full">Uploader</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
