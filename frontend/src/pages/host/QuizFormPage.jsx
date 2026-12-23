import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Plus, Save, ArrowLeft, AlertCircle } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import QuestionEditor from '../../components/quiz/QuestionEditor';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

const makeEmptyQuestion = () => ({
  questionText: '',
  options: ['', '', '', ''],
  correctOptionIndex: 0,
  explanation: '',
  marks: 2,
  timeLimit: 20,
});

const QuizFormPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subject, setSubject] = useState('Computer Science');
  const [category, setCategory] = useState('Web Development');
  const [difficulty, setDifficulty] = useState('Medium');
  const [duration, setDuration] = useState(10);
  const [attemptLimit, setAttemptLimit] = useState(0);
  const [questions, setQuestions] = useState([makeEmptyQuestion()]);

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    api
      .get(`/quizzes/${id}?mode=edit`)
      .then(({ data }) => {
        const q = data.quiz;
        setTitle(q.title);
        setDescription(q.description);
        setSubject(q.subject);
        setCategory(q.category);
        setDifficulty(q.difficulty);
        setDuration(q.duration);
        setAttemptLimit(q.attemptLimit || 0);
        setQuestions(
          q.questions?.length ? q.questions : [makeEmptyQuestion()]
        );
      })
      .catch((err) => setError(err.friendlyMessage || 'Could not load quiz for editing.'))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const totalMarks = questions.reduce((sum, q) => sum + Number(q.marks || 1), 0);

  const handleQuestionChange = (idx, updated) => {
    setQuestions((prev) => prev.map((q, i) => (i === idx ? updated : q)));
  };

  const handleAddQuestion = () => {
    setQuestions((prev) => [...prev, makeEmptyQuestion()]);
  };

  const handleRemoveQuestion = (idx) => {
    if (questions.length <= 1) return;
    setQuestions((prev) => prev.filter((_, i) => i !== idx));
  };

  const moveQuestion = (idx, delta) => {
    const target = idx + delta;
    if (target < 0 || target >= questions.length) return;
    setQuestions((prev) => {
      const next = [...prev];
      const temp = next[idx];
      next[idx] = next[target];
      next[target] = temp;
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (title.trim().length < 3) return setError('Quiz title must be at least 3 characters.');
    if (description.trim().length < 10) return setError('Description must be at least 10 characters.');

    for (let i = 0; i < questions.length; i += 1) {
      const q = questions[i];
      if (!q.questionText.trim()) return setError(`Question ${i + 1} text is required.`);
      if (q.options.some((o) => !String(o || '').trim())) {
        return setError(`All 4 options must be filled for Question ${i + 1}.`);
      }
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      subject: subject.trim(),
      category: category.trim(),
      difficulty,
      duration: Number(duration),
      attemptLimit: Number(attemptLimit),
      totalMarks,
      questions,
    };

    setSaving(true);
    try {
      if (isEdit) {
        await api.put(`/quizzes/${id}`, payload);
        toast.success('Quiz updated successfully!');
      } else {
        await api.post('/quizzes', payload);
        toast.success('Quiz published successfully!');
      }
      navigate('/host/quizzes');
    } catch (err) {
      setError(err.friendlyMessage || 'Could not save quiz.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title={isEdit ? 'Edit Quiz' : 'Create New Quiz'}
      subtitle="Configure quiz settings and dynamically build multiple-choice questions."
    >
      <Link
        to="/host/quizzes"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to My Quizzes
      </Link>

      {loading ? (
        <LoadingSpinner label="Loading quiz editor..." />
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Quiz Metadata Card */}
          <div className="card p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <h3 className="text-base font-bold text-slate-900">Quiz Details</h3>
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                {questions.length} Question{questions.length === 1 ? '' : 's'} · {totalMarks} Total Marks
              </span>
            </div>

            <div>
              <label className="label-text">Quiz Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Operating Systems Midterm Practice"
                className="input-field"
              />
            </div>

            <div>
              <label className="label-text">Description *</label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Briefly describe what topics this quiz covers..."
                className="input-field resize-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="label-text">Subject *</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g., Computer Science"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Category *</label>
                <input
                  type="text"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g., Databases"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Difficulty *</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="input-field"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
              <div>
                <label className="label-text">Duration (Minutes) *</label>
                <input
                  type="number"
                  min={1}
                  max={240}
                  required
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="input-field"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Participation / Attempt Limit</label>
                <select
                  value={attemptLimit}
                  onChange={(e) => setAttemptLimit(Number(e.target.value))}
                  className="input-field"
                >
                  <option value={0}>Unlimited Attempts</option>
                  <option value={1}>One Attempt Only</option>
                  <option value={2}>Maximum Two Attempts</option>
                </select>
              </div>
              <div>
                <label className="label-text">Computed Total Marks</label>
                <input type="text" disabled value={`${totalMarks} marks`} className="input-field font-bold" />
              </div>
            </div>
          </div>

          {/* Dynamic Questions */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                Questions ({questions.length})
              </h3>
              <button type="button" onClick={handleAddQuestion} className="btn-secondary">
                <Plus className="h-4 w-4" /> Add Question
              </button>
            </div>

            {questions.map((q, idx) => (
              <QuestionEditor
                key={q._id || idx}
                question={q}
                index={idx}
                total={questions.length}
                onChange={handleQuestionChange}
                onRemove={handleRemoveQuestion}
                onMoveUp={(i) => moveQuestion(i, -1)}
                onMoveDown={(i) => moveQuestion(i, 1)}
              />
            ))}

            <button
              type="button"
              onClick={handleAddQuestion}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 py-4 text-sm font-bold text-indigo-700 transition hover:border-indigo-400 hover:bg-indigo-50"
            >
              <Plus className="h-4 w-4" /> Add Another Question
            </button>
          </div>

          {/* Sticky Submit Bar */}
          <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 px-5 py-4 shadow-xl backdrop-blur-md">
            <div className="text-sm text-slate-600">
              <strong className="text-slate-900">{questions.length}</strong> question
              {questions.length === 1 ? '' : 's'} ·{' '}
              <strong className="text-indigo-700">{totalMarks} total marks</strong>
            </div>
            <div className="flex items-center gap-2.5">
              <Link to="/host/quizzes" className="btn-secondary">
                Cancel
              </Link>
              <button type="submit" disabled={saving} className="btn-primary">
                <Save className="h-4 w-4" />
                {saving ? 'Saving Quiz...' : isEdit ? 'Update Quiz' : 'Publish Quiz'}
              </button>
            </div>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
};

export default QuizFormPage;
