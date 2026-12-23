import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Edit3, Trash2, BarChart2, BookOpen, Radio } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import ConfirmModal from '../../components/common/ConfirmModal';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

const HostQuizzesPage = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const toast = useToast();

  const loadQuizzes = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/quizzes/my-quizzes');
      setQuizzes(data.quizzes || []);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to load quizzes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuizzes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/quizzes/${deleteTarget._id}`);
      setQuizzes((prev) => prev.filter((q) => q._id !== deleteTarget._id));
      toast.success('Quiz deleted successfully.');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not delete quiz.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout
      title="My Quizzes"
      subtitle="Edit questions, review student results, or launch live sessions."
      actions={
        <Link to="/host/quizzes/new" className="btn-primary py-2 text-xs sm:text-sm">
          <PlusCircle className="h-4 w-4" /> New Quiz
        </Link>
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading your quizzes..." />
      ) : quizzes.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No quizzes created yet"
          description="Create your first MCQ quiz to share with students or run live competitions."
          action={
            <Link to="/host/quizzes/new" className="btn-primary">
              <PlusCircle className="h-4 w-4" /> Create First Quiz
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {quizzes.map((quiz) => (
            <div key={quiz._id} className="card flex h-full flex-col p-5">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="indigo">{quiz.subject}</Badge>
                <Badge variant={quiz.difficulty}>{quiz.difficulty}</Badge>
              </div>
              <h3 className="mt-3 text-base font-bold text-slate-900 line-clamp-2">{quiz.title}</h3>
              <p className="mt-1 text-xs text-slate-500 line-clamp-2 flex-1">{quiz.description}</p>

              <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center text-xs">
                <div>
                  <p className="font-extrabold text-slate-900">{quiz.questionCount}</p>
                  <p className="text-slate-500">Qs</p>
                </div>
                <div>
                  <p className="font-extrabold text-slate-900">{quiz.totalAttempts || 0}</p>
                  <p className="text-slate-500">Attempts</p>
                </div>
                <div>
                  <p className="font-extrabold text-indigo-700">{quiz.averageScore || 0}%</p>
                  <p className="text-slate-500">Avg</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5">
                <Link
                  to={`/host/quizzes/${quiz._id}/results`}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                >
                  <BarChart2 className="h-3.5 w-3.5" /> Results
                </Link>
                <Link
                  to={`/host/live?quizId=${quiz._id}`}
                  className="inline-flex items-center justify-center gap-1 rounded-xl bg-purple-50 px-3 py-2 text-xs font-bold text-purple-700 hover:bg-purple-100"
                  title="Host Live"
                >
                  <Radio className="h-3.5 w-3.5" /> Live
                </Link>
                <Link
                  to={`/host/quizzes/${quiz._id}/edit`}
                  className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                  title="Edit Quiz"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </Link>
                <button
                  onClick={() => setDeleteTarget(quiz)}
                  className="rounded-xl border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                  title="Delete Quiz"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Quiz?"
        message={`Deleting "${deleteTarget?.title}" will permanently remove the quiz and all associated student attempts. This action cannot be undone.`}
        confirmLabel="Delete Quiz"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
};

export default HostQuizzesPage;
