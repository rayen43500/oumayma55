import { STATUTS, STATUT_COLORS } from '../utils/labels';

export default function StatusBadge({ statut }) {
  return (
    <span className={`badge ${STATUT_COLORS[statut] || 'bg-slate-100 text-slate-700'}`}>
      {STATUTS[statut] || statut}
    </span>
  );
}
