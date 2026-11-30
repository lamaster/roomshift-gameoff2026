import { WebGLRenderer } from 'three';
import { WebGPUView } from './gpu/renderer';
import { SoftwareView } from './software';

export async function createRenderer(canvas: HTMLCanvasElement) {
  const preference = new URLSearchParams(location.search).get('render');
  if (preference === 'software') return new SoftwareView(canvas);

  // After device loss retry the current URL once with WebGL2. The next normal launch tries WebGPU again.
  const recoveryKey = 'vesper-room-recover-webgl2';
  let recovering = false;
  try {
    recovering = sessionStorage.getItem(recoveryKey) === '1';
    sessionStorage.removeItem(recoveryKey);
  } catch {}
  if (!recovering && preference !== 'webgl2' && navigator.gpu) {
    // Canvas context types are exclusive, even after a failed initialization.
    const candidate = canvas.cloneNode(false) as HTMLCanvasElement;
    try {
      const renderer = await WebGPUView.create(candidate);
      if (renderer) {
        canvas.replaceWith(candidate);
        let switching = false;
        renderer.onFailure(() => {
          if (switching) return;
          switching = true;
          try {
            sessionStorage.setItem(recoveryKey, '1');
            location.reload();
          } catch {
            const url = new URL(location.href);
            url.searchParams.set('render', 'webgl2');
            location.replace(url);
          }
        });
        return renderer;
      }
    } catch (error) {
      console.warn('WebGPU initialization failed. Trying WebGL 2.', error);
    }
  }
  const options: WebGLContextAttributes = {
    alpha: false,
    antialias: false,
    stencil: false,
    powerPreference: 'high-performance'
  };
  const gl = canvas.getContext('webgl2', options);
  if (!gl) throw new Error('No WebGPU device or WebGL 2 context available');
  return new WebGLRenderer({ canvas, context: gl, ...options });
}
