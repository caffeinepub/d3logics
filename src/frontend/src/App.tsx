import { useCallback, useEffect, useRef, useState } from "react";

// ========== TYPES ==========
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  opacity: number;
}

// ========== HERO CANVAS ==========
function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    const particles: Particle[] = [];
    const PARTICLE_COUNT = 80;
    const MAX_DIST = 140;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        radius: Math.random() * 2.5 + 1,
        opacity: Math.random() * 0.5 + 0.3,
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < MAX_DIST) {
            const alpha = (1 - dist / MAX_DIST) * 0.35;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(30, 111, 214, ${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      // Draw particles
      for (const p of particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(30, 111, 214, ${p.opacity})`;
        ctx.fill();

        // Glow
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(14, 165, 233, ${p.opacity * 0.2})`;
        ctx.fill();

        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
      }

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ opacity: 0.7 }}
    />
  );
}

// ========== INTERSECTION OBSERVER HOOK ==========
function useReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" },
    );

    const elements = document.querySelectorAll(
      ".reveal, .reveal-left, .reveal-right, .reveal-scale, .stagger-children, .process-line",
    );
    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);
}

// ========== COUNT UP HOOK ==========
function useCountUp(target: number, suffix: string, decimals = 0) {
  const [value, setValue] = useState("0");
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const duration = 2000;
          const start = Date.now();
          const tick = () => {
            const elapsed = Date.now() - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - (1 - progress) ** 3;
            const current = eased * target;
            setValue(
              decimals > 0
                ? current.toFixed(decimals)
                : Math.floor(current).toString(),
            );
            if (progress < 1) requestAnimationFrame(tick);
            else setValue(target.toString());
          };
          tick();
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target, decimals]);

  return { ref, display: value + suffix };
}

// ========== NAV ==========
const NAV_LINKS = [
  "Services",
  "AI Solutions",
  "Technologies",
  "Portfolio",
  "About",
  "Contact",
];

function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id.toLowerCase().replace(" ", "-"));
    if (el) el.scrollIntoView({ behavior: "smooth" });
    setMobileOpen(false);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled ? "glass-nav shadow-sm" : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <a
            href="/"
            className="flex items-center gap-1 group"
            data-ocid="nav.link"
          >
            <span className="text-2xl font-bold" style={{ color: "#1E6FD6" }}>
              D3
            </span>
            <span className="text-2xl font-bold" style={{ color: "#111827" }}>
              Logics
            </span>
            <span
              className="ml-2 text-xs font-semibold px-2 py-0.5 rounded-full"
              style={{ background: "#EBF3FE", color: "#1E6FD6" }}
            >
              AI
            </span>
          </a>

          {/* Desktop nav */}
          <nav
            className="hidden md:flex items-center gap-1"
            aria-label="Main navigation"
          >
            {NAV_LINKS.map((link) => (
              <button
                type="button"
                key={link}
                onClick={() => scrollTo(link)}
                className="px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 hover:bg-blue-50"
                style={{ color: "#4B5563" }}
                data-ocid="nav.link"
              >
                {link}
              </button>
            ))}
          </nav>

          {/* CTA */}
          <div className="hidden md:flex items-center gap-3">
            <button
              type="button"
              onClick={() => scrollTo("Contact")}
              className="px-5 py-2.5 text-sm font-semibold rounded-full text-white transition-all duration-300 hover:scale-105"
              style={{
                background: "linear-gradient(135deg, #1E6FD6 0%, #0ea5e9 100%)",
                boxShadow: "0 4px 16px rgba(30,111,214,0.35)",
              }}
              data-ocid="nav.primary_button"
            >
              Get Started
            </button>
          </div>

          {/* Hamburger */}
          <button
            type="button"
            className="md:hidden p-2 rounded-lg"
            style={{ color: "#111827" }}
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            <svg
              aria-hidden="true"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              {mobileOpen ? (
                <>
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </>
              ) : (
                <>
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </>
              )}
            </svg>
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden glass rounded-2xl mb-4 p-4">
            {NAV_LINKS.map((link) => (
              <button
                type="button"
                key={link}
                onClick={() => scrollTo(link)}
                className="w-full text-left px-4 py-3 text-sm font-medium rounded-lg hover:bg-blue-50 transition-colors"
                style={{ color: "#4B5563" }}
              >
                {link}
              </button>
            ))}
            <button
              type="button"
              onClick={() => scrollTo("Contact")}
              className="w-full mt-2 py-3 text-sm font-semibold rounded-full text-white"
              style={{
                background: "linear-gradient(135deg, #1E6FD6 0%, #0ea5e9 100%)",
              }}
            >
              Get Started
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

// ========== ANNOUNCEMENT BAR ==========
function AnnouncementBar() {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  return (
    <div
      className="relative z-50 text-white text-sm font-medium py-2.5 px-4 text-center"
      style={{
        background:
          "linear-gradient(90deg, #1558b0 0%, #1E6FD6 50%, #0ea5e9 100%)",
      }}
    >
      <span className="mr-2">&#128640;</span>
      Now offering AI-powered development services —{" "}
      <button
        type="button"
        className="underline underline-offset-2 font-semibold hover:no-underline"
        onClick={() =>
          document
            .getElementById("contact")
            ?.scrollIntoView({ behavior: "smooth" })
        }
      >
        Book a free consultation
      </button>
      <button
        type="button"
        onClick={() => setVisible(false)}
        className="absolute right-4 top-1/2 -translate-y-1/2 opacity-70 hover:opacity-100"
        aria-label="Close announcement"
      >
        <svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </div>
  );
}

