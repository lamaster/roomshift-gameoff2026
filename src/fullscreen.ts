type FullscreenDocument = Document & {
  webkitFullscreenEnabled?: boolean;
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};
type FullscreenRoot = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };

export function bindFullscreen(button: HTMLButtonElement) {
  const doc = document as FullscreenDocument,
    root = doc.documentElement as FullscreenRoot;
  const glyph = button.querySelector('use')!;
  const supported =
    typeof root.requestFullscreen === 'function'
      ? doc.fullscreenEnabled !== false
      : typeof root.webkitRequestFullscreen === 'function' && doc.webkitFullscreenEnabled !== false;
  const active = () => Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
  let pending = false;

  function update() {
    const on = active();
    const name = on ? 'Exit fullscreen' : 'Enter fullscreen';
    button.disabled = !supported && !on;
    button.setAttribute('aria-label', name);
    button.setAttribute('aria-pressed', String(on));
    button.title = button.disabled ? 'Fullscreen unavailable in this view' : name + ' (F)';
    glyph.setAttribute('href', on ? '#i-fullscreen-exit' : '#i-fullscreen-enter');
  }
  async function toggle() {
    if (pending || button.disabled) return;
    pending = true;
    try {
      if (active()) {
        if (doc.exitFullscreen) await doc.exitFullscreen();
        else await doc.webkitExitFullscreen?.();
      } else {
        if (root.requestFullscreen) await root.requestFullscreen();
        else await root.webkitRequestFullscreen?.();
      }
      update();
    } catch {
      update();
      button.title = 'Fullscreen unavailable in this view';
    } finally {
      pending = false;
    }
  }
  button.addEventListener('click', toggle);
  doc.addEventListener('fullscreenchange', update);
  doc.addEventListener('webkitfullscreenchange', update);
  update();

  return (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return false;
    if (event.code === 'Escape' && active()) {
      event.preventDefault();
      if (!event.repeat) void toggle();
      return true;
    }
    if (event.code !== 'KeyF' && event.key.toLowerCase() !== 'f') return false;
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      (target.isContentEditable || target.closest('textarea,select,input:not([type="range"])'))
    )
      return false;
    if (button.disabled) return false;
    event.preventDefault();
    if (!event.repeat) void toggle();
    return true;
  };
}
