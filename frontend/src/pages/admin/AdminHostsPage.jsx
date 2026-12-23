import { useEffect, useState } from 'react';
import { UserPlus, Trash2, Power, ShieldCheck, X, AlertCircle } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import ConfirmModal from '../../components/common/ConfirmModal';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

const AdminHostsPage = () => {
  const [hosts, setHosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({ name: '', email: '', password: '', institution: '' });
  const [formError, setFormError] = useState('');
  const [creating, setCreating] = useState(false);

  const toast = useToast();

  const loadHosts = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/hosts');
      setHosts(data.hosts || []);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not load host accounts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHosts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreateHost = async (e) => {
    e.preventDefault();
    setFormError('');
    setCreating(true);
    try {
      const { data } = await api.post('/admin/hosts', form);
      setHosts((prev) => [data.host, ...prev]);
      setForm({ name: '', email: '', password: '', institution: '' });
      setShowCreate(false);
      toast.success('Host account created!');
    } catch (err) {
      setFormError(err.friendlyMessage || 'Could not create host.');
    } finally {
      setCreating(false);
    }
  };

  const handleToggleStatus = async (host) => {
    const nextStatus = host.status === 'active' ? 'inactive' : 'active';
    try {
      await api.patch(`/admin/hosts/${host._id}/status`, { status: nextStatus });
      setHosts((prev) =>
        prev.map((h) => (h._id === host._id ? { ...h, status: nextStatus } : h))
      );
      toast.success(`Host ${nextStatus === 'active' ? 'activated' : 'deactivated'}.`);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to update status.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/hosts/${deleteTarget._id}`);
      setHosts((prev) => prev.filter((h) => h._id !== deleteTarget._id));
      setDeleteTarget(null);
      toast.success('Host account deleted.');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not delete host.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout
      title="Manage Hosts"
      subtitle="Create, activate, deactivate, or delete educator host accounts."
      actions={
        <button onClick={() => setShowCreate(true)} className="btn-primary py-2 text-xs sm:text-sm">
          <UserPlus className="h-4 w-4" /> Create Host
        </button>
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading host accounts..." />
      ) : hosts.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="No host accounts found"
          description="Create an educator host account so they can publish quizzes and host live sessions."
          action={
            <button onClick={() => setShowCreate(true)} className="btn-primary">
              <UserPlus className="h-4 w-4" /> Create Host Account
            </button>
          }
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">Host</th>
                  <th className="px-6 py-3.5">Institution</th>
                  <th className="px-6 py-3.5">Quizzes</th>
                  <th className="px-6 py-3.5">Attempts</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {hosts.map((h) => (
                  <tr key={h._id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-900">{h.name}</p>
                      <p className="text-xs text-slate-500">{h.email}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{h.institution || '—'}</td>
                    <td className="px-6 py-4 font-bold text-slate-800">{h.quizCount || 0}</td>
                    <td className="px-6 py-4 text-slate-700">{h.totalAttempts || 0}</td>
                    <td className="px-6 py-4">
                      <Badge variant={h.status} className="capitalize">
                        {h.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleToggleStatus(h)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                            h.status === 'active'
                              ? 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          <Power className="h-3.5 w-3.5" />
                          {h.status === 'active' ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          onClick={() => setDeleteTarget(h)}
                          className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                          title="Delete Host"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Host Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl animate-slide-up">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">Create Host Account</h3>
              <button
                onClick={() => setShowCreate(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {formError && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {formError}
              </div>
            )}
            <form onSubmit={handleCreateHost} className="mt-4 space-y-4">
              <div>
                <label className="label-text">Full Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Prof. Jordan Lee"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Email Address *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="host@university.edu"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Temporary Password *</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Min. 6 characters"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Institution</label>
                <input
                  type="text"
                  value={form.institution}
                  onChange={(e) => setForm({ ...form, institution: e.target.value })}
                  placeholder="Department / College"
                  className="input-field"
                />
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={creating} className="btn-primary">
                  {creating ? 'Creating...' : 'Create Host'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Host Account?"
        message={`Deleting "${deleteTarget?.name}" will also remove all quizzes and student attempts created by this host. Continue?`}
        confirmLabel="Delete Host"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
};

export default AdminHostsPage;
