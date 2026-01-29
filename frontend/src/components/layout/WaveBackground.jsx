export default function WaveBackground() {
  return (
    <div className="absolute inset-x-0 bottom-0 h-[350px] -z-10 overflow-hidden select-none pointer-events-none rounded-none">
      <svg
        className="absolute bottom-0 w-full h-full"
        viewBox="0 0 1440 360"
        preserveAspectRatio="none"
      >
        {/* BACK WAVE */}
        <path
          fill="#BFDBFE"
          fillOpacity="0.85"
          d="
            M0,220
            C300,230 500,260 750,250
            C1000,240 1220,180 1440,120
            L1440,360 L0,360 Z
          "
        />

        {/* FRONT WAVE */}
        <path
          fill="#0193FF"
          d="
            M0,160
            C250,180 480,230 720,260
            C950,290 1200,280 1440,260
            L1440,360 L0,360 Z
          "
        />
      </svg>
    </div>
  );
}
