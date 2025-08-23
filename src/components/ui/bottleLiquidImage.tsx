interface Props {
  liquidPercentage: number;
}

const BottleLiquiImage = ({ liquidPercentage }: Props) => {
  return (
    <svg viewBox="0 0 32 32">
      {/* Silueta de la botella (clipPath) */}
      <clipPath id="bottle-clip">
        <path d="M18.615,3.672h-5.173V2.893c0-0.485,0.48-0.878,1.071-0.878h3.031c0.591,0,1.071,0.393,1.071,0.878V3.672z" />
        <path
          d="M19.643,29.985h-7.285c-0.967,0-1.753-0.786-1.753-1.753V15.231c0-1.694,0.824-3.308,2.205-4.316
		c0.205-0.149,0.216-0.404,0.158-0.593c-0.095-0.307-0.143-0.634-0.143-0.97c0-0.998,0.457-1.925,1.235-2.532V3.282
		c0-0.276,0.224-0.5,0.5-0.5h2.976c0.276,0,0.5,0.224,0.5,0.5v3.564c0.753,0.605,1.195,1.523,1.195,2.507
		c0,0.333-0.053,0.663-0.156,0.981c-0.061,0.186-0.053,0.439,0.15,0.588c1.359,1.001,2.17,2.612,2.17,4.309v13.001
		C21.396,29.199,20.609,29.985,19.643,29.985z"
        />
      </clipPath>

      {/* Botella (contorno) */}
      <path
        d="M18.615,3.672h-5.173V2.893c0-0.485,0.48-0.878,1.071-0.878h3.031c0.591,0,1.071,0.393,1.071,0.878V3.672z"
        fill="#e5e7eb"
        stroke="#9ca3af"
      />
      <path
        d="M19.643,29.985h-7.285c-0.967,0-1.753-0.786-1.753-1.753V15.231c0-1.694,0.824-3.308,2.205-4.316
		c0.205-0.149,0.216-0.404,0.158-0.593c-0.095-0.307-0.143-0.634-0.143-0.97c0-0.998,0.457-1.925,1.235-2.532V3.282
		c0-0.276,0.224-0.5,0.5-0.5h2.976c0.276,0,0.5,0.224,0.5,0.5v3.564c0.753,0.605,1.195,1.523,1.195,2.507
		c0,0.333-0.053,0.663-0.156,0.981c-0.061,0.186-0.053,0.439,0.15,0.588c1.359,1.001,2.17,2.612,2.17,4.309v13.001
		C21.396,29.199,20.609,29.985,19.643,29.985z"
        fill="#e5e7eb"
        stroke="#9ca3af"
      />

      {/* Líquido dinámico */}
      <rect
        x="10"
        y={30 - liquidPercentage * 0.23} // 🔹 ajusta proporcionalmente al alto del viewBox (0.23)
        width="12"
        height={liquidPercentage * 0.3}
        fill="url(#liquidGradient)"
        clipPath="url(#bottle-clip)"
      />

      {/* Gradiente del líquido */}
      <defs>
        <linearGradient id="liquidGradient" x1="0" x2="0" y1="1" y2="0">
          <stop offset="0%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
      </defs>
    </svg>
  );
};

export default BottleLiquiImage;
