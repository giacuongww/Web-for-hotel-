import { useEffect, useEffectEvent, useRef, useState } from 'react';

export function useImageAutoplay(advance: () => void, enabled: boolean) {
  const region = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const step = useEffectEvent(advance);

  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(preference.matches);
    preference.addEventListener('change', update);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.25 });
    if (region.current) observer.observe(region.current);
    return () => {
      observer.disconnect();
      preference.removeEventListener('change', update);
    };
  }, []);

  useEffect(() => {
    if (!enabled || !visible || reduced || paused || hovered || focused) return;
    const timer = window.setInterval(() => { if (!document.hidden) step(); }, 5500);
    return () => window.clearInterval(timer);
  }, [enabled, visible, reduced, paused, hovered, focused]);

  return { region, paused, reduced, setPaused, setHovered, setFocused };
}
