// SVG artwork exported from the Figma file.
import Svg, { Circle, ClipPath, Defs, G, Path, Rect } from 'react-native-svg';

export function BackIcon() {
  return (
    <Svg width={6} height={12} viewBox="0 0 6 12" fill="none">
      <Path d="M5.2 10.5 0.8 6l4.4-4.5" stroke="#141414" strokeWidth={1.35} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function CompassIcon() {
  return (
    <Svg width={10} height={10} viewBox="0 0 10 10" fill="none">
      <Path d="M.53 9.28 3.03 3.03 9.28.53 6.78 6.78Z" stroke="#7A0019" strokeWidth={1.0625} strokeLinejoin="round" />
    </Svg>
  );
}

export function AvatarIcon() {
  return (
    <Svg width={44} height={50} viewBox="0 0 44 50" fill="#7A0019">
      <Circle cx={22} cy={14} r={14} />
      <Path d="M0 45.42v-2.17C0 35.82 8.99 30.24 22 30.24s22 5.58 22 13.01v2.17c0 2.48-1.86 4.34-4.34 4.34H4.34C1.86 49.76 0 47.9 0 45.42Z" />
    </Svg>
  );
}

export function PlusIcon() {
  return (
    <Svg width={13} height={14} viewBox="0 0 13 14">
      <Path d="M7 2.19a.875.875 0 0 0-1.75 0v3.94H1.31a.875.875 0 0 0 0 1.75h3.94v3.93a.875.875 0 0 0 1.75 0V7.88h3.94a.875.875 0 0 0 0-1.75H7Z" fill="#FFFFFF" />
    </Svg>
  );
}

export function CheckIcon() {
  return (
    <Svg width={11} height={12} viewBox="0 0 11 12">
      <Path d="M10.28 2.47a.75.75 0 0 1 0 1.06l-6 6a.75.75 0 0 1-1.06 0l-3-3a.75.75 0 0 1 1.06-1.06l2.47 2.47 5.47-5.47a.75.75 0 0 1 1.06 0Z" fill="#FFFFFF" />
    </Svg>
  );
}

export function CloseIcon() {
  return (
    <Svg width={22} height={22} viewBox="0 0 22 22" fill="none">
      <Path d="M6 6l10 10M16 6 6 16" stroke="#141414" strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function SparkleIcon() {
  return (
    <Svg width={12} height={12} viewBox="0 0 12 12">
      <Path d="M6 1.2 7.2 4.8 10.8 6 7.2 7.2 6 10.8 4.8 7.2 1.2 6l3.6-1.2Z" fill="#7A0019" />
    </Svg>
  );
}

export function VerifiedIcon() {
  return (
    <Svg width={22} height={22} viewBox="0 0 22 22" fill="none">
      <Path d="M11 .8 13.8 3l3.5.2 1.1 3.3L21 8.9l-.9 3.4.3 3.5-3.1 1.6-2 3-3.4-.5L8.6 21l-2.4-2.6-3.3-1.1-.2-3.5L.6 11l1.6-3.1-.1-3.4 3.3-1.2L7.6.6Z" fill="#1768D0" />
      <Path d="m7 11 2.4 2.4 5.2-5.2" stroke="#FFFFFF" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function PortraitArt() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 390 528" preserveAspectRatio="xMidYMid slice" fill="none">
      <G stroke="#FFFFFF">
        <Circle cx={195} cy={258} r={185} strokeOpacity={0.35} />
        <Circle cx={195} cy={258} r={160} strokeOpacity={0.42} />
        <Circle cx={195} cy={258} r={136} strokeOpacity={0.62} />
      </G>
      <Circle cx={195} cy={258} r={110} fill="#FFFFFF" fillOpacity={0.27} />
      <Circle cx={195} cy={258} r={88} fill="#FFFFFF" fillOpacity={0.14} />
      <G fill="#9D5268" fillOpacity={0.6}>
        <Path d="M124 310v-7c0-24 29-42 71-42s71 18 71 42v7c0 8-6 14-14 14H138c-8 0-14-6-14-14Z" />
        <Circle cx={195} cy={221} r={33} />
      </G>
      <G fill="#FFFFFF" opacity={0.8}>
        <Circle cx={75} cy={169} r={4} />
        <Circle cx={314} cy={340} r={5} />
      </G>
      <Path d="M324 179v18m-9-9h18M52 331v14m-7-7h14" stroke="#FFFFFF" strokeOpacity={0.8} strokeWidth={1.5} strokeLinecap="round" />
    </Svg>
  );
}

// Clip rectangles reproduce the frame bounds used in Figma.
const heroClips = [
  ['ring', 168, 58, 132, 132],
  ['disc', 190, 80, 88, 88],
  ['orbit', 100, 43, 155, 148],
];

export function HeroArt() {
  return (
    <Svg width={350} height={400} viewBox="0 0 350 400" fill="none">
      <Defs>
        {heroClips.map(([id, x, y, width, height]) => (
          <ClipPath id={id} key={id}>
            <Rect x={x} y={y} width={width} height={height} />
          </ClipPath>
        ))}
      </Defs>
      <G clipPath="url(#ring)">
        <Circle cx={255.34} cy={124} r={65.5} stroke="#FFFFFF" />
      </G>
      <G clipPath="url(#disc)">
        <Circle cx={244.38} cy={124} r={43.5} fill="#FFFFFF" fillOpacity={0.075} stroke="#FFFFFF" strokeOpacity={0.075} />
      </G>
      <G clipPath="url(#orbit)">
        <Path
          d="M104.7 184.7C118 188.7 130 189.8 143 189.4C204 186 256 140 256.6 89C257 62 241 43.5 218 43.7C190 44 160 66 160 98"
          stroke="#FFFFFF"
          strokeWidth={1.47}
          strokeLinecap="round"
          strokeDasharray="5 5"
        />
      </G>
      <G fill="#FFE9EC">
        <Circle cx={165} cy={105} r={5} />
        <Circle cx={123} cy={187} r={3} />
        <Circle cx={226} cy={159} r={16} />
      </G>
      <Path d="m220.74 163.99 3.5-8.75 8.75-3.5-3.5 8.75Z" stroke="#7A0019" strokeWidth={1.49} strokeLinejoin="round" />
      <Path d="M239.4 24.74v15.82m-7.91-7.91h15.82m23.73 157.23v9.88m-4.94-4.94h9.88" stroke="#FFE9EC" strokeWidth={1.48} strokeLinecap="round" />
    </Svg>
  );
}
