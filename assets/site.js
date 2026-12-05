const storageKey = 'basketball-duels-codes:checklist:v1';

function readChecklist() {
  try {
    const data = JSON.parse(window.localStorage.getItem(storageKey) ?? 'null');
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveChecklist(values) {
  try {
    if (values.length) window.localStorage.setItem(storageKey, JSON.stringify(values));
    else window.localStorage.removeItem(storageKey);
  } catch {
    // The checklist still works during this visit if storage is unavailable.
  }
}

const navToggle = document.querySelector('[data-menu-toggle]');
const navigation = document.querySelector('#main-nav');
if (navToggle && navigation) {
  const close = () => navToggle.setAttribute('aria-expanded', 'false');
  navToggle.hidden = false;
  navToggle.addEventListener('click', () => {
    const open = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!open));
  });
  navigation.addEventListener('click', (event) => {
    if (event.target.closest('a')) close();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
      close();
      navToggle.focus();
    }
  });
  window.matchMedia('(min-width: 841px)').addEventListener('change', close);
  document.documentElement.classList.add('js-nav');
}

const updates = document.querySelector('[data-updates]');
const updatesToggle = updates?.querySelector('[data-updates-toggle]');
if (updatesToggle) {
  const viewport = updates.querySelector('.updates-window');
  viewport.addEventListener('focusout', (event) => {
    if (!viewport.contains(event.relatedTarget)) viewport.scrollLeft = 0;
  });
  updatesToggle.addEventListener('click', () => {
    const paused = updates.classList.toggle('is-paused');
    const label = paused ? 'Resume updates' : 'Pause updates';
    updatesToggle.setAttribute('aria-pressed', String(paused));
    updatesToggle.setAttribute('aria-label', label);
    updatesToggle.title = label;
  });
  updatesToggle.hidden = false;
  updates.classList.add('is-running');
}

const copyFeedback = document.querySelector('[data-copy-feedback]');
const copyButtons = document.querySelectorAll('[data-copy]');
const copyTimers = new WeakMap();
let feedbackTimer;
let activeCopy = 0;
for (const button of copyButtons) {
  const code = button.closest('[data-code-card]').querySelector('code');
  const label = button.querySelector('[data-copy-label]');
  button.hidden = false;
  button.addEventListener('click', async () => {
    const attempt = ++activeCopy;
    const priorTimer = copyTimers.get(button);
    if (priorTimer) window.clearTimeout(priorTimer);
    window.clearTimeout(feedbackTimer);
    copyFeedback.textContent = '';

    try {
      await navigator.clipboard.writeText(code.textContent);
      if (attempt === activeCopy) copyFeedback.textContent = code.textContent + ' copied. Paste it into the Codes field in Roblox.';
      label.textContent = 'Copied';
      button.classList.add('is-copied');
    } catch {
      label.textContent = 'Select code';
      button.classList.remove('is-copied');
      if (attempt === activeCopy) {
        code.focus({ preventScroll: true });
        const selection = window.getSelection();
        if (selection) {
          const range = document.createRange();
          range.selectNodeContents(code);
          selection.removeAllRanges();
          selection.addRange(range);
        }
        copyFeedback.textContent = 'Clipboard access is unavailable. Copy the highlighted code manually.';
      }
    }
    copyTimers.set(button, window.setTimeout(() => {
      label.textContent = 'Copy code';
      button.classList.remove('is-copied');
      copyTimers.delete(button);
    }, 2600));
    if (attempt === activeCopy) {
      feedbackTimer = window.setTimeout(() => { copyFeedback.textContent = ''; }, 6500);
    }
  });
}

const checklist = document.querySelector('[data-checklist]');
if (checklist) {
  const checks = [...checklist.querySelectorAll('input[type=checkbox]')];
  const progress = checklist.querySelector('progress');
  const status = checklist.querySelector('[data-progress-text]');
  const reset = checklist.querySelector('[data-reset]');
  const stored = readChecklist();

  const update = (persist = true) => {
    const complete = checks.filter((input) => input.checked).map((input) => input.value);
    progress.value = complete.length;
    status.textContent = complete.length + ' of ' + checks.length + ' steps complete';
    reset.disabled = complete.length === 0;
    if (persist) saveChecklist(complete);
  };

  for (const input of checks) input.checked = stored.includes(input.value);
  checklist.addEventListener('change', () => update());
  reset.addEventListener('click', () => {
    for (const input of checks) input.checked = false;
    update();
    checks[0].focus();
  });
  update(false);
  checklist.hidden = false;
}
