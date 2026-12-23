import { Trash2, CheckCircle2, Clock, Award, ChevronUp, ChevronDown } from 'lucide-react';

const optionLabels = ['A', 'B', 'C', 'D'];

const QuestionEditor = ({
  question,
  index,
  total,
  onChange,
  onRemove,
  onMoveUp,
  onMoveDown,
}) => {
  const updateField = (field, value) => {
    onChange(index, { ...question, [field]: value });
  };

  const updateOption = (optIdx, value) => {
    const nextOptions = [...question.options];
    nextOptions[optIdx] = value;
    onChange(index, { ...question, options: nextOptions });
  };

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white">
            {index + 1}
          </span>
          <h4 className="text-sm font-bold text-slate-900">Question {index + 1}</h4>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => onMoveUp(index)}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 disabled:opacity-40"
            title="Move up"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={index === total - 1}
            onClick={() => onMoveDown(index)}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 disabled:opacity-40"
            title="Move down"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onRemove(index)}
            disabled={total <= 1}
            className="ml-1 inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100 disabled:opacity-40"
            title="Delete question"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove
          </button>
        </div>
      </div>

      <div className="mt-4 space-y-4">
        <div>
          <label className="label-text">Question Text *</label>
          <textarea
            rows={2}
            required
            value={question.questionText}
            onChange={(e) => updateField('questionText', e.target.value)}
            placeholder="Enter the multiple-choice question..."
            className="input-field resize-none"
          />
        </div>

        <div>
          <label className="label-text">Answer Options (Select the Correct One) *</label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {optionLabels.map((lbl, optIdx) => {
              const isCorrect = Number(question.correctOptionIndex) === optIdx;
              return (
                <div
                  key={lbl}
                  className={`flex items-center gap-2.5 rounded-xl border p-2 transition ${
                    isCorrect
                      ? 'border-emerald-400 bg-emerald-50/50 ring-2 ring-emerald-500/15'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => updateField('correctOptionIndex', optIdx)}
                    title={`Mark Option ${lbl} as correct`}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold transition ${
                      isCorrect
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-indigo-100 hover:text-indigo-700'
                    }`}
                  >
                    {isCorrect ? <CheckCircle2 className="h-4 w-4" /> : lbl}
                  </button>
                  <input
                    type="text"
                    required
                    value={question.options[optIdx] || ''}
                    onChange={(e) => updateOption(optIdx, e.target.value)}
                    placeholder={`Option ${lbl}`}
                    className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
              );
            })}
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            Click the letter badge (A–D) to designate the correct answer. Currently:{' '}
            <strong className="text-emerald-700">Option {optionLabels[question.correctOptionIndex]}</strong>
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-1">
            <label className="label-text flex items-center gap-1">
              <Award className="h-3.5 w-3.5 text-amber-500" /> Marks *
            </label>
            <input
              type="number"
              min={1}
              max={100}
              required
              value={question.marks}
              onChange={(e) => updateField('marks', Math.max(1, Number(e.target.value) || 1))}
              className="input-field"
            />
          </div>
          <div className="sm:col-span-1">
            <label className="label-text flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-purple-500" /> Live Timer (sec)
            </label>
            <input
              type="number"
              min={5}
              max={180}
              value={question.timeLimit || 20}
              onChange={(e) => updateField('timeLimit', Math.min(180, Math.max(5, Number(e.target.value) || 20)))}
              className="input-field"
            />
          </div>
          <div className="sm:col-span-1">
            <label className="label-text">Explanation (Optional)</label>
            <input
              type="text"
              value={question.explanation || ''}
              onChange={(e) => updateField('explanation', e.target.value)}
              placeholder="Why this answer is correct..."
              className="input-field"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuestionEditor;
