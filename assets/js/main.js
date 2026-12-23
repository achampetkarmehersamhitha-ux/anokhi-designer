/* ==========================================================================
   Anokhi Designer — Interactive Scripts
   Clean vanilla JS: navigation, scroll reveal, filters, lightbox, enquiry form
   ========================================================================== */

(function () {
  'use strict';

  const WHATSAPP_NUMBER = '919295040404';
  document.documentElement.classList.add('js-enabled');

  /* ------------------------------------------------------------------------
     1. Sticky Header Elevation & Mobile Drawer
     ------------------------------------------------------------------------ */
  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileDrawer = document.querySelector('.mobile-drawer');

  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 18);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  if (menuToggle && mobileDrawer) {
    const toggleDrawer = (open) => {
      const isOpen = typeof open === 'boolean' ? open : !mobileDrawer.classList.contains('is-open');
      mobileDrawer.classList.toggle('is-open', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    };

    menuToggle.addEventListener('click', () => toggleDrawer());
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => toggleDrawer(false));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        toggleDrawer(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Subtle Scroll Reveal
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length) {
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
      );
      revealEls.forEach((el) => observer.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    }
  }

  /* ------------------------------------------------------------------------
     3. Category Filtering (Collections & Gallery)
     ------------------------------------------------------------------------ */
  const filterButtons = document.querySelectorAll('[data-filter]');
  const filterItems = document.querySelectorAll('[data-category]');

  if (filterButtons.length && filterItems.length) {
    const applyFilter = (category) => {
      filterButtons.forEach((btn) => {
        const active = btn.dataset.filter === category;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      filterItems.forEach((item) => {
        const categories = (item.dataset.category || '').split(' ');
        const match = category === 'all' || categories.includes(category);
        item.classList.toggle('is-hidden', !match);
      });
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => applyFilter(btn.dataset.filter));
    });

    // Support direct URL hash / query filter e.g., collections.html?category=bridal
    const params = new URLSearchParams(window.location.search);
    const initialCategory = params.get('category');
    if (initialCategory) {
      const matchingBtn = Array.from(filterButtons).find((b) => b.dataset.filter === initialCategory);
      if (matchingBtn) applyFilter(initialCategory);
    }
  }

  /* ------------------------------------------------------------------------
     4. Editorial Lightbox / Piece Enquiry Modal
     ------------------------------------------------------------------------ */
  const modalBackdrop = document.getElementById('boutiqueModal');
  if (modalBackdrop) {
    const modalImg = modalBackdrop.querySelector('[data-modal-img]');
    const modalTag = modalBackdrop.querySelector('[data-modal-tag]');
    const modalTitle = modalBackdrop.querySelector('[data-modal-title]');
    const modalDesc = modalBackdrop.querySelector('[data-modal-desc]');
    const modalFabric = modalBackdrop.querySelector('[data-modal-fabric]');
    const modalWa = modalBackdrop.querySelector('[data-modal-wa]');
    const modalEnquiryLink = modalBackdrop.querySelector('[data-modal-enquiry]');
    const closeBtn = modalBackdrop.querySelector('.modal-close');

    const openModal = (trigger) => {
      const title = trigger.dataset.title || 'Anokhi Designer Ensemble';
      const category = trigger.dataset.tag || 'Boutique Collection';
      const desc = trigger.dataset.desc || '';
      const fabric = trigger.dataset.fabric || '';
      const image = trigger.dataset.image || '';

      if (modalImg) {
        modalImg.src = image;
        modalImg.alt = title;
      }
      if (modalTag) modalTag.textContent = category;
      if (modalTitle) modalTitle.textContent = title;
      if (modalDesc) modalDesc.textContent = desc;
      if (modalFabric) {
        modalFabric.textContent = fabric ? `Craft & Fabric: ${fabric}` : '';
        modalFabric.style.display = fabric ? 'block' : 'none';
      }
      if (modalWa) {
        const waText = encodeURIComponent(
          `Hello Anokhi Designer, I am interested in "${title}" (${category}) from your website. Could you share availability and details?`
        );
        modalWa.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`;
      }
      if (modalEnquiryLink) {
        modalEnquiryLink.href = `contact.html?piece=${encodeURIComponent(title)}#enquiry-form`;
      }

      modalBackdrop.classList.add('is-open');
      modalBackdrop.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (closeBtn) closeBtn.focus();
    };

    const closeModal = () => {
      modalBackdrop.classList.remove('is-open');
      modalBackdrop.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };

    document.querySelectorAll('[data-open-modal]').forEach((trigger) => {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        openModal(trigger);
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalBackdrop.classList.contains('is-open')) {
        closeModal();
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Enquiry Form Validation & WhatsApp Handoff (Contact Page)
     ------------------------------------------------------------------------ */
  const enquiryForm = document.getElementById('boutiqueEnquiryForm');
  const formStatus = document.getElementById('enquiryStatus');
  const statusSummary = document.getElementById('enquiryStatusSummary');
  const statusWaBtn = document.getElementById('enquiryStatusWa');

  if (enquiryForm) {
    // Pre-fill message if navigated from a specific outfit
    const params = new URLSearchParams(window.location.search);
    const piece = params.get('piece');
    const messageInput = enquiryForm.querySelector('#message');
    if (piece && messageInput && !messageInput.value) {
      messageInput.value = `I would love to enquire about "${piece}" and check availability at the boutique.`;
    }

    enquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();

      if (!enquiryForm.checkValidity()) {
        enquiryForm.reportValidity();
        return;
      }

      const name = enquiryForm.querySelector('#fullName').value.trim();
      const phone = enquiryForm.querySelector('#phone').value.trim();
      const category = enquiryForm.querySelector('#interest').value;
      const visitDate = enquiryForm.querySelector('#visitDate')?.value || '';
      const message = enquiryForm.querySelector('#message').value.trim();

      const lines = [
        `Hello Anokhi Designer,`,
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Interested in: ${category}`,
      ];
      if (visitDate) lines.push(`Preferred Visit Date: ${visitDate}`);
      if (message) lines.push(`Message: ${message}`);

      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;

      if (statusSummary) {
        statusSummary.textContent = `Thank you, ${name}. Your enquiry regarding ${category} has been prepared. Tap the button below to send it directly to Anokhi Designer on WhatsApp (+91 92950 40404) for the fastest response.`;
      }
      if (statusWaBtn) {
        statusWaBtn.href = waUrl;
      }
      if (formStatus) {
        formStatus.classList.add('is-visible');
        formStatus.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. Dynamic Footer Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
})();
