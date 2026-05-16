import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { Ship, Mail, Lock, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm({ defaultValues: { email: '', motDePasse: '' } });

  const onSubmit = async (data) => {
    try {
      await login(data.email, data.motDePasse);
      navigate('/');
    } catch (err) {
      setError('root', { message: err.response?.data?.message || 'Erreur de connexion' });
    }
  };

  return (
    <div className="auth-panel">
      {/* Zone marque — ancrage Z-pattern (coin supérieur gauche) */}
      <aside className="auth-brand">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-marine-800/40 via-transparent to-transparent" />
        <div className="relative">
          <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-marine-800 ring-1 ring-marine-700">
            <Ship className="h-8 w-8 text-amber-400" />
          </div>
          <h1 className="font-display text-display text-white">Expéditions</h1>
          <p className="mt-4 max-w-sm text-lg leading-relaxed text-marine-200">
            Centralisez import, export et suivi logistique — une interface claire pour chaque acteur.
          </p>
        </div>
        <p className="relative text-sm text-marine-500">© Plateforme logistique Import / Export</p>
      </aside>

      {/* Formulaire — figure distincte, CTA accent 10% */}
      <div className="auth-form-wrap">
        <form onSubmit={handleSubmit(onSubmit)} className="auth-card">
          <header className="space-y-2 lg:hidden">
            <Ship className="h-10 w-10 text-marine-600" />
            <h2 className="font-display text-h1">Connexion</h2>
          </header>

          <header className="hidden space-y-2 lg:block">
            <h2 className="font-display text-h1 text-slate-900">Bon retour</h2>
            <p className="text-body text-slate-500">Connectez-vous pour accéder à votre espace.</p>
          </header>

          {errors.root && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
              {errors.root.message}
            </div>
          )}

          <div className="space-y-5">
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input id="email" type="email" className="input-field pl-11" {...register('email', { required: 'Email requis' })} />
              </div>
              {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">Mot de passe</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type="password"
                  className="input-field pl-11"
                  {...register('motDePasse', { required: 'Requis', minLength: { value: 6, message: 'Min. 6 car.' } })}
                />
              </div>
              {errors.motDePasse && <p className="text-xs text-red-600">{errors.motDePasse.message}</p>}
            </div>
          </div>

          <Link to="/forgot-password" className="inline-block text-sm font-medium text-marine-600 hover:text-marine-800">
            Mot de passe oublié ?
          </Link>

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3.5">
            {isSubmitting ? 'Connexion...' : 'Se connecter'}
            {!isSubmitting && <ArrowRight className="h-4 w-4" />}
          </button>

          <p className="border-t border-slate-100 pt-6 text-center text-sm text-slate-600">
            Pas de compte ?{' '}
            <Link to="/register" className="font-semibold text-marine-600 hover:underline">
              Créer un compte
            </Link>
          </p>

          <p className="rounded-lg bg-slate-50 px-3 py-2 text-center text-caption text-slate-500">
            Démo : admin@expeditions.com / admin123
          </p>
        </form>
      </div>
    </div>
  );
}
