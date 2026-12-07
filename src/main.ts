import {
  copyAllText,
  formatById,
  formats,
  type FormatId,
  type JapostFormat,
} from './data/formats';
import './style.css';

const select = <T extends Element>(selector: string): T => {
  const element = document.querySelector<T>(selector);

  if (!element) {
    throw new Error(`Elemen tidak ditemukan: ${selector}`);
  }

  return element;
};

const terminal = select<HTMLElement>('#terminal');
const tabsElement = select<HTMLElement>('#tabs');
const panelsElement = select<HTMLElement>('#panels');
const copyAllButton = select<HTMLButtonElement>('#copy-all');
const toast = select<HTMLElement>('#toast');
const dock = select<HTMLButtonElement>('#dock');
const exitStage = select<HTMLElement>('#exit-stage');
const openTerminalButton = select<HTMLButtonElement>('#open-terminal');
const zoomGlyph = select<HTMLElement>('[data-zoom-glyph]');
const previewModal = select<HTMLElement>('#preview-modal');
const previewTitle = select<HTMLElement>('#preview-title');
const previewText = select<HTMLElement>('#preview-text');
const previewCopyButton = select<HTMLButtonElement>('#preview-copy');
const closePreviewButton = select<HTMLButtonElement>('#close-preview');
const zoomButton = select<HTMLButtonElement>('[data-action="zoom"]');

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const buildInterface = (): void => {
  formats.forEach((format, index) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'tab';
    tab.id = `tab-${format.id}`;
    tab.dataset.tab = format.id;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', `panel-${format.id}`);
    tab.setAttribute('aria-selected', String(index === 0));
    tab.tabIndex = index === 0 ? 0 : -1;

    const tabIndex = document.createElement('span');
    tabIndex.className = 'tab-index';
    tabIndex.textContent = format.index;

    const tabLabel = document.createElement('span');
    tabLabel.className = 'tab-label';
    tabLabel.textContent = format.menu;

    tab.append(tabIndex, tabLabel);
    tabsElement.append(tab);

    const panel = document.createElement('article');
    panel.className = 'panel panel-anim';
    panel.id = `panel-${format.id}`;
    panel.dataset.panel = format.id;
    panel.tabIndex = 0;
    panel.hidden = index !== 0;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);

    const head = document.createElement('div');
    head.className = 'panel-head';

    const titleGroup = document.createElement('div');
    const kicker = document.createElement('p');
    kicker.className = 'panel-kicker';
    kicker.textContent = `[${format.index}]`;
    const title = document.createElement('h2');
    title.textContent = format.title;
    titleGroup.append(kicker, title);

    const badge = document.createElement('span');
    badge.className = 'panel-badge';
    badge.textContent = format.badge;

    head.append(titleGroup, badge);

    const formatText = document.createElement('pre');
    formatText.className = 'format-text';
    formatText.textContent = format.body;
    formatText.tabIndex = 0;
    formatText.setAttribute('aria-label', `Format ${format.title}`);

    const formatBox = document.createElement('div');
    formatBox.className = 'format-box';

    const toolbar = document.createElement('div');
    toolbar.className = 'format-toolbar';

    const toolbarLabel = document.createElement('span');
    toolbarLabel.className = 'format-label';
    toolbarLabel.textContent = 'FORMAT WHATSAPP';

    const toolbarActions = document.createElement('div');
    toolbarActions.className = 'format-actions';

    const copyButton = document.createElement('button');
    copyButton.type = 'button';
    copyButton.className = 'btn btn-compact btn-primary';
    copyButton.dataset.copy = format.id;
    copyButton.textContent = 'COPY FORMAT';

    const previewButton = document.createElement('button');
    previewButton.type = 'button';
    previewButton.className = 'btn btn-compact';
    previewButton.dataset.preview = format.id;
    previewButton.textContent = 'PREVIEW';

    toolbarActions.append(previewButton, copyButton);
    toolbar.append(toolbarLabel, toolbarActions);
    formatBox.append(toolbar, formatText);
    panel.append(head, formatBox);
    panelsElement.append(panel);
  });
};

const activateTab = (id: FormatId, focusTab = false): void => {
  formats.forEach((format) => {
    const tab = document.getElementById(`tab-${format.id}`);
    const panel = document.getElementById(`panel-${format.id}`);
    const isActive = format.id === id;

    if (!tab || !panel) {
      return;
    }

    tab.setAttribute('aria-selected', String(isActive));
    tab.tabIndex = isActive ? 0 : -1;
    panel.hidden = !isActive;

    if (isActive) {
      panel.classList.remove('panel-anim');
      void panel.offsetWidth;
      panel.classList.add('panel-anim');

      if (focusTab) {
        tab.focus();
      }
    }
  });
};

