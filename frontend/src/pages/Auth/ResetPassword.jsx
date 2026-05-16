import { useForm } from 'react-hook-form';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { authService } from '../../services/authService';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting }, setError } = useForm();

  const onSubmit = async ({ motDePasse }) => {
    try {
      const res = await authService.resetPassword(token, motDePasse);
      localStorage.setItem('token', res.data.token);
      navigate('/');
    } catch (err) {
      setError('root', { message: err.response?.data?.message || 'Erreur' });
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-8">
      <form onSubmit={handleSubmit(onSubmit)} className="card w-full max-w-md space-y-4">
        <h2 className="text-xl font-bold">Nouveau mot de passe</h2>
        {errors.root && <p className="text-sm text-red-600">{errors.root.message}</p>}
        <input type="password" className="input-field" placeholder="Min. 6 caractères" {...register('motDePasse', { required: true, minLength: 6 })} />
        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">Réinitialiser</button>
        <Link to="/login" className="block text-center text-sm text-marine-600">Connexion</Link>
      </form>
    </div>
  );
}
