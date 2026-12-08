"use client";

import Image from "next/image";
import { t, useCurrentInterfaceLanguage } from "@/lib/interface-language";

function MascotOpeningPicture({
  mascot,
}: {
  mascot: "sparky" | "pinky";
}) {
  return (
    <picture className={`sparky-loading-face sparky-loading-face--${mascot}`}>
      <source
        srcSet={`/motion/opening-${mascot}.webp?v=3`}
        type="image/webp"
        media="(prefers-reduced-motion: no-preference)"
      />
      <Image
        className="sparky-loading-sprite"
        src={`/motion/opening-${mascot}-still.webp?v=3`}
        width={240}
        height={240}
        alt=""
        unoptimized
        loading="eager"
        draggable={false}
      />
    </picture>
  );
}

export default function SparkyLoadingMark() {
  useCurrentInterfaceLanguage();
  return (
    <div className="sparky-loading-mark" role="status" aria-live="polite">
      <span className="sr-only">{t("Carregando o Sparky English")}</span>
      <div className="sparky-loading-art" aria-hidden="true">
        <div className="sparky-loading-emblem">
          <span className="sparky-loading-spark sparky-loading-spark--one" />
          <span className="sparky-loading-spark sparky-loading-spark--two" />
          <MascotOpeningPicture mascot="sparky" />
          <MascotOpeningPicture mascot="pinky" />
        </div>
        <span className="sparky-loading-name sparky-loading-name--sparky">Sparky</span>
        <span className="sparky-loading-name sparky-loading-name--pinky">Pinky</span>
        <span className="sparky-loading-subname">ENGLISH</span>
        <span className="sparky-loading-track"><span /></span>
        <span className="sparky-loading-caption">{t("Preparando sua prática…")}</span>
      </div>
    </div>
  );
}
