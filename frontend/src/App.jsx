
import { useEffect, useState } from 'react';

import { supabase } from './services/supabase';

import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import Login from './pages/Login';
import Tasks from './pages/Tasks';
import TeamMembers from './pages/TeamMembers';
import Settings from './pages/Settings';

import Sidebar from './components/Sidebar';
import Header from './components/Header';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activePage, setActivePage] = useState('Dashboard');

  useEffect(() => {
    async function checkSession() {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        console.error(error.message);
      }

      setUser(data?.session?.user || null);
      setLoading(false);
    }

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
    } else {
      setActivePage('Dashboard');
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="h-10 w-10 shrink-0 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  if (activePage === 'Dashboard') {
    return (
      <Dashboard
        user={user}
        onLogout={handleLogout}
        activePage={activePage}
        onNavigate={setActivePage}
      />
    );
  }

  return (
    <div className="flex min-h-screen w-full min-w-0 flex-col bg-slate-50 sm:flex-row">
      <Sidebar
        userEmail={user.email}
        onLogout={handleLogout}
        activePage={activePage}
        onNavigate={setActivePage}
      />

      <main className="min-w-0 flex-1 overflow-x-hidden">
        <Header
          userEmail={user.email}
          pageTitle={activePage}
        />

        <div className="min-w-0">
          {activePage === 'Projects' && (
            <Projects user={user} />
          )}

          {activePage === 'Tasks' && (
            <Tasks user={user} />
          )}

          {activePage === 'Team Members' && (
            <TeamMembers user={user} />
          )}

          {activePage === 'Settings' && (
            <Settings user={user} />
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
