export function QuestionsStep({ theme, questions, answers, onChange }) {
  return (
    <div className="space-y-6">
      {questions.map((question) => {
        const value = answers[question.id] || "";
        const hasOptions = question.type !== "text" && (question.options || []).length > 0;
        return (
          <div key={question.id}>
            <p className="font-display text-lg leading-snug" style={{ color: theme.accent }}>
              {question.text}
              {question.required ? <span style={{ color: `${theme.accent}80` }}> *</span> : null}
            </p>
            {hasOptions ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {question.options.map((option) => {
                  const selected = value === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => onChange(question.id, selected ? "" : option)}
                      className="min-h-[42px] rounded-full border px-4 py-2.5 text-[13px] transition-all duration-300"
                      style={
                        selected
                          ? { backgroundColor: theme.accent, borderColor: theme.accent, color: theme.background }
                          : { backgroundColor: "transparent", borderColor: `${theme.accent}33`, color: `${theme.text}cc` }
                      }
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            ) : null}
            {question.type !== "choice" ? (
              <textarea
                rows={2}
                value={value}
                onChange={(event) => onChange(question.id, event.target.value)}
                placeholder="Своими словами"
                className="mt-3 w-full resize-none rounded-2xl border px-4 py-3 text-base leading-relaxed outline-none placeholder:opacity-40 sm:text-[13px]"
                style={{
                  backgroundColor: theme.surface,
                  borderColor: `${theme.accent}1f`,
                  color: theme.text,
                }}
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}