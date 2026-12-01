import {AbsoluteFill} from 'remotion';

const SCENE_NAMES = [
  'Kail',
  'Data dan kontrak t+1',
  'Disiplin kebocoran',
  'Lima peramal',
  'Hasil',
  'Fitur dan pola error',
  'Penutup',
];

export const Video: React.FC = () => (
  <AbsoluteFill style={{background: '#F6F3EC', color: '#16181D', padding: 96}}>
    {SCENE_NAMES.map((name, index) => (
      <div key={name} style={{fontSize: 40}}>
        {index + 1}. {name}
      </div>
    ))}
  </AbsoluteFill>
);
