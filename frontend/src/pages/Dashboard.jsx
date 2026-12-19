
import { useEffect, useState } from 'react';

import {
  FolderKanban,
  BriefcaseBusiness,
  ListTodo,
  CircleCheck,
} from 'lucide-react';

import { supabase } from '../services/supabase';

import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import StatCard from '../components/StatCard';
import ProjectTable from '../components/ProjectTable';

function Dashboard({
  user,
  onLogout,
  activePage,
  onNavigate,
}) {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const userEmail = user?.email || '';

  useEffect(() => {
    if (user?.id) {
      fetchDashboardData();
    }
  }, [user?.id]);

  async function fetchDashboardData() {
    setLoading(true);
    setError('');

    try {
      const [projectsResult, tasksResult] = await Promise.all([
        supabase
          .from('projects')
          .select('*')
          .order('created_at', { ascending: false }),

        supabase
          .from('tasks')
          .select('*'),
      ]);

      if (projectsResult.error) throw projectsResult.error;
      if (tasksResult.error) throw tasksResult.error;

      setProjects(projectsResult.data || []);
      setTasks(tasksResult.data || []);
    } catch (err) {
      console.error('Dashboard error:', err);
      setError(err.message || 'Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }

  const totalProjects = projects.length;

  const activeProjects = projects.filter(
    (project) => project.status === 'active'
  ).length;

  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (task) => task.status === 'completed'
  ).length;

  return (
    <div className="flex min-h-screen min-w-0 bg-slate-50">

      {/* Sidebar */}
      <Sidebar
        userEmail={userEmail}
        onLogout={onLogout}
        activePage={activePage || 'Dashboard'}
        onNavigate={onNavigate}
      />

      {/* Main Content */}
      <main className="min-w-0 flex-1 pb-20 sm:pb-0">

        <Header
          userEmail={userEmail}
          pageTitle="Dashboard"
        />

        <div className="w-full min-w-0 p-4 sm:p-5 md:p-6 lg:p-8">

          <div className="mb-6 sm:mb-8">
            <h1 className="text-xl font-bold text-slate-800 sm:text-2xl">
              Overview
            </h1>

            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-500 sm:text-sm">
              Track your projects and team progress from one place.
            </p>
          </div>

          {error && (
            <div className="mb-6 break-words rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-600 sm:p-4 sm:text-sm">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <div className="text-center">
                <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

                <p className="mt-4 text-xs text-slate-500 sm:text-sm">
                  Loading your dashboard...
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-6 grid min-w-0 grid-cols-1 gap-4 sm:mb-8 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">

                <StatCard
                  title="Total Projects"
                  value={totalProjects}
                  subtitle="Projects in your workspace"
                  icon={FolderKanban}
                  color="indigo"
                />

                <StatCard
                  title="Active Projects"
                  value={activeProjects}
                  subtitle="Currently active projects"
                  icon={BriefcaseBusiness}
                  color="blue"
                />

                <StatCard
                  title="Total Tasks"
                  value={totalTasks}
                  subtitle="Tasks across your projects"
                  icon={ListTodo}
                  color="orange"
                />

                <StatCard
                  title="Completed Tasks"
                  value={completedTasks}
                  subtitle="Successfully completed tasks"
                  icon={CircleCheck}
                  color="green"
                />

              </div>

              <div className="min-w-0">
                <ProjectTable projects={projects} />
              </div>
            </>
          )}

        </div>
      </main>
    </div>
  );
}

export default Dashboard;
