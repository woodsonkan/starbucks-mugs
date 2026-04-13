import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { Spin } from 'antd';
import MainLayout from './components/layout/MainLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Mugs from './pages/Mugs';
import Collection from './pages/Collection';
import Transactions from './pages/Transactions';
import Channels from './pages/Channels';
import Analytics from './pages/Analytics';
import Geography from './pages/Geography';
import AdminUsers from './pages/admin/Users';
import AdminSeries from './pages/admin/Series';
import AdminImport from './pages/admin/Import';
import { useAuth } from './context/AuthContext';

function App() {
  const { user, isAdmin, loading, refreshUser } = useAuth();

  useEffect(() => {
    if (user) {
      refreshUser();
    }
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Spin size="large" />
      </div>
    );
  }

  const isAuthenticated = !!user;

  return (
    <Routes>
      <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/dashboard" />} />
      <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to="/dashboard" />} />
      
      <Route path="/" element={isAuthenticated ? <MainLayout /> : <Navigate to="/login" />}>
        <Route index element={<Navigate to="/dashboard" />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="mugs" element={<Mugs />} />
        <Route path="collection" element={<Collection />} />
        <Route path="transactions" element={<Transactions />} />
        <Route path="channels" element={<Channels />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="geography" element={<Geography />} />
        
        {isAdmin && (
          <>
            <Route path="admin/users" element={<AdminUsers />} />
            <Route path="admin/series" element={<AdminSeries />} />
            <Route path="admin/import" element={<AdminImport />} />
          </>
        )}
      </Route>
    </Routes>
  );
}

export default App;
