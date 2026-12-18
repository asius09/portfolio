import styles from "./Workbench.module.css";

function Interface() {
  return (
    <g transform="translate(58 96) skewY(-10)">
      {[58, 29, 0].map((offset, i) => (
        <g key={i} className={styles.pane}>
          <g transform={`translate(${offset} ${-offset * 0.57})`}>
            <rect
              width="183"
              height="155"
              rx="4"
              stroke="currentColor"
              strokeOpacity={0.24 + i * 0.2}
              fill={i === 2 ? "var(--paper)" : "url(#pane-ink)"}
            />
            <path d="M0 21H183" stroke="currentColor" opacity=".35" />
            {[11, 18, 25].map((x) => (
              <circle key={x} cx={x} cy="11" r="1.6" />
            ))}
          </g>
        </g>
      ))}
      <g className={styles.foreground}>
        <clipPath id="photo-cut">
          <rect x="11" y="32" width="161" height="86" />
        </clipPath>
        <g clipPath="url(#photo-cut)">
          <rect x="11" y="32" width="161" height="86" fill="url(#photo-sky)" />
          <circle
            className={styles.sun}
            cx="123"
            cy="55"
            r="13"
            fill="var(--paper)"
          />
          {Array.from({ length: 40 }, (_, i) => (
            <path
              key={i}
              d={`M10 ${68 + i * 1.6} Q46 ${108 + i * 0.8} 82 ${78 + i * 1.1} T174 ${60 + i * 2.1}`}
              fill="none"
              stroke="currentColor"
              strokeWidth=".75"
            />
          ))}
          <path d="M8 103Q60 64 112 103T178 87V121H8Z" />
        </g>
        <path d="M12 133H82M12 141H54" stroke="currentColor" strokeWidth="2" />
        <rect
          className={styles.submit}
          x="128"
          y="130"
          width="44"
          height="13"
          rx="2"
        />
        <path
          className={styles.cursor}
          d="M155 99l4 20 4-6 7 9 4-3-7-9 8-2Z"
          stroke="var(--paper)"
          strokeWidth="1.6"
        />
      </g>
    </g>
  );
}

function Processor() {
  return (
    <g transform="translate(540 147)">
      {Array.from({ length: 4 }, (_, side) => (
        <g
          key={side}
          transform={`scale(${side % 2 ? 1 : -1} ${side > 1 ? 1 : -1})`}
        >
          {Array.from({ length: 9 }, (_, i) => {
            const x = 12 + 9 * i,
              y = 57 - 5 * i;
            return (
              <g key={i} className={styles.pin}>
                <path
                  d={`M${x} ${y}l24 13h${28 + i * 3}l17 10h${80 - i * 12}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth=".7"
                  opacity=".44"
                />
                <circle
                  cx={x + 149 - i * 9}
                  cy={y + 23}
                  r="2"
                  fill="var(--paper)"
                  stroke="currentColor"
                  strokeWidth=".8"
                />
              </g>
            );
          })}
        </g>
      ))}
      <path
        d="M-106 0 0-59 106 0v12L0 71l-106-59Z"
        stroke="currentColor"
        fill="var(--paper)"
      />
      <path d="M-106 0 0 59 106 0v10L0 69l-106-59Z" />
      <path
        d="M-106 0 0-59 106 0 0 59Z"
        fill="var(--paper)"
        stroke="currentColor"
      />
      {[-1, 1].map((s) => (
        <g key={s} transform={`scale(${s} 1)`}>
          {Array.from({ length: 18 }, (_, i) => (
            <path
              key={i}
              d={`M${7 + i * 5} ${57 - i * 2.78}v8l6 3`}
              fill="none"
              stroke="var(--paper)"
              strokeWidth="1.4"
            />
          ))}
        </g>
      ))}
      <g className={styles.die}>
        <path
          d="M-80 -10 0-55 80-10V1L0 46 -80 1Z"
          stroke="currentColor"
          fill="var(--paper)"
        />
        <path className={styles.core} d="M-80 -10 0-55 80-10 0 35Z" />
        <path
          d="M-63 -10 0-45 63-10 0 25Z"
          stroke="var(--paper)"
          strokeWidth=".6"
          fill="none"
          opacity=".68"
        />
        <g fill="var(--paper)" transform="matrix(1 .55 -1 .55 0 -38)">
          {Array.from({ length: 49 }, (_, i) => (
            <rect
              key={i}
              x={(i % 7) * 8}
              y={Math.floor(i / 7) * 8}
              width={i % 4 ? 2 : 5}
              height={i % 4 ? 2 : 5}
              opacity={i % 3 ? 0.65 : 1}
            />
          ))}
        </g>
      </g>
    </g>
  );
}

export function BenchArtwork() {
  return (
    <svg
      viewBox="0 0 1080 300"
      className={styles.art}
      fill="currentColor"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="pane-ink" x2=".8" y2="1">
          <stop stopColor="currentColor" stopOpacity=".02" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".31" />
        </linearGradient>
        <linearGradient id="photo-sky" x2=".2" y2="1">
          <stop stopColor="currentColor" stopOpacity=".1" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".66" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="currentColor" strokeWidth=".8" opacity=".32">
        {Array.from({ length: 7 }, (_, i) => (
          <path
            key={i}
            d={`M245 ${98 + i * 12}H${323 + i * 4}l32 20H450M630 ${118 + i * 12}H${706 + i * 4}l32 -20H903`}
          />
        ))}
        <path
          strokeDasharray="3 6"
          d="M0 154H1080M180 18V282M540 18V282M900 18V282"
        />
      </g>
      <Interface />
      <Processor />
      <g
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        className={styles.packet}
      >
        <path pathLength="1" d="M212 196H265L305 170H347L381 154H540" />
        <path pathLength="1" d="M540 154H716L748 134H902" />
        <path pathLength="1" d="M902 146H752L720 166H359L327 146H245L212 196" />
      </g>
    </svg>
  );
}
