import {Vector3} from 'three';

type Point=[number,number,number];
export const dipperStars:[number,number][]=[[-1.073,.247],[-.918,-.156],[-.334,-.285],[-.329,.069],[.115,.215],[.549,.395],[1.042,.251]];
export const shutterOpening={halfWidth:1.51,sill:1.84,southEdge:1.76};
export const observatoryDome={rise:1.44,radius:3.38,base:1.86,shutterEdge:.381,shutterEnd:2.10};
export const moonward=new Vector3(.12,.64,-.76).normalize();
export const telescopeMount:Point=[2.11,-.89,-2.22];
export const eyepieceDistance=-1.044;
export const eyeRelief=.131;
export const observingAxis=new Vector3(-.425,.889,-.172).normalize();
export const onOpticalAxis=(distance:number):Point=>new Vector3(...telescopeMount).addScaledVector(observingAxis,distance).toArray();
const fieldEast=new Vector3().crossVectors(observingAxis,new Vector3(0,1,0)).normalize();
const fieldUp=new Vector3().crossVectors(fieldEast,observingAxis);
export const dipperDirections=dipperStars.map(([x,y])=>observingAxis.clone().addScaledVector(fieldEast,x*.158).addScaledVector(fieldUp,y*.158).normalize());
