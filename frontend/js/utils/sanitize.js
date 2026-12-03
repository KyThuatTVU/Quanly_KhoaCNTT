/**
 * ==========================================================================
 * FRONTEND XSS SANITIZATION UTILITIES
 * ==========================================================================
 * Defense-in-depth against Stored & Reflected XSS for public content.
 */

const DANGEROUS_TAGS = new Set([
  'script',
  'iframe',
  'object',
  'embed',
  'applet',
  'style',
  'link',
  'meta',
  'base',
  'form',
  'input',
  'button',
  'textarea',
  'select',
  'option',
  'svg',
  'math',
  'template'
]);

const URL_ATTRS = new Set(['href', 'src', 'xlink:href', 'action', 'formaction', 'poster']);

/**
 * Escape plain text for safe HTML / attribute interpolation.
 */
export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Validate URL against dangerous protocols (javascript:, vbscript:, data:text/html, etc.).
 */
export function sanitizeUrl(url, { allowDataImage = false, fallback = '#' } = {}) {
  if (typeof url !== 'string') return fallback;
  const trimmed = url.trim();
  if (!trimmed) return fallback;

  // Strip ASCII control characters and whitespace before checking protocol
  const normalized = trimmed.replace(/[\u0000-\u001f\u007f\s]+/g, '').toLowerCase();

  if (
    normalized.startsWith('javascript:') ||
    normalized.startsWith('vbscript:') ||
    normalized.startsWith('file:')
  ) {
    return fallback;
  }

  if (normalized.startsWith('data:')) {
    if (
      allowDataImage &&
      /^data:image\/(png|jpe?g|gif|webp);base64,/i.test(normalized)
    ) {
      return trimmed;
    }
    return fallback;
  }

  return trimmed;
}

/**
 * Sanitize rich HTML content (e.g. news article bodies) while preserving safe
 * formatting tags (<p>, <h3>, <ul>, <li>, <strong>, <em>, <img>, <a>, <table>...).
 */
export function sanitizeRichHtml(rawHtml) {
  if (rawHtml === null || rawHtml === undefined) return '';
  const input = String(rawHtml);
  if (!input.trim()) return '';

  // Browser DOMParser path (primary)
  if (typeof DOMParser !== 'undefined') {
    const parser = new DOMParser();
    const doc = parser.parseFromString(input, 'text/html');

    const walk = (node) => {
      const children = Array.from(node.childNodes);
      for (const child of children) {
        if (child.nodeType === 1) {
          const tagName = child.tagName.toLowerCase();
          if (DANGEROUS_TAGS.has(tagName)) {
            child.remove();
            continue;
          }

          // Inspect and clean attributes
          for (const attr of Array.from(child.attributes)) {
            const attrName = attr.name.toLowerCase();
            if (attrName.startsWith('on') || attrName === 'srcdoc') {
              child.removeAttribute(attr.name);
              continue;
            }

            if (URL_ATTRS.has(attrName)) {
              const safeVal = sanitizeUrl(attr.value, {
                allowDataImage: tagName === 'img' && attrName === 'src',
                fallback: ''
              });
              if (!safeVal) {
                child.removeAttribute(attr.name);
              } else {
                child.setAttribute(attr.name, safeVal);
              }
            }

            if (attrName === 'style') {
              // Block CSS expressions / url(javascript:...)
              const lowerStyle = attr.value.toLowerCase();
              if (
                lowerStyle.includes('expression(') ||
                lowerStyle.includes('javascript:') ||
                lowerStyle.includes('@import') ||
                lowerStyle.includes('behavior:')
              ) {
                child.removeAttribute(attr.name);
              }
            }
          }

          if (tagName === 'a' && child.getAttribute('target') === '_blank') {
            child.setAttribute('rel', 'noopener noreferrer');
          }

          walk(child);
        } else if (child.nodeType === 8) {
          // Strip HTML comments
          child.remove();
        }
      }
    };

    walk(doc.body);
    return doc.body.innerHTML;
  }

  // Fallback for non-DOM environments
  return escapeHtml(input);
}
