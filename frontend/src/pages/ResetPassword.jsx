import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [motDePasse, setMotDePasse] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.put(`/auth/reset-password/${token}`, { motDePasse });
      localStorage.setItem('token', data.token);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-8">
      <form onSubmit={handleSubmit} className="card w-full max-w-md space-y-4">
        <h2 className="text-xl font-bold">Nouveau mot de passe</h2>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <input
          type="password"
          className="input-field"
          placeholder="Nouveau mot de passe (min. 6 car.)"
          value={motDePasse}
          onChange={(e) => setMotDePasse(e.target.value)}
          minLength={6}
          required
        />
        <button type="submit" disabled={loading} className="btn-primary w-full">
          Réinitialiser
        </button>
        <Link to="/login" className="block text-center text-sm text-marine-600">
          Connexion
        </Link>
      </form>
    </div>
  );
}
