import { DoubleSide, Mesh, PlaneGeometry, ShaderMaterial } from 'three'
import type { WordUniforms } from './stage'

export function create(uniforms: WordUniforms) {
  const title = new Mesh(
    new PlaneGeometry(1, 1),
    new ShaderMaterial({
      uniforms,
      vertexShader: `
      uniform vec2 size,fit,aim;
      uniform float pull;
      varying vec2 vUv;
      void main(){
        vUv=uv;
        vec2 p=position.xy*size*(1.+.14*pull)+aim*.018;
        gl_Position=vec4(p*fit,-.29,1.);
      }
    `,
      fragmentShader: `
      uniform sampler2D glyph;
      varying vec2 vUv;
      void main(){
        float ink=texture2D(glyph,vUv).a;
        if(ink<.4) discard;
        gl_FragColor=vec4(mix(vec3(.79,.83,.88),vec3(1.,.992,.96),vUv.y),1.);
      }
    `,
    }),
  )
  const band = new Mesh(
    new PlaneGeometry(1, 1, 420, 48),
    new ShaderMaterial({
      uniforms,
      side: DoubleSide,
      vertexShader: `
      uniform vec2 aim,fit;
      uniform float phase,pull;
      varying vec3 vPos,vNormal;
      varying vec2 vUv;
      vec3 path(float t,float a){
        return vec3(.685*cos(t)+.09*sin(2.*t+a),
          .345*sin(t)+.104*sin(2.*t-a+.5)+.043*cos(t*3.+a),
          .29*cos(2.*t+a-.5));
      }
      vec3 ribbon(float t,float s,float a){
        vec3 p=path(t,a);
        vec3 tangent=normalize(path(t+.004,a)-path(t-.004,a));
        vec3 axis=normalize(cross(tangent,vec3(0.,0.,1.)));
        vec3 ortho=cross(tangent,axis);
        float twist=3.*t+.82*sin(2.*t+.5*a)+a+aim.y*1.6;
        float w=.144+.036*cos(3.*t-a);
        float r=twist+.48*s;
        p+=w*s*(axis*cos(r)+ortho*sin(r));
        p.y*=.94;
        vec2 delta=p.xy-aim/fit;
        p.xy+=delta*exp(-dot(delta,delta)*6.)*.39;
        p.xy*=1.+p.z*.14;
        p.xy+=aim*.07*p.z;
        return p;
      }
      void main(){
        float t=uv.x*6.2831853;
        float s=uv.y*2.-1.;
        float a=.44*phase+aim.x*1.35+pull*3.5;
        vec3 p=ribbon(t,s,a);
        vec3 along=ribbon(t+.002,s,a)-ribbon(t-.002,s,a);
        vec3 across=ribbon(t,s+.006,a)-ribbon(t,s-.006,a);
        vNormal=normalize(cross(along,across));
        vPos=p;
        vUv=uv;
        gl_Position=vec4(p.xy*fit,-p.z,1.);
      }
    `,
      fragmentShader: `
      varying vec3 vPos,vNormal;
      varying vec2 vUv;
      uniform vec2 aim;
      uniform float phase;
      void main(){
        vec3 n=normalize(vNormal);
        vec3 view=normalize(vec3(-vPos.xy*.16,1.));
        vec3 r=reflect(-view,n);
        float f=1.-abs(dot(view,n));
        float a=r.y*.65+r.x*.32+r.z*.26;
        float edge=min(vUv.y,1.-vUv.y);
        float lines=sin(vUv.y*165.)*(1.-smoothstep(.004,.016,fwidth(vUv.y)));
        float silk=sin(vUv.y*21.+a*5.)*.06+.025*lines;
        float mixLight=.5+.5*sin(r.x*2.9+r.z*.9+vUv.x*6.2831853*2.+phase*.26);
        vec3 tint=mix(vec3(.17,.95,.81), vec3(.65,.39,.98),mixLight);
        vec3 peach=vec3(1.,.57,.32);
        float spec=pow(max(0.,1.-abs(a-.26)),10.);
        vec3 col=vec3(.012,.017,.032)+tint*(.08+silk+.29*pow(1.-abs(a),2.)+.5*spec);
        col+=tint*pow(f,2.)*.93;
        col+=vec3(.75,.93,1.)*pow(max(0.,1.-abs(a-.31)),55.);
        col+=peach*(pow(max(0.,1.-abs(r.y+.51)),14.)+.25*pow(abs(r.x),5.));
        col+=vec3(.43,.58,.64)*pow(max(0.,1.-abs(r.z-.58)),62.);
        col*=.51+.51*smoothstep(-.45,.35,vPos.z);
        col+=.6*tint*(1.-smoothstep(.003,.012,edge));
        col+=tint*.35*exp(-length(vPos.xy-aim)*3.);
        gl_FragColor=vec4(col,1.);
      }
    `,
    }),
  )
  return [title, band]
}
