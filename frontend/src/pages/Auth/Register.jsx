import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';

export default function Register() {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting }, setError } = useForm({
    defaultValues: { nom: '', prenom: '', email: '', telephone: '', motDePasse: '', confirm: '' },
  });

  const onSubmit = async ({ confirm, ...data }) => {
    if (data.motDePasse !== confirm) {
      setError('confirm', { message: 'Les mots de passe ne correspondent pas' });
      return;
    }
    try {
      const res = await authService.register({ ...data, role: 'client' });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data));
      navigate('/');
      window.location.reload();
    } catch (err) {
      setError('root', { message: err.response?.data?.message || 'Erreur inscription' });
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-8">
      <form onSubmit={handleSubmit(onSubmit)} className="card w-full max-w-lg space-y-4">
        <h2 className="text-xl font-bold">Créer un compte client</h2>
        {errors.root && <p className="text-sm text-red-600">{errors.root.message}</p>}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <input className="input-field" placeholder="Nom" {...register('nom', { required: true })} />
          </div>
          <div>
            <input className="input-field" placeholder="Prénom" {...register('prenom', { required: true })} />
          </div>
        </div>
        <input type="email" className="input-field" placeholder="Email" {...register('email', { required: true })} />
        <input className="input-field" placeholder="Téléphone" {...register('telephone')} />
        <input type="password" className="input-field" placeholder="Mot de passe" {...register('motDePasse', { required: true, minLength: 6 })} />
        <input type="password" className="input-field" placeholder="Confirmer" {...register('confirm', { required: true })} />
        {errors.confirm && <p className="text-xs text-red-600">{errors.confirm.message}</p>}
        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">S'inscrire</button>
        <Link to="/login" className="block text-center text-sm text-marine-600 hover:underline">Déjà inscrit ? Connexion</Link>
      </form>
    </div>
  );
}
