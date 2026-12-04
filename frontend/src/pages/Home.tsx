import {
  ArrowRight,
  Award,
  BookCheck,
  BookOpen,
  BrainCircuit,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronRight,
  Compass,
  FileCheck2,
  GraduationCap,
  Layers,
  LineChart,
  MessageSquare,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import StarRating from "../components/public/StarRating";
import { WordsPullUp } from "../components/ui/words-pull-up";
import { reviewsService, type ReviewItem } from "../services/reviewsService";

export default function Home() {
  const [featuredReviews, setFeaturedReviews] = useState<ReviewItem[]>([]);
  const [activeTab, setActiveTab] = useState<"revision" | "quiz" | "roadmap">("revision");
  const heroRef = useRef<HTMLDivElement>(null);
  const parallaxLayerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    reviewsService.getReviews().then((items) => {
      setFeaturedReviews(items.slice(0, 3));
    });
  }, []);

  useEffect(() => {
    const hero = heroRef.current;
    const parallaxLayer = parallaxLayerRef.current;

    if (
      !hero ||
      !parallaxLayer ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const clamp = (value: number) => Math.max(-1, Math.min(1, value));
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let isVisible = false;
    let frameId: number | null = null;
    let lastFrameTime = 0;

    const stopAnimation = () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
        frameId = null;
      }
      lastFrameTime = 0;
    };

    const animate = (time: number) => {
      frameId = null;
      if (!isVisible) return;

      const elapsed = lastFrameTime === 0 ? 1000 / 60 : Math.min(time - lastFrameTime, 50);
      lastFrameTime = time;
      const smoothing = 1 - Math.pow(1 - 0.06, elapsed / (1000 / 60));
      current.x += (target.x - current.x) * smoothing;
      current.y += (target.y - current.y) * smoothing;

      const isSettled =
        Math.abs(target.x - current.x) < 0.001 && Math.abs(target.y - current.y) < 0.001;
      if (isSettled) {
        current.x = target.x;
        current.y = target.y;
      }

      parallaxLayer.style.transform =
        `translate3d(${current.x * 28}px, ${current.y * 24}px, 0) ` +
        `rotateX(${-current.y * 3.5}deg) rotateY(${current.x * 3.5}deg) scale(1.14)`;
      hero.style.setProperty("--px", `${current.x * 28}px`);
      hero.style.setProperty("--py", `${current.y * 24}px`);

      if (!isSettled) {
        frameId = window.requestAnimationFrame(animate);
      } else {
        lastFrameTime = 0;
      }
    };

    const startAnimation = () => {
      if (isVisible && frameId === null) {
        frameId = window.requestAnimationFrame(animate);
      }
    };

    const resetTarget = () => {
      target.x = 0;
      target.y = 0;
      startAnimation();
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!(event.target instanceof Node) || !hero.contains(event.target)) {
        resetTarget();
        return;
      }
      if (window.innerWidth === 0 || window.innerHeight === 0) return;
      target.x = clamp((event.clientX / window.innerWidth) * 2 - 1);
      target.y = clamp((event.clientY / window.innerHeight) * 2 - 1);
      startAnimation();
    };

    const handlePointerOut = (event: PointerEvent) => {
      if (!(event.relatedTarget instanceof Node) || !hero.contains(event.relatedTarget)) {
        resetTarget();
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible) {
        startAnimation();
      } else {
        stopAnimation();
        target.x = 0;
        target.y = 0;
        current.x = 0;
        current.y = 0;
        parallaxLayer.style.transform =
          "translate3d(0px, 0px, 0) rotateX(0deg) rotateY(0deg) scale(1.14)";
        hero.style.setProperty("--px", "0px");
        hero.style.setProperty("--py", "0px");
      }
    });

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerout", handlePointerOut);
    window.addEventListener("pointerup", resetTarget);
    window.addEventListener("pointercancel", resetTarget);
    observer.observe(hero);

    return () => {
      stopAnimation();
      observer.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerout", handlePointerOut);
      window.removeEventListener("pointerup", resetTarget);
      window.removeEventListener("pointercancel", resetTarget);
      hero.style.removeProperty("--px");
      hero.style.removeProperty("--py");
    };
  }, []);

  const featureCards = [
    {
      icon: BookOpen,
      tag: "Academic Core",
      title: "Learn",
      description:
        "Organize subjects, notes, syllabus progress, and assignments with contextual deadline tracking.",
      path: "/learn",
      tone: "emerald",
      badge: "Coursework Hub",
    },
    {
      icon: BrainCircuit,
      tag: "24/7 AI Companion",
      title: "AI Brain",
      description:
        "Get structured explanations, custom multi-day revision plans, flashcards, and instant academic guidance.",
      path: "/learn/ai",
      tone: "indigo",
      badge: "Intelligent Guidance",
    },
    {
      icon: TrendingUp,
      tag: "Skill Engineering",
      title: "Grow",
      description:
        "Measure skill gaps against target jobs, build progressive roadmaps, and maintain daily momentum.",
      path: "/grow",
      tone: "amber",
      badge: "Targeted Growth",
    },
    {
      icon: Compass,
      tag: "Vetted Matches",
      title: "Discover",
      description:
        "Find high-signal internships, scholarships, and hackathons ranked by verified eligibility scores.",
      path: "/discover",
      tone: "violet",
      badge: "Opportunity Engine",
    },
    {
      icon: Briefcase,
      tag: "Launchpad",
      title: "Career",
      description:
        "Prepare for mock interviews, generate tailored resumes, and track applications in a dedicated command center.",
      path: "/career",
      tone: "rose",
      badge: "First Role Ready",
    },
  ];

  const steps = [
    {
      step: "01",
      title: "Tell Studify about yourself",
      desc: "Input your college, semester, core subjects, current skill level, and intended target career role.",
    },
    {
      step: "02",
      title: "Build your personalized path",
      desc: "Studify analyzes your course syllabus and identifies specific skill gaps required for your dream position.",
    },
    {
      step: "03",
      title: "Learn and improve daily",
      desc: "Follow daily high-impact priority tasks, AI mentor revision plans, and structured module objectives.",
    },
    {
      step: "04",
      title: "Move toward your career",
      desc: "Apply to verified opportunity matches, practice real interview questions, and build undeniable proof of work.",
    },
  ];

  const studentJourney = [
    {
      label: "Admission",
      detail: "Set up semester subjects & baseline profile",
      status: "foundation",
    },
    {
      label: "Learn",
      detail: "Master coursework, lecture notes & assignments",
      status: "active",
    },
    {
      label: "Build Skills",
      detail: "Turn theoretical lessons into project proof",
      status: "active",
    },
    {
      label: "Discover",
      detail: "Unlock scholarships, hackathons & internships",
      status: "active",
    },
    {
      label: "Career",
      detail: "Ace interviews & step into your chosen industry",
      status: "destination",
    },
  ];
  const phaseColors = [
    { badge: "text-amber-300 border-amber-300/60", label: "text-amber-300" },
    { badge: "text-teal-300 border-teal-300/60", label: "text-teal-300" },
    { badge: "text-sky-300 border-sky-300/60", label: "text-sky-300" },
    { badge: "text-lime-300 border-lime-300/60", label: "text-lime-300" },
    { badge: "text-rose-300 border-rose-300/60", label: "text-rose-300" },
  ];

  return (
    <div ref={heroRef} className="home-page relative isolate">
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <div
          ref={parallaxLayerRef}
          className="absolute -inset-[5%] transform-gpu"
          style={{
            perspective: "1200px",
            transform:
              "translate3d(0px, 0px, 0) rotateX(0deg) rotateY(0deg) scale(1.14)",
            transformStyle: "preserve-3d",
          }}
        >
          <video
            className="absolute inset-0 h-full w-full object-cover"
            src={`${import.meta.env.BASE_URL}videos/hero.mp4`}
            poster={`${import.meta.env.BASE_URL}videos/hero-poster.jpg`}
            autoPlay
            muted
            loop
            playsInline
            aria-hidden="true"
          />
          <div className="absolute inset-0 bg-[rgba(48,29,18,0.24)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(48,29,18,0.12)_100%)]" />
        </div>
      </div>

      <div className="home-page-content relative z-10 space-y-24 py-6 md:py-10">
      {/* =========================================================================
          1. HERO SECTION
         ========================================================================= */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="home-hero relative overflow-hidden rounded-[32px] border border-[var(--color-border)] bg-[rgba(92,53,29,0.28)] px-6 py-12 shadow-[var(--shadow-card)] sm:px-10 lg:px-16 lg:py-18">
          <div className="relative z-10 grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            {/* Left Hero Content */}
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-primary)]">
                <Sparkles size={14} />
                <span>Your Personal AI Student Operating System</span>
              </div>

              <h1 className="mt-6 text-4xl font-extrabold tracking-[-0.04em] text-[var(--color-text)] sm:text-5xl lg:text-6xl/tight">
                <WordsPullUp text="Study smarter." />
                <br />
                <span className="text-[var(--color-primary)]">
                  <WordsPullUp text="Own your student journey." delay={0.4} />
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-7 text-[var(--color-text-secondary)] sm:text-lg">
                Learn smarter. Build real skills. Discover opportunities. Prepare for your career — all organized inside one calm, distraction-free student workspace.
              </p>

              {/* CTAs */}
              <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[var(--color-primary)] px-6 py-3.5 text-sm font-semibold text-[var(--color-surface)] shadow-md transition hover:bg-[var(--color-primary-dark)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
                >
                  Get Started Free
                  <ArrowRight size={16} />
                </Link>

                <a
                  href="#features"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-3.5 text-sm font-semibold text-[var(--color-text)] shadow-sm transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
                >
                  Explore Studify
                </a>
              </div>

              {/* Micro Metrics Pill Group */}
              <div className="mt-10 flex flex-wrap gap-2.5">
                <div className="stat-pill inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-soft)] px-3.5 py-1.5 text-xs font-medium text-[var(--color-text-secondary)]">
                  <span className="font-bold text-[var(--color-text)]">92%</span>
                  <span>Average Focus Score</span>
                </div>
                <div className="stat-pill inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-soft)] px-3.5 py-1.5 text-xs font-medium text-[var(--color-text-secondary)]">
                  <span className="font-bold text-[var(--color-text)]">100%</span>
                  <span>Verified Opportunities</span>
                </div>
                <div className="stat-pill inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-soft)] px-3.5 py-1.5 text-xs font-medium text-[var(--color-text-secondary)]">
                  <span className="font-bold text-[var(--color-text)]">24/7</span>
                  <span>AI Academic Mentorship</span>
                </div>
              </div>
            </div>

            {/* Right Hero Preview Visualization (Interactive Real UI Preview) */}
            <div className="relative">
              <div className="studify-card relative rounded-[28px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-[var(--color-border-soft)] pb-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--color-text-muted)]">
                      Student Workspace
                    </span>
                    <h2 className="text-base font-bold text-[var(--color-text)]">
                      Today's Priorities
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-success-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--color-success)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-success)] animate-pulse" />
                    Semester 5 On Track
                  </span>
                </div>

                {/* Main Card Item */}
                <div className="mt-5 space-y-4">
                  <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4.5 transition hover:border-[var(--color-primary)]">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-primary)]">
                          Next Exam Focus
                        </span>
                        <p className="text-sm font-bold text-[var(--color-text)]">
                          Database Systems & SQL Normalization
                        </p>
                        <p className="text-xs text-[var(--color-text-secondary)]">
                          Mid-term Revision · Chapter 5 Notes Attached
                        </p>
                      </div>
                      <span className="rounded-lg bg-[var(--color-primary-soft)] p-2 text-[var(--color-primary)]">
                        <BookCheck size={18} />
                      </span>
                    </div>
                    <div className="mt-3.5">
                      <div className="flex justify-between text-[11px] font-medium text-[var(--color-text-secondary)] mb-1">
                        <span>Preparation Mastery</span>
                        <span className="font-semibold text-[var(--color-text)]">84%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--color-border)]">
                        <div className="h-full w-[84%] rounded-full bg-[var(--color-primary)]" />
                      </div>
                    </div>
                  </div>

                  {/* Two Subcards */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-3.5">
                      <div className="flex items-center justify-between text-indigo-500">
                        <BrainCircuit size={17} />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-success)]">
                          Active
                        </span>
                      </div>
                      <p className="mt-2 text-xs font-semibold text-[var(--color-text)]">
                        AI Brain Study Plan
                      </p>
                      <p className="text-[11px] text-[var(--color-text-secondary)]">
                        Day 2: Deadlocks & BCNF
                      </p>
                    </div>

                    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-3.5">
                      <div className="flex items-center justify-between text-[var(--color-primary)]">
                        <Target size={17} />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-primary)]">
                          Match
                        </span>
                      </div>
                      <p className="mt-2 text-xs font-semibold text-[var(--color-text)]">
                        Target: Full-Stack Dev
                      </p>
                      <p className="text-[11px] text-[var(--color-text-secondary)]">
                        Skill Gap: Docker (32%)
                      </p>
                    </div>
                  </div>

                  {/* Micro Quick Action Preview */}
                  <div className="flex items-center justify-between rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2 text-xs">
                    <span className="text-[var(--color-text-secondary)]">
                      Upcoming: OS Lab Submission
                    </span>
                    <span className="font-medium text-[var(--color-primary)]">
                      Due Tomorrow
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          2. PRODUCT VALUE & ECOSYSTEM (FEATURE CARDS)
         ========================================================================= */}
      <section id="features" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="home-section-intro mx-auto max-w-4xl px-6 py-8 text-center sm:px-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-primary)]">
            Complete Student OS
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-[var(--color-text)] sm:text-4xl">
            Everything a student needs to move forward.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-[var(--color-text-secondary)]">
            Studify connects coursework, intelligent tutoring, verified opportunities, and career planning into one coherent system.
          </p>
        </div>

        <div className="mt-12 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {featureCards.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="home-feature-item group flex flex-col justify-between border-t border-white/30 py-7"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#ffc17c]/50 text-[#ffc17c]">
                      <Icon size={20} />
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#f6e8d3]">
                      {feat.badge}
                    </span>
                  </div>
                  <h3 className="mt-5 text-xl font-bold tracking-tight">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[#f6e8d3]">
                    {feat.description}
                  </p>
                </div>

                <div className="mt-6">
                  <Link
                    to={feat.path}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ffc17c] transition group-hover:gap-2.5"
                  >
                    Explore {feat.title}
                    <ChevronRight size={14} />
                  </Link>
                </div>
              </div>
            );
          })}

          {/* Quick Bonus Metric Card */}
          <div className="home-feature-item flex flex-col justify-between border-t border-white/30 py-7">
            <div>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#ffc17c]/50 text-[#ffc17c]">
                <Zap size={20} />
              </span>
              <h3 className="mt-5 text-xl font-bold tracking-tight">
                Calm & Unified
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#f6e8d3]">
                Say goodbye to fragmented bookmarks, missed deadlines, and disjointed study materials. Studify brings peace of mind to academic life.
              </p>
            </div>
            <div className="mt-6">
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ffc17c] hover:underline"
              >
                Join Today <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          3. HOW STUDIFY WORKS (4 SIMPLE STEPS)
         ========================================================================= */}
      <section className="home-open-section mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="py-8 sm:py-12 lg:py-16">
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-primary)]">
              Workflow
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[var(--color-text)] sm:text-4xl">
              How Studify works for you.
            </h2>
            <p className="mt-3 text-sm text-[var(--color-text-secondary)]">
              A structured 4-step loop designed to guide students from day one to career graduation.
            </p>
          </div>

          <div className="mt-12 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((item) => (
              <div
                key={item.step}
                className="home-feature-item border-l border-white/30 py-2 pl-5"
              >
                <span className="text-xs font-bold tracking-[0.18em] text-[var(--color-primary)]">
                  {item.step}
                </span>
                <h3 className="mt-2 text-base font-bold leading-snug text-[var(--color-text)]">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-5 text-[var(--color-text-secondary)]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          4. AI MENTOR SPOTLIGHT (REALISTIC PRODUCT UI PREVIEW)
         ========================================================================= */}
      <section className="home-open-section mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 py-8 sm:py-12 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--color-primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
              <BrainCircuit size={14} />
              Personalized AI Guidance
            </div>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-[var(--color-text)] sm:text-4xl">
              Meet your AI Academic & Career Mentor.
            </h2>
            <p className="mt-4 text-sm leading-6 text-[var(--color-text-secondary)]">
              Studify AI doesn't just regurgitate generic answers. It understands your exact university syllabus, pending deadlines, and career goals to produce actionable revision plans and tailored feedback.
            </p>

            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-3 text-sm text-[var(--color-text-secondary)]">
                <CheckCircle2 size={18} className="text-[var(--color-success)] shrink-0" />
                <span>Custom multi-day exam revision schedules mapped to your dates</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-[var(--color-text-secondary)]">
                <CheckCircle2 size={18} className="text-[var(--color-success)] shrink-0" />
                <span>Interactive flashcards and quizzes for complex engineering concepts</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-[var(--color-text-secondary)]">
                <CheckCircle2 size={18} className="text-[var(--color-success)] shrink-0" />
                <span>Direct integration with your saved notes and productivity tasks</span>
              </div>
            </div>

            <div className="mt-8">
              <Link
                to="/learn/ai"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--color-primary)] px-6 py-3 text-sm font-semibold text-[var(--color-surface)] shadow-sm transition hover:bg-[var(--color-primary-dark)]"
              >
                Meet your AI Brain
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          {/* Interactive UI Preview Showcase */}
          <div className="home-ai-preview studify-card rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-6">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-red-400" />
                <div className="h-3 w-3 rounded-full bg-amber-400" />
                <div className="h-3 w-3 rounded-full bg-emerald-400" />
                <span className="ml-2 text-xs font-mono text-[var(--color-text-muted)]">
                  studify-ai-session.ts
                </span>
              </div>
              <span className="rounded-md bg-[var(--color-primary-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--color-primary)]">
                Operating Systems Lab
              </span>
            </div>

            {/* Conversation Flow */}
            <div className="mt-4 space-y-4 text-xs">
              {/* Student Message */}
              <div className="flex items-start justify-end gap-2.5">
                <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[var(--color-primary)] px-4 py-3 text-[var(--color-surface)] shadow-sm">
                  <p className="font-medium">"Help me prepare for my OS mid-term exam in 5 days."</p>
                </div>
              </div>

              {/* AI Response */}
              <div className="flex items-start gap-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary)] text-xs font-bold text-[var(--color-surface)]">
                  AI
                </span>
                <div className="max-w-[90%] space-y-3 rounded-2xl rounded-tl-sm border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm">
                  <p className="font-semibold text-[var(--color-text)]">
                    Based on your available schedule and course syllabus, here is your 5-Day Revision Strategy:
                  </p>

                  <div className="space-y-1.5 font-sans">
                    <div className="rounded-lg bg-[var(--color-surface-soft)] p-2">
                      <span className="font-bold text-[var(--color-primary)]">Day 1:</span> Process Management, CPU Scheduling Algorithms (FCFS, SJF, Round Robin).
                    </div>
                    <div className="rounded-lg bg-[var(--color-surface-soft)] p-2">
                      <span className="font-bold text-[var(--color-primary)]">Day 2:</span> Process Synchronization & Inter-Process Communication (Semaphores & Mutex).
                    </div>
                    <div className="rounded-lg bg-[var(--color-surface-soft)] p-2">
                      <span className="font-bold text-[var(--color-primary)]">Day 3:</span> Deadlocks — Banker's Algorithm, Detection & Recovery conditions.
                    </div>
                    <div className="rounded-lg bg-[var(--color-surface-soft)] p-2">
                      <span className="font-bold text-[var(--color-primary)]">Day 4:</span> Memory Management — Paging, Segmentation & Virtual Memory algorithms.
                    </div>
                    <div className="rounded-lg bg-[var(--color-surface-soft)] p-2">
                      <span className="font-bold text-[var(--color-primary)]">Day 5:</span> Full Previous Year Question Paper Mock Exam & Flashcard revision.
                    </div>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <span className="rounded-md border border-[var(--color-border)] px-2 py-1 text-[10px] text-[var(--color-text-secondary)]">
                      5 Quiz Questions Ready
                    </span>
                    <span className="rounded-md border border-[var(--color-border)] px-2 py-1 text-[10px] text-[var(--color-text-secondary)]">
                      Saved to Schedule
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          5. STUDENT JOURNEY SECTION
         ========================================================================= */}
      <section className="home-open-section mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="home-section-intro text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-primary)]">
            Long-Term Companion
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-[var(--color-text)] sm:text-4xl">
            From admission to your dream career.
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-[var(--color-text-secondary)]">
            Studify stays with you throughout each academic semester, transforming fragmented daily effort into validated career readiness.
          </p>
        </div>

        <div className="mt-12 grid gap-x-6 gap-y-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {studentJourney.map((stage, i) => (
            <div
              key={stage.label}
              className="home-feature-item flex flex-col items-start border-l border-white/30 pl-5 text-left"
            >
              <div>
                <span className={`inline-flex h-8 w-8 items-center justify-center rounded-full border text-xs font-bold ${phaseColors[i].badge}`}>
                  {i + 1}
                </span>
                <h3 className="mt-4 text-base font-bold text-[var(--color-text)]">
                  {stage.label}
                </h3>
                <p className="mt-2 text-xs leading-5 text-[var(--color-text-secondary)]">
                  {stage.detail}
                </p>
              </div>

              <div className="mt-4">
                <span className={`text-[10px] font-semibold uppercase tracking-[0.14em] ${phaseColors[i].label}`}>
                  Phase {i + 1}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          6. SOCIAL PROOF & TESTIMONIALS
         ========================================================================= */}
      <section hidden={featuredReviews.length === 0} className="home-testimonials mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="home-section-intro flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-primary)]">
              Student Endorsements
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[var(--color-text)]">
              Loved by students striving for excellence.
            </h2>
          </div>
          <Link
            to="/reviews"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-primary)] hover:underline"
          >
            Read student reviews <ArrowRight size={15} />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {featuredReviews.map((rev) => (
            <div
              key={rev.id}
              className="home-feature-item flex flex-col justify-between border-t border-white/30 py-6"
            >
              <div>
                <StarRating value={rev.rating} readOnly size={16} />
                <p className="mt-4 text-sm leading-6 text-[var(--color-text)]">
                  "{rev.comment}"
                </p>
              </div>

              <div className="mt-6 flex items-center gap-3 border-t border-[var(--color-border-soft)] pt-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-xs font-bold text-[var(--color-primary)]">
                  {rev.avatarText}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[var(--color-text)]">
                    {rev.author}
                  </p>
                  <p className="truncate text-[11px] text-[var(--color-text-secondary)]">
                    {rev.course}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          7. BOTTOM CALL TO ACTION BANNER
         ========================================================================= */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-dark)] px-6 py-12 text-center text-[var(--color-surface)] shadow-xl sm:px-12 sm:py-16">
          <div className="relative z-10 mx-auto max-w-2xl">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Ready to take command of your student life?
            </h2>
            <p className="mt-4 text-sm text-[var(--color-surface-soft)] sm:text-base leading-6">
              Join thousands of students organizing their coursework, building verified skills, and stepping into careers with clarity.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3.5 sm:flex-row">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--color-surface)] px-7 py-3.5 text-sm font-bold text-[var(--color-primary)] shadow-md transition hover:bg-[var(--color-surface-soft)]"
              >
                Get Started Free
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--color-surface)]/30 px-6 py-3.5 text-sm font-semibold text-[var(--color-surface)] transition hover:bg-[var(--color-surface)]/10"
              >
                Learn More About Us
              </Link>
            </div>
          </div>
        </div>
      </section>
      </div>
    </div>
  );
}
