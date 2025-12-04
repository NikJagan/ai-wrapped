import { CardBackgroundElements } from "./card-backgrounds";

export function VoiceMessageCard({
  count = -1,
  replyCount = -1,
}: {
  count?: number;
  replyCount?: number;
}) {
  return (
    <div
      className="rounded-2xl shadow-2xl relative overflow-hidden"
      style={{
        width: "400px",
        height: "600px",
        backgroundColor: "#ff751f",
      }}
    >
      {/* Background SVG Icon - Top Left */}
      <div className="absolute top-4 left-6 opacity-30">
        <svg
          width="48"
          height="48"
          viewBox="0 0 20 20"
          fill="#fff"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M7.167 15.416V4.583a.75.75 0 0 1 1.5 0v10.833a.75.75 0 0 1-1.5 0m4.166-2.5V7.083a.75.75 0 0 1 1.5 0v5.833a.75.75 0 0 1-1.5 0M3 11.25v-2.5a.75.75 0 0 1 1.5 0v2.5a.75.75 0 0 1-1.5 0m12.5 0v-2.5a.75.75 0 0 1 1.5 0v2.5a.75.75 0 0 1-1.5 0" />
        </svg>
      </div>

      {/* UserSound Icon - Middle Right */}
      <div className="absolute right-14 top-1/2 -translate-y-1/2 opacity-20">
        <svg
          width="100"
          height="100"
          viewBox="0 0 20 20"
          fill="#fff"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M3.378 9.602c.367.02.65.333.63.7a6.82 6.82 0 0 0 2.413 5.578l.324.257.1.091a.666.666 0 0 1-.782 1.043l-.115-.069-.386-.307a8.15 8.15 0 0 1-2.882-6.664.665.665 0 0 1 .698-.629m3.329.175c.367.02.648.332.63.699a3.5 3.5 0 0 0 1.237 2.858l.165.132.1.09a.666.666 0 0 1-.781 1.045l-.116-.07-.228-.181a4.83 4.83 0 0 1-1.706-3.944.665.665 0 0 1 .7-.629m5.697-6.869a.666.666 0 0 1 1.15.613l-.052.124-2.68 5.026a.168.168 0 0 0 .15.247h1.11c.367 0 .665.298.665.665v1.667c0 1.013.822 1.835 1.835 1.835h2.083l.135.014a.665.665 0 0 1 0 1.302l-.135.014h-2.083a3.165 3.165 0 0 1-3.165-3.165v-1.002h-.446A1.5 1.5 0 0 1 9.65 8.045l2.68-5.025z" />
        </svg>
      </div>

      <CardBackgroundElements />

      {/* Content Layer */}
      <div className="relative h-full flex flex-col px-8">
        {/* Top - "You Spoke" - Left aligned, stacked */}
        <div className="mt-16">
          <h2 className="font-bbh text-white text-5xl tracking-wide">
            <div>You</div>
            <div className="ml-2">Spoke</div>
          </h2>
        </div>

        {/* Middle - Number (centered) and "times" (left aligned) */}
        <div className="flex-1 flex flex-col justify-center -mt-8">
          <div className="flex justify-center">
            <span className="font-bbh text-white text-[88px] leading-none tracking-medium">
              {count.toLocaleString()}
            </span>
          </div>
          <p className="font-bbh text-white text-4xl tracking-wide opacity-90 mt-2">
            times
          </p>
        </div>

        {/* Bottom - Reply Count Info */}
        <div className="mb-8 space-y-1">
          <p className="font-bbh text-white text-2xl tracking-wide">
            ChatGPT spoke back
          </p>
          <p className="font-bbh text-white text-3xl tracking-wide">
            {replyCount.toLocaleString()} times
          </p>
        </div>

        {/* Bottom - Decorative element */}
        <div className="mb-10 flex items-center gap-3">
          <div className="h-[2px] w-12 bg-white/30"></div>
          <p className="font-bbh text-white text-xs tracking-[0.25em] uppercase opacity-80">
            Voice Mode
          </p>
          <div className="h-[2px] flex-1 bg-white/30"></div>
        </div>
      </div>
    </div>
  );
}
