import { Mesh, PlaneGeometry, ShaderMaterial } from 'three'
import type { WordUniforms } from './stage'

export function create(uniforms: WordUniforms) {
  return [
    new Mesh(
      new PlaneGeometry(2, 2),
      new ShaderMaterial({
        uniforms,
        vertexShader: `
      varying vec2 vPoint;
      void main(){vPoint=position.xy;gl_Position=vec4(position.xy,0.,1.);}
    `,
        fragmentShader: `
      uniform sampler2D glyph;
      uniform vec2 fit,aim,size;
      uniform float phase,pull;
      varying vec2 vPoint;
      void main(){
        vec2 p=vPoint/fit;
        float range=length(p-aim/fit);
        float wave=sin(7.*p.x-phase*.8+aim.x*2.)*.022;
        float lens=.25+.75*exp(-range*range*4.);
        float c=fract(p.x*24.+aim.x*1.4);
        float offset=sin(6.2831853*c)*lens;
        vec2 uv=vec2(p.x+offset*.009,p.y+wave+aim.y*.06+offset*(.014+.048*pull));
        vec3 color=vec3(0.);
        float alpha=0.;
        for(int i=7;i>=0;i--){
          float z=float(i)/7.;
          vec2 pos=uv*(1.+z*(.84+pull*1.5));
          pos.y-=z*(aim.y*.78+sin(5.*uv.x+phase*.47)*.43);
          pos.x-=z*(aim.x*.55+cos(uv.y*4.+phase*.63)*.12);
          vec2 sampleUv=pos/size+.5;
          float letter=texture2D(glyph,sampleUv).a;
          vec3 tone=mix(vec3(.73,.88,1.),vec3(.29,.26,.99),min(1.,z*2.));
          tone=mix(tone,vec3(1.,.09,.47),z*z+offset*.21);
          tone*=.73+.27*cos(z*13.-phase+offset);
          color=mix(color,tone,letter);
          alpha=max(alpha,letter);
        }
        float shine=pow(abs(c*2.-1.),11.)*lens+pow(max(offset,0.),3.);
        color+=shine*vec3(.27,.44,.98);
        float fade=1.-smoothstep(.42,.91,length(p*vec2(.65,1.35)));
        float strength=max(alpha,shine*.34)*fade;
        gl_FragColor=vec4(color,min(1.,strength));
      }
    `,
        transparent: true,
      }),
    ),
  ]
}
