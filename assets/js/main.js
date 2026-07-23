(() => {
  "use strict";

  const i18n = {
    key: "codex_lang",
    current: "en",

    init() {
      const saved = localStorage.getItem(this.key);
      this.set(saved || "en", false);
      document.querySelectorAll(".lang-btn").forEach((btn) => {
        btn.addEventListener("click", () => this.set(btn.dataset.lang, true));
      });
    },

    set(lang, persist) {
      if (!translations[lang]) lang = "en";
      this.current = lang;
      const dict = translations[lang];

      document.documentElement.lang = lang;
      document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

      document.querySelectorAll("[data-i18n]").forEach((el) => {
        const key = el.dataset.i18n;
        if (dict[key]) el.textContent = dict[key];
      });

      document.title = dict.meta_title || document.title;

      document.querySelectorAll(".lang-btn").forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.lang === lang);
      });

      if (persist) localStorage.setItem(this.key, lang);
    },
  };

  const loader = {
    init() {
      const el = document.getElementById("loader");
      const fill = el.querySelector(".loader-bar-fill");
      requestAnimationFrame(() => { fill.style.width = "100%"; });

      const finish = () => {
        el.classList.add("is-hidden");
        setTimeout(() => el.remove(), 800);
      };
      window.addEventListener("load", () => setTimeout(finish, 900));
      setTimeout(finish, 3000);
    },
  };

  const navbar = {
    init() {
      const nav = document.getElementById("navbar");
      const toggle = document.getElementById("navToggle");
      const links = document.getElementById("navLinks");

      const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 40);
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });

      toggle.addEventListener("click", () => {
        const isOpen = links.classList.toggle("is-open");
        toggle.classList.toggle("is-active", isOpen);
        toggle.setAttribute("aria-expanded", String(isOpen));
      });

      links.querySelectorAll("a").forEach((a) =>
        a.addEventListener("click", () => {
          links.classList.remove("is-open");
          toggle.classList.remove("is-active");
          toggle.setAttribute("aria-expanded", "false");
        })
      );
    },
  };

  const cursorGlow = {
    init() {
      if (window.matchMedia("(pointer: coarse)").matches) return;
      const glow = document.querySelector(".cursor-glow");
      window.addEventListener("mousemove", (e) => {
        document.documentElement.style.setProperty("--mx", `${e.clientX}px`);
        document.documentElement.style.setProperty("--my", `${e.clientY}px`);
        glow.classList.add("is-active");
      });
      window.addEventListener("mouseleave", () => glow.classList.remove("is-active"));
    },
  };

  const particles = {
    init() {
      const canvas = document.getElementById("particles");
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      let w, h, points;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const resize = () => {
        w = canvas.width = canvas.offsetWidth;
        h = canvas.height = canvas.offsetHeight;
      };

      const makePoints = () => {
        const count = Math.min(60, Math.floor((w * h) / 22000));
        points = Array.from({ length: count }, () => ({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.25,
          vy: (Math.random() - 0.5) * 0.25,
          r: Math.random() * 1.6 + 0.4,
        }));
      };

      const tick = () => {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = "rgba(227,6,19,0.55)";
        points.forEach((p) => {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        });
        if (!reduced) requestAnimationFrame(tick);
      };

      window.addEventListener("resize", () => { resize(); makePoints(); });
      resize();
      makePoints();
      tick();
    },
  };

  const reveal = {
    init() {
      const items = document.querySelectorAll("[data-reveal]");
      if (!("IntersectionObserver" in window)) {
        items.forEach((el) => el.classList.add("is-visible"));
        return;
      }
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
      );
      items.forEach((el) => io.observe(el));
    },
  };

  const countUp = {
    init() {
      const nums = document.querySelectorAll("[data-count]");
      if (!nums.length) return;

      const animate = (el) => {
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || "";
        const duration = 1600;
        const start = performance.now();

        const step = (now) => {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = Math.floor(eased * target).toLocaleString() + suffix;
          if (progress < 1) requestAnimationFrame(step);
          else el.textContent = target.toLocaleString() + suffix;
        };
        requestAnimationFrame(step);
      };

      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animate(entry.target);
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.5 }
      );
      nums.forEach((el) => io.observe(el));
    },
  };

  const accordion = {
    init() {
      document.querySelectorAll(".accordion-item").forEach((item) => {
        const trigger = item.querySelector(".accordion-trigger");
        trigger.addEventListener("click", () => {
          const isOpen = item.classList.contains("is-open");
          item.closest(".accordion").querySelectorAll(".accordion-item").forEach((i) => {
            i.classList.remove("is-open");
            i.querySelector(".accordion-trigger").setAttribute("aria-expanded", "false");
          });
          if (!isOpen) {
            item.classList.add("is-open");
            trigger.setAttribute("aria-expanded", "true");
          }
        });
      });
    },
  };

  const ripple = {
    init() {
      document.querySelectorAll("[data-ripple]").forEach((btn) => {
        btn.addEventListener("click", function (e) {
          const rect = this.getBoundingClientRect();
          const circle = document.createElement("span");
          const size = Math.max(rect.width, rect.height);
          circle.className = "ripple";
          circle.style.width = circle.style.height = `${size}px`;
          circle.style.left = `${e.clientX - rect.left - size / 2}px`;
          circle.style.top = `${e.clientY - rect.top - size / 2}px`;
          this.appendChild(circle);
          setTimeout(() => circle.remove(), 650);
        });
      });
    },
  };

  document.addEventListener("DOMContentLoaded", () => {
    i18n.init();
    loader.init();
    navbar.init();
    cursorGlow.init();
    particles.init();
    reveal.init();
    countUp.init();
    accordion.init();
    ripple.init();
  });
})();
