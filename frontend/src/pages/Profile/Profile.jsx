import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';

export default function Profile() {
  const { user } = useAuth();
  const profileForm = useForm({
    defaultValues: {
      nom: user?.nom || '',
      prenom: user?.prenom || '',
      telephone: user?.telephone || '',
    },
  });
  const passwordForm = useForm();
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const saveProfile = async (data) => {
    setErr('');
    setMsg('');
    try {
      await authService.updateProfile(data);
      setMsg('Profil mis à jour');
    } catch (e) {
      setErr(e.response?.data?.message || 'Erreur');
    }
  };

  const savePassword = async ({ motDePasseActuel, nouveauMotDePasse }) => {
    setErr('');
    setMsg('');
    try {
      await authService.updatePassword({ motDePasseActuel, nouveauMotDePasse });
      passwordForm.reset();
      setMsg('Mot de passe mis à jour');
    } catch (e) {
      setErr(e.response?.data?.message || 'Erreur');
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">Mon profil</h1>
      <p className="text-slate-500">{user?.email} — {user?.role}</p>
      {msg && <p className="rounded-lg bg-emerald-50 px-4 py-2 text-sm text-emerald-700">{msg}</p>}
      {err && <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{err}</p>}
      <form onSubmit={profileForm.handleSubmit(saveProfile)} className="card space-y-4">
        <h2 className="font-semibold">Informations</h2>
        <input className="input-field" placeholder="Nom" {...profileForm.register('nom', { required: true })} />
        <input className="input-field" placeholder="Prénom" {...profileForm.register('prenom', { required: true })} />
        <input className="input-field" placeholder="Téléphone" {...profileForm.register('telephone')} />
        <button type="submit" className="btn-primary">Enregistrer</button>
      </form>
      <form onSubmit={passwordForm.handleSubmit(savePassword)} className="card space-y-4">
        <h2 className="font-semibold">Changer le mot de passe</h2>
        <input type="password" className="input-field" placeholder="Mot de passe actuel" {...passwordForm.register('motDePasseActuel', { required: true })} />
        <input type="password" className="input-field" placeholder="Nouveau mot de passe" {...passwordForm.register('nouveauMotDePasse', { required: true, minLength: 6 })} />
        <button type="submit" className="btn-secondary">Mettre à jour le mot de passe</button>
      </form>
    </div>
  );
}
