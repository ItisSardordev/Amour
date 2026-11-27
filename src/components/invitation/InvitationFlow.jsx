import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Loader2 } from "lucide-react";
import { submitInvitationResponse } from "@/lib/server-fns";
import { activeSteps, formatDateRu, friendlyError } from "@/lib/invitationDefaults";
import { EnvelopeOpen } from "@/components/invitation/EnvelopeOpen";
import { IntroScreen } from "@/components/invitation/IntroScreen";
import { StepShell } from "@/components/invitation/StepShell";
import { Petals } from "@/components/invitation/Petals";
import { ThanksScreen } from "@/components/invitation/ThanksScreen";
import { GhostButton, InkButton } from "@/components/invitation/parts";
import { ConsentStep } from "@/components/invitation/steps/ConsentStep";
import { DateStep } from "@/components/invitation/steps/DateStep";
import { TimeStep } from "@/components/invitation/steps/TimeStep";
import { PlaceStep } from "@/components/invitation/steps/PlaceStep";
import { QuestionsStep } from "@/components/invitation/steps/QuestionsStep";
import { ReviewStep } from "@/components/invitation/steps/ReviewStep";

const TRANSITION = { duration: 0.5, ease: [0.16, 1, 0.3, 1] };

export function InvitationFlow({ invitation }) {
  const theme = invitation.theme;
  const labels = invitation.button_labels;
  const questions = (invitation.questions || []).filter((question) => question.enabled !== false);

  const [stage, setStage] = useState("envelope");
  const [index, setIndex] = useState(0);
  const [consent, setConsent] = useState(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [place, setPlace] = useState("");
  const [customPlace, setCustomPlace] = useState("");
  const [answers, setAnswers] = useState({});
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const steps = activeSteps(invitation).filter((step) => {
    if (step.key === "date") return (invitation.available_dates || []).length > 0;
    if (step.key === "time") return (invitation.time_slots || []).length > 0;
    if (step.key === "questions") return questions.length > 0;
    return true;
  });

  const total = steps.length + 1;
  const isReview = index >= steps.length;
  const currentStep = steps[index];
  const chosenPlaceName = (invitation.places || []).find((item) => item.id === place)?.name || "";
  const questionsOk = questions.every((question) => !question.required || (answers[question.id] || "").trim().length > 0);

  function canAdvance() {
    if (isReview) return true;
    switch (currentStep?.key) {
      case "date":
        return Boolean(date);
      case "time":
        return Boolean(time);
      case "place":
        return Boolean(place) || customPlace.trim().length > 0;
      case "questions":
        return questionsOk;
      default:
        return true;
    }
  }

  function next() {
    if (canAdvance()) setIndex((value) => Math.min(value + 1, steps.length));
  }

  function back() {
    setIndex((value) => Math.max(value - 1, 0));
  }

  function editStep(key) {
    const target = steps.findIndex((step) => step.key === key);
    if (target >= 0) setIndex(target);
  }

  const reviewRows = [];
  if (steps.some((step) => step.key === "consent")) {
    reviewRows.push({ key: "consent", label: "Согласие", value: consent ? "Да" : "—" });
  }
  if (date) reviewRows.push({ key: "date", label: "День", value: formatDateRu(date) });
  if (time) reviewRows.push({ key: "time", label: "Время", value: time });
  if (chosenPlaceName || customPlace.trim()) {
    reviewRows.push({ key: "place", label: "Место", value: chosenPlaceName || customPlace.trim() });
  }
  questions.forEach((question) => {
    const value = (answers[question.id] || "").trim();
    if (value) reviewRows.push({ key: "questions", label: question.text, value });
  });

  async function submit() {
    setSending(true);
    setError("");
    try {
      await submitInvitationResponse({
        data: {
          slug: invitation.slug,
          consent: consent !== false,
          date,
          time,
          place: chosenPlaceName,
          custom_place: customPlace.trim(),
          answers: questions
            .filter((question) => (answers[question.id] || "").trim())
            .map((question) => ({
              question_id: question.id,
              question_text: question.text,
              answer: (answers[question.id] || "").trim(),
            })),
        },
      });
      setSubmitted(true);
    } catch (err) {
      setError(friendlyError(err, "Не удалось отправить ответ. Попробуйте ещё раз."));
    } finally {
      setSending(false);
    }
  }

  function renderStep() {
    if (isReview) {
      return <ReviewStep theme={theme} rows={reviewRows} onEdit={editStep} />;
    }
    switch (currentStep?.key) {
      case "consent":
        return (
          <ConsentStep
            theme={theme}
            labels={labels}
            onYes={() => {
              setConsent(true);
              setIndex((value) => value + 1);
            }}
          />
        );
      case "date":
        return <DateStep theme={theme} dates={invitation.available_dates} value={date} onChange={setDate} />;
      case "time":
        return <TimeStep theme={theme} slots={invitation.time_slots} value={time} onChange={setTime} />;
      case "place":
        return (
          <PlaceStep
            theme={theme}
            places={invitation.places || []}
            value={place}
            customPlace={customPlace}
            onChange={setPlace}
            onCustomChange={setCustomPlace}
          />
        );
      case "questions":
        return (
          <QuestionsStep
            theme={theme}
            questions={questions}
            answers={answers}
            onChange={(id, value) => setAnswers((current) => ({ ...current, [id]: value }))}
          />
        );
      default:
        return null;
    }
  }

  return (
    <div className="relative min-h-[100svh]" style={{ backgroundColor: theme.background, color: theme.text }}>
      <Petals color={theme.accent} />
      <div className="relative">
        <AnimatePresence mode="wait" initial={false}>
          {submitted ? (
            <motion.div
              key="thanks"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={TRANSITION}
            >
              <ThanksScreen
                theme={theme}
                invitation={invitation}
                summary={{
                  date: date ? formatDateRu(date) : "",
                  time,
                  place: chosenPlaceName || customPlace.trim(),
                }}
              />
            </motion.div>
          ) : stage === "envelope" ? (
            <motion.div
              key="envelope"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={TRANSITION}
            >
              <EnvelopeOpen invitation={invitation} theme={theme} onOpen={() => setStage("intro")} />
            </motion.div>
          ) : stage === "intro" ? (
            <motion.div
              key="intro"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={TRANSITION}
            >
              <IntroScreen invitation={invitation} theme={theme} onStart={() => setStage("steps")} />
            </motion.div>
          ) : (
            <motion.div
              key={`step-${index}`}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={TRANSITION}
            >
              <StepShell
                theme={theme}
                title={isReview ? invitation.review_title || "Всё верно?" : currentStep?.title}
                text={isReview ? invitation.review_text : currentStep?.text}
                current={index + 1}
                total={total}
              >
                {renderStep()}

                <div className="mt-8 flex flex-col-reverse gap-3 sm:mt-9 sm:flex-row sm:items-center sm:justify-between">
                  {index > 0 ? (
                    <GhostButton theme={theme} onClick={back} className="w-full sm:w-auto">
                      <ArrowLeft className="h-3.5 w-3.5" /> {labels.back}
                    </GhostButton>
                  ) : (
                    <span className="hidden sm:block" />
                  )}
                  {isReview ? (
                    <InkButton theme={theme} onClick={submit} disabled={sending} className="w-full sm:w-auto">
                      {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                      {sending ? "Отправляем…" : labels.submit}
                    </InkButton>
                  ) : currentStep?.key === "consent" ? null : (
                    <InkButton theme={theme} onClick={next} disabled={!canAdvance()} className="w-full sm:w-auto">
                      {labels.next}
                    </InkButton>
                  )}
                </div>

                {error ? (
                  <p className="mt-5 text-center text-[12px]" style={{ color: "#b3261e" }}>
                    {error}
                  </p>
                ) : null}
              </StepShell>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}