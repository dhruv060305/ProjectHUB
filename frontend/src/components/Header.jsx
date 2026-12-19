
function Header({ userEmail, pageTitle = 'Dashboard' }) {
  const firstName = userEmail
    ? userEmail.split('@')[0]
    : 'User';

  const descriptions = {
    Dashboard: "Here's what's happening with your projects.",
    Projects: 'Manage and organize all your projects.',
    Tasks: 'Track tasks and monitor your progress.',
    'Team Members': 'Manage your workspace members.',
  };

  return (
    <header className="flex min-h-20 flex-col gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">

      {/* Page Information */}
      <div className="min-w-0">
        <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
          {pageTitle}
        </h2>

        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
          {pageTitle === 'Dashboard'
            ? `Welcome back, ${firstName}! ${descriptions[pageTitle]}`
            : descriptions[pageTitle] || 'Welcome to ProjectHub.'}
        </p>
      </div>

      {/* Right Actions */}
      <div className="flex shrink-0 items-center gap-3 sm:gap-5">

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-600 sm:h-10 sm:w-10">
          {userEmail?.charAt(0).toUpperCase() || 'U'}
        </div>

      </div>
    </header>
  );
}

export default Header;
