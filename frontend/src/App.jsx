import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import ForgotPassword from './pages/Auth/ForgotPassword';
import ResetPassword from './pages/Auth/ResetPassword';

import Dashboard from './pages/Dashboard/Dashboard';
import ShipmentList from './pages/Shipments/ShipmentList';
import ShipmentDetails from './pages/Shipments/ShipmentDetails';
import TrailerList from './pages/Trailers/TrailerList';
import IncidentList from './pages/Incidents/IncidentList';
import DocumentList from './pages/Documents/DocumentList';
import UserList from './pages/Users/UserList';
import Tracking from './pages/Client/Tracking';
import Profile from './pages/Profile/Profile';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-marine-200 border-t-marine-600" />
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/" /> : <Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="shipments" element={<ShipmentList />} />
        <Route path="shipments/:id" element={<ShipmentDetails />} />
        <Route path="tracking" element={<Tracking />} />
        <Route path="tracking/:id" element={<ShipmentDetails />} />
        <Route path="trailers" element={<TrailerList />} />
        <Route path="incidents" element={<IncidentList />} />
        <Route path="documents" element={<DocumentList />} />
        <Route path="users" element={<UserList />} />
        <Route path="profile" element={<Profile />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
