import { Texture, type IUniform } from 'three';
import { selectGlazing } from './apertures';
import type { RoomKey } from './campaign';
import { shader } from './light';

const slots: IUniform[] = Object.values(shader.uniforms);
let active: RoomBindings | undefined;

function copyValue(value: IUniform['value']): IUniform['value'] {
  if (Array.isArray(value)) return value.map(copyValue);
  if (value instanceof Texture) return value;
  return value?.clone?.() ?? value;
}

export class RoomBindings {
  private values = slots.map((slot) => copyValue(slot.value));
  constructor(private key: RoomKey) {}
  activate() {
    if (active === this) return;
    for (let i = 0; i < slots.length; i++) {
      if (active) active.values[i] = slots[i].value;
      slots[i].value = this.values[i];
      this.values[i] = undefined;
    }
    active = this;
    selectGlazing(this.key);
    shader.uniformsNeedUpdate = true;
  }
}
