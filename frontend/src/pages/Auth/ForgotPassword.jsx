import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { authService } from '../../services/authService';

export default function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { isSubmitting } } = useForm();

  const onSubmit = async ({ email }) => {
    await authService.forgotPassword(email);
    setSent(true);
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-8">
      <form onSubmit={handleSubmit(onSubmit)} className="card w-full max-w-md space-y-4">
        <h2 className="text-xl font-bold">Mot de passe oublié</h2>
        {sent ? (
          <p className="text-sm text-emerald-600">Si cet email existe, un lien a été envoyé.</p>
        ) : (
          <>
            <input type="email" className="input-field" placeholder="Votre email" {...register('email', { required: true })} />
            <button type="submit" disabled={isSubmitting} className="btn-primary w-full">Envoyer le lien</button>
          </>
        )}
        <Link to="/login" className="block text-center text-sm text-marine-600 hover:underline">Retour</Link>
      </form>
    </div>
  );
}
