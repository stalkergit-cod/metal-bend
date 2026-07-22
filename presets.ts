import { BendSegment } from '../types';

export interface Preset {
  id: string;
  name: string;
  icon: string;
  description: string;
  segments: BendSegment[];
}

export const presets: Preset[] = [
  {
    id: 'l-profile',
    name: 'L-профиль (уголок)',
    icon: '∟',
    description: '1 гиб, 2 полки',
    segments: [
      { type: 'flange', length: 50, angle: 0, direction: 'down' },
      { type: 'bend', length: 0, angle: 90, direction: 'down' },
      { type: 'flange', length: 50, angle: 0, direction: 'down' },
    ],
  },
  {
    id: 'z-profile',
    name: 'Z-профиль',
    icon: 'Z',
    description: '2 гиба, 3 полки',
    segments: [
      { type: 'flange', length: 30, angle: 0, direction: 'down' },
      { type: 'bend', length: 0, angle: 90, direction: 'down' },
      { type: 'flange', length: 50, angle: 0, direction: 'down' },
      { type: 'bend', length: 0, angle: 90, direction: 'up' },
      { type: 'flange', length: 30, angle: 0, direction: 'down' },
    ],
  },
  {
    id: 'u-profile',
    name: 'U-профиль (швеллер)',
    icon: 'U',
    description: '2 гиба, 3 полки',
    segments: [
      { type: 'flange', length: 40, angle: 0, direction: 'down' },
      { type: 'bend', length: 0, angle: 90, direction: 'down' },
      { type: 'flange', length: 60, angle: 0, direction: 'down' },
      { type: 'bend', length: 0, angle: 90, direction: 'down' },
      { type: 'flange', length: 40, angle: 0, direction: 'down' },
    ],
  },
  {
    id: 'hat-profile',
    name: 'Шляпный профиль',
    icon: 'Π',
    description: '4 гиба, 5 полок',
    segments: [
      { type: 'flange', length: 20, angle: 0, direction: 'down' },
      { type: 'bend', length: 0, angle: 90, direction: 'up' },
      { type: 'flange', length: 30, angle: 0, direction: 'down' },
      { type: 'bend', length: 0, angle: 90, direction: 'down' },
      { type: 'flange', length: 50, angle: 0, direction: 'down' },
      { type: 'bend', length: 0, angle: 90, direction: 'down' },
      { type: 'flange', length: 30, angle: 0, direction: 'down' },
      { type: 'bend', length: 0, angle: 90, direction: 'up' },
      { type: 'flange', length: 20, angle: 0, direction: 'down' },
    ],
  },
  {
    id: 'acute',
    name: 'Острый угол 45°',
    icon: '∠',
    description: '1 гиб под 45°',
    segments: [
      { type: 'flange', length: 60, angle: 0, direction: 'down' },
      { type: 'bend', length: 0, angle: 45, direction: 'down' },
      { type: 'flange', length: 60, angle: 0, direction: 'down' },
    ],
  },
  {
    id: 'obtuse',
    name: 'Тупой угол 135°',
    icon: '⊿',
    description: '1 гиб под 135°',
    segments: [
      { type: 'flange', length: 60, angle: 0, direction: 'down' },
      { type: 'bend', length: 0, angle: 135, direction: 'down' },
      { type: 'flange', length: 60, angle: 0, direction: 'down' },
    ],
  },
];