let toastTimer: number | undefined;

const showToast = (message: string, isError = false): void => {
  toast.textContent = message;
  toast.classList.toggle('is-error', isError);
  toast.classList.add('is-visible');

  if (toastTimer !== undefined) {
    window.clearTimeout(toastTimer);
  }

  toastTimer = window.setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2400);
};

const legacyCopy = (text: string): boolean => {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.setAttribute('aria-hidden', 'true');
  area.style.position = 'fixed';
  area.style.top = '0';
  area.style.left = '-9999px';
  area.style.opacity = '0';
  document.body.append(area);

  const selection = document.getSelection();
  const previousRange =
    selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;

  area.focus();
  area.select();
  area.setSelectionRange(0, area.value.length);

  let copied = false;

  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  }

  area.remove();

  if (selection && previousRange) {
    selection.removeAllRanges();
    selection.addRange(previousRange);
  }

  return copied;
};

const copyText = async (text: string): Promise<boolean> => {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Clipboard API bisa ditolak browser, gunakan fallback di bawah.
    }
  }

  return legacyCopy(text);
};

const feedbackTimers = new WeakMap<HTMLButtonElement, number>();

const setCopyFeedback = (button: HTMLButtonElement): void => {
  if (!button.dataset.originalLabel) {
    button.dataset.originalLabel = button.textContent ?? 'COPY FORMAT';
  }

  button.textContent = 'TERSALIN ✓';
  button.classList.add('is-copied');

  const existingTimer = feedbackTimers.get(button);

  if (existingTimer !== undefined) {
    window.clearTimeout(existingTimer);
  }

  const timer = window.setTimeout(() => {
    button.textContent = button.dataset.originalLabel ?? 'COPY FORMAT';
    button.classList.remove('is-copied');
    feedbackTimers.delete(button);
  }, 1800);

  feedbackTimers.set(button, timer);
};

const runCopy = async (button: HTMLButtonElement, text: string): Promise<void> => {
  const copied = await copyText(text);

  if (copied) {
    showToast('FORMAT BERHASIL DISALIN');
    setCopyFeedback(button);
    return;
  }

  showToast('GAGAL MENYALIN, COBA LAGI', true);
};

type TerminalState =
  | 'open'
  | 'opening'
  | 'closing'
  | 'minimizing'
  | 'minimized'
  | 'exited';

let terminalState: TerminalState = 'open';
let isZoomed = false;
let transitionTimer: number | undefined;

let previewFormat: JapostFormat | null = null;
let previewTrigger: HTMLButtonElement | null = null;
let modalTimer: number | undefined;

const syncBodyLock = (): void => {
  const shouldLock = isZoomed || !previewModal.hidden;
  document.body.classList.toggle('no-scroll', shouldLock);
};

const openPreview = (id: FormatId, trigger: HTMLButtonElement): void => {
  const format = formatById(id);

  previewFormat = format;
  previewTrigger = trigger;
  previewTitle.textContent = format.title;
  previewText.textContent = format.body;

  if (modalTimer !== undefined) {
    window.clearTimeout(modalTimer);
  }

  previewModal.hidden = false;
  previewModal.classList.remove('is-closing');
  void previewModal.offsetWidth;
  previewModal.classList.add('is-open');
  syncBodyLock();
  closePreviewButton.focus();
};

const closePreview = (): void => {
  if (previewModal.hidden) {
    return;
  }

  previewModal.classList.remove('is-open');
  previewModal.classList.add('is-closing');
  syncBodyLock();

  if (modalTimer !== undefined) {
    window.clearTimeout(modalTimer);
  }

  modalTimer = window.setTimeout(
    () => {
      previewModal.hidden = true;
      previewModal.classList.remove('is-closing');
      previewFormat = null;
      syncBodyLock();
      previewTrigger?.focus();
      previewTrigger = null;
    },
    reducedMotion.matches ? 0 : 160,
  );
};

tabsElement.addEventListener('click', (event) => {
  const tab = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-tab]');

  if (!tab?.dataset.tab) {
    return;
  }

  activateTab(tab.dataset.tab as FormatId);
});

tabsElement.addEventListener('keydown', (event) => {
  if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) {
    return;
  }

  const tab = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-tab]');

  if (!tab?.dataset.tab) {
    return;
  }

  event.preventDefault();

  const currentIndex = formats.findIndex((format) => format.id === tab.dataset.tab);
  let nextIndex = currentIndex;

  if (event.key === 'ArrowRight') {
    nextIndex = (currentIndex + 1) % formats.length;
  } else if (event.key === 'ArrowLeft') {
    nextIndex = (currentIndex - 1 + formats.length) % formats.length;
  } else if (event.key === 'Home') {
    nextIndex = 0;
  } else if (event.key === 'End') {
    nextIndex = formats.length - 1;
  }

  activateTab(formats[nextIndex].id, true);
});