// ========== HERO ==========
function HeroSection() {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section
      id="hero"
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden"
      style={{
        background:
          "linear-gradient(160deg, #F7FAFC 0%, #EBF3FE 40%, #F7FAFC 100%)",
      }}
    >
      {/* Canvas background */}
      <HeroCanvas />

      {/* Parallax blobs */}
      <div
        className="absolute top-20 left-10 w-72 h-72 rounded-full opacity-10 animate-blob"
        style={{
          background: "radial-gradient(circle, #1E6FD6, #22d3ee)",
          transform: `translateY(${scrollY * 0.15}px)`,
        }}
      />
      <div
        className="absolute bottom-32 right-16 w-56 h-56 rounded-full opacity-8 animate-blob"
        style={{
          background: "radial-gradient(circle, #0ea5e9, #1E6FD6)",
          animationDelay: "4s",
          transform: `translateY(${-scrollY * 0.1}px)`,
        }}
      />
      <div
        className="absolute top-1/2 right-1/4 w-32 h-32 rounded-full opacity-15"
        style={{
          background: "radial-gradient(circle, #22d3ee, #1E6FD6)",
          transform: `translateY(${scrollY * 0.25}px)`,
        }}
      />

      {/* Content */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center pt-24">
        {/* Badge */}
        <div
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold mb-8 animate-fade-up"
          style={{
            background: "rgba(30, 111, 214, 0.08)",
            border: "1px solid rgba(30, 111, 214, 0.25)",
            color: "#1E6FD6",
          }}
        >
          <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
          AI-Powered Web &amp; Digital Agency since 2012
        </div>

        {/* Headline */}
        <h1
          className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.08] tracking-tight mb-6 animate-fade-up delay-200"
          style={{ color: "#111827" }}
        >
          We Build <span className="gradient-text">Digital Experiences</span>
          <br />
          That Define Tomorrow
        </h1>

        <p
          className="text-lg sm:text-xl max-w-2xl mx-auto mb-10 animate-fade-up delay-300"
          style={{ color: "#4B5563", lineHeight: "1.7" }}
        >
          AI-powered web development, cutting-edge tech stacks, and data-driven
          digital marketing — all under one roof since 2012.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16 animate-fade-up delay-400">
          <button
            type="button"
            onClick={() =>
              document
                .getElementById("contact")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            className="group px-8 py-4 rounded-full text-white font-semibold text-base transition-all duration-300 hover:scale-105 flex items-center gap-2 justify-center"
            style={{
              background: "linear-gradient(135deg, #1E6FD6 0%, #0ea5e9 100%)",
              boxShadow: "0 8px 32px rgba(30,111,214,0.4)",
            }}
            data-ocid="hero.primary_button"
          >
            Start Your Project
            <span className="group-hover:translate-x-1 transition-transform">
              &#8594;
            </span>
          </button>
          <button
            type="button"
            onClick={() =>
              document
                .getElementById("portfolio")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            className="px-8 py-4 rounded-full font-semibold text-base transition-all duration-300 hover:scale-105"
            style={{
              border: "2px solid #1E6FD6",
              color: "#1E6FD6",
              background: "transparent",
            }}
            data-ocid="hero.secondary_button"
          >
            View Our Work
          </button>
        </div>

        {/* Stats row */}
        <div className="flex flex-wrap justify-center gap-8 text-center animate-fade-up delay-500">
          {[
            { num: "250+", label: "Projects Delivered" },
            { num: "12+", label: "Years Experience" },
            { num: "50+", label: "Tech Experts" },
            { num: "98%", label: "Client Satisfaction" },
          ].map((s) => (
            <div key={s.label}>
              <div className="text-2xl font-bold" style={{ color: "#1E6FD6" }}>
                {s.num}
              </div>
              <div className="text-sm" style={{ color: "#6B7280" }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-fade-up delay-700">
        <span className="text-xs font-medium" style={{ color: "#6B7280" }}>
          Scroll to explore
        </span>
        <div
          className="w-6 h-9 rounded-full border-2 flex items-start justify-center p-1"
          style={{ borderColor: "#1E6FD6" }}
        >
          <div
            className="w-1 h-2 rounded-full animate-scroll-bounce"
            style={{ background: "#1E6FD6" }}
          />
        </div>
      </div>
    </section>
  );
}

// ========== TRUSTED BY MARQUEE ==========
const TRUSTED_BRANDS = [
  "Locationers",
  "JTCgroup",
  "Elevarsports",
  "Credit21",
  "Cardsplug",
  "Wedding Loan",
  "Nexgen Infra",
  "StyleBazaar",
  "MediCare Pro",
  "TechVenture",
  "GreenBuild",
  "FinEdge",
  "AutoDrive",
  "EduPrime",
];

function TrustedBy() {
  const items = [...TRUSTED_BRANDS, ...TRUSTED_BRANDS];
  return (
    <section
      className="py-10 overflow-hidden"
      style={{ background: "#fff", borderBottom: "1px solid #E5E7EB" }}
    >
      <div className="max-w-7xl mx-auto px-4 mb-6 text-center">
        <p
          className="text-sm font-semibold uppercase tracking-widest"
          style={{ color: "#6B7280" }}
        >
          Trusted by innovative companies across India &amp; worldwide
        </p>
      </div>
      <div className="relative">
        <div className="flex gap-6 animate-marquee whitespace-nowrap">
          {items.map((brand, i) => (
            <span
              key={brand + String(i)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-semibold text-sm shrink-0"
              style={{
                background: "#F3F8FF",
                color: "#1E6FD6",
                border: "1px solid rgba(30, 111, 214, 0.15)",
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: "#1E6FD6" }}
              />
              {brand}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

// ========== SERVICES ==========
const SERVICES = [
  {
    title: "Web Development",
    desc: "High-performance websites and web apps built with React, Next.js, and Node.js. Speed, security, and scalability by default.",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="w-7 h-7"
      >
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    ),
  },
  {
    title: "Web Design",
    desc: "Pixel-perfect UI/UX design that converts. From wireframes to fully animated interfaces that captivate your audience.",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="w-7 h-7"
      >
        <circle cx="12" cy="12" r="10" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    ),
  },
  {
    title: "Digital Marketing",
    desc: "Data-driven SEO, PPC, and social campaigns that grow your brand, drive qualified traffic, and maximize ROI.",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="w-7 h-7"
      >
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
  },
  {
    title: "E-Commerce",
    desc: "End-to-end e-commerce solutions on Shopify, WooCommerce & custom platforms — built to sell at scale.",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="w-7 h-7"
      >
        <circle cx="9" cy="21" r="1" />
        <circle cx="20" cy="21" r="1" />
        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
      </svg>
    ),
  },
  {
    title: "Mobile Apps",
    desc: "Cross-platform mobile applications using Flutter and React Native — one codebase, flawless on iOS and Android.",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="w-7 h-7"
      >
        <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
        <line x1="12" y1="18" x2="12.01" y2="18" />
      </svg>
    ),
  },
  {
    title: "AI Solutions",
    desc: "Custom AI integrations — chatbots, predictive analytics, automation pipelines — built with OpenAI, LangChain & TensorFlow.",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="w-7 h-7"
      >
        <path d="M12 2a10 10 0 1 0 10 10" />
        <path d="M12 6v6l4 2" />
        <circle cx="18" cy="8" r="3" />
      </svg>
    ),
  },
];

function ServicesSection() {
  return (
    <section
      id="services"
      className="py-24 px-4"
      style={{ background: "#F7FAFC" }}
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16 reveal">
          <span
            className="inline-block px-4 py-1.5 rounded-full text-sm font-semibold mb-4"
            style={{ background: "#EBF3FE", color: "#1E6FD6" }}
          >
            What We Do
          </span>
          <h2 className="text-4xl font-bold mb-4" style={{ color: "#111827" }}>
            Services Built for{" "}
            <span className="gradient-text">Modern Businesses</span>
          </h2>
          <p className="text-lg max-w-xl mx-auto" style={{ color: "#4B5563" }}>
            From concept to launch, we deliver digital solutions that perform —
            not just look good.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 stagger-children">
          {SERVICES.map((s) => (
            <div
              key={s.title}
              className="service-card bg-white rounded-2xl p-8 cursor-pointer"
              style={{
                boxShadow:
                  "0 4px 24px rgba(30,111,214,0.07), 0 1px 4px rgba(0,0,0,0.04)",
              }}
            >
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center mb-5"
                style={{ background: "#EBF3FE", color: "#1E6FD6" }}
              >
                {s.icon}
              </div>
              <h3
                className="text-xl font-bold mb-3"
                style={{ color: "#111827" }}
              >
                {s.title}
              </h3>
              <p
                className="text-sm leading-relaxed mb-5"
                style={{ color: "#6B7280" }}
              >
                {s.desc}
              </p>
              <button
                type="button"
                className="text-sm font-semibold flex items-center gap-1.5 group"
                style={{ color: "#1E6FD6" }}
              >
                Learn More
                <span className="group-hover:translate-x-1 transition-transform">
                  &#8594;
                </span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ========== AI SOLUTIONS SECTION ==========
const AI_FEATURES = [
  {
    title: "AI Chatbots & Assistants",
    desc: "Deploy intelligent conversational agents that understand context, handle complex queries, and integrate seamlessly with your existing systems — 24/7 customer support on autopilot.",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="w-8 h-8"
      >
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        <circle cx="9" cy="10" r="1" fill="currentColor" />
        <circle cx="12" cy="10" r="1" fill="currentColor" />
        <circle cx="15" cy="10" r="1" fill="currentColor" />
      </svg>
    ),
  },
  {
    title: "Predictive Analytics",
    desc: "Turn raw data into business foresight. Our ML models identify patterns, predict user behavior, forecast demand, and surface actionable insights your team can act on immediately.",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="w-8 h-8"
      >
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
  },
  {
    title: "Smart Automation",
    desc: "Eliminate repetitive workflows with intelligent automation pipelines. From document processing to multi-step business logic — automate with precision and scale effortlessly.",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="w-8 h-8"
      >
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
    ),
  },
];

const AI_TOOLS = [
  "OpenAI GPT-4",
  "LangChain",
  "TensorFlow",
  "Claude API",
  "Hugging Face",
  "Pinecone",
  "LlamaIndex",
  "Vertex AI",
];

function AISolutionsSection() {
  return (
    <section
      id="ai-solutions"
      className="py-28 px-4 relative overflow-hidden"
      style={{
        background:
          "linear-gradient(145deg, #0B2A4A 0%, #0d3460 50%, #0B2A4A 100%)",
      }}
    >
      {/* Background decoration */}
      <div
        className="absolute top-0 left-0 w-full h-full opacity-5"
        style={{
          backgroundImage: `radial-gradient(circle at 20% 50%, #1E6FD6 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, #22d3ee 0%, transparent 40%)`,
        }}
      />
      <div
        className="absolute top-1/4 right-10 w-64 h-64 rounded-full opacity-5"
        style={{ background: "radial-gradient(circle, #22d3ee, transparent)" }}
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16 reveal">
          <span
            className="inline-block px-4 py-1.5 rounded-full text-sm font-semibold mb-4"
            style={{
              background: "rgba(30, 111, 214, 0.2)",
              color: "#60a5fa",
              border: "1px solid rgba(30, 111, 214, 0.3)",
            }}
          >
            &#129302; AI-Powered Development
          </span>
          <h2 className="text-4xl lg:text-5xl font-bold mb-6 text-white">
            Intelligence Built Into{" "}
            <span className="shimmer-text">Every Line of Code</span>
          </h2>
          <p className="text-lg max-w-2xl mx-auto" style={{ color: "#94a3b8" }}>
            We don't just add AI as a feature — we architect it into the
            foundation of your product, making every interaction smarter,
            faster, and more personalized.
          </p>
        </div>

        {/* AI Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7 mb-16 stagger-children">
          {AI_FEATURES.map((f) => (
            <div
              key={f.title}
              className="ai-card rounded-2xl p-8 relative overflow-hidden"
            >
              <div
                className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-5"
                style={{
                  background: "radial-gradient(circle, #22d3ee, transparent)",
                }}
              />
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center mb-5"
                style={{
                  background: "rgba(30, 111, 214, 0.2)",
                  color: "#60a5fa",
                }}
              >
                {f.icon}
              </div>
              <h3 className="text-xl font-bold text-white mb-3">{f.title}</h3>
              <p
                className="text-sm leading-relaxed"
                style={{ color: "#94a3b8" }}
              >
                {f.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Tools */}
        <div className="reveal">
          <p
            className="text-center text-sm font-semibold uppercase tracking-widest mb-6"
            style={{ color: "#64748b" }}
          >
            Powered by the world's leading AI frameworks
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {AI_TOOLS.map((tool) => (
              <span
                key={tool}
                className="px-4 py-2 rounded-full text-sm font-semibold"
                style={{
                  background: "rgba(30, 111, 214, 0.12)",
                  color: "#93c5fd",
                  border: "1px solid rgba(30, 111, 214, 0.25)",
                }}
              >
                {tool}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ========== TECH STACK ==========
const TECH_STACK = [
  { name: "React", color: "#61dafb" },
  { name: "Next.js", color: "#000" },
  { name: "Node.js", color: "#5fa04e" },
  { name: "Python", color: "#3776ab" },
  { name: "TypeScript", color: "#3178c6" },
  { name: "Flutter", color: "#54c5f8" },
  { name: "AWS", color: "#ff9900" },
  { name: "Docker", color: "#2496ed" },
  { name: "Kubernetes", color: "#326ce5" },
  { name: "GraphQL", color: "#e535ab" },
  { name: "TensorFlow", color: "#ff6f00" },
  { name: "OpenAI", color: "#10a37f" },
];

function TechStackSection() {
  return (
    <section
      id="technologies"
      className="py-24 px-4"
      style={{ background: "#fff" }}
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left */}
          <div className="reveal-left">
            <span
              className="inline-block px-4 py-1.5 rounded-full text-sm font-semibold mb-4"
              style={{ background: "#EBF3FE", color: "#1E6FD6" }}
            >
              Our Stack
            </span>
            <h2
              className="text-4xl font-bold mb-5"
              style={{ color: "#111827" }}
            >
              We Work With{" "}
              <span className="gradient-text">The Future's Stack</span>
            </h2>
            <p
              className="text-lg leading-relaxed mb-6"
              style={{ color: "#4B5563" }}
            >
              Every technology choice is intentional. We don't follow trends —
              we evaluate, test, and adopt tools that genuinely improve outcomes
              for our clients.
            </p>
            <ul className="space-y-3">
              {[
                "Enterprise-grade React & Next.js architectures",
                "Cloud-native deployments on AWS & GCP",
                "AI/ML integrations with LLMs & vector DBs",
                "DevOps with Docker, K8s & CI/CD pipelines",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm"
                  style={{ color: "#4B5563" }}
                >
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                    style={{ background: "#EBF3FE" }}
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      fill="none"
                      className="w-3 h-3"
                      stroke="#1E6FD6"
                      strokeWidth="2"
                    >
                      <polyline points="3 8 7 12 13 4" />
                    </svg>
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Right: tiles */}
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 stagger-children">
            {TECH_STACK.map((tech) => (
              <div
                key={tech.name}
                className="tech-tile bg-white rounded-xl p-4 flex flex-col items-center gap-2 cursor-default"
                style={{
                  border: "1.5px solid #E5E7EB",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                }}
              >
                <span
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-black"
                  style={{ background: `${tech.color}18`, color: tech.color }}
                >
                  {tech.name.charAt(0)}
                </span>
                <span
                  className="text-xs font-semibold text-center"
                  style={{ color: "#374151" }}
                >
                  {tech.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ========== STATS ==========
function StatItem({
  target,
  suffix,
  label,
}: { target: number; suffix: string; label: string }) {
  const { ref, display } = useCountUp(target, suffix);
  return (
    <div ref={ref} className="text-center px-6">
      <div
        className="text-5xl lg:text-6xl font-black mb-2"
        style={{ color: "#1E6FD6" }}
      >
        {display}
      </div>
      <div className="text-base font-medium" style={{ color: "#4B5563" }}>
        {label}
      </div>
    </div>
  );
}

function StatsSection() {
  return (
    <section
      id="about"
      className="py-24 px-4 relative overflow-hidden"
      style={{ background: "#F3F8FF" }}
    >
      {/* Wavy decoration */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 320'%3E%3Cpath fill='%231E6FD6' fill-opacity='0.07' d='M0,96L48,112C96,128,192,160,288,186.7C384,213,480,235,576,213.3C672,192,768,128,864,128C960,128,1056,192,1152,197.3C1248,203,1344,149,1392,122.7L1440,96L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z'%3E%3C/path%3E%3C/svg%3E")`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "bottom",
          backgroundSize: "cover",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="text-center mb-16 reveal">
          <span
            className="inline-block px-4 py-1.5 rounded-full text-sm font-semibold mb-4"
            style={{ background: "#EBF3FE", color: "#1E6FD6" }}
          >
            By The Numbers
          </span>
          <h2 className="text-4xl font-bold" style={{ color: "#111827" }}>
            D3Logics <span className="gradient-text">Impact</span>
          </h2>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          <StatItem target={250} suffix="+" label="Projects Delivered" />
          <StatItem target={12} suffix="+" label="Years Experience" />
          <StatItem target={50} suffix="+" label="Tech Experts" />
          <StatItem target={98} suffix="%" label="Client Satisfaction" />
        </div>
      </div>
    </section>
  );
}

// ========== INDUSTRIES ==========
const INDUSTRIES = [
  { name: "Real Estate", icon: "🏢" },
  { name: "Healthcare", icon: "🏥" },
  { name: "Education", icon: "🎓" },
  { name: "E-Learning", icon: "💻" },
  { name: "Banking", icon: "🏦" },
  { name: "Travel", icon: "✈️" },
  { name: "B2B SaaS", icon: "⚙️" },
  { name: "B2C Retail", icon: "🛍️" },
  { name: "Startups", icon: "🚀" },
  { name: "Media", icon: "📺" },
  { name: "Food & Restaurant", icon: "🍽️" },
  { name: "Automotive", icon: "🚗" },
];

function IndustriesSection() {
  return (
    <section className="py-24 px-4" style={{ background: "#fff" }}>
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-14 reveal">
          <span
            className="inline-block px-4 py-1.5 rounded-full text-sm font-semibold mb-4"
            style={{ background: "#EBF3FE", color: "#1E6FD6" }}
          >
            Industries
          </span>
          <h2 className="text-4xl font-bold" style={{ color: "#111827" }}>
            Industries We <span className="gradient-text">Serve</span>
          </h2>
          <p
            className="text-lg max-w-xl mx-auto mt-4"
            style={{ color: "#4B5563" }}
          >
            Deep domain expertise across 12+ verticals — we speak your
            industry's language.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 stagger-children">
          {INDUSTRIES.map((ind) => (
            <div
              key={ind.name}
              className="flex flex-col items-center gap-3 p-5 rounded-2xl cursor-default transition-all duration-300 hover:-translate-y-2 group"
              style={{
                background: "#F7FAFC",
                border: "1.5px solid #E5E7EB",
              }}
            >
              <span className="text-3xl">{ind.icon}</span>
              <span
                className="text-xs font-semibold text-center"
                style={{ color: "#374151" }}
              >
                {ind.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ========== PORTFOLIO ==========
const PORTFOLIO_ITEMS = [
  {
    name: "Locationers",
    category: "Web",
    tag: "Web",
    gradient: "linear-gradient(135deg, #1E6FD6 0%, #0ea5e9 100%)",
  },
  {
    name: "Wedding Loan",
    category: "Fintech",
    tag: "Web",
    gradient: "linear-gradient(135deg, #7c3aed 0%, #c026d3 100%)",
  },
  {
    name: "Credit21",
    category: "Finance",
    tag: "AI",
    gradient: "linear-gradient(135deg, #059669 0%, #0ea5e9 100%)",
  },
  {
    name: "Cardsplug",
    category: "eCommerce",
    tag: "eCommerce",
    gradient: "linear-gradient(135deg, #d97706 0%, #dc2626 100%)",
  },
  {
    name: "JTCgroup",
    category: "Corporate",
    tag: "Web",
    gradient: "linear-gradient(135deg, #0B2A4A 0%, #1E6FD6 100%)",
  },
  {
    name: "Elevarsports",
    category: "Mobile App",
    tag: "Mobile",
    gradient: "linear-gradient(135deg, #16a34a 0%, #22d3ee 100%)",
  },
];

const PORTFOLIO_FILTERS = ["All", "Web", "eCommerce", "Mobile", "AI"];

function PortfolioSection() {
  const [filter, setFilter] = useState("All");
  const filtered =
    filter === "All"
      ? PORTFOLIO_ITEMS
      : PORTFOLIO_ITEMS.filter((p) => p.tag === filter);

  return (
    <section
      id="portfolio"
      className="py-24 px-4"
      style={{ background: "#F7FAFC" }}
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12 reveal">
          <span
            className="inline-block px-4 py-1.5 rounded-full text-sm font-semibold mb-4"
            style={{ background: "#EBF3FE", color: "#1E6FD6" }}
          >
            Our Work
          </span>
          <h2 className="text-4xl font-bold mb-4" style={{ color: "#111827" }}>
            Work That <span className="gradient-text">Speaks For Itself</span>
          </h2>

          {/* Filter tabs */}
          <div className="flex flex-wrap justify-center gap-2 mt-8">
            {PORTFOLIO_FILTERS.map((f) => (
              <button
                type="button"
                key={f}
                onClick={() => setFilter(f)}
                className="px-5 py-2 rounded-full text-sm font-semibold transition-all duration-300"
                style={{
                  background: filter === f ? "#1E6FD6" : "#fff",
                  color: filter === f ? "#fff" : "#4B5563",
                  border: `1.5px solid ${filter === f ? "#1E6FD6" : "#E5E7EB"}`,
                }}
                data-ocid="portfolio.tab"
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 stagger-children">
          {filtered.map((p) => (
            <div
              key={p.name}
              className="portfolio-card relative rounded-2xl overflow-hidden cursor-pointer"
              style={{ height: "280px" }}
            >
              <div
                className="absolute inset-0"
                style={{ background: p.gradient }}
              />
              {/* Pattern overlay */}
              <div
                className="absolute inset-0 opacity-10"
                style={{
                  backgroundImage: `radial-gradient(circle at 20% 50%, white 1px, transparent 1px),
                    radial-gradient(circle at 80% 20%, white 1px, transparent 1px)`,
                  backgroundSize: "40px 40px",
                }}
              />
              {/* Default content */}
              <div className="absolute inset-0 flex flex-col items-start justify-end p-7">
                <span
                  className="text-xs font-bold uppercase tracking-widest mb-2 px-3 py-1 rounded-full"
                  style={{
                    background: "rgba(255,255,255,0.15)",
                    color: "rgba(255,255,255,0.9)",
                  }}
                >
                  {p.category}
                </span>
                <h3 className="text-2xl font-black text-white">{p.name}</h3>
              </div>
              {/* Hover overlay */}
              <div
                className="overlay absolute inset-0 flex flex-col items-center justify-center"
                style={{ background: "rgba(11, 42, 74, 0.88)" }}
              >
                <h3 className="text-2xl font-black text-white mb-2">
                  {p.name}
                </h3>
                <p className="text-sm text-blue-300 mb-5">{p.category}</p>
                <button
                  type="button"
                  className="px-5 py-2 rounded-full text-sm font-semibold text-white"
                  style={{ border: "2px solid rgba(255,255,255,0.6)" }}
                >
                  View Project
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ========== TESTIMONIALS ==========
const TESTIMONIALS = [
  {
    name: "Rahul Sharma",
    role: "CEO, TechVenture India",
    quote:
      "D3Logics transformed our outdated portal into a stunning, high-performance platform. Their AI chatbot integration reduced our support load by 60%. Exceptional work.",
    rating: 5,
  },
  {
    name: "Priya Mehta",
    role: "Founder, StyleBazaar",
    quote:
      "The eCommerce store they built for us loads in under 2 seconds and converts beautifully. ROI was visible within 30 days. Professional, responsive, and technically excellent.",
    rating: 5,
  },
  {
    name: "Arjun Patel",
    role: "CTO, FinEdge Solutions",
    quote:
      "Their React + Node.js architecture is clean, scalable, and well-documented. The team understood our compliance requirements and delivered on time without a single deadline miss.",
    rating: 5,
  },
  {
    name: "Neha Singh",
    role: "Marketing Head, GreenBuild",
    quote:
      "Digital marketing results were phenomenal — organic traffic up 180% in 4 months. Their data-driven approach sets them apart from every other agency we've worked with.",
    rating: 5,
  },
  {
    name: "Vikram Joshi",
    role: "Director, MediCare Pro",
    quote:
      "The Flutter app they built for us has a 4.8 star rating on both stores. The UX is genuinely delightful, and the backend handles 10,000+ daily active users without a hiccup.",
    rating: 5,
  },
];

function TestimonialsSection() {
  const [current, setCurrent] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startAuto = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setCurrent((c) => (c + 1) % TESTIMONIALS.length);
    }, 4000);
  }, []);

  useEffect(() => {
    startAuto();
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [startAuto]);

  const goTo = (i: number) => {
    setCurrent(i);
    startAuto();
  };

  const visible = [
    (current - 1 + TESTIMONIALS.length) % TESTIMONIALS.length,
    current,
    (current + 1) % TESTIMONIALS.length,
  ];

  return (
    <section
      className="py-24 px-4 overflow-hidden"
      style={{ background: "#F7FAFC" }}
    >
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-14 reveal">
          <span
            className="inline-block px-4 py-1.5 rounded-full text-sm font-semibold mb-4"
            style={{ background: "#EBF3FE", color: "#1E6FD6" }}
          >
            Testimonials
          </span>
          <h2 className="text-4xl font-bold" style={{ color: "#111827" }}>
            What Our <span className="gradient-text">Clients Say</span>
          </h2>
        </div>

        {/* Carousel */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {visible.map((idx, pos) => {
            const t = TESTIMONIALS[idx];
            const isCenter = pos === 1;
            return (
              <button
                type="button"
                key={idx}
                onClick={() => goTo(idx)}
                className="rounded-2xl p-8 cursor-pointer transition-all duration-500 text-left w-full"
                style={{
                  background: isCenter ? "#1E6FD6" : "#fff",
                  boxShadow: isCenter
                    ? "0 20px 50px rgba(30,111,214,0.35)"
                    : "0 4px 24px rgba(0,0,0,0.06)",
                  transform: isCenter ? "scale(1.04)" : "scale(0.96)",
                  opacity: isCenter ? 1 : 0.75,
                }}
              >
                {/* Stars */}
                <div className="flex gap-1 mb-4">
                  {/* biome-ignore lint/suspicious/noArrayIndexKey: static list */}
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <svg
                      aria-hidden="true"
                      key={`star-${String(idx)}-${String(i)}`}
                      viewBox="0 0 16 16"
                      className="w-4 h-4"
                      fill={isCenter ? "#fbbf24" : "#1E6FD6"}
                    >
                      <path d="M8 1l1.8 3.6 4 .6-2.9 2.8.7 4L8 10l-3.6 2 .7-4L2.2 5.2l4-.6z" />
                    </svg>
                  ))}
                </div>
                <p
                  className="text-sm leading-relaxed mb-6"
                  style={{
                    color: isCenter ? "rgba(255,255,255,0.9)" : "#4B5563",
                  }}
                >
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div>
                  <div
                    className="font-bold text-sm"
                    style={{ color: isCenter ? "#fff" : "#111827" }}
                  >
                    {t.name}
                  </div>
                  <div
                    className="text-xs"
                    style={{
                      color: isCenter ? "rgba(255,255,255,0.7)" : "#6B7280",
                    }}
                  >
                    {t.role}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Dots */}
        <div className="flex justify-center gap-2">
          {/* biome-ignore lint/suspicious/noArrayIndexKey: ordered navigation dots */}
          {TESTIMONIALS.map((_, i) => (
            <button
              type="button"
              key={`testimonial-dot-${String(i)}`}
              onClick={() => goTo(i)}
              className="rounded-full transition-all duration-300"
              style={{
                width: i === current ? "24px" : "8px",
                height: "8px",
                background: i === current ? "#1E6FD6" : "#CBD5E1",
              }}
              aria-label={`Go to testimonial ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

// ========== PROCESS ==========
const PROCESS_STEPS = [
  {
    step: "01",
    title: "Discovery",
    desc: "Deep dive into your goals, audience, and technical requirements to build a clear project roadmap.",
  },
  {
    step: "02",
    title: "Designing",
    desc: "Wireframes, UI prototypes, and design systems crafted to match your brand and delight your users.",
  },
  {
    step: "03",
    title: "Development",
    desc: "Agile sprints with weekly demos. Clean code, tested thoroughly, and built for long-term maintainability.",
  },
  {
    step: "04",
    title: "Launch",
    desc: "Smooth deployment with CI/CD pipelines, monitoring, performance tuning, and post-launch support.",
  },
];

function ProcessSection() {
  return (
    <section className="py-24 px-4" style={{ background: "#fff" }}>
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16 reveal">
          <span
            className="inline-block px-4 py-1.5 rounded-full text-sm font-semibold mb-4"
            style={{ background: "#EBF3FE", color: "#1E6FD6" }}
          >
            How We Work
          </span>
          <h2 className="text-4xl font-bold" style={{ color: "#111827" }}>
            Our <span className="gradient-text">Process</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative stagger-children">
          {PROCESS_STEPS.map((s, i) => (
            <div key={s.step} className="relative">
              {/* Connector line */}
              {i < PROCESS_STEPS.length - 1 && (
                <div
                  className="hidden md:block absolute top-8 left-2/3 w-full h-0.5"
                  style={{
                    background: "linear-gradient(90deg, #1E6FD6, #E5E7EB)",
                    zIndex: 0,
                  }}
                />
              )}
              <div className="relative z-10 text-center">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5 font-black text-xl"
                  style={{
                    background: "linear-gradient(135deg, #1E6FD6, #0ea5e9)",
                    color: "#fff",
                    boxShadow: "0 8px 24px rgba(30,111,214,0.35)",
                  }}
                >
                  {s.step}
                </div>
                <h3
                  className="text-xl font-bold mb-3"
                  style={{ color: "#111827" }}
                >
                  {s.title}
                </h3>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "#6B7280" }}
                >
                  {s.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ========== FAQ ==========
const FAQS = [
  {
    q: "What technologies do you specialize in?",
    a: "We specialize in React, Next.js, Node.js, Python, Flutter, and cloud platforms like AWS and GCP. We also integrate AI/ML using OpenAI, LangChain, and TensorFlow. Our stack is always evolving with the industry.",
  },
  {
    q: "How long does it take to build a website?",
    a: "A standard informational website takes 3–4 weeks. A custom web application or e-commerce platform typically takes 6–12 weeks depending on scope, features, and integrations required.",
  },
  {
    q: "Do you provide AI integration for existing projects?",
    a: "Absolutely. We can integrate AI features — chatbots, recommendation engines, predictive analytics, or smart automation — into your existing codebase. We assess your architecture first and propose the cleanest approach.",
  },
  {
    q: "What is your development process?",
    a: "We follow an agile, sprint-based process: Discovery → Design → Development → Testing → Launch. You get weekly progress demos, a Slack channel for real-time updates, and a dedicated project manager throughout.",
  },
  {
    q: "Do you offer post-launch support and maintenance?",
    a: "Yes. We offer flexible maintenance plans covering bug fixes, performance monitoring, security patches, feature enhancements, and priority support. Think of us as your long-term tech partner.",
  },
  {
    q: "Can you handle large-scale enterprise projects?",
    a: "Yes. We've delivered systems handling 100,000+ daily users with complex integrations. Our team includes senior architects, backend engineers, DevOps specialists, and AI/ML engineers for enterprise-grade delivery.",
  },
];

function FAQSection() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section className="py-24 px-4" style={{ background: "#F7FAFC" }}>
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-14 reveal">
          <span
            className="inline-block px-4 py-1.5 rounded-full text-sm font-semibold mb-4"
            style={{ background: "#EBF3FE", color: "#1E6FD6" }}
          >
            FAQ
          </span>
          <h2 className="text-4xl font-bold" style={{ color: "#111827" }}>
            Frequently Asked <span className="gradient-text">Questions</span>
          </h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, i) => (
            <div
              key={faq.q.slice(0, 20)}
              className="rounded-2xl overflow-hidden transition-all duration-300"
              style={{
                background: "#fff",
                border: `1.5px solid ${open === i ? "#1E6FD6" : "#E5E7EB"}`,
                boxShadow:
                  open === i ? "0 4px 24px rgba(30,111,214,0.1)" : "none",
              }}
            >
              <button
                type="button"
                className="w-full flex items-center justify-between p-6 text-left"
                onClick={() => setOpen(open === i ? null : i)}
                data-ocid="faq.toggle"
              >
                <span
                  className="font-semibold text-base pr-4"
                  style={{ color: "#111827" }}
                >
                  {faq.q}
                </span>
                <span
                  className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300"
                  style={{
                    background: open === i ? "#1E6FD6" : "#F3F8FF",
                    color: open === i ? "#fff" : "#1E6FD6",
                    transform: open === i ? "rotate(45deg)" : "rotate(0deg)",
                  }}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="w-4 h-4"
                  >
                    <line x1="8" y1="3" x2="8" y2="13" />
                    <line x1="3" y1="8" x2="13" y2="8" />
                  </svg>
                </span>
              </button>
              <div
                className="overflow-hidden transition-all duration-400"
                style={{
                  maxHeight: open === i ? "300px" : "0",
                  opacity: open === i ? 1 : 0,
                }}
              >
                <p
                  className="px-6 pb-6 text-sm leading-relaxed"
                  style={{ color: "#4B5563" }}
                >
                  {faq.a}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ========== CTA BANNER ==========
function CTABanner() {
  return (
    <section
      className="py-24 px-4 relative overflow-hidden"
      style={{
        background:
          "linear-gradient(135deg, #1558b0 0%, #1E6FD6 50%, #0ea5e9 100%)",
      }}
    >
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `radial-gradient(circle at 10% 50%, white 1px, transparent 1px),
            radial-gradient(circle at 90% 20%, white 1px, transparent 1px)`,
          backgroundSize: "50px 50px",
        }}
      />
      <div className="relative z-10 max-w-4xl mx-auto text-center">
        <h2 className="text-4xl lg:text-5xl font-black text-white mb-5 reveal">
          Ready to Build Something{" "}
          <span style={{ color: "#bfdbfe" }}>Extraordinary?</span>
        </h2>
        <p className="text-xl text-blue-100 mb-10 reveal">
          Let's talk about your next big idea. We'll respond within 2 business
          hours.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center reveal">
          <button
            type="button"
            onClick={() =>
              document
                .getElementById("contact")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            className="px-10 py-4 rounded-full font-bold text-base transition-all duration-300 hover:scale-105"
            style={{
              background: "#fff",
              color: "#1E6FD6",
              boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
            }}
            data-ocid="cta.primary_button"
          >
            Let&rsquo;s Talk &rarr;
          </button>
          <a
            href="tel:7300044478"
            className="px-10 py-4 rounded-full font-bold text-base border-2 border-white text-white transition-all duration-300 hover:bg-white hover:text-blue-600"
          >
            Call +91 7300044478
          </a>
        </div>
      </div>
    </section>
  );
}

// ========== CONTACT ==========
function ContactSection() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    service: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <section id="contact" className="py-24 px-4" style={{ background: "#fff" }}>
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-14 reveal">
          <span
            className="inline-block px-4 py-1.5 rounded-full text-sm font-semibold mb-4"
            style={{ background: "#EBF3FE", color: "#1E6FD6" }}
          >
            Get In Touch
          </span>
          <h2 className="text-4xl font-bold" style={{ color: "#111827" }}>
            Start Your <span className="gradient-text">Project Today</span>
          </h2>
          <p
            className="text-lg max-w-xl mx-auto mt-4"
            style={{ color: "#4B5563" }}
          >
            Tell us about your vision. We'll respond with a detailed proposal
            within 24 hours.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          {/* Info */}
          <div className="reveal-left">
            <div className="space-y-6 mb-10">
              {[
                {
                  label: "Phone",
                  value: "+91 7300044478",
                  icon: (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="w-5 h-5"
                    >
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.38 2 2 0 0 1 3.6 1.21h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.95a16 16 0 0 0 6 6l.95-.95a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                  ),
                },
                {
                  label: "Email",
                  value: "d3logicsindia@gmail.com",
                  icon: (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="w-5 h-5"
                    >
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                      <polyline points="22,6 12,13 2,6" />
                    </svg>
                  ),
                },
                {
                  label: "Address",
                  value:
                    "First Floor, Shree Pragya Tower, 52/S-8, Tonk Rd, Jaipur, Rajasthan 302033",
                  icon: (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="w-5 h-5"
                    >
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  ),
                },
              ].map((item) => (
                <div key={item.label} className="flex items-start gap-4">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: "#EBF3FE", color: "#1E6FD6" }}
                  >
                    {item.icon}
                  </div>
                  <div>
                    <p
                      className="text-xs font-semibold uppercase tracking-wider mb-1"
                      style={{ color: "#6B7280" }}
                    >
                      {item.label}
                    </p>
                    <p
                      className="text-sm font-medium"
                      style={{ color: "#111827" }}
                    >
                      {item.value}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Why choose us */}
            <div
              className="rounded-2xl p-7"
              style={{
                background: "#F3F8FF",
                border: "1.5px solid rgba(30,111,214,0.15)",
              }}
            >
              <h4 className="font-bold mb-4" style={{ color: "#111827" }}>
                Why D3Logics?
              </h4>
              <ul className="space-y-3">
                {[
                  "12+ years delivering web & app solutions in Jaipur",
                  "Full-stack team: designers, devs, AI engineers & marketers",
                  "Fixed-price quotes — no surprise invoices",
                  "Dedicated project manager & weekly status updates",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm"
                    style={{ color: "#4B5563" }}
                  >
                    <span style={{ color: "#1E6FD6", marginTop: 2 }}>
                      &#10003;
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Form */}
          <div className="reveal-right">
            {submitted ? (
              <div
                className="rounded-2xl p-12 text-center"
                style={{ background: "#F3F8FF", border: "2px solid #1E6FD6" }}
                data-ocid="contact.success_state"
              >
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5"
                  style={{ background: "#1E6FD6" }}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="white"
                    strokeWidth="2.5"
                    className="w-8 h-8"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <h3
                  className="text-2xl font-bold mb-3"
                  style={{ color: "#111827" }}
                >
                  Message Received!
                </h3>
                <p style={{ color: "#4B5563" }}>
                  We'll get back to you within 24 hours with a tailored
                  proposal.
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="space-y-5"
                data-ocid="contact.modal"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-sm font-semibold mb-2"
                      style={{ color: "#374151" }}
                    >
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                      id="contact-name"
                      placeholder="Your full name"
                      className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-200 focus:ring-2"
                      style={{
                        border: "1.5px solid #E5E7EB",
                        background: "#F9FAFB",
                        color: "#111827",
                      }}
                      data-ocid="contact.input"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-sm font-semibold mb-2"
                      style={{ color: "#374151" }}
                    >
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                      }
                      id="contact-email"
                      placeholder="your@email.com"
                      className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-200"
                      style={{
                        border: "1.5px solid #E5E7EB",
                        background: "#F9FAFB",
                        color: "#111827",
                      }}
                      data-ocid="contact.input"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-sm font-semibold mb-2"
                      style={{ color: "#374151" }}
                    >
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) =>
                        setForm({ ...form, phone: e.target.value })
                      }
                      id="contact-phone"
                      placeholder="+91 XXXXXXXXXX"
                      className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-200"
                      style={{
                        border: "1.5px solid #E5E7EB",
                        background: "#F9FAFB",
                        color: "#111827",
                      }}
                      data-ocid="contact.input"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-service"
                      className="block text-sm font-semibold mb-2"
                      style={{ color: "#374151" }}
                    >
                      Service Needed
                    </label>
                    <select
                      value={form.service}
                      onChange={(e) =>
                        setForm({ ...form, service: e.target.value })
                      }
                      className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-200"
                      style={{
                        border: "1.5px solid #E5E7EB",
                        background: "#F9FAFB",
                        color: form.service ? "#111827" : "#9CA3AF",
                      }}
                      data-ocid="contact.select"
                    >
                      <option value="">Select a service</option>
                      <option>Web Development</option>
                      <option>Web Design</option>
                      <option>AI Solutions</option>
                      <option>Digital Marketing</option>
                      <option>Mobile App</option>
                      <option>E-Commerce</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-semibold mb-2"
                    style={{ color: "#374151" }}
                  >
                    Project Details *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={form.message}
                    onChange={(e) =>
                      setForm({ ...form, message: e.target.value })
                    }
                    id="contact-message"
                    placeholder="Tell us about your project, goals, timeline, and budget..."
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none resize-none transition-all duration-200"
                    style={{
                      border: "1.5px solid #E5E7EB",
                      background: "#F9FAFB",
                      color: "#111827",
                    }}
                    data-ocid="contact.textarea"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-4 rounded-xl font-bold text-white transition-all duration-300 hover:scale-[1.02]"
                  style={{
                    background:
                      "linear-gradient(135deg, #1E6FD6 0%, #0ea5e9 100%)",
                    boxShadow: "0 8px 24px rgba(30,111,214,0.4)",
                  }}
                  data-ocid="contact.submit_button"
                >
                  Send Message &rarr;
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ========== FOOTER ==========
function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer style={{ background: "#0B2A4A" }} className="text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-1 mb-4">
              <span className="text-2xl font-bold" style={{ color: "#60a5fa" }}>
                D3
              </span>
              <span className="text-2xl font-bold text-white">Logics</span>
            </div>
            <p
              className="text-sm leading-relaxed mb-5"
              style={{ color: "#94a3b8" }}
            >
              Building next-generation digital experiences with AI-powered
              development, creative design, and data-driven marketing from
              Jaipur, India.
            </p>
            {/* Social */}
            <div className="flex gap-3">
              {[
                { label: "Facebook", icon: "f", href: "https://facebook.com" },
                { label: "Twitter", icon: "𝕏", href: "https://twitter.com" },
                { label: "LinkedIn", icon: "in", href: "https://linkedin.com" },
                {
                  label: "Instagram",
                  icon: "ig",
                  href: "https://instagram.com",
                },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 hover:scale-110"
                  style={{
                    background: "rgba(255,255,255,0.08)",
                    color: "#94a3b8",
                  }}
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {[
            {
              title: "Services",
              links: [
                "Web Development",
                "Web Design",
                "Digital Marketing",
                "E-Commerce",
                "Mobile Apps",
                "AI Solutions",
              ],
            },
            {
              title: "Company",
              links: [
                "About Us",
                "Our Process",
                "Portfolio",
                "Testimonials",
                "Blog",
                "Careers",
              ],
            },
            {
              title: "Contact",
              links: [
                "+91 7300044478",
                "d3logicsindia@gmail.com",
                "Jaipur, Rajasthan",
                "Mon–Sat, 9AM–7PM",
              ],
            },
          ].map((col) => (
            <div key={col.title}>
              <h4
                className="font-bold text-sm uppercase tracking-widest mb-5"
                style={{ color: "#e2e8f0" }}
              >
                {col.title}
              </h4>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link}>
                    <a
                      href="/"
                      className="text-sm transition-colors duration-200 hover:text-blue-400"
                      style={{ color: "#94a3b8" }}
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div
          className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8"
          style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}
        >
          <p className="text-sm" style={{ color: "#64748b" }}>
            &copy; {year} D3Logics. All Rights Reserved.
          </p>
          <p className="text-sm" style={{ color: "#475569" }}>
            Built with &#10084; using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
              className="text-blue-400 hover:text-blue-300 transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

// ========== APP ==========
export default function App() {
  useReveal();

  return (
    <div className="relative">
      <AnnouncementBar />
      <Navigation />
      <main>
        <HeroSection />
        <TrustedBy />
        <ServicesSection />
        <AISolutionsSection />
        <TechStackSection />
        <StatsSection />
        <IndustriesSection />
        <PortfolioSection />
        <TestimonialsSection />
        <ProcessSection />
        <FAQSection />
        <CTABanner />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
