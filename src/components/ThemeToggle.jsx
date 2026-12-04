import { useState } from 'react';
import { MoonIcon, SunIcon } from './Icons.jsx';

/* index.html sets data-theme before the first paint; this flips and remembers it. */
export default function ThemeToggle() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light');
  const next = theme === 'dark' ? 'light' : 'dark';

  const toggle = () => {
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      // storage blocked: the choice just lasts until reload
    }
    setTheme(next);
  };

  return (
    <button
      type="button"
      className="icon-button theme"
      onClick={toggle}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
    >
      {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}
