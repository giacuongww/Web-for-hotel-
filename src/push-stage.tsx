import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

export function PushStage({ index, direction, render, onStep, className = '' }: {
  index: number; direction?: number; render: (index: number) => ReactNode; className?: string; onStep?: (delta: number) => void;
}) {
  const touchStart = useRef<{x:number;y:number} | null>(null);
  const [frame, setFrame] = useState({ index, previous: index, direction: 1 });
  useLayoutEffect(() => {
    if (frame.index !== index) {
      setFrame({ index, previous: frame.index, direction: direction ?? (index > frame.index ? 1 : -1) });
    }
  }, [index, direction, frame.index]);

  return <div className={'push-stage ' + className} data-direction={frame.direction < 0 ? 'back' : 'forward'}
    tabIndex={onStep ? 0 : undefined}
    onKeyDown={event=>{if(onStep&&(event.key==='ArrowLeft'||event.key==='ArrowRight')){event.preventDefault();onStep(event.key==='ArrowLeft'?-1:1);}}}
    onTouchStart={event=>{if(onStep){const touch=event.touches[0];touchStart.current={x:touch.clientX,y:touch.clientY};}}}
    onTouchCancel={()=>{touchStart.current=null;}}
    onTouchEnd={event=>{
      const origin=touchStart.current;touchStart.current=null;if(!origin||!onStep)return;
      const touch=event.changedTouches[0];const dx=touch.clientX-origin.x;
      if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(touch.clientY-origin.y))onStep(dx<0?1:-1);
    }}>
    {frame.previous !== frame.index && <div key={'out-' + frame.previous} className="push-out" aria-hidden inert>{render(frame.previous)}</div>}
    <div key={'in-' + frame.index} className={frame.previous === frame.index ? 'push-static' : 'push-in'}>{render(frame.index)}</div>
  </div>;
}
