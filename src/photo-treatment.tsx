type Props = {
  src: string;
  alt: string;
  caption?: string;
  variant?: 'caption' | 'pair' | 'glass';
  companion?: { src: string; alt: string };
  eager?: boolean;
};

export function PhotoTreatment({ src, alt, caption, variant = 'caption', companion, eager = false }: Props) {
  const style = variant === 'pair' && !companion ? 'caption' : variant;
  const loading = eager ? 'eager' : 'lazy';
  return <span className={'photo-treatment editorial-photo photo-treatment--' + style}>
    {style === 'glass' && <img className="photo-treatment-back" src={src} alt="" loading={loading} aria-hidden="true" />}
    <img className="photo-treatment-main" src={src} alt={alt} loading={loading} width="720" height="480" />
    {style === 'pair' && companion && <img className="photo-treatment-extra" src={companion.src} alt={companion.alt} loading={loading} width="480" height="480" />}
    {caption && <span className="editorial-photo-title" aria-hidden="true">{caption}</span>}
  </span>;
}
