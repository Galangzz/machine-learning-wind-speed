import type React from 'react';
import {Placeholder} from './scenes/Placeholder';
import {Scene01Hook} from './scenes/Scene01Hook';
import {Scene02Data} from './scenes/Scene02Data';
import {Scene03Leakage} from './scenes/Scene03Leakage';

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
  {id: '01', file: 'scene-01.mp3', Component: Scene01Hook},
  {id: '02', file: 'scene-02.mp3', Component: Scene02Data},
  {id: '03', file: 'scene-03.mp3', Component: Scene03Leakage},
  {id: '04', file: 'scene-04.mp3', Component: placeholder('Lima peramal')},
  {id: '05', file: 'scene-05.mp3', Component: placeholder('Hasil')},
  {id: '06', file: 'scene-06.mp3', Component: placeholder('Fitur dan pola error')},
  {id: '07', file: 'scene-07.mp3', Component: placeholder('Penutup')},
];
