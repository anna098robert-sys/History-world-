import React from 'react';
import {S01Hook, S02After, S03Handle, S04Open, S05Room, S06Photo, S07Slam, S08Computer} from './ScenesA';
import {S09Drawers, S10Recorder, S11Countdown, S12Changing, S13Names, S14Silhouette, S15Escape, S16Monday, S17Twist, S18Final} from './ScenesB';

export const SCENES: Record<string, React.FC> = {
  s01_hook: S01Hook,
  s02_after: S02After,
  s03_handle: S03Handle,
  s04_open: S04Open,
  s05_room: S05Room,
  s06_photo: S06Photo,
  s07_slam: S07Slam,
  s08_computer: S08Computer,
  s09_drawers: S09Drawers,
  s10_recorder: S10Recorder,
  s11_countdown: S11Countdown,
  s12_changing: S12Changing,
  s13_names: S13Names,
  s14_silhouette: S14Silhouette,
  s15_escape: S15Escape,
  s16_monday: S16Monday,
  s17_twist: S17Twist,
  s18_final: S18Final,
};
