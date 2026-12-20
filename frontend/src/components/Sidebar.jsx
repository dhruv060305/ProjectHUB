
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Users,
  Settings,
  LogOut,
} from 'lucide-react';

const navigationItems = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Projects', icon: FolderKanban },
  { name: 'Tasks', icon: CheckSquare },
  { name: 'Team Members', icon: Users },
];

function Sidebar({
  userEmail,
  onLogout,
  activePage,
  onNavigate,
}) {
  const isSettingsActive = activePage === 'Settings';

  return (
    <aside className="fixed bottom-0 left-0 z-50 flex h-16 w-full flex-row border-t border-slate-200 bg-white sm:sticky sm:top-0 sm:h-screen sm:w-20 sm:flex-col sm:border-r sm:border-t-0 lg:w-64">

      {/* Logo */}
      <div className="hidden h-20 shrink-0 items-center gap-3 border-b border-slate-100 px-6 lg:flex">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
          <FolderKanban size={22} />
        </div>

        <div>
          <h1 className="text-xl font-bold text-slate-800">
            ProjectHub
          </h1>
          <p className="text-xs text-slate-400">
            Manage your workspace
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex min-w-0 flex-1 flex-row items-center justify-around px-1 sm:flex-col sm:items-stretch sm:justify-start sm:gap-2 sm:px-2 sm:py-6 lg:px-4">

        <p className="mb-4 hidden px-3 text-xs font-semibold uppercase tracking-wider text-slate-400 lg:block">
          Workspace
        </p>

        <nav className="flex w-full flex-row items-center justify-around sm:flex-col sm:items-stretch sm:gap-2">

          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.name;

            return (
              <button
                key={item.name}
                type="button"
                onClick={() => onNavigate(item.name)}
                title={item.name}
                className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-[10px] font-medium transition sm:flex-row sm:justify-center sm:gap-0 sm:px-3 sm:py-3 sm:text-sm lg:justify-start lg:gap-3 ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-600'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                }`}
              >
                <Icon size={19} className="shrink-0" />

                <span className="truncate sm:hidden lg:inline">
                  {item.name}
                </span>

                <span className="hidden sm:inline lg:hidden">
                  {item.name === 'Team Members' ? 'Team' : item.name}
                </span>
              </button>
            );
          })}

          {/* Mobile Settings */}
          <button
            type="button"
            onClick={() => onNavigate('Settings')}
            title="Settings"
            className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-[10px] font-medium transition sm:hidden ${
              isSettingsActive
                ? 'bg-indigo-50 text-indigo-600'
                : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            <Settings size={19} />
            Settings
          </button>

          {/* Mobile Logout */}
          <button
            type="button"
            onClick={onLogout}
            title="Logout"
            className="flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-[10px] font-medium text-red-500 transition hover:bg-red-50 sm:hidden"
          >
            <LogOut size={19} />
            Logout
          </button>

        </nav>

        {/* Desktop General */}
        <div className="hidden w-full sm:mt-auto sm:block lg:mt-10">
          <p className="mb-4 hidden px-3 text-xs font-semibold uppercase tracking-wider text-slate-400 lg:block">
            General
          </p>

          <button
            type="button"
            onClick={() => onNavigate('Settings')}
            title="Settings"
            className={`flex w-full flex-col items-center justify-center gap-1 rounded-lg px-3 py-3 text-xs font-medium transition sm:flex-row sm:justify-center sm:text-sm lg:justify-start lg:gap-3 ${
              isSettingsActive
                ? 'bg-indigo-50 text-indigo-600'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <Settings size={19} />
            <span className="lg:inline">Settings</span>
          </button>
        </div>
      </div>

      {/* Desktop User Profile */}
      <div className="hidden shrink-0 border-t border-slate-100 p-4 sm:block">
        <div className="mb-4 flex items-center justify-center gap-3 px-2 lg:justify-start">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-600">
            {userEmail?.charAt(0).toUpperCase() || 'U'}
          </div>

          <div className="hidden min-w-0 flex-1 lg:block">
            <p className="truncate text-sm font-semibold text-slate-700">
              {userEmail || 'User'}
            </p>
            <p className="text-xs text-slate-400">
              Workspace Member
            </p>
          </div>
        </div>

        <button
          onClick={onLogout}
          title="Logout"
          className="flex w-full items-center justify-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-red-500 transition hover:bg-red-50 lg:justify-start"
        >
          <LogOut size={19} />
          <span className="hidden lg:inline">Logout</span>
        </button>
      </div>

    </aside>
  );
}

export default Sidebar;
