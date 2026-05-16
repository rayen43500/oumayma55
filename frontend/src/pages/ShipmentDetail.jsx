import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Truck } from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { STATUTS, SHIPMENT_TYPES } from '../utils/labels';

export default function ShipmentDetail() {
  const { id } = useParams();
  const { canManage } = useAuth();
  const [shipment, setShipment] = useState(null);
  const [trailers, setTrailers] = useState([]);
  const [newStatut, setNewStatut] = useState('');
  const [remorqueId, setRemorqueId] = useState('');

  const load = () => api.get(`/shipments/${id}`).then((r) => setShipment(r.data));

  useEffect(() => {
    load();
    if (canManage) api.get('/trailers', { params: { disponibilite: 'true' } }).then((r) => setTrailers(r.data));
  }, [id, canManage]);

  const updateStatus = async () => {
    if (!newStatut) return;
    const { data } = await api.patch(`/shipments/${id}/status`, { statut: newStatut });
    setShipment(data);
    setNewStatut('');
  };

  const assignTrailer = async () => {
    if (!remorqueId) return;
    const { data } = await api.patch(`/shipments/${id}/assign-trailer`, { remorqueId });
    setShipment(data);
    setRemorqueId('');
  };

  if (!shipment) {
    return <div className="flex justify-center py-20"><div className="h-8 w-8 animate-spin rounded-full border-4 border-marine-200 border-t-marine-600" /></div>;
  }

  return (
    <div className="space-y-6">
      <Link to="/shipments" className="inline-flex items-center gap-2 text-sm text-marine-600 hover:underline">
        <ArrowLeft className="h-4 w-4" /> Retour
      </Link>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-mono">{shipment.numeroConteneur}</h1>
          <p className="text-slate-500">{shipment.typeMarchandise}</p>
        </div>
        <StatusBadge statut={shipment.statut} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card space-y-3">
          <h3 className="font-semibold">Informations</h3>
          <p><span className="text-slate-500">Client:</span> {shipment.client?.prenom} {shipment.client?.nom}</p>
          <p><span className="text-slate-500">Agent:</span> {shipment.agent?.prenom} {shipment.agent?.nom || '—'}</p>
          <p><span className="text-slate-500">Type:</span> {SHIPMENT_TYPES[shipment.type]} / {shipment.mode}</p>
          <p><span className="text-slate-500">Trajet:</span> {shipment.portDepart} → {shipment.portArrivee}</p>
          <p><span className="text-slate-500">Date:</span> {new Date(shipment.dateExpedition).toLocaleDateString('fr-FR')}</p>
          {shipment.remorque && (
            <p className="flex items-center gap-2"><Truck className="h-4 w-4" /> {shipment.remorque.numeroRemorque}</p>
          )}
        </div>
        <div className="card">
          <h3 className="mb-4 font-semibold">Historique / Timeline</h3>
          <ol className="relative border-l border-marine-200 pl-6">
            {(shipment.historiqueStatuts || []).slice().reverse().map((h, i) => (
              <li key={i} className="mb-6">
                <span className="absolute -left-1.5 flex h-3 w-3 rounded-full bg-marine-600" />
                <p className="font-medium">{STATUTS[h.statut]}</p>
                <p className="text-xs text-slate-500">{new Date(h.date).toLocaleString('fr-FR')}</p>
                {h.commentaire && <p className="text-sm text-slate-600">{h.commentaire}</p>}
              </li>
            ))}
          </ol>
        </div>
      </div>
      {canManage && (
        <div className="card flex flex-wrap gap-4">
          <div className="flex flex-1 flex-wrap gap-2">
            <select className="input-field flex-1" value={newStatut} onChange={(e) => setNewStatut(e.target.value)}>
              <option value="">Changer statut</option>
              {Object.entries(STATUTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <button onClick={updateStatus} className="btn-primary">Mettre à jour</button>
          </div>
          <div className="flex flex-1 flex-wrap gap-2">
            <select className="input-field flex-1" value={remorqueId} onChange={(e) => setRemorqueId(e.target.value)}>
              <option value="">Affecter remorque</option>
              {trailers.map((t) => <option key={t._id} value={t._id}>{t.numeroRemorque}</option>)}
            </select>
            <button onClick={assignTrailer} className="btn-secondary">Affecter</button>
          </div>
        </div>
      )}
    </div>
  );
}
