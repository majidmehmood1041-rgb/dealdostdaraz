import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { onImgError } from '../utils/format.js';

export default function HeroSlider({ slides = [] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;

  const go = useCallback((i) => setIndex(((i % count) + count) % count), [count]);
  const next = useCallback(() => go(index + 1), [go, index]);
  const prev = () => go(index - 1);

  useEffect(() => {
    if (paused || count < 2) return undefined;
    const t = setInterval(next, 4500);
    return () => clearInterval(t);
  }, [next, paused, count]);

  if (!count) return <div className="hero-slider hero-empty" />;

  return (
    <section
      className="hero-slider"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      <div className="hero-track" style={{ transform: `translateX(-${index * 100}%)` }}>
        {slides.map((s, i) => {
          const isExternal = /^https?:/.test(s.link || '');
          const inner = (
            <>
              <img src={s.image} alt={s.title || `Slide ${i + 1}`} onError={onImgError} loading={i === 0 ? 'eager' : 'lazy'} />
              {(s.title || s.subtitle) && (
                <div className="hero-caption">
                  {s.title && <h2>{s.title}</h2>}
                  {s.subtitle && <p>{s.subtitle}</p>}
                  {s.buttonText && <span className="btn btn-primary">{s.buttonText}</span>}
                </div>
              )}
            </>
          );
          return (
            <div className="hero-slide" key={s._id || i} aria-hidden={i !== index}>
              {isExternal ? <a href={s.link} target="_blank" rel="noopener noreferrer">{inner}</a>
                : <Link to={s.link || '/products'} tabIndex={i === index ? 0 : -1}>{inner}</Link>}
            </div>
          );
        })}
      </div>
      <button type="button" className="hero-arrow left" onClick={prev} aria-label="Previous slide"><FaChevronLeft /></button>
      <button type="button" className="hero-arrow right" onClick={next} aria-label="Next slide"><FaChevronRight /></button>
      <div className="hero-dots">
        {slides.map((s, i) => (
          <button
            type="button"
            key={s._id || i}
            className={i === index ? 'active' : ''}
            onClick={() => go(i)}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
