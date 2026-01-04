// ===================== MODULE PATTERN FOR ORGANIZATION =====================
const PortfolioApp = (function() {
  // ===================== CONFIGURATION =====================
  const config = {
    typingSpeed: 100,
    typingDeleteSpeed: 50,
    counterSpeed: 2000,
    scrollOffset: 80,
    animationThreshold: 0.1
  };

  // ===================== STATE MANAGEMENT =====================
  let state = {
    currentTheme: localStorage.getItem('theme') || 'light',
    isMenuOpen: false,
    currentSection: 'home'
  };

  // ===================== DOM ELEMENTS =====================
  const elements = {
    navbar: document.querySelector('.navbar'),
    navMenu: document.getElementById('navMenu'),
    hamburger: document.getElementById('hamburger'),
    themeToggle: document.getElementById('themeToggle'),
    backToTop: document.getElementById('backToTop'),
    contactForm: document.getElementById('contactForm'),
    sections: document.querySelectorAll('section'),
    navLinks: document.querySelectorAll('.nav-links a')
  };

  // ===================== INITIALIZATION =====================
  function init() {
    initializeTheme();
    initializeEventListeners();
    initializeAnimations();
    initializeTypingEffect();
    initializeCounters();
    checkScrollPosition();
  }

  // ===================== THEME MANAGEMENT =====================
  function initializeTheme() {
    document.body.setAttribute('data-theme', state.currentTheme);
    updateThemeToggleIcon();
  }

  function toggleTheme() {
    state.currentTheme = state.currentTheme === 'light' ? 'dark' : 'light';
    document.body.setAttribute('data-theme', state.currentTheme);
    localStorage.setItem('theme', state.currentTheme);
    updateThemeToggleIcon();
  }

  function updateThemeToggleIcon() {
    elements.themeToggle.textContent = state.currentTheme === 'dark' ? '☀️' : '🌙';
  }

  // ===================== NAVIGATION & MENU =====================
  function toggleMobileMenu() {
    state.isMenuOpen = !state.isMenuOpen;
    elements.navMenu.classList.toggle('active');
    elements.hamburger.innerHTML = state.isMenuOpen ? '✕' : '☰';
    
    // Add animation to menu items
    const menuItems = elements.navMenu.querySelectorAll('a');
    menuItems.forEach((item, index) => {
      if (state.isMenuOpen) {
        item.style.animation = `slideInRight 0.3s ease forwards ${index * 0.1}s`;
      } else {
        item.style.animation = '';
      }
    });
  }

  function handleSmoothScroll(e) {
    e.preventDefault();
    const targetId = this.getAttribute('href');
    const targetSection = document.querySelector(targetId);
    
    if (targetSection) {
      const targetPosition = targetSection.offsetTop - config.scrollOffset;
      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
      });
      
      // Close mobile menu after clicking a link
      if (state.isMenuOpen) {
        toggleMobileMenu();
      }
    }
  }

  function updateActiveSection() {
    const scrollPosition = window.scrollY + config.scrollOffset;
    
    elements.sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');
      
      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        state.currentSection = sectionId;
        updateActiveNavLink(sectionId);
      }
    });
  }

  function updateActiveNavLink(sectionId) {
    elements.navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${sectionId}`) {
        link.classList.add('active');
      }
    });
  }

  // ===================== ANIMATIONS & EFFECTS =====================
  function initializeAnimations() {
    const observerOptions = {
      threshold: config.animationThreshold,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          
          // Animate skill bars when skills section is visible
          if (entry.target.id === 'skills') {
            animateSkillBars();
          }
        }
      });
    }, observerOptions);

    // Observe all fade-in elements
    document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
  }

  function animateSkillBars() {
    const skillBars = document.querySelectorAll('.skill-progress');
    skillBars.forEach(bar => {
      const level = bar.getAttribute('data-level');
      bar.style.width = `${level}%`;
    });
  }

  function initializeTypingEffect() {
    const typingElement = document.querySelector('.hero-content h1 span');
    const words = ['NextUI', 'Modern Design', 'Great UX', 'Clean Code', 'Performance'];
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let isPaused = false;

    function type() {
      if (isPaused) return;

      const currentWord = words[wordIndex];
      
      if (!isDeleting) {
        typingElement.textContent = currentWord.substring(0, charIndex + 1);
        charIndex++;
        
        if (charIndex === currentWord.length) {
          isPaused = true;
          setTimeout(() => {
            isPaused = false;
            isDeleting = true;
            setTimeout(type, 500);
          }, 2000);
          return;
        }
      } else {
        typingElement.textContent = currentWord.substring(0, charIndex - 1);
        charIndex--;
        
        if (charIndex === 0) {
          isDeleting = false;
          wordIndex = (wordIndex + 1) % words.length;
        }
      }
      
      const speed = isDeleting ? config.typingDeleteSpeed : config.typingSpeed;
      setTimeout(type, speed);
    }

    // Start typing effect
    setTimeout(type, 1000);
  }

  function initializeCounters() {
    const counterElements = document.querySelectorAll('.stat-number');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const counter = entry.target;
          const target = parseInt(counter.getAttribute('data-target'));
          animateCounter(counter, target);
          observer.unobserve(counter);
        }
      });
    }, { threshold: 0.5 });

    counterElements.forEach(counter => observer.observe(counter));
  }

  function animateCounter(element, target) {
    let current = 0;
    const increment = target / (config.counterSpeed / 16);
    
    function update() {
      current += increment;
      if (current < target) {
        element.textContent = Math.floor(current);
        requestAnimationFrame(update);
      } else {
        element.textContent = target;
      }
    }
    update();
  }

  // ===================== FORM HANDLING =====================
  function handleFormSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(elements.contactForm);
    const formObject = Object.fromEntries(formData);
    
    // Simulate form submission
    const submitBtn = elements.contactForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    submitBtn.disabled = true;
    
    setTimeout(() => {
      // In a real application, you would send the data to a server here
      console.log('Form submitted:', formObject);
      
      // Show success message
      showNotification('Message sent successfully! I\'ll get back to you soon.', 'success');
      
      // Reset form
      elements.contactForm.reset();
      submitBtn.innerHTML = originalText;
      submitBtn.disabled = false;
    }, 2000);
  }

  function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
      <span>${message}</span>
      <button class="notification-close">&times;</button>
    `;
    
    // Add styles for notification
    notification.style.cssText = `
      position: fixed;
      top: 100px;
      right: 20px;
      background: ${type === 'success' ? '#10b981' : '#4f46e5'};
      color: white;
      padding: 1rem 1.5rem;
      border-radius: 8px;
      box-shadow: 0 10px 25px rgba(0,0,0,0.2);
      z-index: 10000;
      display: flex;
      align-items: center;
      gap: 1rem;
      animation: slideInRight 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
      notification.style.animation = 'slideOutRight 0.3s ease forwards';
      setTimeout(() => notification.remove(), 300);
    }, 5000);
    
    // Close button event
    notification.querySelector('.notification-close').addEventListener('click', () => {
      notification.style.animation = 'slideOutRight 0.3s ease forwards';
      setTimeout(() => notification.remove(), 300);
    });
  }

  // ===================== SCROLL HANDLING =====================
  function handleScroll() {
    // Navbar background
    if (window.scrollY > 50) {
      elements.navbar.classList.add('scrolled');
    } else {
      elements.navbar.classList.remove('scrolled');
    }
    
    // Back to top button
    if (window.scrollY > 500) {
      elements.backToTop.style.display = 'block';
    } else {
      elements.backToTop.style.display = 'none';
    }
    
    // Update active section
    updateActiveSection();
  }

  function checkScrollPosition() {
    handleScroll();
  }

  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  // ===================== EVENT LISTENERS =====================
  function initializeEventListeners() {
    // Theme toggle
    elements.themeToggle.addEventListener('click', toggleTheme);
    
    // Mobile menu
    elements.hamburger.addEventListener('click', toggleMobileMenu);
    
    // Smooth scrolling
    elements.navLinks.forEach(link => {
      link.addEventListener('click', handleSmoothScroll);
    });
    
    // Back to top
    elements.backToTop.addEventListener('click', scrollToTop);
    
    // Form submission
    if (elements.contactForm) {
      elements.contactForm.addEventListener('submit', handleFormSubmit);
    }
    
    // Scroll events
    window.addEventListener('scroll', handleScroll);
    
    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
      if (state.isMenuOpen && 
          !elements.navMenu.contains(e.target) && 
          !elements.hamburger.contains(e.target)) {
        toggleMobileMenu();
      }
    });
    
    // Handle resize
    window.addEventListener('resize', () => {
      if (window.innerWidth > 768 && state.isMenuOpen) {
        toggleMobileMenu();
      }
    });
    
    // Hero buttons
    const heroButtons = document.querySelectorAll('.hero-cta, .primary-btn, .secondary-btn');
    heroButtons.forEach(btn => {
      if (!btn.hasAttribute('type') || btn.getAttribute('type') !== 'submit') {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          // Smooth scroll to contact section
          document.querySelector('#contact').scrollIntoView({ 
            behavior: 'smooth' 
          });
        });
      }
    });
  }

  // ===================== PUBLIC API =====================
  return {
    init: init,
    toggleTheme: toggleTheme,
    getState: () => state
  };
})();

// ===================== ADDITIONAL ANIMATION KEYFRAMES =====================
const style = document.createElement('style');
style.textContent = `
  @keyframes slideInRight {
    from {
      opacity: 0;
      transform: translateX(30px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }
  
  @keyframes slideOutRight {
    from {
      opacity: 1;
      transform: translateX(0);
    }
    to {
      opacity: 0;
      transform: translateX(30px);
    }
  }
  
  .notification {
    animation: slideInRight 0.3s ease;
  }
  
  .notification.slide-out {
    animation: slideOutRight 0.3s ease forwards;
  }
`;
document.head.appendChild(style);

// ===================== INITIALIZE APPLICATION =====================
document.addEventListener('DOMContentLoaded', function() {
  PortfolioApp.init();
  
  // Add loading animation
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.5s ease';
  
  setTimeout(() => {
    document.body.style.opacity = '1';
  }, 100);
});

// ===================== PERFORMANCE OPTIMIZATIONS =====================
// Debounce scroll events
let scrollTimeout;
window.addEventListener('scroll', () => {
  if (scrollTimeout) {
    cancelAnimationFrame(scrollTimeout);
  }
  scrollTimeout = requestAnimationFrame(PortfolioApp.getState().handleScroll);
});

// Preload critical resources
function preloadCriticalResources() {
  const criticalImages = [
    // Add paths to critical images here
  ];
  
  criticalImages.forEach(src => {
    const img = new Image();
    img.src = src;
  });
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', preloadCriticalResources);
} else {
  preloadCriticalResources();
}