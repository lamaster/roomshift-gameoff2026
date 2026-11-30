import * as T from 'three';

type Upload = { buffer: GPUBuffer; version: number };
export class GameGeometry {
  private attributes = new Map<T.BufferAttribute, Upload>();
  constructor(
    private device: GPUDevice,
    geometry: T.BufferGeometry
  ) {
    const dispose = () => {
      for (const item of this.attributes.values()) item.buffer.destroy();
      this.attributes.clear();
      geometry.removeEventListener('dispose', dispose);
    };
    geometry.addEventListener('dispose', dispose);
  }

  buffer(attribute: T.BufferAttribute, index = false) {
    let item = this.attributes.get(attribute);
    if (item && item.version === attribute.version) return item.buffer;
    let array = attribute.array;
    if (!index && !(array instanceof Float32Array)) {
      const scale = attribute.normalized && array instanceof Uint8Array ? 1 / 255 : 1;
      array = Float32Array.from(array, (value) => value * scale);
    }
    let bytes = new Uint8Array(array.buffer, array.byteOffset, array.byteLength);
    if (bytes.byteLength % 4) {
      const aligned = new Uint8Array(Math.ceil(bytes.byteLength / 4) * 4);
      aligned.set(bytes);
      bytes = aligned;
    }
    if (!item) {
      const usage = index ? GPUBufferUsage.INDEX : GPUBufferUsage.VERTEX;
      item = {
        buffer: this.device.createBuffer({
          size: Math.max(4, bytes.byteLength),
          usage: usage | GPUBufferUsage.COPY_DST
        }),
        version: -1
      };
      this.attributes.set(attribute, item);
    }
    this.device.queue.writeBuffer(item.buffer, 0, bytes);
    item.version = attribute.version;
    return item.buffer;
  }
}
