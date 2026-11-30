import { roomProgram } from '../src/light';
import { shadowProgram } from '../src/shadowmaps';
import { courtyardProgram } from '../src/window-portals';
import { scatterProgram, resolveProgram } from '../src/atmosphere';
import { dustProgram } from '../src/dust';

export const programs = {
  room: roomProgram,
  shadow: shadowProgram,
  courtyard: courtyardProgram,
  scatter: scatterProgram,
  resolve: resolveProgram,
  dust: dustProgram,
  stars: {
    vertex: `void main(){
      vec4 eye = modelViewMatrix * vec4(position, 1.);
      gl_Position = projectionMatrix * eye;
      gl_PointSize = max(1., .023 * gpuViewport.y * .5 / max(.001, -eye.z));
    }`,
    fragment: 'void main(){gl_FragColor=vec4(.55,.50,.42,.65);}'
  }
};
