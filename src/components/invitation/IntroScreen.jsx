import { Heart } from "lucide-react";
import { Image } from "@/components/ui/image";
import { InkButton, SoftLabel } from "@/components/invitation/parts";

export function IntroScreen({ invitation, theme, onStart }) {
  return (
    <div className="mx-auto w-full max-w-2xl px-5 pb-16 pt-12 sm:px-8 sm:pt-16">
      <SoftLabel theme={theme}>{invitation.subtitle || "приглашение"}</SoftLabel>

      {invitation.cover_image_url ? (
        <div className="mt-6 overflow-hidden rounded-[26px]" style={{ border: `1px solid ${theme.accent}18` }}>
          <Image
            src={invitation.cover_image_url}
            alt=""
            fittingType="fill"
            className="aspect-[16/10] w-full"
          />
        </div>
      ) : null}

      <h1
        className="mt-6 font-display text-[1.95rem] font-light leading-[1.1] sm:mt-7 sm:text-[3.2rem]"
        style={{ color: theme.accent }}
      >
        {invitation.title}
      </h1>

      {invitation.intro_text ? (
        <p className="mt-5 whitespace-pre-line text-[14px] leading-relaxed" style={{ color: `${theme.text}b3` }}>
          {invitation.intro_text}
        </p>
      ) : null}

      <div className="mt-8 flex items-center gap-3">
        <span className="h-px w-10" style={{ backgroundColor: `${theme.accent}33` }} />
        <Heart className="h-3 w-3" style={{ color: theme.accent }} />
        <span className="h-px flex-1" style={{ backgroundColor: `${theme.accent}1a` }} />
      </div>

      <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div>
          {invitation.sender_name ? (
            <p className="font-display text-lg" style={{ color: theme.accent }}>
              {invitation.sender_name}
            </p>
          ) : null}
          {invitation.sender_signature ? (
            <p className="mt-1 text-[12px] italic" style={{ color: `${theme.text}80` }}>
              {invitation.sender_signature}
            </p>
          ) : null}
        </div>
        <InkButton theme={theme} onClick={onStart} className="w-full sm:w-auto">
          {invitation.button_labels.start}
        </InkButton>
      </div>
    </div>
  );
}