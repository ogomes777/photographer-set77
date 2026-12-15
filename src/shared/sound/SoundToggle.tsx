/**
 * Sound switch (fixed, bottom left). Off by default. A remembered "on" is not restored by itself: browsers only
 * start audio from a gesture, so the switch then offers "Ligar som" again until clicked.
 */
import { useEffect, useState } from 'react';
import { useChaptersCopy } from '../../features/intro/useChaptersCopy.ts';
import { onSoundChange, setSound, soundOn } from './cues.ts';

export function SoundToggle() {
  const t = useChaptersCopy().sound;
  const [on, setOn] = useState(soundOn());
  useEffect(() => onSoundChange(setOn), []);
  return (
    <button
      type="button"
      className="sound-toggle"
      aria-pressed={on}
      aria-label={t.label}
      data-testid="sound-toggle"
      onClick={() => { void setSound(!on); }}
    >
      <span className="sound-toggle__bars" aria-hidden="true" data-on={on ? '' : undefined}><i /><i /><i /><i /></span>
      <span aria-hidden="true">{on ? t.on : t.off}</span>
    </button>
  );
}
