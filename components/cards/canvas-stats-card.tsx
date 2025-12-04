import { CardBackgroundElements } from "./card-backgrounds";

export function CanvasStatsCard({
  count = -1,
  editCount = -1,
}: {
  count?: number;
  editCount?: number;
}) {
  return (
    <div
      className="rounded-2xl shadow-2xl relative overflow-hidden"
      style={{
        width: "400px",
        height: "600px",
        backgroundColor: "#363031",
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
          <path d="M12.03 4.113a3.612 3.612 0 0 1 5.108 5.108l-6.292 6.29c-.324.324-.56.561-.791.752l-.235.176q-.308.21-.65.36l-.229.093a4 4 0 0 1-.586.16l-.764.134-2.394.4c-.142.024-.294.05-.423.06-.098.007-.232.01-.378-.026l-.149-.05a1.08 1.08 0 0 1-.521-.474l-.046-.093a1.1 1.1 0 0 1-.075-.527c.01-.129.035-.28.06-.422l.398-2.394c.1-.602.162-.987.295-1.35l.093-.23q.15-.342.36-.65l.176-.235c.19-.232.428-.467.751-.79zm-5.35 7.232c-.35.35-.534.535-.66.688l-.11.147a2.7 2.7 0 0 0-.24.433l-.062.154c-.08.22-.124.462-.232 1.112l-.398 2.394-.001.001h.003l2.393-.399.717-.126a3 3 0 0 0 .394-.105l.154-.063q.228-.1.433-.24l.147-.11c.153-.126.339-.31.688-.66l4.988-4.988-3.227-3.226zm9.517-6.291a2.28 2.28 0 0 0-3.225 0l-.364.362 3.226 3.227.363-.364c.89-.89.89-2.334 0-3.225M4.583 1.783a.3.3 0 0 1 .294.241c.117.585.347 1.092.707 1.48.357.385.859.668 1.549.783a.3.3 0 0 1 0 .592c-.69.115-1.192.398-1.549.783-.315.34-.53.77-.657 1.265l-.05.215a.3.3 0 0 1-.588 0c-.117-.585-.347-1.092-.707-1.48-.357-.384-.859-.668-1.549-.783a.3.3 0 0 1 0-.592c.69-.115 1.192-.398 1.549-.783.36-.388.59-.895.707-1.48l.015-.05a.3.3 0 0 1 .279-.19" />
        </svg>
      </div>

      <CardBackgroundElements />

      {/* Content Layer */}
      <div className="relative h-full flex flex-col px-8">
        {/* Top - "You Generated" - Left aligned, stacked */}
        <div className="mt-16">
          <h2 className="font-bbh text-white text-5xl tracking-wide">
            <div>You</div>
            <div className="ml-2">Generated</div>
          </h2>
        </div>

        {/* Middle - Number and "Canvas Docs" */}
        <div className="flex-1 flex flex-col justify-center -mt-8">
          <div className="flex justify-center">
            <span className="font-bbh text-white text-[88px] leading-none tracking-medium">
              {count.toLocaleString()}
            </span>
          </div>
          <p className="font-bbh text-white text-4xl tracking-wide opacity-90 mt-2 text-center">
            Canvas Docs
          </p>
        </div>

        {/* AND Divider */}
        <div className="flex justify-center mb-6">
          <p className="font-sigmar text-white text-2xl tracking-wide opacity-70">
            AND
          </p>
        </div>

        {/* Bottom - Edit Count Info */}
        <div className="mb-8 space-y-1">
          <p className="font-bbh text-white text-2xl tracking-wide">
            Edited them
          </p>
          <p className="font-bbh text-white text-3xl tracking-wide">
            {editCount.toLocaleString()} times
          </p>
        </div>

        {/* Bottom - Decorative element */}
        <div className="mb-10 flex items-center gap-3">
          <div className="h-[2px] w-12 bg-white/30"></div>
          <p className="font-bbh text-white text-xs tracking-[0.25em] uppercase opacity-80">
            CANMORE
          </p>
          <div className="h-[2px] flex-1 bg-white/30"></div>
        </div>
      </div>
    </div>
  );
}
