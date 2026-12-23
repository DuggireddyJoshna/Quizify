import { useEffect, useState } from 'react';
import { Trash2, BookOpen, BarChart2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import ConfirmModal from '../../components/common/ConfirmModal';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

const AdminQuizzesPage = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const toast = useToast();

  useEffect(() => {
    api
      .get('/admin/quizzes')
      .then(({ data }) => setQuizzes(data.quizzes || []))
      .catch((err) => toast.error(err.friendlyMessage || 'Could not load quizzes.'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/quizzes/${deleteTarget._id}`);
      setQuizzes((prev) => prev.filter((q) => q._id !== deleteTarget._id));
      setDeleteTarget(null);
      toast.success('Quiz removed.');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not delete quiz.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout
      title="All Platform Quizzes"
      subtitle="Monitor quizzes created by all educators across Quizify."
    >
      {loading ? (
        <LoadingSpinner />
      ) : quizzes.length === 0 ? (
        <EmptyState icon={BookOpen} title="No quizzes on platform yet" description="Quizzes created by hosts will appear here." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">Quiz</th>
                  <th className="px-6 py-3.5">Creator</th>
                  <th className="px-6 py-3.5">Subject</th>
                  <th className="px-6 py-3.5">Level</th>
                  <th className="px-6 py-3.5">Qs</th>
                  <th className="px-6 py-3.5">Attempts</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {quizzes.map((q) => (
                  <tr key={q._id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-4 font-semibold text-slate-900">{q.title}</td>
                    <td className="px-6 py-4 text-xs text-slate-600">{q.createdBy?.name || 'Unknown'}</td>
                    <td className="px-6 py-4"><Badge variant="indigo">{q.subject}</Badge></td>
                    <td className="px-6 py-4"><Badge variant={q.difficulty}>{q.difficulty}</Badge></td>
                    <td className="px-6 py-4 font-medium">{q.questionCount}</td>
                    <td className="px-6 py-4 font-bold text-indigo-700">{q.attemptsCount || 0}</td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <Link
                          to={`/host/quizzes/${q._id}/results`}
                          className="rounded-lg bg-indigo-50 px-2.5 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 inline-flex items-center gap-1"
                        >
                          <BarChart2 className="h-3.5 w-3.5" /> Results
                        </Link>
                        <button
                          onClick={() => setDeleteTarget(q)}
                          className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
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

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Quiz?"
        message={`Permanently delete "${deleteTarget?.title}" and all its student attempts?`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
};

export default AdminQuizzesPage;
