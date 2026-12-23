import { Link } from 'react-router-dom';
import { Clock, HelpCircle, Award, ArrowRight, Users, CheckCircle2 } from 'lucide-react';
import Badge from '../common/Badge';

const QuizCard = ({ quiz, actionTo, actionLabel = 'Start Quiz', showCreator = true }) => {
  const linkTarget = actionTo || `/student/quizzes/${quiz._id}`;

  return (
    <div className="card-hover group flex h-full flex-col overflow-hidden p-5">
      <div className="flex items-center justify-between gap-2">
        <Badge variant="indigo">{quiz.subject}</Badge>
        <Badge variant={quiz.difficulty}>{quiz.difficulty}</Badge>
      </div>

      <h3 className="mt-3.5 line-clamp-2 text-base font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">
        {quiz.title}
      </h3>
      <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-500">
        {quiz.description}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-3.5 text-xs font-medium text-slate-500">
        <span className="inline-flex items-center gap-1">
          <HelpCircle className="h-3.5 w-3.5 text-indigo-500" />
          {quiz.questionCount ?? quiz.questions?.length ?? 0} Qs
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3.5 w-3.5 text-purple-500" />
          {quiz.duration} min
        </span>
        <span className="inline-flex items-center gap-1">
          <Award className="h-3.5 w-3.5 text-amber-500" />
          {quiz.totalMarks} marks
        </span>
        {typeof quiz.attemptsCount === 'number' && (
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5 text-emerald-500" />
            {quiz.attemptsCount}
          </span>
        )}
      </div>

      {quiz.myBestPercentage !== null && quiz.myBestPercentage !== undefined && (
        <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Best score: {quiz.myBestPercentage}% ({quiz.myAttemptsCount} attempt{quiz.myAttemptsCount === 1 ? '' : 's'})
        </div>
      )}

      <div className="mt-4 flex items-center justify-between gap-2">
        {showCreator && quiz.createdBy?.name ? (
          <span className="truncate text-xs text-slate-400">By {quiz.createdBy.name}</span>
        ) : (
          <span className="text-xs text-slate-400">{quiz.category}</span>
        )}
        <Link
          to={linkTarget}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-600 hover:text-white"
        >
          {actionLabel}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
};

export default QuizCard;
