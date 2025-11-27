/**
 * Uwitech Blog - Main JavaScript
 * Performance-optimized for static sites
 */

// Intersection Observer for lazy loading
const observerOptions = {
  root: null,
  rootMargin: "50px",
  threshold: 0.01,
};

const imageObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      const img = entry.target;
      img.src = img.dataset.src || img.src;
      img.removeAttribute("data-src");
      imageObserver.unobserve(img);
    }
  });
}, observerOptions);

// Observe all images with lazy-loading
document.querySelectorAll("img[data-src]").forEach((img) => {
  imageObserver.observe(img);
});

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    const href = this.getAttribute("href");
    if (href === "#") return;

    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth" });
    }
  });
});

// Track scroll progress
const scrollProgressBar = document.createElement("div");
if (document.querySelector(".post-article")) {
  scrollProgressBar.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    height: 3px;
    background: linear-gradient(90deg, #ff6b35, #f7931e);
    z-index: 999;
    transition: width 0.1s ease-out;
  `;
  document.body.appendChild(scrollProgressBar);

  window.addEventListener("scroll", () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrolled = (window.scrollY / docHeight) * 100;
    scrollProgressBar.style.width = scrolled + "%";
  });
}

// Performance monitoring
if (window.performance && window.performance.timing) {
  window.addEventListener("load", () => {
    const timing = window.performance.timing;
    const paintEntries = window.performance.getEntriesByType("paint");

    // Only log in development
    if (process.env.NODE_ENV === "development") {
      console.group("Performance Metrics");
      paintEntries.forEach((entry) => {
        console.log(`${entry.name}: ${Math.round(entry.startTime)}ms`);
      });
      console.log(
        `DOM Content Loaded: ${timing.domContentLoadedEventEnd - timing.navigationStart}ms`
      );
      console.log(
        `Page Load: ${timing.loadEventEnd - timing.navigationStart}ms`
      );
      console.groupEnd();
    }
  });
}

// Mobile navigation toggle (future enhancement)
const setupMobileNav = () => {
  const navLinks = document.querySelector(".nav-links");
  const navBrand = document.querySelector(".nav-brand");

  if (!navLinks) return;

  // Check if we need mobile menu
  if (window.innerWidth <= 768) {
    navLinks.style.display = "none";
  }
};

window.addEventListener("resize", setupMobileNav);
setupMobileNav();

// Add animation classes on scroll
const animateOnScroll = () => {
  const elements = document.querySelectorAll(".post-card, h2, h3");

  const callback = (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.animation = "fadeInUp 0.6s ease-out";
      }
    });
  };

  const observer = new IntersectionObserver(callback, {
    threshold: 0.1,
    rootMargin: "0px 0px -100px 0px",
  });

  elements.forEach((el) => observer.observe(el));
};

// Add fade-in animation
const style = document.createElement("style");
style.textContent = `
  @keyframes fadeInUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;
document.head.appendChild(style);

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", animateOnScroll);
} else {
  animateOnScroll();
}

// Prefetch links on hover for faster navigation
const prefetchLinks = () => {
  document.querySelectorAll("a[href^='/']").forEach((link) => {
    link.addEventListener("mouseenter", () => {
      const href = link.getAttribute("href");
      if (href && !href.startsWith("javascript:")) {
        const link = document.createElement("link");
        link.rel = "prefetch";
        link.href = href;
        document.head.appendChild(link);
      }
    });
  });
};

prefetchLinks();

// Table of contents generator for long articles
const generateTableOfContents = () => {
  const article = document.querySelector(".post-article");
  if (!article) return;

  const headings = article.querySelectorAll("h2, h3");
  if (headings.length < 3) return;

  const toc = document.createElement("nav");
  toc.className = "table-of-contents";
  toc.style.cssText = `
    background-color: rgba(255, 107, 53, 0.05);
    border: 1px solid rgba(255, 107, 53, 0.2);
    padding: 20px;
    margin-bottom: 30px;
    border-radius: 4px;
  `;

  const list = document.createElement("ul");
  list.style.listStyle = "none";
  list.style.paddingLeft = "0";

  headings.forEach((heading, index) => {
    const id = heading.id || `heading-${index}`;
    heading.id = id;

    const li = document.createElement("li");
    const level = parseInt(heading.tagName[1]);
    li.style.paddingLeft = `${(level - 2) * 20}px`;
    li.style.marginBottom = "8px";

    const a = document.createElement("a");
    a.href = `#${id}`;
    a.textContent = heading.textContent;
    a.style.color = "#ff6b35";

    li.appendChild(a);
    list.appendChild(li);
  });

  toc.appendChild(list);
  const firstHeading = article.querySelector("h2, h3");
  if (firstHeading) {
    firstHeading.parentNode.insertBefore(toc, firstHeading);
  }
};

generateTableOfContents();
