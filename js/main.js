(() => {
  const metaScheme = document.querySelector('meta[name="color-scheme"]');
  const themeToggle = document.getElementById("theme-toggle");
  const menuToggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("main-nav");
  const copyBtn = document.getElementById("copy-email");
  const copyFeedback = document.getElementById("copy-feedback");
  const yearEl = document.getElementById("year");
  const STORAGE_KEY = "color-scheme";

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Two-state color-scheme toggle with System revert (per Modern Web Guidance)
  const getSystemScheme = () =>
    window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

  const getStoredScheme = () => {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return value === "light" || value === "dark" ? value : null;
    } catch {
      return null;
    }
  };

  const applyMetaScheme = (stored) => {
    if (!metaScheme) return;
    metaScheme.content = stored || "light dark";
  };

  if (themeToggle && metaScheme) {
    themeToggle.addEventListener("click", () => {
      const currentRendered = getStoredScheme() || getSystemScheme();
      const target = currentRendered === "dark" ? "light" : "dark";
      const systemScheme = getSystemScheme();

      try {
        if (target === systemScheme) {
          localStorage.removeItem(STORAGE_KEY);
          applyMetaScheme(null);
        } else {
          localStorage.setItem(STORAGE_KEY, target);
          applyMetaScheme(target);
        }
      } catch {
        applyMetaScheme(target);
      }
    });

    window.addEventListener("storage", (event) => {
      if (event.key !== STORAGE_KEY) return;
      const next = event.newValue === "light" || event.newValue === "dark" ? event.newValue : null;
      applyMetaScheme(next);
    });
  }

  // Mobile navigation
  const closeMenu = () => {
    if (!nav || !menuToggle) return;
    nav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  };

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
  }

  // Copy email
  if (copyBtn && copyFeedback) {
    const email = "minajorge@hotmail.com";
    let timer;

    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(email);
      } catch {
        const input = document.createElement("input");
        input.value = email;
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        document.body.removeChild(input);
      }

      copyFeedback.textContent = "Dirección copiada: " + email;
      clearTimeout(timer);
      timer = setTimeout(() => {
        copyFeedback.textContent = "";
      }, 3000);
    });
  }

  // Highlight active section in navigation
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll('.nav__link[href^="#"]');
  if ("IntersectionObserver" in window && sections.length && navLinks.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = "#" + entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }
})();
