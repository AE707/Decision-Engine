import { useState, useMemo } from "react";
import "./App.css";

// ─── Types ────────────────────────────────────────────────────────────────────

type OptionId = string;

interface Option {
  id: OptionId;
  label: string;
  score: number;
}

interface Criterion {
  id: string;
  name: string;
  description: string;
  options: Option[];
}

interface ToolCard {
  id: string;
  name: string;
  tagline: string;
  description: string;
  buildTime: string;
  risk: string;
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const CRITERIA: Criterion[] = [
  {
    id: "data_model",
    name: "Data model ownership",
    description: "Does the tool need its own data schema built from scratch?",
    options: [
      { id: "existing", label: "Existing", score: 0 },
      { id: "new_model", label: "New model", score: 2 },
    ],
  },
  {
    id: "external_access",
    name: "External user access",
    description: "Will non-employees (customers, partners) access this tool?",
    options: [
      { id: "internal", label: "Internal only", score: 0 },
      { id: "external", label: "External users", score: 2 },
    ],
  },
  {
    id: "mobile_support",
    name: "Mobile support required",
    description: "Is a native or polished mobile experience a hard requirement?",
    options: [
      { id: "desktop", label: "Desktop only", score: 0 },
      { id: "mobile", label: "Mobile required", score: 1.5 },
    ],
  },
  {
    id: "compliance",
    name: "Compliance & security",
    description: "Are there SOC2, GDPR, or row-level security requirements?",
    options: [
      { id: "standard", label: "Standard", score: 0 },
      { id: "strict", label: "Strict compliance", score: 1.5 },
    ],
  },
  {
    id: "integration",
    name: "Integration complexity",
    description: "How many external APIs or systems need to connect?",
    options: [
      { id: "int_1_2", label: "1–2", score: 0 },
      { id: "int_3_5", label: "3–5", score: 0.75 },
      { id: "int_6plus", label: "6+", score: 1.5 },
    ],
  },
  {
    id: "workflow",
    name: "Custom workflow logic",
    description:
      "Does the process require complex branching, state machines, or approval chains?",
    options: [
      { id: "simple", label: "Simple", score: 0 },
      { id: "complex", label: "Complex", score: 1.5 },
    ],
  },
  {
    id: "change_freq",
    name: "Change frequency",
    description:
      "How often will Ops request changes to fields, views, or flows?",
    options: [
      { id: "stable", label: "Stable", score: 0 },
      { id: "monthly", label: "Monthly", score: 0.5 },
      { id: "weekly", label: "Weekly", score: 1 },
    ],
  },
  {
    id: "eng_bandwidth",
    name: "Engineering bandwidth",
    description:
      "Is dedicated eng capacity available to build and maintain this?",
    options: [
      { id: "unavailable", label: "Unavailable", score: 0 },
      { id: "available", label: "Available", score: 0 },
    ],
  },
];

const MAX_SCORE = 10;

const TOOLS: ToolCard[] = [
  {
    id: "retool",
    name: "Retool",
    tagline: "avoid",
    description:
      "Best when data model already exists, users are internal, and the need is speed over polish.",
    buildTime: "Days to weeks",
    risk: "Tech debt as requirements grow beyond Retool's abstraction layer",
  },
  {
    id: "saas",
    name: "SaaS CRM",
    tagline: "plan B",
    description:
      "Right when compliance, mobile, integrations, and reporting are all required — and eng capacity is scarce.",
    buildTime: "Weeks (config)",
    risk: "Vendor lock-in, licensing cost, limited bespoke customization",
  },
  {
    id: "custom",
    name: "Custom React app",
    tagline: "recommended",
    description:
      "Justified when complex workflows, external users, custom data model, and long-term ownership are all true.",
    buildTime: "Months",
    risk: "Requires committed eng capacity and product ownership to sustain",
  },
];

// ─── Scoring logic ─────────────────────────────────────────────────────────────

function computeScore(selections: Record<string, OptionId>): number {
  let raw = 0;
  for (const criterion of CRITERIA) {
    const selectedId = selections[criterion.id];
    if (!selectedId) continue;
    const opt = criterion.options.find((o) => o.id === selectedId);
    if (opt) raw += opt.score;
  }
  return Math.min(raw, MAX_SCORE);
}

interface RecommendationResult {
  toolId: string;
  headline: string;
  body: string;
}

function deriveRecommendation(
  score: number,
  selections: Record<string, OptionId>
): RecommendationResult {
  const engAvailable = selections["eng_bandwidth"] === "available";
  const externalUsers = selections["external_access"] === "external";
  const newModel = selections["data_model"] === "new_model";
  const strictCompliance = selections["compliance"] === "strict";
  const mobileRequired = selections["mobile_support"] === "mobile";

  if (score <= 3) {
    return {
      toolId: "retool",
      headline: "Use Retool.",
      body: "Complexity is low and the data model already exists. Retool will get you to a working internal tool in days. Revisit this decision if requirements expand significantly.",
    };
  }

  if (score <= 6 || !engAvailable) {
    return {
      toolId: "saas",
      headline: "Adopt a SaaS CRM or off-the-shelf platform.",
      body: `Complexity is moderate${
        !engAvailable ? " and engineering bandwidth is constrained" : ""
      }. A configurable SaaS product covers the compliance, mobile, and integration requirements without requiring a full build. Evaluate vendors against your specific compliance obligations before committing.`,
    };
  }

  const extras: string[] = [];
  if (externalUsers) extras.push("external users will get a polished, branded experience");
  if (newModel) extras.push("the schema can be designed for your exact domain");
  if (strictCompliance) extras.push("compliance controls can be built in from day one");
  if (mobileRequired) extras.push("a responsive PWA or React Native layer can be added");

  const extrasText =
    extras.length > 0 ? " — and " + extras.join(", and ") : "";

  return {
    toolId: "custom",
    headline: "Commission a custom React app.",
    body: `Complexity is too high for Retool to sustain long-term. ${
      engAvailable
        ? "With engineering bandwidth available, build a proper backend API + React frontend."
        : "Secure engineering capacity before starting."
    } You'll own the data model, the security layer, and the integration stack${extrasText}.`,
  };
}

// ─── Sub-components ────────────────────────────────────────────────────────────

interface OptionButtonProps {
  label: string;
  selected: boolean;
  onClick: () => void;
}

function OptionButton({ label, selected, onClick }: OptionButtonProps) {
  return (
    <button
      className={`option-btn${selected ? " option-btn--selected" : ""}`}
      onClick={onClick}
      type="button"
      aria-pressed={selected}
    >
      {label}
    </button>
  );
}

interface CriterionRowProps {
  criterion: Criterion;
  selected: OptionId | undefined;
  onSelect: (optionId: OptionId) => void;
}

function CriterionRow({ criterion, selected, onSelect }: CriterionRowProps) {
  return (
    <div className="criterion-row">
      <div className="criterion-left">
        <span className="criterion-name">{criterion.name}</span>
      </div>
      <div className="criterion-center">
        <span className="criterion-description">{criterion.description}</span>
      </div>
      <div className="criterion-options">
        {criterion.options.map((opt) => (
          <OptionButton
            key={opt.id}
            label={opt.label}
            selected={selected === opt.id}
            onClick={() => onSelect(opt.id)}
          />
        ))}
      </div>
    </div>
  );
}

interface ScoreBarProps {
  score: number;
  totalAnswered: number;
  totalCriteria: number;
}

function ScoreBar({ score, totalAnswered, totalCriteria }: ScoreBarProps) {
  const pct = (score / MAX_SCORE) * 100;
  const allAnswered = totalAnswered === totalCriteria;

  let barColor = "#ef4444";
  if (score > 6) barColor = "#22c55e";
  else if (score > 3) barColor = "#f59e0b";

  return (
    <div className="score-section">
      <div className="score-header">
        <span className="score-label">COMPLEXITY SCORE</span>
        <span className="score-value">
          {allAnswered ? score.toFixed(1) : "—"} / {MAX_SCORE}
        </span>
      </div>
      <div className="score-bar-track">
        <div
          className="score-bar-fill"
          style={{
            width: allAnswered ? `${pct}%` : "0%",
            backgroundColor: barColor,
          }}
        />
      </div>
      <div className="score-bar-labels">
        <span>Retool territory</span>
        <span>Custom React territory</span>
      </div>
    </div>
  );
}

type CardStatus = "recommended" | "avoid" | "plan-b" | "neutral";

interface ToolCardComponentProps {
  tool: ToolCard;
  status: CardStatus;
}

function ToolCardComponent({ tool, status }: ToolCardComponentProps) {
  const statusLabel =
    status === "recommended"
      ? "recommended"
      : status === "avoid"
      ? "avoid"
      : status === "plan-b"
      ? "plan B"
      : "";

  return (
    <div className={`tool-card tool-card--${status}`}>
      <div className="tool-card-header">
        <span className="tool-card-name">{tool.name}</span>
        {statusLabel && (
          <span className={`tool-card-tag tool-card-tag--${status}`}>
            {statusLabel}
          </span>
        )}
      </div>
      <p className="tool-card-description">{tool.description}</p>
      <div className="tool-card-meta-block">
        <span className="tool-card-meta-label">BUILD TIME</span>
        <span className="tool-card-meta-value">{tool.buildTime}</span>
      </div>
      <div className="tool-card-meta-block">
        <span className="tool-card-meta-label">RISK</span>
        <span className="tool-card-meta-value tool-card-meta-value--risk">
          {tool.risk}
        </span>
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [selections, setSelections] = useState<Record<string, OptionId>>({});

  const totalAnswered = Object.keys(selections).length;
  const totalCriteria = CRITERIA.length;
  const allAnswered = totalAnswered === totalCriteria;

  const score = useMemo(() => computeScore(selections), [selections]);

  const recommendation = useMemo(
    () => (allAnswered ? deriveRecommendation(score, selections) : null),
    [score, selections, allAnswered]
  );

  const handleSelect = (criterionId: string, optionId: OptionId) => {
    setSelections((prev) => ({ ...prev, [criterionId]: optionId }));
  };

  const handleReset = () => {
    setSelections({});
  };

  const getToolStatus = (toolId: string): CardStatus => {
    if (!recommendation) return "neutral";
    if (recommendation.toolId === toolId) return "recommended";
    if (toolId === "retool" && recommendation.toolId !== "retool") return "avoid";
    if (toolId === "saas" && recommendation.toolId === "custom") return "plan-b";
    return "neutral";
  };

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="app-header">
        <p className="app-eyebrow">TOOLING DECISION FRAMEWORK</p>
        <h1 className="app-title">
          <span className="title-segment title-build">Build</span>
          <span className="title-vs"> vs </span>
          <span className="title-segment title-buy">Buy</span>
          <span className="title-vs"> vs </span>
          <span className="title-segment title-retool">Retool</span>
        </h1>
        <p className="app-subtitle">
          Score the request — get a defensible recommendation.
        </p>
      </header>

      {/* ── Criteria Scoring ── */}
      <section className="card criteria-card">
        <div className="section-eyebrow">CRITERIA SCORING</div>
        <div className="criteria-list">
          {CRITERIA.map((criterion, idx) => (
            <div key={criterion.id}>
              <CriterionRow
                criterion={criterion}
                selected={selections[criterion.id]}
                onSelect={(optId) => handleSelect(criterion.id, optId)}
              />
              {idx < CRITERIA.length - 1 && (
                <div className="criterion-divider" />
              )}
            </div>
          ))}
        </div>
        {totalAnswered > 0 && (
          <div className="criteria-footer">
            <button className="reset-btn" onClick={handleReset} type="button">
              Reset all
            </button>
            <span className="progress-text">
              {totalAnswered} / {totalCriteria} answered
            </span>
          </div>
        )}
      </section>

      {/* ── Score Bar ── */}
      <section className="card score-card">
        <ScoreBar
          score={score}
          totalAnswered={totalAnswered}
          totalCriteria={totalCriteria}
        />
        {!allAnswered && (
          <p className="score-hint">
            {totalCriteria - totalAnswered} criterion
            {totalCriteria - totalAnswered !== 1 ? "a" : "ion"} remaining
          </p>
        )}
      </section>

      {/* ── Tool Cards ── */}
      <div className="tool-cards-grid">
        {TOOLS.map((tool) => (
          <ToolCardComponent
            key={tool.id}
            tool={tool}
            status={getToolStatus(tool.id)}
          />
        ))}
      </div>

      {/* ── Recommendation ── */}
      <section
        className={`card recommendation-card${
          allAnswered ? " recommendation-card--visible" : ""
        }`}
      >
        <div className="section-eyebrow">RECOMMENDATION</div>
        {allAnswered && recommendation ? (
          <>
            <h2 className="recommendation-headline">
              {recommendation.headline}
            </h2>
            <p className="recommendation-body">{recommendation.body}</p>
          </>
        ) : (
          <p className="recommendation-placeholder">
            Answer all {totalCriteria} criteria above to generate a
            recommendation.
          </p>
        )}
      </section>
    </div>
  );
}
