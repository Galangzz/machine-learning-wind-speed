import type React from 'react';
import {Scene01Hook} from './scenes/Scene01Hook';
import {Scene02Data} from './scenes/Scene02Data';
import {Scene03Leakage} from './scenes/Scene03Leakage';
import {Scene04Models} from './scenes/Scene04Models';
import {Scene05Results} from './scenes/Scene05Results';
import {Scene06Drivers} from './scenes/Scene06Drivers';
import {Scene07Close} from './scenes/Scene07Close';

export type Scene = {
  id: string;
  file: string;
  Component: React.FC;
};

/** Order is the film's order. Durations come from these files at render time. */
export const SCENES: Scene[] = [
  {id: '01', file: 'scene-01.mp3', Component: Scene01Hook},
  {id: '02', file: 'scene-02.mp3', Component: Scene02Data},
  {id: '03', file: 'scene-03.mp3', Component: Scene03Leakage},
  {id: '04', file: 'scene-04.mp3', Component: Scene04Models},
  {id: '05', file: 'scene-05.mp3', Component: Scene05Results},
  {id: '06', file: 'scene-06.mp3', Component: Scene06Drivers},
  {id: '07', file: 'scene-07.mp3', Component: Scene07Close},
];
