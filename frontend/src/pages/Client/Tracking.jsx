import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Package } from 'lucide-react';
import { trackingService } from '../../services/trackingService';
import StatusBadge from '../../components/StatusBadge';
import { STATUTS } from '../../utils/labels';

export default function Tracking() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    trackingService
      .getAll()
      .then((res) => setItems(res.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-marine-200 border-t-marine-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Suivi temps réel</h1>
        <p className="text-slate-500">Historique et timeline de vos expéditions</p>
      </div>
      <div className="space-y-4">
        {items.map(({ shipment, history }) => (
          <div key={shipment._id} className="card">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Package className="h-5 w-5 text-marine-600" />
                <div>
                  <Link to={`/shipments/${shipment._id}`} className="font-mono font-bold hover:text-marine-600">
                    {shipment.numeroConteneur}
                  </Link>
                  <p className="text-sm text-slate-500">
                    {shipment.portDepart} → {shipment.portArrivee}
                  </p>
                </div>
              </div>
              <StatusBadge statut={shipment.statut} />
            </div>
            <ol className="relative border-l border-marine-200 pl-6">
              {history.map((h) => (
                <li key={h._id} className="mb-4 last:mb-0">
                  <span className="absolute -left-1.5 flex h-3 w-3 rounded-full bg-marine-600" />
                  <p className="flex items-center gap-1 text-sm font-medium">
                    <MapPin className="h-3 w-3" />
                    {STATUTS[h.statut]}
                  </p>
                  <p className="text-xs text-slate-500">{new Date(h.createdAt).toLocaleString('fr-FR')}</p>
                  {h.commentaire && <p className="text-sm text-slate-600">{h.commentaire}</p>}
                </li>
              ))}
            </ol>
          </div>
        ))}
        {items.length === 0 && (
          <p className="py-12 text-center text-slate-500">Aucune expédition à suivre</p>
        )}
      </div>
    </div>
  );
}
