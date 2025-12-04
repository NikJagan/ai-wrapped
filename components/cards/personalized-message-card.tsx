import { CardBackgroundElements } from "./card-backgrounds";

export function PersonalizedMessageCard({ count = -1 }: { count?: number }) {
  return (
    <div
      className="rounded-2xl shadow-2xl relative overflow-hidden"
      style={{
        width: "400px",
        height: "600px",
        backgroundColor: "#8A3324",
      }}
    >
      {/* Background SVG Icon - Top Left */}
      <div className="absolute top-4 left-6 opacity-25">
        <svg
          width="48"
          height="48"
          viewBox="0 0 20 20"
          fill="#fff"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M13.494 10.188c.356.088.573.45.485.806-.51 2.04-2.512 3.004-3.979 3.004a.665.665 0 1 1 0-1.33c1.033 0 2.365-.703 2.688-1.996a.665.665 0 0 1 .806-.485M8.597 6.325a.665.665 0 0 1 1.14.684L7.994 9.914a.17.17 0 0 0 .145.255h1.028l.134.014a.666.666 0 0 1 0 1.302l-.134.014H8.139a1.498 1.498 0 0 1-1.285-2.27z" />
          <path d="M10 2.085a7.915 7.915 0 1 1 0 15.83 7.915 7.915 0 0 1 0-15.83m0 1.33a6.585 6.585 0 1 0 0 13.17 6.585 6.585 0 0 0 0-13.17" />
        </svg>
      </div>

      <CardBackgroundElements />

      {/* Content Layer */}
      <div className="relative h-full flex flex-col px-8">
        {/* Top - "You Personalized" - Left aligned, stacked */}
        <div className="mt-16">
          <h2 className="font-bbh text-white text-5xl tracking-wide">
            <div>You</div>
            <div className="mt-1">Personalized</div>
          </h2>
        </div>

        {/* Middle - Number and "messages" - Centered */}
        <div className="flex-1 flex flex-col items-center justify-center -mt-8">
          <span className="font-bbh text-white text-[88px] leading-none tracking-tight">
            {count.toLocaleString()}
          </span>
          <p className="font-bbh text-white text-4xl tracking-wide opacity-90 mt-4">
            messages
          </p>
        </div>

        {/* Bottom - Message with subtle underline */}
        <div className="mb-16">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-[2px] w-8 bg-white/35"></div>
            <p className="font-bbh text-white text-sm tracking-wide opacity-80">
              with custom instructions
            </p>
            <div className="h-[2px] flex-1 bg-white/35"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
