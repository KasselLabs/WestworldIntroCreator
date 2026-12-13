const errorTypes = ['TypeError', 'ReferenceError', 'RangeError', 'SyntaxError', 'Error'];
const errors = ['Network failure', 'Opening not found', 'Intro lookup failed', 'Mirror failed'];

function cleanFrame(frame) {
  const result = { filename: 'app.js' };
  if (Number.isInteger(frame.lineno)) result.lineno = frame.lineno;
  if (Number.isInteger(frame.colno)) result.colno = frame.colno;
  return result;
}

function cleanException(exception) {
  const { type, value, stacktrace } = exception;
  const allowed = errors.includes(value)
    || ('string' === typeof value && /^HTTP [45]\d{2}$/.test(value));
  const safe = {
    type: errorTypes.includes(type) ? type : 'Error',
    value: allowed ? value : 'Application error',
  };
  if (stacktrace && Array.isArray(stacktrace.frames)) {
    safe.stacktrace = { frames: stacktrace.frames.filter(Boolean).map(cleanFrame) };
  }
  return safe;
}

// Raven attaches the current location and request context before this callback.
// Build a fresh event so additional SDK fields cannot disclose an opening or form.
export function safeEvent(data) {
  const result = { platform: 'javascript', logger: 'javascript' };
  if (/^\d+$/.test(String(data.project))) result.project = String(data.project);
  const exceptions = data.exception && data.exception.values;
  if (Array.isArray(exceptions) && exceptions.length) {
    result.exception = { values: exceptions.filter(Boolean).map(cleanException) };
  } else {
    result.message = 'Application error';
  }
  return result;
}

const routes = [
  'edit',
  'download',
  'download/pay',
  'download/paid',
  'download/request',
  'download/requested',
  'download/add_email',
];

export function safeRoute(hash) {
  const [route] = hash.replace(/^#/, '').split(/[?#]/);
  const [, opening, ...parts] = route.split('/');
  if (!opening) return '/';
  const suffix = parts.join('/').replace(/\/$/, '');
  return routes.includes(suffix) ? `/#/opening/${suffix}` : '/#/opening';
}
