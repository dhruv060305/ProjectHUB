
import { useEffect, useState } from 'react';
import {
  Users, Plus, Search, Trash2, X, Mail, FolderKanban
} from 'lucide-react';
import { supabase } from '../services/supabase';

function TeamMembers({ user }) {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('member');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadProjects();
  }, []);

  useEffect(() => {
    if (selectedProject) {
      loadMembers();
    } else {
      setMembers([]);
      setLoading(false);
    }
  }, [selectedProject]);

  async function loadProjects() {
    setLoading(true);
    setError('');

    const { data, error } = await supabase
      .from('projects')
      .select('id, name, created_by')
      .order('created_at', { ascending: false });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    const projectList = data || [];
    setProjects(projectList);

    if (projectList.length > 0) {
      setSelectedProject(projectList[0].id);
    } else {
      setLoading(false);
    }
  }

  async function loadMembers() {
    setLoading(true);
    setError('');

    const { data, error } = await supabase
      .from('project_members')
      .select(`
        id,
        user_id,
        role,
        project_id,
        profiles (
          id,
          email,
          full_name
        )
      `)
      .eq('project_id', selectedProject);

    if (error) {
      setError(error.message);
      setMembers([]);
    } else {
      setMembers(data || []);
    }

    setLoading(false);
  }

  async function handleAddMember(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const { error } = await supabase.rpc(
        'add_project_member_by_email',
        {
          p_project_id: selectedProject,
          p_email: email.trim(),
          p_role: role,
        }
      );

      if (error) throw error;

      setSuccess('Member added successfully.');
      setEmail('');
      setRole('member');
      setShowForm(false);
      await loadMembers();
    } catch (err) {
      setError(err.message || 'Unable to add member.');
    } finally {
      setSaving(false);
    }
  }

  async function handleRoleChange(member, newRole) {
    setError('');
    setSuccess('');

    const { error } = await supabase.rpc(
      'update_project_member_role',
      {
        p_project_id: selectedProject,
        p_user_id: member.user_id,
        p_role: newRole,
      }
    );

    if (error) {
      setError(error.message);
      return;
    }

    setSuccess('Member role updated.');
    await loadMembers();
  }

  async function handleRemoveMember(member) {
    if (member.user_id === user.id) {
      setError('You cannot remove yourself from this page.');
      return;
    }

    if (!window.confirm('Remove this member from the selected project?')) {
      return;
    }

    setError('');
    setSuccess('');

    const { error } = await supabase
      .from('project_members')
      .delete()
      .eq('id', member.id);

    if (error) {
      setError(error.message);
      return;
    }

    setSuccess('Member removed from project.');
    await loadMembers();
  }

  const currentProject = projects.find(
    project => project.id === selectedProject
  );

  const isCreator = currentProject?.created_by === user.id;

  const filteredMembers = members.filter(member => {
    const name = member.profiles?.full_name || '';
    const memberEmail = member.profiles?.email || '';

    return `${name} ${memberEmail}`
      .toLowerCase()
      .includes(search.toLowerCase());
  });

  return (
    <div className="min-w-0 p-4 pb-24 sm:p-6 lg:p-8">
      {/* Page Header */}
      <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-slate-800 sm:text-2xl">
            Team Members
          </h1>
          <p className="mt-1 text-sm text-slate-500 sm:mt-2">
            Manage the people working on your projects.
          </p>
        </div>

        <button
          onClick={() => {
            setError('');
            setSuccess('');
            setShowForm(true);
          }}
          disabled={!selectedProject || !isCreator}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          <Plus size={18} />
          Add Member
        </button>
      </div>

      {/* Messages */}
      {error && (
        <div className="mb-5 break-words rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600 sm:p-4">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-5 break-words rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700 sm:p-4">
          {success}
        </div>
      )}

      {/* Project and Search */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <label className="mb-2 block text-sm font-medium text-slate-600">
            Select Project
          </label>
          <select
            value={selectedProject}
            onChange={e => setSelectedProject(e.target.value)}
            className="w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-indigo-500 sm:px-4"
          >
            {projects.length === 0 && (
              <option value="">No projects available</option>
            )}
            {projects.map(project => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>

        <div className="min-w-0">
          <label className="mb-2 block text-sm font-medium text-slate-600">
            Search Members
          </label>
          <div className="flex min-w-0 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 sm:px-4">
            <Search size={18} className="shrink-0 text-slate-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name or email..."
              className="w-full min-w-0 py-3 text-sm outline-none"
            />
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-indigo-50 p-2.5 text-indigo-600 sm:p-3">
              <Users size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Project Members</p>
              <h3 className="text-xl font-bold text-slate-800 sm:text-2xl">
                {members.length}
              </h3>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600 sm:p-3">
              <FolderKanban size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Your Projects</p>
              <h3 className="text-xl font-bold text-slate-800 sm:text-2xl">
                {projects.length}
              </h3>
            </div>
          </div>
        </div>
      </div>

      {/* Members List */}
      <div className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-4 py-4 sm:px-6 sm:py-5">
          <h2 className="break-words font-semibold text-slate-800">
            {currentProject?.name || 'Project Members'}
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            People assigned to this project
          </p>
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-slate-500">
            Loading members...
          </div>
        ) : filteredMembers.length === 0 ? (
          <div className="px-4 py-16 text-center">
            <Users size={38} className="mx-auto text-slate-300" />
            <h3 className="mt-3 font-semibold text-slate-700">
              No members found
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              Add registered users to this project.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredMembers.map(member => {
              const name = member.profiles?.full_name || 'Unnamed Member';
              const memberEmail = member.profiles?.email || 'Email unavailable';

              return (
                <div
                  key={member.id}
                  className="flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6 sm:py-5"
                >
                  <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-600 sm:h-11 sm:w-11">
                      {name.charAt(0).toUpperCase()}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="break-words font-semibold text-slate-800">
                        {name}
                        {member.user_id === user.id && (
                          <span className="ml-2 text-xs font-normal text-indigo-600">
                            You
                          </span>
                        )}
                      </p>
                      <p className="mt-1 flex min-w-0 items-center gap-1 break-all text-xs text-slate-400 sm:text-sm">
                        <Mail size={13} className="shrink-0" />
                        {memberEmail}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    {isCreator ? (
                      <select
                        value={member.role}
                        onChange={e => handleRoleChange(member, e.target.value)}
                        className="min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm capitalize outline-none focus:border-indigo-500"
                      >
                        <option value="admin">Admin</option>
                        <option value="member">Member</option>
                      </select>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-600">
                        {member.role}
                      </span>
                    )}

                    {isCreator && member.user_id !== user.id && (
                      <button
                        onClick={() => handleRemoveMember(member)}
                        title="Remove member"
                        className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Member Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-3 sm:p-4">
          <div className="my-auto w-full max-w-md rounded-2xl bg-white p-5 shadow-xl sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3 sm:mb-6">
              <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
                Add Team Member
              </h2>
              <button
                onClick={() => setShowForm(false)}
                className="shrink-0 rounded-lg p-2 transition hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddMember} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Registered Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="member@example.com"
                  className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-indigo-500 sm:px-4"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Project Role
                </label>
                <select
                  value={role}
                  onChange={e => setRole(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-indigo-500 sm:px-4"
                >
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <p className="text-xs text-slate-400">
                The person must already have a ProjectHub account.
              </p>

              <div className="flex flex-col-reverse gap-3 pt-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm text-slate-600 transition hover:bg-slate-50 sm:w-auto"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60 sm:w-auto"
                >
                  {saving ? 'Adding...' : 'Add Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default TeamMembers;
