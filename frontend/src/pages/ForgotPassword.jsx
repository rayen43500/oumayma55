import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-8">
      <form onSubmit={handleSubmit} className="card w-full max-w-md space-y-4">
        <h2 className="text-xl font-bold">Mot de passe oublié</h2>
        {sent ? (
          <p className="text-sm text-emerald-600">
            Si cet email existe, un lien de réinitialisation a été envoyé.
          </p>
        ) : (
          <>
            <input
              type="email"
              className="input-field"
              placeholder="Votre email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <button type="submit" disabled={loading} className="btn-primary w-full">
              Envoyer le lien
            </button>
          </>
        )}
        <Link to="/login" className="block text-center text-sm text-marine-600 hover:underline">
          Retour à la connexion
        </Link>
      </form>
    </div>
  );
}
