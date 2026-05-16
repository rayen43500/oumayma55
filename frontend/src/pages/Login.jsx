import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Ship, Mail, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, motDePasse);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      <div className="hidden flex-1 flex-col justify-center bg-marine-950 p-12 text-white lg:flex">
        <Ship className="mb-6 h-16 w-16 text-marine-300" />
        <h1 className="mb-4 text-4xl font-bold">Gestion des expéditions</h1>
        <p className="max-w-md text-lg text-marine-200">
          Plateforme de suivi Import / Export — expéditions, remorques, documents et incidents en
          temps réel.
        </p>
      </div>
      <div className="flex flex-1 items-center justify-center p-8">
        <form onSubmit={handleSubmit} className="w-full max-w-md space-y-6">
          <div className="lg:hidden">
            <Ship className="mb-2 h-10 w-10 text-marine-600" />
            <h2 className="text-2xl font-bold">Connexion</h2>
          </div>
          {error && (
            <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
          )}
          <div>
            <label className="mb-1 block text-sm font-medium">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                className="input-field pl-10"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Mot de passe</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                className="input-field pl-10"
                value={motDePasse}
                onChange={(e) => setMotDePasse(e.target.value)}
                required
              />
            </div>
          </div>
          <Link to="/forgot-password" className="block text-sm text-marine-600 hover:underline">
            Mot de passe oublié ?
          </Link>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
          <p className="text-center text-xs text-slate-500">
            Démo : admin@expeditions.com / admin123
          </p>
        </form>
      </div>
    </div>
  );
}
