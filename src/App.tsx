import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { DatabaseProvider, useDatabase } from './context/DatabaseContext';
import Login from './pages/Login';
import AdminLayout from './components/layout/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import PosSales from './pages/admin/PosSales';
import Inventory from './pages/admin/Inventory';
import Alerts from './pages/admin/Alerts';
import RxValidation from './pages/admin/RxValidation';
import PatientLayout from './components/patient/PatientLayout';
import PatientDashboard from './pages/patient/PatientDashboard';
import PatientSearch from './pages/patient/PatientSearch';
import PatientCart from './pages/patient/PatientCart';
import PatientProfile from './pages/patient/PatientProfile';


function ProtectedRoute({ children, role }: { children: React.ReactNode, role: 'admin' | 'patient' }) {
  const { currentUser } = useDatabase();
  
  if (!currentUser) {
    return <Navigate to="/login" />;
  }

  if (currentUser.role !== role) {
    return <Navigate to={currentUser.role === 'admin' ? '/admin/dashboard' : '/patient/dashboard'} />;
  }

  return <>{children}</>;
}

function App() {
  return (
    <DatabaseProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<Login />} />
          
          {/* Admin Routes */}
          <Route path="/admin" element={
            <ProtectedRoute role="admin">
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="pos" element={<PosSales />} />
            <Route path="inventory" element={<Inventory />} />
            <Route path="alerts" element={<Alerts />} />
            <Route path="rx-validation" element={<RxValidation />} />
          </Route>

          {/* Patient Routes */}
          <Route path="/patient" element={
            <ProtectedRoute role="patient">
              <PatientLayout />
            </ProtectedRoute>
          }>
            <Route path="dashboard" element={<PatientDashboard />} />
            <Route path="search" element={<PatientSearch />} />
            <Route path="cart" element={<PatientCart />} />
            <Route path="profile" element={<PatientProfile />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </DatabaseProvider>
  );
}

export default App;
