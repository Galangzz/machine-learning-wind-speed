import type React from 'react';
import {Placeholder} from './scenes/Placeholder';

export type Scene = {
  id: string;
  file: string;
  Component: React.FC;
};

const placeholder = (name: string): React.FC => {
  const Component: React.FC = () => <Placeholder name={name} />;
  return Component;
};

/** Order is the film's order. Durations come from these files at render time. */
export const SCENES: Scene[] = [
  {id: '01', file: 'scene-01.mp3', Component: placeholder('Kail')},
  {id: '02', file: 'scene-02.mp3', Component: placeholder('Data dan kontrak t+1')},
  {id: '03', file: 'scene-03.mp3', Component: placeholder('Disiplin kebocoran')},
  {id: '04', file: 'scene-04.mp3', Component: placeholder('Lima peramal')},
  {id: '05', file: 'scene-05.mp3', Component: placeholder('Hasil')},
  {id: '06', file: 'scene-06.mp3', Component: placeholder('Fitur dan pola error')},
  {id: '07', file: 'scene-07.mp3', Component: placeholder('Penutup')},
];
