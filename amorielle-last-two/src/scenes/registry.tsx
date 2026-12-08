import React from 'react';
import {S01Hook, S02Empty, S03Find, S04Together, S05City, S06Rain} from './ScenesA';
import {S07Roof, S08Secret, S09Twist, S10Stars, S11End, S12Outro} from './ScenesB';

export const SCENES: Record<string, React.FC> = {
  s01_hook: S01Hook,
  s02_empty: S02Empty,
  s03_find: S03Find,
  s04_together: S04Together,
  s05_city: S05City,
  s06_rain: S06Rain,
  s07_roof: S07Roof,
  s08_secret: S08Secret,
  s09_twist: S09Twist,
  s10_stars: S10Stars,
  s11_end: S11End,
  s12_outro: S12Outro,
};
