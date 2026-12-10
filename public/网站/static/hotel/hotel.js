document.querySelectorAll('[data-gallery]').forEach(gallery => {
  const slides = Array.from(gallery.querySelectorAll('figure'));
  const controls = gallery.querySelector('.photo-controls');
  if (slides.length < 2) { controls.hidden = true; return; }
  let current = 0;
  function show(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.hidden = i !== current;
      slide.classList.toggle('current', i === current);
    });
  }
  controls.addEventListener('click', event => {
    const button = event.target.closest('button[data-step]');
    if (button) show(current + Number(button.dataset.step));
  });
  show(0);
});
document.addEventListener('click', event => {
  document.querySelectorAll('.dropdown[open]').forEach(menu => {
    if (!menu.contains(event.target)) menu.open = false;
  });
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  document.querySelectorAll('.dropdown[open]').forEach(menu => {
    menu.open = false;
    menu.querySelector('summary').focus();
  });
});

const siteHeader = document.querySelector('.site-head');
if (siteHeader) {
  const updateHeader = () => siteHeader.classList.toggle('is-scrolled', window.scrollY > 32);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });
}

const motionPreference = window.matchMedia('(prefers-reduced-motion: no-preference)');
if (motionPreference.matches && 'IntersectionObserver' in window) {
  const reveal = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('enter-on-scroll');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0, rootMargin: '0px 0px -42px 0px' });
  const sections = document.querySelectorAll('main > section:not(.hero), main > .cards, main > .info-grid, main .guide-photo:has([loading="lazy"])');
  sections.forEach(section => {
    if (section.getBoundingClientRect().top > window.innerHeight) reveal.observe(section);
  });
}

const supportWidget = document.querySelector('.support-widget');
if (supportWidget) {
  const trigger = supportWidget.querySelector('summary');
  const closeSupport = () => {
    supportWidget.open = false;
    trigger.focus();
  };
  supportWidget.querySelector('.support-close').addEventListener('click', closeSupport);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && supportWidget.open) closeSupport();
  });
  document.addEventListener('click', event => {
    if (supportWidget.open && !supportWidget.contains(event.target)) supportWidget.open = false;
  });
}

const contactForm = document.querySelector('[data-contact-form]');
if (contactForm) {
  const submit = contactForm.querySelector('button[type="submit"]');
  const status = contactForm.querySelector('[role="status"]');
  submit.disabled = false;

  contactForm.addEventListener('submit', async event => {
    event.preventDefault();
    const settings = window.hotelContactSettings;
    if (location.protocol === 'file:' || !settings?.supabaseUrl || !settings.publishableKey) {
      status.textContent = contactForm.dataset.unavailable;
      return;
    }
    const fields = new FormData(contactForm);
    submit.disabled = true;
    status.textContent = '';
    try {
      const endpoint = new URL('/rest/v1/rpc/submit_contact_request', settings.supabaseUrl);
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: settings.publishableKey },
        body: JSON.stringify({
          p_name: fields.get('name').trim(),
          p_phone: fields.get('phone').trim(),
          p_email: fields.get('email').trim(),
          p_message: contactForm.dataset.greeting
        })
      });
      if (!response.ok) throw new Error('Contact request failed');
      contactForm.reset();
      status.textContent = contactForm.dataset.success;
    } catch {
      status.textContent = contactForm.dataset.failed;
    } finally {
      submit.disabled = false;
    }
  });
}

const mobileMenu = document.querySelector('.mobile-menu-toggle');
if (mobileMenu) {
  const navigation = document.getElementById(mobileMenu.getAttribute('aria-controls'));
  const mobileViewport = window.matchMedia('(max-width: 760px)');
  const setExpanded = expanded => mobileMenu.setAttribute('aria-expanded', String(expanded));
  const isExpanded = () => mobileMenu.getAttribute('aria-expanded') === 'true';

  mobileMenu.closest('.site-head').classList.add('menu-ready');
  mobileMenu.addEventListener('click', () => setExpanded(!isExpanded()));
  navigation.addEventListener('click', event => {
    if (event.target.closest('a') && isExpanded()) setExpanded(false);
  });
  document.addEventListener('click', event => {
    if (isExpanded() && !mobileMenu.contains(event.target) && !navigation.contains(event.target)) setExpanded(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isExpanded()) {
      setExpanded(false);
      mobileMenu.focus();
    }
  });
  mobileViewport.addEventListener('change', () => setExpanded(false));
}
