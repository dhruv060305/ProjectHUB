
import { FolderKanban, CalendarDays } from 'lucide-react';

function ProjectTable({ projects = [] }) {
  const statusStyles = {
    active: 'bg-green-50 text-green-700',
    completed: 'bg-blue-50 text-blue-700',
    on_hold: 'bg-orange-50 text-orange-700',
  };

  const formatDate = (date) => {
    if (!date) return 'Not set';

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      'en-IN',
      {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }
    );
  };

  return (
    <div className="w-full min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white">

      {/* Table Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-6 sm:py-5">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-slate-800 sm:text-base">
            Recent Projects
          </h3>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            Overview of your latest projects
          </p>
        </div>

        <span className="shrink-0 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-600">
          {projects.length} Projects
        </span>
      </div>

      {/* Projects Table */}
      {projects.length > 0 ? (
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-4 py-4 font-semibold sm:px-6">Project</th>
                <th className="px-4 py-4 font-semibold sm:px-6">Status</th>
                <th className="px-4 py-4 font-semibold sm:px-6">Start Date</th>
                <th className="px-4 py-4 font-semibold sm:px-6">Due Date</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {projects.map((project) => (
                <tr
                  key={project.id}
                  className="transition hover:bg-slate-50"
                >
                  <td className="px-4 py-4 sm:px-6">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                        <FolderKanban size={18} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-700">
                          {project.name}
                        </p>

                        <p className="mt-1 max-w-xs truncate text-xs text-slate-400">
                          {project.description || 'No description'}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-4 sm:px-6">
                    <span
                      className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                        statusStyles[project.status] ||
                        'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {project.status?.replace('_', ' ') || 'Unknown'}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-500 sm:px-6">
                    <span className="flex items-center gap-2">
                      <CalendarDays size={15} className="shrink-0" />
                      {formatDate(project.start_date)}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-500 sm:px-6">
                    {formatDate(project.due_date)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center px-4 py-10 text-center sm:px-6 sm:py-12">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <FolderKanban size={25} />
          </div>

          <h4 className="font-semibold text-slate-700">
            No projects yet
          </h4>

          <p className="mt-2 max-w-sm text-xs text-slate-400 sm:text-sm">
            Your projects will appear here once you create one.
          </p>
        </div>
      )}

    </div>
  );
}

export default ProjectTable;
