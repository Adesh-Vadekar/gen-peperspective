export const BRAND = {
  name: "GENPERSONIA",
  tagline: "See the perspectives. Think for yourself.",
  headline: "Discover minds. Explore perspectives.",
  description:
    "A community built to help you explore ideas, understand different perspectives and discover people who make you think.",
} as const;

export const REACTION_KINDS = [
  { kind: "like", label: "Like" },
  { kind: "interesting", label: "Interesting" },
  { kind: "thought_provoking", label: "Thought-provoking" },
  { kind: "respect", label: "Respect" },
] as const;

export const POST_TYPES = [
  "Question",
  "Thought",
  "Idea",
  "Discovery",
  "Project",
  "Poll",
] as const;

export const REPORT_REASONS = [
  "Harassment",
  "Hate",
  "Spam",
  "Misinformation",
  "Threat",
  "Illegal content",
  "Other",
] as const;

export const TOPIC_STATUSES = ["draft", "scheduled", "published", "archived"] as const;
