import Image from "next/image";
import { samples } from "../landing-page/samples";
import styles from "./library.module.css";

// Illustrate the two hand tools with the same 21 landmarks as the camera.
function Hand({ letter }: { letter: boolean }) {
  const fingers = letter
    ? [
        [
          [47, 77],
          [56, 71],
          [68, 69],
          [80, 68],
        ],
        [
          [52, 52],
          [54, 40],
          [55, 28],
          [56, 16],
        ],
        [
          [43, 50],
          [43, 42],
          [44, 53],
          [45, 61],
        ],
        [
          [34, 52],
          [34, 45],
          [35, 55],
          [37, 62],
        ],
        [
          [26, 56],
          [26, 51],
          [27, 58],
          [30, 64],
        ],
      ]
    : [
        [
          [49, 78],
          [60, 69],
          [71, 60],
          [81, 56],
        ],
        [
          [55, 54],
          [60, 40],
          [63, 29],
          [66, 18],
        ],
        [
          [45, 50],
          [46, 34],
          [47, 21],
          [48, 10],
        ],
        [
          [35, 52],
          [32, 38],
          [30, 27],
          [28, 17],
        ],
        [
          [26, 57],
          [21, 47],
          [17, 39],
          [14, 32],
        ],
      ];
  const wrist = [38, 90];
  const points = [wrist, ...fingers.flat()];
  return (
    <svg
      viewBox="0 0 100 100"
      className={styles.graph}
      style={{ background: letter ? "#c0a0ff" : "#a5dccc" }}
    >
      <g stroke="#1a1621" strokeWidth="1.1" fill="none" strokeLinejoin="round">
        {fingers.map((f, i) => (
          <polyline key={i} points={f.join(" ")} />
        ))}
        <polyline
          points={[
            wrist,
            fingers[0][0],
            fingers[0][1],
            ...fingers.slice(1).map((f) => f[0]),
            wrist,
          ].join(" ")}
        />
      </g>
      {points.map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="1.8" fill="#19161d" />
      ))}
      {letter && (
        <text x="76" y="33" fontSize="24" fill="#19161d">
          L
        </text>
      )}
    </svg>
  );
}

export default function Preview({ id }: { id: string }) {
  if (id === "sentiment-analysis")
    return (
      <svg className={styles.graph} viewBox="0 0 240 192" aria-hidden="true">
        <rect width="240" height="192" fill="#211d2a" />
        <text x="24" y="66" fill="#c0a0ff" fontSize="35" fontWeight="550">
          Good.
        </text>
        <text x="24" y="110" fill="#f4f4f2" fontSize="35" fontWeight="550">
          <tspan fill="#ffc578">Not </tspan>good.
        </text>
        <rect x="24" y="140" width="125" height="9" rx="3" fill="#ffc578" />
        <rect x="152" y="140" width="64" height="9" rx="3" fill="#c0a0ff" />
      </svg>
    );
  if (id === "text-classifier")
    return (
      <svg className={styles.graph} viewBox="0 0 240 192" aria-hidden="true">
        <rect width="240" height="192" fill="#162424" />
        <g fill="#a8dfd3">
          <rect x="23" y="30" width="168" height="44" rx="10" />
          <rect x="49" y="87" width="168" height="44" rx="10" fill="#c0a0ff" />
        </g>
        <g fill="#151519" fontWeight="550" fontSize="21">
          <text x="38" y="59">Track my order</text>
          <text x="65" y="116">Reset my login</text>
        </g>
        <g fill="#a8dfd3">
          {[30, 46, 62].map(x => <circle key={x} cx={x} cy="154" r="5" />)}
        </g>
      </svg>
    );
  if (id === "sign-language" || id === "gesture-classifier")
    return <Hand letter={id === "sign-language"} />;
  if (id === "digit-recognition")
    return (
      <svg
        viewBox="0 0 100 100"
        className={styles.graph}
        style={{ background: "#1c1923" }}
      >
        <path
          d="M34 25Q57 18 61 24L42 77M30 47L65 43"
          fill="none"
          stroke="#c0a0ff"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  const [tiger, car, peaks] = samples;
  const sample =
    id === "object-detection"
      ? car
      : id === "color-analyzer" || id === "color-detector"
        ? peaks
        : tiger;
  const d = sample.detection;
  return (
    <div className={styles.photo}>
      <Image
        src={"/examples/" + sample.file + ".jpg"}
        alt=""
        fill
        unoptimized
      />
      {id === "edge-detector" && (
        <Image
          src="/examples/tiger.png"
          alt=""
          fill
          unoptimized
          className={styles.edges}
        />
      )}
      {id === "color-analyzer" && (
        <div className={styles.palette}>
          {sample.palette.map((color) => (
            <span key={color} style={{ background: color }} />
          ))}
        </div>
      )}
      {id === "object-detection" && (
        <svg
          viewBox="0 0 480 320"
          preserveAspectRatio="xMidYMid slice"
          className={styles.region}
        >
          <rect
            x="72"
            y="94"
            width="342"
            height="160"
            stroke="#c0ff74"
            strokeWidth="2"
            fill="none"
          />
          <rect x="71" y="69" width="46" height="25" fill="#c0ff74" />
          <text x="82" y="87" fontSize="16" fill="#131313">
            Car
          </text>
        </svg>
      )}
      {id === "color-detector" && (
        <svg
          viewBox="0 0 640 426"
          preserveAspectRatio="xMidYMid slice"
          className={styles.region}
        >
          <rect
            x={d.x}
            y={d.y}
            width={d.w}
            height={d.h}
            fill="none"
            stroke={d.color}
            strokeWidth="4"
          />
        </svg>
      )}
      {id === "image-classifier" && (
        <span className={styles.classification}>Tiger</span>
      )}
    </div>
  );
}
