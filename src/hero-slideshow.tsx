import { useEffect, useRef, useState } from 'react';
import { useLanguage } from './i18n';
import { PushStage } from './push-stage';
import { photo } from './rooms';

type Cover = { url: string; altVi: string; altZh: string };

export function HeroSlideshow({ cover, banner = false }: { cover?: Cover; banner?: boolean }) {
  const { t } = useLanguage();
  const slides = [
    { src: cover?.url ?? photo('lobby'), alt: cover ? t(cover.altVi, cover.altZh) : t('Sảnh lễ tân Hoa Phủ', '华府酒店大堂') },
    { src: photo('hero'), alt: t('Mặt tiền khách sạn Hoa Phủ', '华府酒店外观') },
    { src: photo('restaurant'), alt: t('Nhà hàng Hoa Phủ', '华府酒店餐厅') },
  ];
  if (banner) slides.splice(0, slides.length,
    { src: photo('king'), alt: t('Phòng King', '特大床房') },
    { src: photo('suite'), alt: t('Suite Balcony City View', '城景阳台套房') });
  const count = slides.length;
  const [direction, setDirection] = useState(1);
  const [current, setCurrent] = useState(0);
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const region = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    query.addEventListener('change', update);
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: .45 });
    if (region.current) observer.observe(region.current);
    return () => { query.removeEventListener('change', update); observer.disconnect(); };
  }, []);

  useEffect(() => {
    if (reduced || !inView) return;
    const timer = window.setTimeout(() => {
      if (!document.hidden) { setDirection(1); setCurrent(value => (value + 1) % count); }
    }, 5500);
    const resume = () => {
      if (!document.hidden) { setDirection(1); setCurrent(value => (value + 1) % count); }
    };
    document.addEventListener('visibilitychange', resume);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', resume);
    };
  }, [count, current, inView, reduced]);

  function change(delta: number) {
    setDirection(delta);
    setCurrent(value => (value + delta + count) % count);
  }

  return <div ref={region} className="hero-slides"
      onTouchStart={event => { const { clientX, clientY } = event.touches[0]; start.current = { x: clientX, y: clientY }; }}
      onTouchCancel={() => { start.current = null; }}
      onTouchEnd={event => {
        const origin = start.current;
        start.current = null;
        if (!origin) return;
        const touch = event.changedTouches[0];
        const dx = touch.clientX - origin.x;
        if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(touch.clientY - origin.y)) change(dx < 0 ? 1 : -1);
      }}>
      <PushStage index={current} direction={direction} render={index => {
        const facade = index === 1 && !banner;
        return <div className={'hero-photo-frame editorial-photo' + (facade ? ' hero-photo-frame--facade' : '')}>
          <img className="hero-image" src={slides[index].src}
            alt={slides[index].alt} width="1440" height="960" fetchPriority={index === 0 && !banner ? 'high' : 'low'} />
        </div>;
      }} />
      {slides.filter((_, index) => index !== current).map(slide => <img key={slide.src} src={slide.src} alt="" hidden
        loading={inView ? 'eager' : 'lazy'} fetchPriority="low" />)}
    </div>;
}
