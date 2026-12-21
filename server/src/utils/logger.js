const LOG_LEVELS = { debug: 0, info: 1, warn: 2, error: 3 };
const activeLevel = process.env.NODE_ENV === "production" ? "info" : "debug";

function log(level, message, context) {
  if (LOG_LEVELS[level] < LOG_LEVELS[activeLevel]) return;
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...(context ? { context } : {}),
  };
  const out = JSON.stringify(entry);
  if (level === "error") console.error(out);
  else if (level === "warn") console.warn(out);
  else console.log(out);
}

export const logger = {
  debug: (msg, ctx) => log("debug", msg, ctx),
  info: (msg, ctx) => log("info", msg, ctx),
  warn: (msg, ctx) => log("warn", msg, ctx),
  error: (msg, ctx) => log("error", msg, ctx),
};
