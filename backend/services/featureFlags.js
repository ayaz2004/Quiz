import prisma from "../config/db.config.js";

// App features an admin can switch on or off from the dashboard. A feature
// with no row uses its default. `monetization` is the master switch for
// charging: while it is off, every paper is free, no plan limit applies and
// neither the app nor the website shows anything about plans or prices.
export const FLAGS = {
  monetization: {
    label: "Charge for features",
    description: "Paid papers, Pro plans and free-plan limits. While off, everything is free and nothing about plans or prices is shown.",
    default: false,
  },
  leaderboard: {
    label: "Leaderboard",
    description: "Rankings on test details and results, in the app and on the website.",
    default: true,
  },
  attendance: {
    label: "Attendance tracker",
    description: "The app's class attendance tracker.",
    default: true,
  },
  campus_map: {
    label: "Campus map",
    description: "Searchable campus maps and locations in the app and on the website.",
    default: true,
  },
  papers: {
    label: "Course papers",
    description: "University exam question papers by programme, semester and subject, in the app and on the website.",
    default: true,
  },
  jmi_results: {
    label: "JMI results",
    description: "JMI result lookup and result alerts in the app.",
    default: true,
  },
  scholarships: {
    label: "Scholarships",
    description: "The scholarships list in the app.",
    default: true,
  },
  ask: {
    label: "Ask the team",
    description: "Questions to the team from the app.",
    default: true,
  },
};

const TTL_MS = 30_000;
let cache = null;
let cachedAt = 0;

/** { key: enabled } for every flag. Cached briefly: read on many requests. */
export const loadFlags = async () => {
  if (cache && Date.now() - cachedAt < TTL_MS) return cache;
  const rows = await prisma.featureFlag.findMany();
  const stored = new Map(rows.map((r) => [r.key, r.enabled]));
  cache = Object.fromEntries(
    Object.entries(FLAGS).map(([key, f]) => [key, stored.get(key) ?? f.default])
  );
  cachedAt = Date.now();
  return cache;
};

export const isEnabled = async (key) => Boolean((await loadFlags())[key]);

/** Whether paid papers, plans and limits are in force. */
export const chargingEnabled = () => isEnabled("monetization");

/** Every flag with its label, for the admin dashboard. */
export const listFlags = async () => {
  const values = await loadFlags();
  return Object.entries(FLAGS).map(([key, f]) => ({
    key,
    label: f.label,
    description: f.description,
    enabled: values[key],
  }));
};

export const setFlag = async (key, enabled) => {
  await prisma.featureFlag.upsert({
    where: { key },
    create: { key, enabled },
    update: { enabled },
  });
  cache = null;
};
