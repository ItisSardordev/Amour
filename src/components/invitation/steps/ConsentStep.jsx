import { useState } from "react";
import { Heart, RotateCcw } from "lucide-react";
import { GhostButton, InkButton } from "@/components/invitation/parts";

export function ConsentStep({ theme, labels, onYes }) {
  const [declined, setDeclined] = useState(false);

  if (declined) {
    return (
      <div
        className="rounded-3xl border px-6 py-10 text-center"
        style={{ backgroundColor: theme.surface, borderColor: `${theme.accent}1f` }}
      >
        <Heart className="mx-auto h-6 w-6" style={{ color: `${theme.accent}66` }} />
        <p className="mt-4 font-display text-2xl" style={{ color: theme.accent }}>
          Я оставлю это письмо здесь
        </p>
        <p className="mx-auto mt-2 max-w-xs text-[13px] leading-relaxed" style={{ color: `${theme.text}99` }}>
          Без спешки. Оно никуда не денется, и ссылка останется той же.
        </p>
        <GhostButton theme={theme} onClick={() => setDeclined(false)} className="mt-6">
          <RotateCcw className="h-3.5 w-3.5" /> Вернуться к вопросу
        </GhostButton>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <InkButton theme={theme} onClick={onYes} className="w-full py-4 text-[14px]">
        {labels.yes}
      </InkButton>
      <GhostButton theme={theme} onClick={() => setDeclined(true)} className="w-full py-4 text-[14px]">
        {labels.no}
      </GhostButton>
    </div>
  );
}