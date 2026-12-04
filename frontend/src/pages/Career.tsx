import PageAICard from "../components/PageAICard";
import {
  ArrowRight, Award, BookOpen, Compass, ExternalLink, FileText, MessageSquare,
  Pencil, Printer, Sparkles, Target,
} from "lucide-react";
import { useState } from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import Card from "../components/Card";
import Modal from "../components/Modal";
import { Badge, Button, ProgressBar, SectionHeading } from "../components/ui";
import { interviewQuestions } from "../data/mockData";
import { useAppContext } from "../context/AppContext";
import Discover from "./Discover";
import ResumeBuilder from "../components/ResumeBuilder";
import { useSearchParams } from "react-router-dom";
import AIStudio from "../components/AIStudio";
import { api } from "../services/api";

function CareerTools() {
  const navigate = useNavigate();
  const {
    skills, student, career, projects, certifications, roadmap, resume,
    updateCareer, updateResume, sendAiMessage, showToast,
  } = useAppContext();
  const skillGaps = skills.filter((sk) => sk.progress < sk.target).map((sk) => ({ skill: sk.name, required: sk.target, current: sk.progress,
    priority: (sk.target - sk.progress >= 30 ? "high" : "medium") as "high" | "medium", recommendation: `Practise ${sk.name} for 30 minutes daily and ask the AI mentor for a roadmap.` }))
    .sort((a, b) => (b.required - b.current) - (a.required - a.current));

  const [edit, setEdit] = useState(false);
  const [roleDraft, setRoleDraft] = useState(career.role);
  const [tool, setTool] = useState<"resume" | "interview" | "ai" | null>(null);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [evaluating, setEvaluating] = useState(false);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [questionSet, setQuestionSet] = useState<"technical" | "hr" | "roleSpecific">("technical");
  const [summaryDraft, setSummaryDraft] = useState(resume.summary);

  const questions = interviewQuestions[questionSet === "roleSpecific" ? "roleSpecific" : questionSet];

  async function evaluateAnswer() {
    if (!answer.trim()) {
      showToast("Write your answer first");
      return;
    }
    setEvaluating(true);
    setFeedback("");
    const questionId = questionSet === "technical"
      ? "technical-deadlock"
      : questionSet === "hr"
        ? "hr-teamwork"
        : "role-fullstack";

    if (api.isMockMode) {
      await new Promise((r) => setTimeout(r, 600));
      const score = Math.min(100, Math.max(45, Math.min(92, Math.floor(answer.length / 4))));
      const feedbackMsg = answer.length > 180
        ? "Strongly structured response! You clearly outlined key concepts and demonstrated understanding. To elevate to top-percentile, include one quantified metric or concrete real-world tradeoff."
        : "Good starting points identified. Consider expanding on edge-case prevention and structuring your answer with the STAR or Definition-Example framework.";
      setFeedback(`Score: ${score}/100\n\n${feedbackMsg}`);
      showToast("Interview feedback evaluated!");
      setEvaluating(false);
      return;
    }

    try {
      const result = await api.post<{ score: number; feedback: string }>("/career/interview/attempts/", {
        question_id: questionId,
        answer,
      });
      if (!result) throw new Error("No interview feedback returned");
      setFeedback(`Score: ${result.score}/100\n\n${result.feedback}`);
      showToast("Interview feedback saved");
    } catch {
      showToast("Could not save interview attempt");
    } finally {
      setEvaluating(false);
    }
  }

  return (
    <div className="space-y-8">
      <section className="mb-6"><h2 className="mb-2 text-lg font-semibold">AI Career Coach</h2><AIStudio mode="career" /></section>
      <PageAICard title="AI Career Mentor" items={[
        { label: "Skill gap", q: "Compare my skills with my target role and list my top gaps.", format: "flash_notes" },
        { label: "3-month roadmap", q: "Give me a 3-month roadmap for my target role using my current skills.", format: "steps" },
        { label: "Mock interview", q: "Ask me one technical interview question for my target role and wait for my answer.", format: "short" },
        { label: "Improve my resume", q: "What should I add or fix in my resume for my target role?", format: "flash_notes" },
        { label: "HR questions flashcards", q: "Make flashcards for common HR interview questions with model answers.", format: "flashcards" }]} />
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.16em] text-[var(--color-primary)]">
            Career
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[var(--color-text)] sm:text-4xl">
            Career preparation OS
          </h1>
          <p className="mt-1.5 text-sm text-[var(--color-text-secondary)]">A connected path from skills and projects to your first role.</p>
        </div>
        <Button onClick={() => navigate("/career?tab=opportunities")}>
          <Compass size={15} /> Find Matching Roles
        </Button>
      </section>

      <div className="p-5 sm:p-6 border-b border-[var(--color-border-soft)]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center"><Target size={22} /></div>
            <div>
              <p className="text-xs font-semibold text-[var(--color-primary)] uppercase tracking-wider">CAREER GOAL</p>
              <h2 className="mt-1 text-xl font-bold text-[var(--color-text)]">{career.role}</h2>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Target by {career.targetDate} · {career.industry} · <span className="font-semibold">{career.matchScore}%</span> Match</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => { setRoleDraft(career.role); setEdit(true); }}>
              <Pencil size={14} /> Update Goal
            </Button>
            <Button onClick={() => navigate("/career?tab=opportunities")}>
              View Recommended Roles →
            </Button>
          </div>
        </div>
      </div>

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4 mb-8">
        {[
          ["Overall readiness", `${career.readiness}%`, "Career match"],
          ["Skill readiness", `${skills.length ? Math.round(skills.reduce((s, sk) => s + sk.progress, 0) / skills.length) : 0}%`, `${skillGaps.length} priority gaps`],
          ["Portfolio", `${Math.round(projects.reduce((s, p) => s + p.progress, 0) / projects.length)}%`, `${projects.length} projects`],
          ["Interview readiness", "72%", "Practice simulations"],
        ].map(([label, value, note]) => {
          return (
            <Card key={label} className="p-4">
              <p className="text-xs text-[var(--color-text-muted)]">{label}</p>
              <p className="mt-2 text-2xl font-bold tabular-nums font-mono text-[var(--color-text)]">{value}</p>
              <p className="mt-1 text-xs text-[var(--color-text-secondary)]">{note}</p>
            </Card>
          );
        })}
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_.9fr] mb-8">
        <div>
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">SKILL GAPS</p>
            <h2 className="mt-1 text-lg font-semibold tracking-tight text-[var(--color-text)]">What to strengthen for Full-Stack roles</h2>
            <button
              type="button"
              onClick={() => navigate("/career?tab=opportunities")}
              className="text-xs font-medium text-[var(--color-primary)] hover:text-[var(--color-primary)] hover:underline"
            >
              Browse Roles →
            </button>
          </div>
          {skillGaps.map((gap) => (
            <div key={gap.skill} className="mb-5 py-3 border-b border-[var(--color-border-soft)] last:border-0">
              <div className="mb-1 flex justify-between text-sm">
                <span className="font-semibold text-[var(--color-text)]">{gap.skill}</span>
                <Badge tone="amber">{gap.required - gap.current}% gap</Badge>
              </div>
              <div className="my-1.5"><ProgressBar value={gap.current} tone="amber" /></div>
              <p className="text-xs text-[var(--color-text-secondary)]">{gap.recommendation}</p>
              <div className="mt-2.5 flex items-center justify-between border-t border-[var(--color-border-soft)] pt-2 text-xs">
                <button
                  type="button"
                  onClick={() => navigate("/grow")}
                  className="font-medium text-[var(--color-primary)] hover:text-[var(--color-primary)] hover:underline"
                >
                  Work on Roadmap →
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sendAiMessage(`Recommend a fast 1-week curriculum to master ${gap.skill} for ${career.role}`);
                    navigate("/ai-brain");
                  }}
                  className="text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] hover:underline"
                >
                  Ask AI Tutor
                </button>
              </div>
            </div>
          ))}
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">CAREER ROADMAP</p>
          <h2 className="mt-1 text-lg font-semibold tracking-tight text-[var(--color-text)]">Path to application-ready</h2>
          <div className="pt-2 border-b border-[var(--color-border-soft)]">
            {roadmap.map((item, index) => (
              <div key={item.id} className="flex gap-3 py-3 border-b border-[var(--color-border-soft)] last:border-0">
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                  item.status === "Completed" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-[var(--color-text-secondary)]"
                }`}>
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-[var(--color-text)]">{item.title}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    {item.status}{item.resources ? ` · ${item.resources.join(", ")}` : ""}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <button
            className="mt-4 w-full text-sm font-medium text-[var(--color-primary)] hover:text-[var(--color-primary)] hover:underline"
            onClick={() => navigate("/grow")}
          >
            Manage Milestones in Grow →
          </button>
        </div>
      </section>

      <section>
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">PREPARATION SUITE</p>
        <h2 className="mt-1 text-lg font-semibold tracking-tight text-[var(--color-text)]">Build confidence before applying</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Tool
            icon={<FileText size={20} />}
            title="Resume Builder"
            copy="Live resume preview based on your Studify profile, education, verified skills, and portfolio projects."
            action="Open Resume"
            onClick={() => setTool("resume")}
          />
          <Tool
            icon={<MessageSquare size={20} />}
            title="Interview Simulator"
            copy="Practice role-specific technical questions (Deadlock, Normalization, React reconciliation) with AI feedback."
            action="Start Practice"
            onClick={() => { setTool("interview"); setQuestionIdx(0); setFeedback(""); setAnswer(""); }}
          />
          <Tool
            icon={<Sparkles size={20} />}
            title="AI Career Mentor"
            copy="Tailored application advice, elevator pitch reviews, and next-action roadmap recommendations."
            action="Ask Mentor"
            onClick={() => setTool("ai")}
          />
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2 mb-8">
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">PORTFOLIO EVIDENCE</p>
            <h2 className="mt-1 text-lg font-semibold tracking-tight text-[var(--color-text)]">Projects supporting your target role</h2>
            <button onClick={() => navigate("/grow")} className="text-xs font-medium text-[var(--color-primary)] hover:text-[var(--color-primary)] hover:underline">View in Grow</button>
          </div>
          <div className="space-y-3">
            {projects.map((project) => (
              <div key={project.id} className="py-3 border-b border-[var(--color-border-soft)] last:border-0">
                <div className="flex justify-between items-start">
                  <p className="font-semibold text-[var(--color-text)]">{project.name}</p>
                  <Badge tone="indigo">{project.technologies[0]}</Badge>
                </div>
                <p className="mt-1 text-xs text-[var(--color-text-secondary)] leading-relaxed">{project.description}</p>
                <div className="mt-3"><ProgressBar value={project.progress} /></div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">CREDENTIALS</p>
            <h2 className="mt-1 text-lg font-semibold tracking-tight text-[var(--color-text)]">Industry certifications</h2>
            <button onClick={() => navigate("/career?tab=opportunities")} className="text-xs font-medium text-[var(--color-primary)] hover:text-[var(--color-primary)] hover:underline">Find Certs</button>
          </div>
          <div className="space-y-3">
            {certifications.map((cert) => (
              <div key={cert.id} className="flex items-center justify-between py-3 border-b border-[var(--color-border-soft)] last:border-0 text-sm">
                <div>
                  <p className="font-semibold text-[var(--color-text)]">{cert.name}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">{cert.issuer}</p>
                </div>
                <Badge tone={cert.status === "Completed" ? "emerald" : "amber"}>{cert.status}</Badge>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Modal open={edit} onClose={() => setEdit(false)} title="Update Career Goal">
        <div className="space-y-3">
          <p className="text-xs text-[var(--color-text-secondary)]">
            Changing your target role re-ranks opportunity matches in Discover and recalculates skill gap priorities.
          </p>
          <input
            value={roleDraft}
            onChange={(e) => setRoleDraft(e.target.value)}
            placeholder="e.g. Full-Stack Developer, Frontend Engineer, DevOps"
            className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400"
            aria-label="Target role"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button onClick={() => setEdit(false)} variant="secondary">Cancel</Button>
            <Button
              onClick={() => {
                if (roleDraft.trim()) {
                  updateCareer({ role: roleDraft.trim() });
                  setEdit(false);
                  showToast(`Career goal updated to ${roleDraft.trim()}`);
                }
              }}
            >
              Save Goal
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={tool === "resume"} onClose={() => setTool(null)} title="Live Resume Preview">
        <div className="space-y-4 text-sm max-h-[70vh] overflow-y-auto pr-1">
          <p className="text-xs text-[var(--color-text-secondary)]">Preview generated directly from your shared Studify profile, projects, and certifications.</p>

          <div className="p-6 border-b border-[var(--color-border-soft)]">
            <div className="pb-4 border-b border-[var(--color-border-soft)]">
              <h2 className="text-xl font-bold text-[var(--color-text)]">{student.name}</h2>
              <p className="text-xs text-[var(--color-text-secondary)]">{student.email} · {student.phone} · {student.location}</p>
              <p className="mt-1 text-xs font-semibold text-[var(--color-primary)]">{student.course} · Targeting {career.role}</p>
            </div>

            <div className="mt-4">
              <p className="text-[11px] font-bold text-[var(--color-text-muted)] uppercase tracking-wider">Professional Summary</p>
              <textarea
                value={summaryDraft}
                onChange={(e) => setSummaryDraft(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 p-2.5 text-xs text-[var(--color-text-secondary)] outline-none focus:border-indigo-400"
                rows={3}
              />
            </div>

            <div className="mt-4">
              <p className="text-[11px] font-bold text-[var(--color-text-muted)] uppercase tracking-wider">Education</p>
              {resume.education.map((e) => (
                <p key={e.institution} className="mt-1 text-xs text-[var(--color-text-secondary)]">
                  <strong>{e.degree}</strong> — {e.institution} ({e.year}) · CGPA: 8.2
                </p>
              ))}
            </div>

            <div className="mt-4">
              <p className="text-[11px] font-bold text-[var(--color-text-muted)] uppercase tracking-wider">Verified Technical Skills</p>
              <p className="mt-1 text-xs text-[var(--color-text-secondary)]">{skills.map((s) => s.name).join(" · ")}</p>
            </div>

            <div className="mt-4">
              <p className="text-[11px] font-bold text-[var(--color-text-muted)] uppercase tracking-wider">Featured Projects</p>
              {projects.map((p) => (
                <div key={p.id} className="mt-1.5 text-xs">
                  <span className="font-semibold text-[var(--color-text)]">{p.name}:</span>{" "}
                  <span className="text-[var(--color-text-secondary)]">{p.description}</span>{" "}
                  <span className="text-[var(--color-text-muted)]">({p.technologies.join(", ")})</span>
                </div>
              ))}
            </div>

            <div className="mt-4">
              <p className="text-[11px] font-bold text-[var(--color-text-muted)] uppercase tracking-wider">Credentials & Certifications</p>
              {certifications.filter((c) => c.status === "Completed").map((c) => (
                <p key={c.id} className="mt-1 text-xs text-[var(--color-text-secondary)]">
                  • {c.name} — {c.issuer}
                </p>
              ))}
            </div>

            <div className="mt-4">
              <p className="text-[11px] font-bold text-[var(--color-text-muted)] uppercase tracking-wider">Key Achievements</p>
              {resume.achievements.map((a) => (
                <p key={a} className="mt-1 text-xs text-[var(--color-text-secondary)]">• {a}</p>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button onClick={() => { window.print(); }}>
              <Printer size={14} /> Print / Save PDF
            </Button>
            <Button onClick={() => { updateResume({ summary: summaryDraft }); showToast("Resume saved!"); setTool(null); }}>
              Save Resume Changes
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={tool === "interview"} onClose={() => setTool(null)} title="Interactive Technical Interview Practice">
        <div className="space-y-4 text-sm">
          <div className="flex flex-wrap gap-2">
            {(["technical", "hr", "roleSpecific"] as const).map((set) => (
              <button
                key={set}
                type="button"
                onClick={() => {
                  setQuestionSet(set);
                  setQuestionIdx(0);
                  setFeedback("");
                  setAnswer("");
                }}
                className={`px-3 py-1.5 text-xs font-medium transition ${
                  questionSet === set ? "text-[var(--color-primary)]" : "border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
                }`}
              >
                {set === "roleSpecific" ? "Role-Specific" : set.toUpperCase()} Questions
              </button>
            ))}
          </div>

          <div className="p-4 border-b border-[var(--color-border-soft)]">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-primary)]">
              Question {questionIdx + 1} of {questions.length}
            </span>
            <p className="mt-1.5 text-sm font-semibold text-[var(--color-text)] leading-snug">{questions[questionIdx]}</p>
          </div>

          <div>
            <label htmlFor="interview-answer" className="mb-1 block text-xs font-medium text-[var(--color-text-secondary)]">
              Type or outline your response:
            </label>
            <textarea
              id="interview-answer"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="e.g. Deadlock occurs when 4 Coffman conditions hold: Mutual exclusion, Hold and wait, No preemption, and Circular wait..."
              rows={4}
              className="w-full rounded-xl border border-slate-200 p-3 text-xs outline-none focus:border-indigo-400"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button onClick={evaluateAnswer} disabled={evaluating || !answer.trim()}>
              {evaluating ? "Evaluating..." : "Get AI Feedback"} <Sparkles size={14} />
            </Button>
            <Button
              onClick={() => {
                setQuestionIdx((i) => (i + 1) % questions.length);
                setFeedback("");
                setAnswer("");
              }}
              variant="secondary"
            >
              Next Question →
            </Button>
          </div>

          {feedback && (
            <div className="p-4 border-b border-[var(--color-border-soft)] mt-4">
              <p className="font-bold text-emerald-800">Evaluator Insights</p>
              <p className="mt-1 text-xs leading-5 text-emerald-900">{feedback}</p>
            </div>
          )}
        </div>
      </Modal>

      <Modal open={tool === "ai"} onClose={() => setTool(null)} title="AI Career Guidance">
        <div className="space-y-3">
          <p className="text-xs text-[var(--color-text-secondary)]">Select a guidance prompt to consult your personal career mentor:</p>
          {[
            "Analyze my career readiness for Full-Stack Developer",
            "How do I close my Docker skill gap (32%)?",
            "Review my resume summary and suggest improvements",
            "Recommend high-impact portfolio projects for product companies",
            "Prepare me for Razorpay Frontend Engineering Intern interview",
          ].map((action) => (
            <button
              key={action}
              type="button"
              onClick={() => {
                sendAiMessage(action);
                setTool(null);
                navigate("/ai-brain");
              }}
              className="flex w-full items-center justify-between border-b border-[var(--color-border-soft)] pt-3 text-xs font-medium text-[var(--color-text-secondary)] transition hover:text-[var(--color-primary)] hover:underline"
            >
              <span>{action}</span>
              <ArrowRight size={14} className="text-[var(--color-primary)]" />
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
}

function Tool({
  icon,
  title,
  copy,
  action,
  onClick,
}: {
  icon: ReactNode;
  title: string;
  copy: string;
  action: string;
  onClick: () => void;
}) {
  return (
    <div className="p-5 border-b border-[var(--color-border-soft)] last:border-0">
      <div>
        <div className="text-[var(--color-primary)]">{icon}</div>
        <h3 className="mt-3 font-semibold text-[var(--color-text)]">{title}</h3>
        <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-secondary)]">{copy}</p>
      </div>
      <button
        type="button"
        onClick={onClick}
        className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary)] hover:underline"
      >
        {action} →
      </button>
    </div>
  );
}


export default function Career() {
  const [params, setParams] = useSearchParams();
  const q = params.get("tab");
  const tab = q === "opportunities" ? "opportunities" : q === "resume" ? "resume" : "tools";
  return (
    <div className="space-y-6">
      <div role="tablist" className="flex gap-2">
        {([["tools", "Career tools"], ["resume", "Resume"], ["opportunities", "Opportunities"]] as const).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setParams(id === "tools" ? {} : { tab: id })}
            className={`rounded-full border px-4 py-1.5 text-sm ${tab === id ? "bg-[var(--color-primary)] text-white" : ""}`}>{label}</button>))}
      </div>
      {tab === "tools" ? <CareerTools /> : tab === "resume" ? <ResumeBuilder /> : <Discover />}
    </div>
  );
}