panelsElement.addEventListener('click', (event) => {
  const target = event.target as HTMLElement;
  const copyButton = target.closest<HTMLButtonElement>('[data-copy]');

  if (copyButton?.dataset.copy) {
    void runCopy(copyButton, formatById(copyButton.dataset.copy as FormatId).body);
    return;
  }

  const previewButton = target.closest<HTMLButtonElement>('[data-preview]');

  if (previewButton?.dataset.preview) {
    openPreview(previewButton.dataset.preview as FormatId, previewButton);
  }
});

copyAllButton.addEventListener('click', () => {
  void runCopy(copyAllButton, copyAllText);
});

previewCopyButton.addEventListener('click', () => {
  if (previewFormat) {
    void runCopy(previewCopyButton, previewFormat.body);
  }
});

closePreviewButton.addEventListener('click', closePreview);

previewModal.addEventListener('click', (event) => {
  if ((event.target as HTMLElement).hasAttribute('data-close-preview')) {
    closePreview();
  }
});

const clearMotionClasses = (): void => {
  terminal.classList.remove('is-closing', 'is-minimizing', 'is-opening');
};

const scheduleTransition = (callback: () => void, duration: number): void => {
  if (transitionTimer !== undefined) {
    window.clearTimeout(transitionTimer);
  }

  transitionTimer = window.setTimeout(
    callback,
    reducedMotion.matches ? 0 : duration,
  );
};

const setZoom = (next: boolean): void => {
  isZoomed = next;
  terminal.classList.toggle('is-zoomed', next);
  zoomGlyph.textContent = next ? '⤡' : '⤢';
  zoomButton.setAttribute('aria-pressed', String(next));
  zoomButton.setAttribute(
    'aria-label',
    next ? 'Kembalikan ukuran terminal' : 'Zoom, perbesar terminal',
  );
  zoomButton.title = next ? 'Kembalikan ukuran' : 'Zoom';
  syncBodyLock();
};

const exitTerminal = (): void => {
  if (terminalState !== 'open') {
    return;
  }

  if (isZoomed) {
    setZoom(false);
  }

  clearMotionClasses();
  void terminal.offsetWidth;
  terminal.classList.add('is-closing');
  terminalState = 'closing';

  scheduleTransition(() => {
    terminal.hidden = true;
    terminal.classList.remove('is-closing');
    exitStage.hidden = false;
    terminalState = 'exited';
    openTerminalButton.focus();
  }, 380);
};

const minimizeTerminal = (): void => {
  if (terminalState !== 'open') {
    return;
  }

  if (isZoomed) {
    setZoom(false);
  }

  clearMotionClasses();
  void terminal.offsetWidth;
  terminal.classList.add('is-minimizing');
  terminalState = 'minimizing';

  scheduleTransition(() => {
    terminal.hidden = true;
    terminal.classList.remove('is-minimizing');
    dock.hidden = false;
    terminalState = 'minimized';
    dock.focus();
  }, 340);
};

const openTerminal = (): void => {
  if (terminalState === 'open' || terminalState === 'opening') {
    return;
  }

  exitStage.hidden = true;
  dock.hidden = true;
  terminal.hidden = false;
  clearMotionClasses();
  void terminal.offsetWidth;
  terminal.classList.add('is-opening');
  terminalState = 'opening';

  scheduleTransition(() => {
    terminal.classList.remove('is-opening');
    terminalState = 'open';
    const activeTab =
      tabsElement.querySelector<HTMLButtonElement>('[role="tab"][aria-selected="true"]');
    activeTab?.focus({ preventScroll: true });
  }, 380);
};

document.querySelectorAll<HTMLButtonElement>('[data-action]').forEach((button) => {
  button.addEventListener('click', () => {
    switch (button.dataset.action) {
      case 'exit':
        exitTerminal();
        break;
      case 'minimize':
        minimizeTerminal();
        break;
      case 'zoom':
        if (terminalState === 'open') {
          setZoom(!isZoomed);
        }
        break;
      default:
        break;
    }
  });
});

dock.addEventListener('click', openTerminal);
openTerminalButton.addEventListener('click', openTerminal);

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') {
    return;
  }

  if (!previewModal.hidden) {
    closePreview();
    return;
  }

  if (isZoomed && terminalState === 'open') {
    setZoom(false);
  }
});

buildInterface();
activateTab('ketentuan');
syncBodyLock();
