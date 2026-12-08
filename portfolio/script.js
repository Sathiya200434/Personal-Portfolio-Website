/**
 * Sathiya R — Personal Portfolio Interactive Script
 * Handles navigation, typing animation, scroll reveal, form validation,
 * clipboard copy, placeholder project feedback, and back-to-top controls.
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initScrollProgress();
  initNavbar();
  initHeroPhotoInteraction();
  initScrollReveal();
  initCopyEmail();
  initContactForm();
  initBackToTop();
  initCopyrightYear();
});

/**
 * Dark / Light theme toggle persisted in localStorage.
 */
function initThemeToggle() {
  const toggleBtn = document.getElementById('theme-toggle');
  const root = document.documentElement;
  if (!toggleBtn) return;

  const applyTheme = (theme) => {
    root.setAttribute('data-theme', theme);
    const icon = toggleBtn.querySelector('i');
    if (icon) {
      icon.className = theme === 'light' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    }
  };

  try {
    const saved = localStorage.getItem('portfolio-theme');
    if (saved === 'light' || saved === 'dark') {
      applyTheme(saved);
    }
  } catch {
    // Ignore storage restrictions
  }

  toggleBtn.addEventListener('click', () => {
    const nextTheme = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    applyTheme(nextTheme);
    try {
      localStorage.setItem('portfolio-theme', nextTheme);
    } catch {
      // Ignore storage restrictions
    }
  });
}

/**
 * Top scroll-progress bar indicating page read depth.
 */
function initScrollProgress() {
  const progressBar = document.getElementById('scroll-progress');
  if (!progressBar) return;

  const updateProgress = () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (window.scrollY / docHeight) * 100) : 0;
    progressBar.style.width = `${pct.toFixed(1)}%`;
  };

  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();
}

/**
 * Sticky navbar scroll state, mobile hamburger drawer, and active section tracking.
 */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const toggleBtn = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('main section[id]');

  const closeMenu = () => {
    if (!toggleBtn || !navMenu) return;
    toggleBtn.setAttribute('aria-expanded', 'false');
    navMenu.classList.remove('is-open');
  };

  if (toggleBtn && navMenu) {
    toggleBtn.addEventListener('click', () => {
      const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
      toggleBtn.setAttribute('aria-expanded', String(!isExpanded));
      navMenu.classList.toggle('is-open', !isExpanded);
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });
  }

  // Highlight active section on scroll & add scrolled shadow to header
  const updateOnScroll = () => {
    const scrollY = window.scrollY;
    if (navbar) {
      navbar.classList.toggle('is-scrolled', scrollY > 24);
    }

    let currentId = 'home';
    sections.forEach((section) => {
      const top = section.offsetTop - 140;
      const height = section.offsetHeight;
      if (scrollY >= top && scrollY < top + height) {
        currentId = section.id;
      }
    });

    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      link.classList.toggle('active', href === `#${currentId}`);
    });
  };

  window.addEventListener('scroll', updateOnScroll, { passive: true });
  updateOnScroll();
}

/**
 * Interactive 3D hover tilt and instant local photo preview for the Hero portrait.
 */
function initHeroPhotoInteraction() {
  const frame = document.getElementById('hero-profile-frame');
  const stage = document.getElementById('hero-profile-stage');
  const photoImg = document.getElementById('hero-profile-img');
  const uploadInput = document.getElementById('photo-upload-input');

  // Restore saved custom photo preview if previously chosen by the user
  if (photoImg) {
    try {
      const savedPhoto = localStorage.getItem('sathiya-hero-photo');
      if (savedPhoto && savedPhoto.startsWith('data:image/')) {
        photoImg.src = savedPhoto;
      }
    } catch {
      // Ignore storage access issues
    }
  }

  if (uploadInput && photoImg) {
    uploadInput.addEventListener('change', (event) => {
      const file = event.target.files?.[0];
      if (!file || !file.type.startsWith('image/')) return;

      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result !== 'string') return;
        photoImg.src = reader.result;
        try {
          // Persist small-to-medium photos cleanly in localStorage
          if (reader.result.length < 2_500_000) {
            localStorage.setItem('sathiya-hero-photo', reader.result);
          }
        } catch {
          // Ignore quota errors on large images
        }
      };
      reader.readAsDataURL(file);
    });
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!frame || !stage || prefersReducedMotion) return;

  stage.addEventListener('mousemove', (event) => {
    const rect = stage.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    const rotateY = (x * 14).toFixed(2);
    const rotateX = (-y * 14).toFixed(2);
    frame.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  });

  stage.addEventListener('mouseleave', () => {
    frame.style.transform = 'rotateX(0deg) rotateY(0deg)';
  });
}

