'use client';
// Port of the original inline <script> (menu, testimonials slider, counters, accordion, hero swiper, call modal).
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Swiper from 'swiper';
import { Autoplay, EffectFade, Pagination } from 'swiper/modules';
import 'swiper/css/bundle';

export default function SiteScripts() {
  const pathname = usePathname();

  useEffect(() => {
    const ac = new AbortController();
    const on = (el, ev, fn) => el?.addEventListener(ev, fn, { signal: ac.signal });
    const $ = (id) => document.getElementById(id);

    // Mobile menu
    const menu = $('mobile-menu');
    on($('mobile-menu-button'), 'click', () => menu.classList.toggle('hidden'));
    menu?.querySelectorAll('a').forEach((a) => on(a, 'click', () => menu.classList.add('hidden')));

    // Testimonials slider
    const wrap = $('slider-wrapper');
    if (wrap) {
      let idx = 0;
      const total = wrap.querySelectorAll('.slider-slide').length || 1;
      const update = () => (wrap.style.transform = `translateX(${idx * 100}%)`);
      on($('next-slide'), 'click', () => { idx = (idx - 1 + total) % total; update(); });
      on($('prev-slide'), 'click', () => { idx = (idx + 1) % total; update(); });
    }

    // Counters
    const stats = $('stats-bar');
    let observer;
    if (stats) {
      const animate = (el) => {
        const target = +el.getAttribute('data-target');
        const prefix = el.getAttribute('data-prefix') || '';
        const suffix = el.getAttribute('data-suffix') || '';
        let start = null;
        const step = (t) => {
          if (!start) start = t;
          const p = Math.min((t - start) / 2000, 1);
          el.innerText = prefix + (p < 1 ? Math.floor(p * target) : target).toLocaleString('ar-EG') + suffix;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      };
      observer = new IntersectionObserver((entries, obs) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            document.querySelectorAll('.counter-stat').forEach(animate);
            obs.unobserve(e.target);
          }
        });
      }, { threshold: 0.5 });
      observer.observe(stats);
    }

    // FAQ accordion
    const buttons = document.querySelectorAll('.accordion-button');
    const toggle = (btn) => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      buttons.forEach((b) => b.setAttribute('aria-expanded', 'false'));
      if (!open) btn.setAttribute('aria-expanded', 'true');
    };
    buttons.forEach((b) => {
      on(b, 'click', () => toggle(b));
      on(b, 'keydown', (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), toggle(b)));
    });

    // Hero swiper
    let swiper;
    if (document.querySelector('.hero-swiper-container')) {
      swiper = new Swiper('.hero-swiper-container', {
        modules: [Autoplay, EffectFade, Pagination],
        loop: true,
        effect: 'fade',
        fadeEffect: { crossFade: true },
        autoplay: { delay: 4000, disableOnInteraction: false },
        pagination: { el: '.swiper-pagination', clickable: true },
      });
    }

    // Call confirmation modal
    const modal = $('call-modal');
    const confirm = $('confirm-call');
    const close = () => modal.classList.add('hidden');
    document.querySelectorAll('a[data-phone]').forEach((a) =>
      on(a, 'click', (e) => {
        e.preventDefault();
        const phone = a.getAttribute('data-phone')?.trim();
        if (!phone || !modal) return;
        confirm.setAttribute('href', `tel:${phone}`);
        modal.classList.remove('hidden');
      }),
    );
    on($('close-modal'), 'click', close);
    on($('close-modal-x'), 'click', close);
    on(modal, 'click', (e) => e.target === modal && close());

    return () => {
      ac.abort();
      observer?.disconnect();
      swiper?.destroy();
    };
  }, [pathname]);

  return null;
}
