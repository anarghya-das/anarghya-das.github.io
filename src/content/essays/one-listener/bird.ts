// Used in the browser too, so keep the recording out of this file.
const { cos } = Math;
const f = (v: number) => +v.toFixed(3);

// The swallow from the artwork, one unit long from the center and facing right.
export function swallow(beat: number) {
  const shoulder = 0.77 + 0.19 * cos(beat);
  const tip = 0.82 + 0.34 * cos(beat - 0.53);
  const wing = (side: number) =>
    `M-.24 0Q-.36 ${f(shoulder * 0.53 * side)}-1.02 ${f(tip * side)}Q-.14 ${f(shoulder * 0.86 * side)} .31 ${f(0.065 * side)}Z`;
  return (
    wing(-1) +
    wing(1) +
    "M-.87-.29Q-.53-.12-.24-.09C.05-.17 .34-.17 .48-.1Q.65-.13 .71-.035L.88 0L.66 .045Q.23 .18-.21 .1Q-.52 .1-.93 .32L-.56 .01Z"
  );
}