/**
 * Reveal sections and cards cleanly as they enter the viewport with subtle stagger.
 */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal');
  if (!revealElements.length) return;

  // Apply staggered entrance delays within multi-card grids
  document.querySelectorAll('.skills__grid, .certs__grid, .projects__grid, .timeline, .internship__stack').forEach((group) => {
    group.querySelectorAll('.reveal').forEach((card, idx) => {
      card.style.setProperty('--reveal-delay', `${Math.min(idx * 80, 320)}ms`);
    });
  });

  if (!('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  revealElements.forEach((el) => observer.observe(el));
}

/**
 * Copy email address button in the Contact section.
 */
function initCopyEmail() {
  const copyBtn = document.getElementById('copy-email-btn');
  if (!copyBtn) return;

  copyBtn.addEventListener('click', async () => {
    const email = copyBtn.dataset.email || 'Sathyadharshini2819@gmail.com';
    const labelSpan = copyBtn.querySelector('span');

    try {
      await navigator.clipboard.writeText(email);
      if (labelSpan) labelSpan.textContent = 'Copied!';
    } catch {
      if (labelSpan) labelSpan.textContent = email;
    }

    setTimeout(() => {
      if (labelSpan) labelSpan.textContent = 'Copy Email';
    }, 2200);
  });
}

/**
 * Client-side Contact Form validation.
 * Note: Because this is a static portfolio without a backend email server,
 * a valid submission provides a prefilled mailto: action instead of faking delivery.
 */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const nameInput = document.getElementById('contact-name');
  const emailInput = document.getElementById('contact-email');
  const messageInput = document.getElementById('contact-message');
  const statusBox = document.getElementById('form-status');

  if (!form || !nameInput || !emailInput || !messageInput || !statusBox) return;

  const setFieldError = (input, errorId, message) => {
    const group = input.closest('.form-group');
    const errorEl = document.getElementById(errorId);
    if (group) group.classList.toggle('has-error', Boolean(message));
    if (errorEl) errorEl.textContent = message;
  };

  const validate = () => {
    let isValid = true;
    const nameVal = nameInput.value.trim();
    const emailVal = emailInput.value.trim();
    const messageVal = messageInput.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (nameVal.length < 2) {
      setFieldError(nameInput, 'error-name', 'Please enter your name (at least 2 characters).');
      isValid = false;
    } else {
      setFieldError(nameInput, 'error-name', '');
    }

    if (!emailRegex.test(emailVal)) {
      setFieldError(emailInput, 'error-email', 'Please enter a valid email address.');
      isValid = false;
    } else {
      setFieldError(emailInput, 'error-email', '');
    }

    if (messageVal.length < 10) {
      setFieldError(
        messageInput,
        'error-message',
        'Please write a message of at least 10 characters.'
      );
      isValid = false;
    } else {
      setFieldError(messageInput, 'error-message', '');
    }

    return { isValid, nameVal, emailVal, messageVal };
  };

  // Clear individual field errors as user types
  [
    [nameInput, 'error-name'],
    [emailInput, 'error-email'],
    [messageInput, 'error-message'],
  ].forEach(([input, errorId]) => {
    input.addEventListener('input', () => {
      if (input.closest('.form-group')?.classList.contains('has-error')) {
        validate();
      } else {
        setFieldError(input, errorId, '');
      }
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const { isValid, nameVal, emailVal, messageVal } = validate();

    if (!isValid) {
      statusBox.hidden = true;
      return;
    }

    const subject = encodeURIComponent(`Portfolio Inquiry from ${nameVal}`);
    const body = encodeURIComponent(
      `Name: ${nameVal}\nEmail: ${emailVal}\n\nMessage:\n${messageVal}`
    );
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=Sathyadharshini2819@gmail.com&su=${subject}&body=${body}`;
    const mailtoUrl = `mailto:Sathyadharshini2819@gmail.com?subject=${subject}&body=${body}`;

    statusBox.className = 'form-status form-status--info';
    statusBox.innerHTML = '';

    const notice = document.createElement('p');
    notice.textContent =
      'Your details are validated! Choose Gmail or your default email app below to send your message directly.';

    const actions = document.createElement('div');
    actions.className = 'form-status__actions';

    const gmailLink = document.createElement('a');
    gmailLink.href = gmailUrl;
    gmailLink.target = '_blank';
    gmailLink.rel = 'noopener noreferrer';
    gmailLink.className = 'btn btn--primary btn--sm';
    gmailLink.innerHTML = '<i class="fa-solid fa-envelope" aria-hidden="true"></i> <span>Send via Gmail</span>';

    const mailLink = document.createElement('a');
    mailLink.href = mailtoUrl;
    mailLink.className = 'btn btn--secondary btn--sm';
    mailLink.innerHTML = '<i class="fa-solid fa-paper-plane" aria-hidden="true"></i> <span>Email App</span>';

    actions.appendChild(gmailLink);
    actions.appendChild(mailLink);
    statusBox.appendChild(notice);
    statusBox.appendChild(actions);
    statusBox.hidden = false;
  });
}

/**
 * Back-to-top button visibility and smooth scroll action.
 */
function initBackToTop() {
  const backToTopBtn = document.getElementById('back-to-top');
  if (!backToTopBtn) return;

  const toggleVisibility = () => {
    backToTopBtn.classList.toggle('is-visible', window.scrollY > 420);
  };

  window.addEventListener('scroll', toggleVisibility, { passive: true });
  toggleVisibility();

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/**
 * Sets the footer copyright year dynamically (minimum 2026).
 */
function initCopyrightYear() {
  const yearEl = document.getElementById('copyright-year');
  if (yearEl) {
    yearEl.textContent = String(Math.max(2026, new Date().getFullYear()));
  }
}
