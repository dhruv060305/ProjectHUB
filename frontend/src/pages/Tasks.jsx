
import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  ListTodo,
  UserRound,
} from 'lucide-react';
import { supabase } from '../services/supabase';

const initialForm = {
  title: '',
  description: '',
  project_id: '',
  status: 'todo',
  priority: 'medium',
  due_date: '',
  assignee_ids: [],
};

const statusStyles = {
  todo: 'bg-slate-100 text-slate-600',
  in_progress: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
};

const priorityStyles = {
  low: 'bg-slate-100 text-slate-600',
  medium: 'bg-orange-100 text-orange-700',
  high: 'bg-red-100 text-red-700',
};

function Tasks({ user }) {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [members, setMembers] = useState([]);
  const [taskAssignees, setTaskAssignees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [updatingTaskId, setUpdatingTaskId] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    setError('');

    try {
      const [tasksResult, projectsResult] = await Promise.all([
        supabase
          .from('tasks')
          .select('*')
          .order('created_at', { ascending: false }),

        supabase
          .from('projects')
          .select('id, name, created_by')
          .order('created_at', { ascending: false }),
      ]);

      if (tasksResult.error) throw tasksResult.error;
      if (projectsResult.error) throw projectsResult.error;

      const projectData = projectsResult.data || [];
      const projectIds = projectData.map((project) => project.id);

      let memberData = [];

      if (projectIds.length > 0) {
        const { data, error: memberError } = await supabase
          .from('project_members')
          .select('project_id, user_id, role')
          .in('project_id', projectIds);

        if (memberError) throw memberError;

        const memberships = data || [];
        const userIds = [...new Set(memberships.map((m) => m.user_id))];

        let profiles = [];

        if (userIds.length > 0) {
          const { data: profileData, error: profileError } =
            await supabase
              .from('profiles')
              .select('id, full_name, email')
              .in('id', userIds);

          if (profileError) throw profileError;
          profiles = profileData || [];
        }

        memberData = memberships.map((membership) => ({
          ...membership,
          profile: profiles.find(
            (profile) => profile.id === membership.user_id
          ),
        }));
      }

      const loadedTasks = tasksResult.data || [];
      let assignmentData = [];

      if (loadedTasks.length > 0) {
        const { data: assignments, error: assignmentError } = await supabase
          .from('task_assignees')
          .select('task_id, user_id')
          .in('task_id', loadedTasks.map((task) => task.id));

        if (assignmentError) throw assignmentError;
        assignmentData = assignments || [];
      }

      setTasks(loadedTasks);
      setProjects(projectData);
      setMembers(memberData);
      setTaskAssignees(assignmentData);
    } catch (err) {
      console.error('Tasks loading error:', err);
      setError(err.message || 'Unable to load tasks.');
    } finally {
      setLoading(false);
    }
  }

  function getProject(projectId) {
    return projects.find((project) => project.id === projectId);
  }

  function isProjectCreator(projectId) {
    return getProject(projectId)?.created_by === user.id;
  }

  function isProjectAdmin(projectId) {
    return members.some(
      (member) =>
        member.project_id === projectId &&
        member.user_id === user.id &&
        member.role === 'admin'
    );
  }

  function canManageTasks(projectId) {
    return (
      isProjectCreator(projectId) ||
      isProjectAdmin(projectId)
    );
  }

  function canChangeStatus(task) {
    return (
      canManageTasks(task.project_id) ||
      task.assigned_to === user.id ||
      taskAssignees.some(
        (assignment) =>
          assignment.task_id === task.id && assignment.user_id === user.id
      )
    );
  }

  function getProjectMembers(projectId) {
    return members.filter(
      (member) => member.project_id === projectId
    );
  }

  function getMemberName(userId) {
    if (!userId) return 'Unassigned';

    const member = members.find(
      (item) => item.user_id === userId
    );

    return (
      member?.profile?.full_name ||
      member?.profile?.email ||
      'Project member'
    );
  }

  function getTaskAssigneeIds(taskId, fallbackUserId = null) {
    const ids = taskAssignees
      .filter((assignment) => assignment.task_id === taskId)
      .map((assignment) => assignment.user_id);

    if (ids.length === 0 && fallbackUserId) return [fallbackUserId];
    return ids;
  }

  function getTaskAssigneeNames(task) {
    const ids = getTaskAssigneeIds(task.id, task.assigned_to);
    if (ids.length === 0) return 'Unassigned';
    return ids.map(getMemberName).join(', ');
  }

  function toggleAssignee(userId) {
    setForm((previous) => ({
      ...previous,
      assignee_ids: previous.assignee_ids.includes(userId)
        ? previous.assignee_ids.filter((id) => id !== userId)
        : [...previous.assignee_ids, userId],
    }));
  }

  function openCreateForm() {
    const projectId = projects[0]?.id || '';
    const canAssign = canManageTasks(projectId);

    setEditingTask(null);
    setForm({
      ...initialForm,
      project_id: projectId,
      assignee_ids: canAssign ? [] : [user.id],
    });
    setShowForm(true);
    setError('');
  }

  function openEditForm(task) {
    setEditingTask(task);
    setForm({
      title: task.title || '',
      description: task.description || '',
      project_id: task.project_id || '',
      status: task.status || 'todo',
      priority: task.priority || 'medium',
      due_date: task.due_date || '',
      assignee_ids: getTaskAssigneeIds(task.id, task.assigned_to),
    });
    setShowForm(true);
    setError('');
  }

  function closeForm() {
    setShowForm(false);
    setEditingTask(null);
    setForm(initialForm);
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
      ...(name === 'project_id'
        ? {
            assignee_ids: canManageTasks(value) ? [] : [user.id],
          }
        : {}),
    }));
  }

  async function handleSubmit(event) {
  event.preventDefault();

  if (!form.title.trim()) {
    setError('Please enter a task title.');
    return;
  }

  if (!form.project_id) {
    setError('Please select a project for this task.');
    return;
  }

  setSaving(true);
  setError('');

  const canAssign = canManageTasks(form.project_id);
  const selectedAssignees = canAssign
    ? [...new Set(form.assignee_ids)]
    : [user.id];

  const taskData = {
    title: form.title.trim(),
    description: form.description.trim(),
    project_id: form.project_id,
    status: canManageTasks(form.project_id) ? form.status : 'todo',
    priority: form.priority,
    due_date: form.due_date || null,
    assigned_to: selectedAssignees[0] || null,
  };

  let notificationWarning = '';

  try {
    let taskId = editingTask?.id;

    // Find previously assigned members before updating.
    const previousAssignees = editingTask
      ? getTaskAssigneeIds(editingTask.id, editingTask.assigned_to)
      : [];

    // Identify only newly assigned members.
    const newAssigneeIds = selectedAssignees.filter(
      (id) => !previousAssignees.includes(id)
    );

    if (editingTask) {
      if (!isProjectCreator(editingTask.project_id)) {
        throw new Error(
          'Only the project creator can edit task details.'
        );
      }

      const { error: updateError } = await supabase
        .from('tasks')
        .update(taskData)
        .eq('id', editingTask.id);

      if (updateError) throw updateError;
    } else {
      const { data: createdTask, error: insertError } =
        await supabase
          .from('tasks')
          .insert({
            ...taskData,
            created_by: user.id,
          })
          .select('id')
          .single();

      if (insertError) throw insertError;

      taskId = createdTask.id;
    }

    // Update multiple task assignees.
    if (canAssign) {
      const { error: deleteError } = await supabase
        .from('task_assignees')
        .delete()
        .eq('task_id', taskId);

      if (deleteError) throw deleteError;

      if (selectedAssignees.length > 0) {
        const rows = selectedAssignees.map((memberId) => ({
          task_id: taskId,
          user_id: memberId,
        }));

        const { error: assignmentError } = await supabase
          .from('task_assignees')
          .insert(rows);

        if (assignmentError) throw assignmentError;
      }
    }

    // Send emails only to newly assigned members.
    if (canAssign && newAssigneeIds.length > 0) {
      const { data, error: emailError } =
        await supabase.functions.invoke(
          'send-task-assignment-email',
          {
            body: {
              task_id: taskId,
              new_assignee_ids: newAssigneeIds,
            },
          }
        );

      if (emailError) {
        console.error('Email notification error:', emailError);
        notificationWarning =
          'Task saved, but notification emails could not be sent.';
      } else if (!data?.success) {
        console.error('Some notification emails failed:', data);
        notificationWarning =
          'Task saved, but some notification emails failed.';
      }
    }

    closeForm();
    await fetchData();

    if (notificationWarning) {
      setError(notificationWarning);
    }
  } catch (err) {
    console.error('Task save error:', err);
    setError(err.message || 'Unable to save task.');
  } finally {
    setSaving(false);
  }
}

  async function handleStatusChange(taskId, newStatus) {
    const task = tasks.find((item) => item.id === taskId);

    if (!task || !canChangeStatus(task)) {
      setError('You cannot update this task.');
      return;
    }

    setUpdatingTaskId(taskId);
    setError('');

    try {
      const { error: updateError } = await supabase
        .from('tasks')
        .update({ status: newStatus })
        .eq('id', taskId);

      if (updateError) throw updateError;

      setTasks((previous) =>
        previous.map((item) =>
          item.id === taskId
            ? { ...item, status: newStatus }
            : item
        )
      );
    } catch (err) {
      setError(err.message || 'Unable to update task status.');
    } finally {
      setUpdatingTaskId(null);
    }
  }

  async function handleDelete(taskId) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this task?'
    );

    if (!confirmed) return;

    setError('');

    const { error: deleteError } = await supabase
      .from('tasks')
      .delete()
      .eq('id', taskId);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    setTasks((previous) =>
      previous.filter((task) => task.id !== taskId)
    );
  }

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(search.toLowerCase()) ||
        (task.description || '')
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === 'all' || task.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [tasks, search, statusFilter]);

  function getProjectName(projectId) {
    return getProject(projectId)?.name || 'Unknown project';
  }

  function formatStatus(status) {
    const labels = {
      todo: 'To Do',
      in_progress: 'In Progress',
      completed: 'Completed',
    };

    return labels[status] || status;
  }

  function formatPriority(priority) {
    return priority.charAt(0).toUpperCase() + priority.slice(1);
  }

  return (
    <div className="min-w-0 p-4 pb-24 sm:p-5 sm:pb-6 md:p-6 lg:p-8">

      {/* Heading */}
      <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-slate-800 sm:text-2xl">
            All Tasks
          </h1>

          <p className="mt-2 text-xs text-slate-500 sm:text-sm">
            Organize, prioritize, and track your team's work.
          </p>
        </div>

        <button
          onClick={openCreateForm}
          disabled={projects.length === 0}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          <Plus size={18} />
          New Task
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 break-words rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-600 sm:p-4 sm:text-sm">
          {error}
        </div>
      )}

      {/* Search and Filter */}
      <div className="mb-6 flex min-w-0 flex-col gap-3 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            placeholder="Search tasks..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 sm:w-auto"
        >
          <option value="all">All Statuses</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {/* Create / Edit Form */}
      {showForm && (
        <div className="mb-8 min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3 sm:mb-6">
            <h2 className="text-base font-bold text-slate-800 sm:text-lg">
              {editingTask ? 'Edit Task' : 'Create New Task'}
            </h2>

            <button
              onClick={closeForm}
              className="shrink-0 rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Task Title *
              </label>

              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter task title"
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-indigo-500 sm:px-4"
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
                rows="3"
                placeholder="Describe what needs to be done..."
                className="w-full resize-y rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-indigo-500 sm:px-4"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">

              <div className="min-w-0">
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Project *
                </label>

                <select
                  name="project_id"
                  value={form.project_id}
                  onChange={handleChange}
                  required
                  className="w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-indigo-500 sm:px-4"
                >
                  <option value="">Select a project</option>

                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-0">
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Priority
                </label>

                <select
                  name="priority"
                  value={form.priority}
                  onChange={handleChange}
                  className="w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-indigo-500 sm:px-4"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              {canManageTasks(form.project_id) && (
                <>
                  <div className="min-w-0 sm:col-span-2">
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Assign To (select multiple members)
                    </label>

                    <div className="max-h-48 space-y-2 overflow-y-auto rounded-lg border border-slate-200 p-3">
                      {getProjectMembers(form.project_id).length === 0 ? (
                        <p className="text-sm text-slate-400">
                          No team members are available for this project.
                        </p>
                      ) : (
                        getProjectMembers(form.project_id).map((member) => (
                          <label
                            key={member.user_id}
                            className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 text-sm text-slate-700 hover:bg-slate-50"
                          >
                            <input
                              type="checkbox"
                              checked={form.assignee_ids.includes(member.user_id)}
                              onChange={() => toggleAssignee(member.user_id)}
                              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                            />
                            <span>
                              {member.profile?.full_name ||
                                member.profile?.email ||
                                'Project member'}
                            </span>
                          </label>
                        ))
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      You can assign this task to one or more project members.
                    </p>
                  </div>

                  <div className="min-w-0">
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Status
                    </label>

                    <select
                      name="status"
                      value={form.status}
                      onChange={handleChange}
                      className="w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-indigo-500 sm:px-4"
                    >
                      <option value="todo">To Do</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </>
              )}

              <div className="min-w-0">
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Due Date
                </label>

                <input
                  type="date"
                  name="due_date"
                  value={form.due_date}
                  onChange={handleChange}
                  className="w-full min-w-0 rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-indigo-500 sm:px-4"
                />
              </div>

            </div>

            {/* Form Actions */}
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
                className="w-full rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 sm:w-auto"
              >
                {saving
                  ? 'Saving...'
                  : editingTask
                    ? 'Update Task'
                    : 'Create Task'}
              </button>
            </div>

          </form>
        </div>
      )}

      {/* Task List */}
      {loading ? (
        <div className="flex min-h-64 items-center justify-center">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center sm:py-16">
          <ListTodo size={40} className="mx-auto text-slate-300" />

          <h3 className="mt-4 font-semibold text-slate-700">
            No tasks found
          </h3>

          <p className="mt-2 text-xs text-slate-500 sm:text-sm">
            {tasks.length === 0
              ? 'Create your first task to get started.'
              : 'Try changing your search or filter.'}
          </p>
        </div>
      ) : (
        <div className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white">

          {/* Desktop / Tablet Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500">
                    Task
                  </th>
                  <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500">
                    Project
                  </th>
                  <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500">
                    Assignee
                  </th>
                  <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500">
                    Priority
                  </th>
                  <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500">
                    Status
                  </th>
                  <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500">
                    Due Date
                  </th>
                  <th className="px-5 py-4 text-right text-xs font-semibold uppercase text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredTasks.map((task) => (
                  <tr key={task.id} className="transition hover:bg-slate-50">

                    <td className="max-w-xs px-5 py-5">
                      <p className="break-words font-semibold text-slate-800">
                        {task.title}
                      </p>

                      {task.description && (
                        <p className="mt-1 truncate text-xs text-slate-400">
                          {task.description}
                        </p>
                      )}
                    </td>

                    <td className="px-5 py-5 text-sm text-slate-600">
                      {getProjectName(task.project_id)}
                    </td>

                    <td className="px-5 py-5">
                      <span className="flex max-w-56 items-start gap-2 text-sm text-slate-600">
                        <UserRound size={15} className="mt-0.5 shrink-0" />
                        <span className="break-words">{getTaskAssigneeNames(task)}</span>
                      </span>
                    </td>

                    <td className="px-5 py-5">
                      <span
                        className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                          priorityStyles[task.priority] ||
                          priorityStyles.medium
                        }`}
                      >
                        {formatPriority(task.priority)}
                      </span>
                    </td>

                    <td className="px-5 py-5">
                      {canChangeStatus(task) ? (
                        <select
                          value={task.status}
                          disabled={updatingTaskId === task.id}
                          onChange={(event) =>
                            handleStatusChange(task.id, event.target.value)
                          }
                          className={`rounded-full border-0 px-3 py-2 text-xs font-medium outline-none ${
                            statusStyles[task.status] || statusStyles.todo
                          } disabled:opacity-50`}
                        >
                          <option value="todo">To Do</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                        </select>
                      ) : (
                        <span
                          className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                            statusStyles[task.status] || statusStyles.todo
                          }`}
                        >
                          {formatStatus(task.status)}
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-5 text-sm text-slate-500">
                      <span className="flex items-center gap-2 whitespace-nowrap">
                        <CalendarDays size={15} />
                        {task.due_date
                          ? new Date(
                              `${task.due_date}T00:00:00`
                            ).toLocaleDateString()
                          : 'No date'}
                      </span>
                    </td>

                    <td className="px-5 py-5">
                      <div className="flex justify-end gap-2">
                        {isProjectCreator(task.project_id) && (
                          <button
                            onClick={() => openEditForm(task)}
                            title="Edit task"
                            className="rounded-lg p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
                          >
                            <Pencil size={17} />
                          </button>
                        )}

                        {task.created_by === user.id && (
                          <button
                            onClick={() => handleDelete(task.id)}
                            title="Delete task"
                            className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={17} />
                          </button>
                        )}
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Task Cards */}
          <div className="grid grid-cols-1 gap-0 divide-y divide-slate-100 md:hidden">
            {filteredTasks.map((task) => (
              <div key={task.id} className="min-w-0 p-4">

                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="break-words text-sm font-semibold text-slate-800">
                      {task.title}
                    </h3>

                    {task.description && (
                      <p className="mt-1 break-words text-xs leading-5 text-slate-400">
                        {task.description}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 gap-1">
                    {isProjectCreator(task.project_id) && (
                      <button
                        onClick={() => openEditForm(task)}
                        title="Edit task"
                        className="rounded-lg p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
                      >
                        <Pencil size={16} />
                      </button>
                    )}

                    {task.created_by === user.id && (
                      <button
                        onClick={() => handleDelete(task.id)}
                        title="Delete task"
                        className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-4 space-y-3">

                  <div className="flex items-start gap-2 text-xs text-slate-500">
                    <UserRound size={15} className="mt-0.5 shrink-0" />
                    <span className="break-words">
                      {getTaskAssigneeNames(task)}
                    </span>
                  </div>



                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        priorityStyles[task.priority] ||
                        priorityStyles.medium
                      }`}
                    >
                      {formatPriority(task.priority)} Priority
                    </span>

                    {canChangeStatus(task) ? (
                      <select
                        value={task.status}
                        disabled={updatingTaskId === task.id}
                        onChange={(event) =>
                          handleStatusChange(task.id, event.target.value)
                        }
                        className={`max-w-full rounded-full border-0 px-3 py-2 text-xs font-medium outline-none ${
                          statusStyles[task.status] || statusStyles.todo
                        } disabled:opacity-50`}
                      >
                        <option value="todo">To Do</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>
                    ) : (
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          statusStyles[task.status] || statusStyles.todo
                        }`}
                      >
                        {formatStatus(task.status)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <CalendarDays size={15} className="shrink-0" />

                    {task.due_date
                      ? new Date(
                          `${task.due_date}T00:00:00`
                        ).toLocaleDateString()
                      : 'No due date'}
                  </div>

                </div>
              </div>
            ))}
          </div>

        </div>
      )}

      <p className="mt-4 text-xs text-slate-400 sm:text-sm">
        Showing {filteredTasks.length} of {tasks.length} tasks
      </p>

    </div>
  );
}

export default Tasks;
