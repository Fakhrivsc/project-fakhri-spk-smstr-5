const write = (level, message, details = {}) => {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...details,
  };
  const serialized = JSON.stringify(entry);
  if (level === 'error') console.error(serialized);
  else console.log(serialized);
};

export const logger = Object.freeze({
  info: (message, details) => write('info', message, details),
  warn: (message, details) => write('warn', message, details),
  error: (message, details) => write('error', message, details),
});
