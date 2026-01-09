import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Storefront from './components/Storefront';
import AdminPanel from './components/Admin/AdminPanel';
import Login from './components/Admin/Login';

function AppContent() {
  const { user, loading } = useAuth();
  const [isAdminMode, setIsAdminMode] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F5DC] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-[#5D4037] mx-auto mb-4"></div>
          <p className="text-[#5D4037] font-semibold">Loading...</p>
        </div>
      </div>
    );
  }

  if (isAdminMode) {
    if (!user) {
      return <Login />;
    }
    return <AdminPanel />;
  }

  return (
    <div className="relative">
      <Storefront />
      <button
        onClick={() => setIsAdminMode(true)}
        className="fixed bottom-4 right-4 bg-[#212121] text-white px-4 py-2 rounded-full shadow-lg hover:bg-[#5D4037] transition text-sm font-semibold"
      >
        Admin Login
      </button>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
