import { useState, useEffect, useCallback } from 'react';
import { Search, SlidersHorizontal, BookOpen } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import QuizCard from '../../components/quiz/QuizCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { useDebounce } from '../../hooks/useDebounce';
import api from '../../services/api';

const StudentQuizzesPage = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [filters, setFilters] = useState({ subjects: [], categories: [] });
  const [search, setSearch] = useState('');
  const [subject, setSubject] = useState('All');
  const [category, setCategory] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [loading, setLoading] = useState(true);

  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    api.get('/quizzes/filters').then(({ data }) => setFilters(data)).catch(() => {});
  }, []);

  const fetchQuizzes = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: 30 };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (subject !== 'All') params.subject = subject;
      if (category !== 'All') params.category = category;
      if (difficulty !== 'All') params.difficulty = difficulty;
      const { data } = await api.get('/quizzes', { params });
      setQuizzes(data.quizzes || []);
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
    <DashboardLayout
      title="Browse Quizzes"
      subtitle="Search by title or filter by subject, category, and difficulty."
    >
      <div className="mb-6 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search quizzes by title..."
            className="input-field pl-10"
          />
        </div>
        <div className="md:col-span-2">
          <select value={subject} onChange={(e) => setSubject(e.target.value)} className="input-field">
            <option value="All">All Subjects</option>
            {filters.subjects.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-field">
            <option value="All">All Categories</option>
            {filters.categories.map((c) => (
              <option key={c} value={c}>{c}</option>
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

      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-slate-600">
          <strong className="text-slate-900">{quizzes.length}</strong> quizzes available
        </p>
        {(search || subject !== 'All' || category !== 'All' || difficulty !== 'All') && (
          <button
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" /> Reset Filters
          </button>
        )}
      </div>

      {loading ? (
        <LoadingSpinner label="Searching quizzes..." />
      ) : quizzes.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No matching quizzes"
          description="Try another search query or reset your filters."
          action={<button onClick={resetFilters} className="btn-secondary">Reset Filters</button>}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {quizzes.map((q) => (
            <QuizCard key={q._id} quiz={q} />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default StudentQuizzesPage;
