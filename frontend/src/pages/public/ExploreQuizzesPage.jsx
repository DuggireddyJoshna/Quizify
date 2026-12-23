import { useState, useEffect, useCallback } from 'react';
import { Search, SlidersHorizontal, BookOpen } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import QuizCard from '../../components/quiz/QuizCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { useDebounce } from '../../hooks/useDebounce';
import api from '../../services/api';

const ExploreQuizzesPage = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [filters, setFilters] = useState({ subjects: [], categories: [] });
  const [search, setSearch] = useState('');
  const [subject, setSubject] = useState('All');
  const [category, setCategory] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    api
      .get('/quizzes/filters')
      .then(({ data }) => setFilters(data))
      .catch(() => {});
  }, []);

  const fetchQuizzes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { limit: 24 };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (subject !== 'All') params.subject = subject;
      if (category !== 'All') params.category = category;
      if (difficulty !== 'All') params.difficulty = difficulty;
      const { data } = await api.get('/quizzes', { params });
      setQuizzes(data.quizzes || []);
    } catch (err) {
      setError(err.friendlyMessage || 'Could not load quizzes.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, subject, category, difficulty]);

  useEffect(() => {
    fetchQuizzes();
  }, [fetchQuizzes]);

  const resetFilters = () => {
    setSearch('');
    setSubject('All');
    setCategory('All');
    setDifficulty('All');
  };

  return (
    <PublicLayout>
      <section className="hero-gradient border-b border-indigo-100/70 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Explore Quizzes
            </h1>
            <p className="mt-2.5 text-base text-slate-600">
              Browse curated assessments across subjects, categories, and difficulty levels.
            </p>
          </div>

          {/* Search & Filters */}
          <div className="mt-8 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft md:grid-cols-12">
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search quizzes by title, topic..."
                className="input-field pl-10"
              />
            </div>
            <div className="md:col-span-2">
              <select value={subject} onChange={(e) => setSubject(e.target.value)} className="input-field">
                <option value="All">All Subjects</option>
                {filters.subjects.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-3">
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-field">
                <option value="All">All Categories</option>
                {filters.categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="input-field">
                <option value="All">All Levels</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <p className="text-sm font-medium text-slate-600">
            Showing <strong className="text-slate-900">{quizzes.length}</strong> quiz
            {quizzes.length === 1 ? '' : 'zes'}
          </p>
          {(search || subject !== 'All' || category !== 'All' || difficulty !== 'All') && (
            <button
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Clear Filters
            </button>
          )}
        </div>

        {loading ? (
          <LoadingSpinner label="Loading quizzes..." />
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm font-medium text-rose-700">
            {error}
          </div>
        ) : quizzes.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No quizzes found"
            description="Try adjusting your search keywords or clearing your active filters."
            action={
              <button onClick={resetFilters} className="btn-secondary">
                Reset Filters
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {quizzes.map((quiz) => (
              <QuizCard key={quiz._id} quiz={quiz} actionTo={`/student/quizzes/${quiz._id}`} />
            ))}
          </div>
        )}
      </section>
    </PublicLayout>
  );
};

export default ExploreQuizzesPage;
