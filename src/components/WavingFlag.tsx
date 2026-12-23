import { useState } from "react";
import { type Flag, flagImage } from "../lib/data";

const strips = 60;

export function WavingFlag({ flag }: { flag: Flag }) {
  const [ratio, setRatio] = useState(1.5);
  const src = flagImage(flag.code);
  return (
    <div className="flex h-72 items-center justify-center overflow-hidden rounded-2xl bg-sky px-6 sm:h-112 [--flag-height:13rem] sm:[--flag-height:21rem]">
      <div
        role="img"
        aria-label={`Flag of ${flag.name}`}
        className="flex drop-shadow-[0_6px_10px_rgb(20_33_61/.25)]"
        style={{ aspectRatio: ratio, width: `min(100%, calc(${ratio} * var(--flag-height)))` }}
      >
        <img
          src={src}
          alt=""
          hidden
          onLoad={({ currentTarget: image }) => setRatio(image.naturalWidth / image.naturalHeight)}
        />
        {Array.from({ length: strips }, (_, i) => (
          <span
            key={i}
            className="wave-strip -mr-px h-full flex-1"
            style={{
              backgroundImage: `url(${src})`,
              backgroundSize: `${strips * 100}% 100%`,
              backgroundPosition: `${(i / (strips - 1)) * 100}% 0`,
              animationDelay: `${i * 0.045 - 4}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
