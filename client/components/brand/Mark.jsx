import { MARK_PATHS, MARK_PATHS_SMALL, MARK_VIEWBOX } from './markPaths';

/** The master monogram. Uses the simplified cut below 24 px. Never mirrored for RTL. */
export default function Mark({ size = 28, className = '', color = 'currentColor', title }) {
  const paths = size < 24 ? MARK_PATHS_SMALL : MARK_PATHS;
  return (
    <svg viewBox={MARK_VIEWBOX} height={size} width={size * (632 / 620)} className={className} fill={color} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      {paths.map((d) => <path key={d} d={d} />)}
    </svg>
  );
}
