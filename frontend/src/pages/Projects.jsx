
import { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  FolderKanban,
  CalendarDays,
  Pencil,
  Trash2,
  X,
  LoaderCircle,
} from 'lucide-react';

import { supabase } from '../services/supabase';

function Projects({ user }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  const initialForm = {
    name: '',
    description: '',
    status: 'active',
    start_date: '',
    due_date: '',
  };

  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    fetchProjects();
  }, []);

  async function fetchProjects() {
    setLoading(true);
    setError('');

    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setProjects(data || []);
    }

    setLoading(false);
  }

  function openCreateForm() {
    setEditingProject(null);
    setForm(initialForm);
    setError('');
    setShowForm(true);
  }

  function openEditForm(project) {
    setEditingProject(project);

    setForm({
      name: project.name || '',
      description: project.description || '',
      status: project.status || 'active',
      start_date: project.start_date || '',
      due_date: project.due_date || '',
    });

    setError('');
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingProject(null);
    setForm(initialForm);
    setError('');
  }

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!form.name.trim()) {
      setError('Project name is required.');
      return;
    }

    if (
      form.start_date &&
      form.due_date &&
      form.due_date < form.start_date
    ) {
      setError('Due date cannot be earlier than start date.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      let result;

      if (editingProject) {
        result = await supabase
          .from('projects')
          .update({
            name: form.name.trim(),
            description: form.description.trim(),
            status: form.status,
            start_date: form.start_date || null,
            due_date: form.due_date || null,
          })
          .eq('id', editingProject.id);
      } else {
        result = await supabase
          .from('projects')
          .insert({
            name: form.name.trim(),
            description: form.description.trim(),
            status: form.status,
            start_date: form.start_date || null,
            due_date: form.due_date || null,
            created_by: user.id,
          });
      }

      if (result.error) {
        throw result.error;
      }

      closeForm();
      await fetchProjects();
    } catch (err) {
      setError(err.message || 'Unable to save project.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(project) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.name}"?`
    );

    if (!confirmed) return;

    setError('');

    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', project.id);

    if (error) {
      setError(error.message);
      return;
    }

    await fetchProjects();
  }

  const filteredProjects = projects.filter((project) => {
    const matchesSearch =
      project.name.toLowerCase().includes(search.toLowerCase()) ||
      (project.description || '')
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesStatus =
      filter === 'all' || project.status === filter;

    return matchesSearch && matchesStatus;
  });

  const statusStyles = {
    active: 'bg-green-50 text-green-700',
    completed: 'bg-blue-50 text-blue-700',
    on_hold: 'bg-orange-50 text-orange-700',
  };

  function formatDate(date) {
    if (!date) return 'Not set';

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      'en-IN',
      {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }
    );
  }

  return (
    <div className="min-w-0 p-4 pb-24 sm:p-5 sm:pb-6 md:p-6 lg:p-8">

      {/* Page Heading */}
      <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">

        <div className="min-w-0">
          <h1 className="text-xl font-bold text-slate-800 sm:text-2xl">
            Projects
          </h1>

          <p className="mt-2 text-xs text-slate-500 sm:text-sm">
            Create and manage all your workspace projects.
          </p>
        </div>

        <button
          onClick={openCreateForm}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 sm:w-auto"
        >
          <Plus size={18} />
          New Project
        </button>
      </div>

      {/* Error */}
      {error && !showForm && (
        <div className="mb-6 break-words rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-600 sm:p-4 sm:text-sm">
          {error}
        </div>
      )}

      {/* Search and Filter */}
      <div className="mb-6 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:flex-row sm:flex-wrap sm:gap-4 sm:p-4">

        <div className="relative min-w-0 flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm text-slate-600 outline-none focus:border-indigo-500 sm:w-auto"
        >
          <option value="all">All Projects</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="on_hold">On Hold</option>
        </select>

      </div>

      {/* Project Count */}
      <div className="mb-4 text-xs text-slate-500 sm:text-sm">
        Showing{' '}
        <span className="font-semibold text-slate-700">
          {filteredProjects.length}
        </span>{' '}
        of {projects.length} projects
      </div>

      {/* Projects */}
      {loading ? (
        <div className="flex min-h-64 items-center justify-center">
          <LoaderCircle
            className="animate-spin text-indigo-600"
            size={30}
          />
        </div>
      ) : filteredProjects.length > 0 ? (
        <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">

          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 transition hover:shadow-md sm:p-5 lg:p-6"
            >

              {/* Project Header */}
              <div className="flex items-start justify-between gap-3">

                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 sm:h-11 sm:w-11">
                    <FolderKanban size={22} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="break-words font-semibold text-slate-800">
                      {project.name}
                    </h3>

                    <p className="mt-1 text-xs text-slate-400">
                      Created {formatDate(project.created_at?.slice(0, 10))}
                    </p>
                  </div>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold capitalize sm:px-3 sm:text-xs ${
                    statusStyles[project.status] ||
                    'bg-slate-100 text-slate-600'
                  }`}
                >
                  {project.status?.replace('_', ' ')}
                </span>
              </div>

              {/* Description */}
              <p className="my-4 min-h-10 break-words text-sm leading-6 text-slate-500 sm:my-5">
                {project.description || 'No description provided.'}
              </p>

              {/* Project Footer */}
              <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">

                <div className="flex min-w-0 flex-col gap-2 text-xs text-slate-500 sm:flex-row sm:flex-wrap sm:gap-4">

                  <span className="flex items-center gap-1.5">
                    <CalendarDays size={15} className="shrink-0" />
                    Start: {formatDate(project.start_date)}
                  </span>

                  <span className="flex items-center gap-1.5">
                    <CalendarDays size={15} className="shrink-0" />
                    Due: {formatDate(project.due_date)}
                  </span>

                </div>

                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => openEditForm(project)}
                    title="Edit project"
                    className="rounded-lg p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                  >
                    <Pencil size={17} />
                  </button>

                  {project.created_by === user.id && (
                    <button
                      onClick={() => handleDelete(project)}
                      title="Delete project"
                      className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={17} />
                    </button>
                  )}
                </div>

              </div>
            </div>
          ))}

        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-12 text-center sm:px-6 sm:py-16">

          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-indigo-500">
            <FolderKanban size={25} />
          </div>

          <h3 className="font-semibold text-slate-800">
            {search || filter !== 'all'
              ? 'No matching projects'
              : 'No projects yet'}
          </h3>

          <p className="mt-2 text-xs text-slate-500 sm:text-sm">
            {search || filter !== 'all'
              ? 'Try changing your search or filter.'
              : 'Create your first project to get started.'}
          </p>

          {!search && filter === 'all' && (
            <button
              onClick={openCreateForm}
              className="mt-5 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Create Project
            </button>
          )}
        </div>
      )}

      {/* Create / Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-3 sm:p-4">

          <div className="my-auto max-h-[95vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-4 shadow-xl sm:p-6">

            {/* Modal Header */}
            <div className="mb-5 flex items-start justify-between gap-3 sm:mb-6">

              <div className="min-w-0">
                <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
                  {editingProject ? 'Edit Project' : 'Create Project'}
                </h2>

                <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                  Enter your project information below.
                </p>
              </div>

              <button
                onClick={closeForm}
                className="shrink-0 rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Project Name *
                </label>

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="Enter project name"
                  className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Description
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Describe your project..."
                  className="w-full resize-none rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Project Status
                </label>

                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="on_hold">On Hold</option>
                </select>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Start Date
                  </label>

                  <input
                    type="date"
                    name="start_date"
                    value={form.start_date}
                    onChange={handleChange}
                    className="w-full min-w-0 rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Due Date
                  </label>

                  <input
                    type="date"
                    name="due_date"
                    value={form.due_date}
                    onChange={handleChange}
                    className="w-full min-w-0 rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

              </div>

              {error && (
                <p className="break-words rounded-lg bg-red-50 p-3 text-xs text-red-600 sm:text-sm">
                  {error}
                </p>
              )}

              {/* Modal Actions */}
              <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end sm:gap-3">

                <button
                  type="button"
                  onClick={closeForm}
                  className="w-full rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 sm:w-auto"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 sm:w-auto"
                >
                  {saving && (
                    <LoaderCircle size={16} className="animate-spin" />
                  )}

                  {saving
                    ? 'Saving...'
                    : editingProject
                      ? 'Save Changes'
                      : 'Create Project'}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default Projects;
