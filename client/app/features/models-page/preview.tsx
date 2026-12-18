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
  if (id === "algorithm-comparison")
    return (
      <svg className={styles.graph} viewBox="0 0 240 192" aria-hidden="true">
        <rect width="240" height="192" fill="#14161a" />
        {[0, 1].map(i => (
          <g key={i} transform={`translate(${10 + 114 * i} 27)`}>
            <rect width="106" height="138" rx="6" fill="#1b4041" />
            <path fill="#493864" d={i ? "M20 34H90V98H20Z" : "M12 59Q32 12 74 40T75 106Q17 121 12 59Z"} />
            {[[36, 55], [63, 44], [68, 78], [42, 87]].map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r="5" fill="#c7a5ff" />
            ))}
            {[[12, 16], [78, 23], [88, 107], [28, 113]].map(([x, y]) => (
              <rect key={x} x={x} y={y} width="9" height="9" fill="#56dec6" />
            ))}
            <path d="M18 62l8 8-8 8-8-8Z" fill="var(--accent)" stroke="#171721" strokeWidth="2" />
          </g>
        ))}
      </svg>
    );
  if (id === "linear-regression")
    return (
      <svg className={styles.graph} viewBox="0 0 240 192" aria-hidden="true">
        <rect width="240" height="192" fill="#172425" />
        <path d="M22 22V171H220" stroke="#628784" strokeWidth="2" fill="none" />
        <path d="M24 153L216 33" stroke="#87decd" strokeWidth="4" />
        {[[42, 113], [63, 148], [85, 100], [110, 120], [125, 59], [146, 92], [169, 34], [195, 68]].map(([x,y]) => (
          <g key={x}>
            <line x1={x} y1={y} x2={x} y2={168 - x * 0.625} stroke="#e1d3ff" strokeWidth="2" strokeDasharray="3 2" />
            <circle cx={x} cy={y} r="7" fill="#c0a0ff" />
          </g>
        ))}
      </svg>
    );
  if (id === "gradient-descent")
    return (
      <svg className={styles.graph} viewBox="0 0 240 192" aria-hidden="true">
        <rect width="240" height="192" fill="#231d34" />
        <g transform="translate(120 96) rotate(-25)" fill="none" stroke="#ab88f3">
          {[1, 2, 3, 4, 5, 6, 7].map(i => (
            <ellipse key={i} rx={i * 26} ry={i * 14} opacity={1 - i * 0.085} strokeWidth="2" />
          ))}
        </g>
        <path d="M36 41L177 87 84 86 140 94 109 94 120 96" strokeWidth="3" stroke="#ffc578" fill="none" />
        {[[36,41],[177,87],[84,86],[140,94],[109,94],[120,96]].map(([x,y]) => (
          <circle key={x} cx={x} cy={y} r="5" fill="#ffc578" />
        ))}
      </svg>
    );
  if (id === "knn")
    return (
      <svg className={styles.graph} viewBox="0 0 240 192" aria-hidden="true">
        <rect width="240" height="192" fill="#192334" />
        <circle cx="120" cy="96" r="65" fill="#27334b" stroke="#92bdfa" strokeDasharray="5 5" strokeWidth="2" />
        {[[65,86],[154,68],[97,140],[90,59],[167,129],[40,150],[54,31],[160,165],[209,83],[190,29]].map(([x,y],i) => (
          <g key={x}>
            {i < 5 && <path d={`M120 96L${x} ${y}`} stroke="#b9c1cf" strokeWidth="2" />}
            {x < 120 ? <circle cx={x} cy={y} r="8" fill="#c0a0ff" /> :
              <rect x={x-7} y={y-7} width="14" height="14" fill="#ffc578" />}
          </g>
        ))}
        <path d="M120 84L132 96 120 108 108 96Z" fill="white" />
      </svg>
    );
  if (id === "k-means")
    return (
      <svg className={styles.graph} viewBox="0 0 240 192" aria-hidden="true">
        <rect width="240" height="192" fill="#201e2c" />
        {["#99e1d3", "#ffc578", "#c0a0ff"].map((fill,i) => (
          <g key={fill} transform={["translate(65 58)", "translate(181 74) rotate(32)", "translate(104 139) rotate(-25)"][i]}>
            {[[-28,15],[-13,-20],[2,29],[29,-7],[14,-31],[-36,-6],[31,24]].map(([x,y]) => (
              <g key={x}>
                <line x2={x} y2={y} stroke={fill} strokeWidth="1.6" opacity=".55" />
                <circle cx={x} cy={y} r="5.5" fill={fill} />
              </g>
            ))}
            <path d="M-8 -8L8 8M-8 8L8 -8" stroke="white" strokeWidth="4" />
          </g>
        ))}
      </svg>
    );
  if (id === "random-forest")
    return (
      <svg className={styles.graph} viewBox="0 0 240 192" aria-hidden="true">
        <rect width="240" height="192" fill="#18282a" />
        {[49, 120, 191].map((x,i) => (
          <g key={x} transform={`translate(${x} 36)`}>
            <path d="M0 0V18H-19V40M0 18H19V40M0 48V72" stroke="#a8bfbd" strokeWidth="3" fill="none" />
            <circle r="10" fill="#f2efe7" />
            <circle cx="-19" cy="40" r="8" fill="#86dbca" />
            <circle cx="19" cy="40" r="8" fill="#c0a0ff" />
            <rect x="-19" y="70" width="38" height="17" rx="4" fill={i === 1 ? "#c0a0ff" : "#86dbca"} />
          </g>
        ))}
        <path d="M45 151H141" stroke="#86dbca" strokeWidth="12" />
        <path d="M147 151H195" stroke="#c0a0ff" strokeWidth="12" />
      </svg>
    );
  if (id === "network-playground")
    return (
      <svg className={styles.graph} viewBox="0 0 240 192" aria-hidden="true">
        <rect width="240" height="192" fill="#30271e" />
        <path d="M0 45Q60 -2 126 43T240 40V144Q192 191 126 150T0 152Z" fill="#362957" />
        <g stroke="#ebd7ff" strokeWidth="1.5" fill="none" strokeDasharray="4 4">
          <path d="M0 45Q60 -2 126 43T240 40M0 152Q60 109 126 150T240 144" />
        </g>
        {[42, 81, 120, 159, 198].map((x, i) => {
          const y = [80, 78, 98, 112, 105][i];
          return (
            <g key={x} fill="#ffc578">
              <circle cx={x} cy={y} r="8" fill="#c0a0ff" />
              <circle cx={x - 14} cy={y + 19} r="6" fill="#c0a0ff" />
              <rect x={x - 8} y={y + (i < 3 ? 67 : -84)} width="14" height="14" rx="2" />
            </g>
          );
        })}
      </svg>
    );
  if (id === "audio-classifier")
    return (
      <svg className={styles.graph} viewBox="0 0 240 192" aria-hidden="true">
        <rect width="240" height="192" fill="#192626" />
        {[8, 21, 37, 23, 58, 34, 72, 51, 32, 43, 17, 8, 14, 39, 60, 24, 33, 22, 8].map((h, i) => (
          <rect key={i} x={18 + 11 * i} y={96 - h} width="6" height={h * 2} rx="3"
            fill={i < 11 ? "#95e2cf" : "#c0a0ff"} />
        ))}
      </svg>
    );
  if (id === "decision-tree")
    return (
      <svg className={styles.graph} viewBox="0 0 240 192" aria-hidden="true">
        <rect width="240" height="192" fill="#221f2c" />
        <path d="M120 38V62H60V94M60 94V126H29V155M60 126H91V155M180 94V126H149V155"
          fill="none" stroke="#8f86a8" strokeWidth="3" />
        <path d="M120 38V62H180V126H211V155" fill="none" stroke="#ffc578" strokeWidth="4" />
        {[120, 60, 180, 29, 91, 149, 211].map((x, i) => (
          <rect key={x} x={x - 20} y={i === 0 ? 22 : i < 3 ? 79 : 142} width="40" height="26" rx="6"
            fill={[0, 2, 6].includes(i) ? "#ffc578" : "#c0a0ff"} />
        ))}
      </svg>
    );
  if (id === "embedding-explorer")
    return (
      <svg className={styles.graph} viewBox="0 0 240 192" aria-hidden="true">
        <rect width="240" height="192" fill="#171d29" />
        {["#c0a0ff", "#8bbfff", "#80d6bf"].map((fill, i) => (
          <g key={fill} fill={fill} transform={["translate(53 60)", "translate(180 70)", "translate(104 141)"][i]}>
            {[[5, 8], [-21, 17], [-11, -10], [15, -17], [30, 5], [0, 28]].map(([x,y]) => (
              <circle key={x} cx={x} cy={y} r="6" />
            ))}
          </g>
        ))}
        <path d="M58 68L93 55" stroke="#fff" strokeDasharray="3 3" />
        <path d="M106 41 120 55 106 69 92 55Z" fill="none" stroke="#ffc578" strokeWidth="3" />
      </svg>
    );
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
