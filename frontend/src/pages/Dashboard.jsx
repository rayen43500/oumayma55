import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Truck, AlertTriangle, CheckCircle, Clock, ArrowRight } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import api from '../services/api';
import { STATUTS } from '../utils/labels';
import PageHeader from '../components/PageHeader';

const COLORS = ['#0069c7', '#0c87e9', '#36a5f8', '#7cc4fc', '#0154a1'];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/stats').then((res) => setStats(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-marine-200 border-t-marine-600" />
      </div>
    );
  }

  const kpis = [
    { label: 'En cours', value: stats.enCours, icon: Clock, tone: 'amber' },
    { label: 'Terminées', value: stats.terminees, icon: CheckCircle, tone: 'emerald' },
    { label: 'Incidents', value: stats.totalIncidents, icon: AlertTriangle, tone: 'red' },
    { label: 'Remorques dispo.', value: stats.remorquesDisponibles, icon: Truck, tone: 'cyan' },
  ];

  const toneMap = {
    amber: 'bg-amber-50 text-amber-700 ring-amber-100',
    emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
    red: 'bg-red-50 text-red-700 ring-red-100',
    cyan: 'bg-cyan-50 text-cyan-700 ring-cyan-100',
  };

  const parStatut = stats.graphiques.parStatut.map((s) => ({
    name: STATUTS[s.name] || s.name,
    value: s.value,
  }));

  return (
    <div className="page-shell">
      <PageHeader
        title="Tableau de bord"
        subtitle="Indicateurs clés et performances logistiques — votre point d'entrée pour les opérations du jour."
        action={
          <Link to="/shipments" className="btn-primary">
            Voir les expéditions
            <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />

      {/* KPI primaire + secondaires — hiérarchie asymétrique */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="kpi-card-primary lg:col-span-4">
          <div className="flex items-start justify-between">
            <div className="rounded-xl bg-marine-600 p-3 text-white shadow-sm">
              <Package className="h-7 w-7" />
            </div>
            <span className="rounded-full bg-marine-100 px-2.5 py-0.5 text-caption font-semibold text-marine-700">
              Principal
            </span>
          </div>
          <div>
            <p className="kpi-label">Total expéditions</p>
            <p className="mt-1 kpi-value text-marine-800">{stats.totalExpeditions}</p>
          </div>
          <p className="text-sm text-slate-500">
            Taux de livraison <strong className="text-marine-700">{stats.performances.tauxLivraison}%</strong>
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-4">
          {kpis.map(({ label, value, icon: Icon, tone }) => (
            <div key={label} className="kpi-card">
              <div className={`inline-flex rounded-xl p-2.5 ring-1 ${toneMap[tone]}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="kpi-value text-2xl">{value}</p>
                <p className="kpi-label normal-case">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <section className="section section-gap">
        <h2 className="section-title">Analyses</h2>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card">
            <h3 className="mb-6 text-h3 text-slate-800">Répartition par type</h3>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={stats.graphiques.parType} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={88} innerRadius={48} paddingAngle={2}>
                  {stats.graphiques.parType.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="card">
            <h3 className="mb-6 text-h3 text-slate-800">Expéditions par statut</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={parStatut} margin={{ bottom: 60 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-30} textAnchor="end" height={70} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#0069c7" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="card bg-gradient-to-r from-slate-50 to-white">
        <h3 className="section-title mb-6">Performances logistiques</h3>
        <div className="grid gap-8 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-100 bg-white p-6">
            <p className="kpi-label">Taux de livraison</p>
            <p className="mt-2 font-display text-4xl font-bold text-marine-700">{stats.performances.tauxLivraison}%</p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-white p-6">
            <p className="kpi-label">Disponibilité remorques</p>
            <p className="mt-2 font-display text-4xl font-bold text-marine-700">
              {stats.performances.tauxDisponibiliteRemorques}%
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
