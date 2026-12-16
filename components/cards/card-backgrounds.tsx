export function CardWrappedText() {
  return (
    <div
      className="absolute h-full flex items-center justify-center"
      style={{
        writingMode: "vertical-rl",
        transform: "rotate(180deg)",
        right: "-6%",
        top: "-50px",
      }}
    >
      <span
        className="text-white font-bold text-[110px] leading-none tracking-tight"
        style={{
          opacity: 0.4,
        }}
      >
        Wrapped
      </span>
    </div>
  );
}

export function Card2025Text() {
  return (
    <div
      className="absolute left-0 right-0 flex justify-center overflow-hidden"
      style={{ bottom: "-60px" }}
    >
      <span
        className="font-bungee text-[150px] leading-none tracking-wider opacity-50"
        style={{
          background: "linear-gradient(135deg, #ffffff 0%, #a8e6cf 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
          textShadow: "none",
        }}
      >
        {WRAPPED_YEAR}
      </span>
    </div>
  );
}

export function CardBackgroundElements() {
  return (
    <>
      <CardWrappedText />
      <Card2025Text />
    </>
  );
}import { WRAPPED_YEAR } from "@/lib/config";

