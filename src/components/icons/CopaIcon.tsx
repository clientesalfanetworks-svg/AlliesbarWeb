import * as React from "react";

export interface CopaIconProps extends React.SVGProps<SVGSVGElement> {
  color?: string; // color CSS (ej: "#fff" o "currentColor")
  width?: number | string;
  height?: number | string;
  size?: number | string; // alternativa para setear width y height
}

export default function CopaIcon({
  color,
  width,
  height,
  size,
  className,
  ...svgProps
}: CopaIconProps) {
  const w = size ?? width ?? 32;
  const h = size ?? height ?? 32;

  return (
    <svg
      className={className}
      width={w}
      height={h}
      viewBox="0 0 510.000000 532.000000"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid meet"
      {...svgProps}
    >
      <g
        transform="translate(0.000000,532.000000) scale(0.100000,-0.100000)"
        fill={color ?? "currentColor"}
        stroke="none"
      >
        <path d="M1272 5313 c703 -2 1853 -2 2555 0 703 1 128 2 -1277 2 -1405 0 -1980 -1 -1278 -2z"/>
        <path d="M1312 4028 c-34 -9 -52 -34 -52 -69 0 -30 174 -265 1083 -1462 59 -78 112 -158 117 -177 6 -20 10 -203 10 -438 0 -357 -2 -408 -17 -439 -31 -67 -63 -76 -382 -117 -209 -27 -225 -35 -223 -103 3 -77 -40 -73 719 -73 676 0 704 1 725 34 11 16 10 64 -2 86 -16 30 -40 38 -141 50 -230 27 -374 51 -403 68 -17 10 -41 36 -54 58 -22 39 -22 39 -20 454 3 386 4 417 22 450 10 19 82 118 160 219 78 100 227 296 331 435 105 138 248 328 319 421 72 94 170 224 219 290 49 66 105 140 123 164 39 51 46 107 16 134 -17 16 -121 17 -1271 20 -688 1 -1264 -1 -1279 -5z m2286 -187 c-7 -45 -940 -1148 -984 -1165 -34 -13 -54 -4 -99 46 -70 78 -315 406 -315 422 0 29 51 76 81 76 32 0 61 -22 195 -152 50 -48 99 -88 107 -88 26 0 76 50 229 227 79 92 167 193 196 225 28 32 52 65 52 73 0 24 -35 18 -87 -15 -55 -35 -80 -37 -151 -10 -49 19 -77 20 -525 20 -357 0 -478 3 -497 13 -13 7 -40 33 -60 58 -146 191 -192 253 -196 264 -4 8 4 15 18 18 13 2 477 5 1031 5 978 1 1008 1 1005 -17z"/>
      </g>
    </svg>
  );
}