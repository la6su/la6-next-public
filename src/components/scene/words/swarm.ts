import { BufferGeometry, Float32BufferAttribute, Points, ShaderMaterial } from 'three'
import type { WordUniforms } from './stage'

export function create(uniforms: WordUniforms) {
  const mask = uniforms.glyph.value.image as HTMLCanvasElement
  const { width: w, height: h } = mask
  const data = mask.getContext('2d')!.getImageData(0, 0, w, h).data
  const coords: number[] = []
  let seed = 616
  function rand() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  for (let i = 0; i < 32000; i++) {
    const u = rand(),
      v = rand()
    if (data[(Math.floor(v * h) * w + Math.floor(u * w)) * 4 + 3]! > 128)
      coords.push(u - 0.5, 0.5 - v, rand())
  }
  for (let i = 0; i < 910; i++) coords.push(rand() * 2 - 1, rand() * 1.5 - 0.75, 1 + rand())
  const particles = new BufferGeometry()
  particles.setAttribute('position', new Float32BufferAttribute(coords, 3))
  return [
    new Points(
      particles,
      new ShaderMaterial({
        uniforms,
        transparent: true,
        vertexShader: `
      uniform vec2 fit,aim,size;
      uniform float phase,pull,pixels;
      varying vec3 vColor;
      varying float vBlur,vAlpha;
      void main(){
        float dust=step(1.,position.z);
        float seed=fract(position.z);
        float z=fract(seed*41.);
        vec2 p=mix(position.xy*size,position.xy,dust);
        vec2 delta=p-aim/fit;
        float d=length(delta);
        float power=exp(-d*d*42.)*(.25+.75*z);
        float t=phase*(.8+seed)+seed*112.;
        vec2 spin=vec2(cos(t),sin(t));
        p+=spin*(.004+dust*.041+power*.055);
        p+=vec2(delta.x-.75*delta.y,delta.y+.75*delta.x)*power*1.65;
        p+=spin*pull*(.04+z*.55)+.05*aim*dust*z;
        p*=1.+.03*sin(5.*p.y+phase)*z;
        vBlur=dust*smoothstep(.86,1.,z);
        vAlpha=1.-dust*smoothstep(.35,.68,length(p*vec2(.68,1.08)));
        gl_Position=vec4(p*fit,mix(.87-z*1.72,.92,dust),1.);
        gl_PointSize=max(1.5,pixels*(.0016+.007*seed*seed+dust*.026*vBlur+power*.006));
        vec3 amber=mix(vec3(.94,.21,.03),vec3(1.,.78,.44),z);
        vColor=mix(amber,vec3(1.,.99,.85),power)*mix(.9+z*.42,.23+.39*seed,dust);
      }
    `,
        fragmentShader: `
      varying vec3 vColor;
      varying float vBlur,vAlpha;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        float r=dot(p,p);
        if(r>1.) discard;
        vec3 normal=vec3(p,sqrt(1.-r));
        float key=max(0.,dot(normal,vec3(-.43,-.65,.62)));
        float rim=pow(1.-normal.z,2.);
        vec3 color=vColor*(.42+.75*key+.52*rim)+pow(key,12.)*.55;
        gl_FragColor=vec4(color,vAlpha*mix(1.,.4*(1.-r),vBlur));
      }
    `,
      }),
    ),
  ]
}
