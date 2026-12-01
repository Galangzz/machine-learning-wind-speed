import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

export const useEnter = (enterAt: number, distance = 18): React.CSSProperties => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: frame - enterAt, fps, config: {damping: 200}});
  const opacity = interpolate(frame, [enterAt, enterAt + 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return {opacity, transform: `translateY(${(1 - p) * distance}px)`} as React.CSSProperties;
};

export const useProgress = (enterAt: number, duration = 18): number => {
  const frame = useCurrentFrame();
  return interpolate(frame, [enterAt, enterAt + duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
};
