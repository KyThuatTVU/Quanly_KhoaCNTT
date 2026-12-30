/**
 * ==========================================================================
 * PRODUCTION CONSOLE SILENCER
 * ==========================================================================
 * Hides all JavaScript console logs on production domains so F12 Console
 * stays completely clean on every page.
 * Remains enabled on localhost / 127.0.0.1 for local development debugging.
 */
(function silenceProductionConsole() {
  try {
    const host = (window.location && window.location.hostname) || '';
    const isLocal =
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '';

    if (isLocal || typeof console === 'undefined') return;

    const noop = () => {};
    const methods = [
      'log',
      'info',
      'debug',
      'warn',
      'error',
      'table',
      'dir',
      'dirxml',
      'group',
      'groupCollapsed',
      'groupEnd',
      'trace',
      'time',
      'timeEnd',
      'count',
      'assert'
    ];

    for (const method of methods) {
      if (typeof console[method] === 'function') {
        console[method] = noop;
      }
    }
  } catch {
    // Ignore read-only console environments
  }
})();
