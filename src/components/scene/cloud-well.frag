precision highp float;
varying vec2 vUv;
uniform float uTime, uAspect;
uniform vec2 uView;
uniform sampler2D uRelief;
uniform int uLayers;

void main(){
  vec3 bg=vec3(0.0627,0.0745,0.1137);
  vec3 col=bg;
  float trans=1.0;
  float camZ=-0.285;
  vec2 camXY=uView*vec2(0.11,0.075)+vec2(sin(uTime*0.11)*0.035,-0.018+sin(uTime*0.07)*0.022);

  for(int i=0;i<7;i++){
    if (i>=uLayers) break;
    float z=1.0+float(i)*0.18;
    float s=(z-camZ)*0.86;
    float rate=0.465-float(i)*0.043;
    vec2 p=(vUv-0.5)*vec2(uAspect,1.0);
    vec2 q=p*s+camXY*(2.85-0.58*z);

    float r0=max(length(q),0.001);
    q+=vec2(sin(z*1.37+uTime*rate), cos(z*1.11-uTime*rate*0.83))*0.021*(3.20-z);

    float logR=log(max(r0,0.018)*10.5+1.0);
    float twist=rate*(0.60+0.82*smoothstep(0.05,0.85,r0));
    float travel=sin(uTime*rate*0.27 - z*0.62 + 0.28*float(i));

    q += -q/max(r0,0.001) * 0.017 * (0.55+travel*0.45) * smoothstep(0.18,0.92,r0);

    float r=max(length(q),0.001);
    float br=0.0145*sin(0.92*uTime*rate-2.15*logR+1.08*float(i));
    q+=q/r*br;

    float ang=0.190*float(i)
          +uTime*rate*0.105
          +0.315*twist*logR
          +0.045*sin(uTime*0.22+float(i)*1.23+z*0.18);
    float c=cos(ang), s2=sin(ang);
    q=vec2(c*q.x-s2*q.y, s2*q.x+c*q.y);

    vec2 uv=.5+q/vec2(1.59,1.0);

    vec2 rawCrop=vec2(abs(uv.x-.5)/0.860, abs(uv.y-.5));
    float crop=1.0-smoothstep(0.72,1.24,max(rawCrop.x,rawCrop.y));

    float edgeRaw=max(max(uv.x-1.0, -uv.x), max(uv.y-1.0, -uv.y));
    edgeRaw=max(edgeRaw,0.0);

    vec2 tri=abs(fract(uv*0.5+0.5)*2.0-1.0);
    vec2 bound=clamp(uv,vec2(0.0),vec2(1.0));
    vec2 band=clamp(tri,bound-vec2(0.27),bound+vec2(0.27));
    float mirrorMix=smoothstep(0.0,0.18,edgeRaw);
    vec2 suv=clamp(mix(bound,band,mirrorMix),vec2(0.0018),vec2(0.9982));

    float h=texture2D(uRelief,suv).r;
    float hR=texture2D(uRelief,clamp(suv+vec2(0.003,0.0),vec2(0.0018),vec2(0.9982))).r;
    float hL=texture2D(uRelief,clamp(suv-vec2(0.003,0.0),vec2(0.0018),vec2(0.9982))).r;
    float hU=texture2D(uRelief,clamp(suv+vec2(0.0,0.003),vec2(0.0018),vec2(0.9982))).r;
    float hD=texture2D(uRelief,clamp(suv-vec2(0.0,0.003),vec2(0.0018),vec2(0.9982))).r;
    vec2 grad=vec2(hR-hL,hU-hD);

    h *= (1.0-0.055*smoothstep(112.0,128.0,texture2D(uRelief,suv).g*255.0));
    float a=smoothstep(.08,.92,texture2D(uRelief,suv).g)*crop;

    float coreCap=smoothstep(0.155,0.195,length(q));
    a*=1.0-0.17*coreCap;
    vec3 slate=vec3(0.31,0.43,0.58);
    vec3 ivory=vec3(0.85,0.79,0.69);
    float zone=smoothstep(0.18,0.96,h);
    float outerWarm=smoothstep(0.44,1.18,length(q));
    vec3 base=mix(mix(slate,ivory,zone), ivory*vec3(1.07,1.01,0.94), outerWarm*0.45);

    vec3 N=normalize(vec3(-grad.x*3.2,-grad.y*3.2,1.0));
    vec3 L=normalize(vec3(0.44,0.38,0.82));
    float shade=max(dot(N,L),0.0);
    float rake=0.38+0.72*shade;
    float edge=1.0-0.42*smoothstep(0.0,0.24,length(grad));
    float dim=1.0-0.115*float(i);
    vec3 tint=mix(base,vec3(0.25,0.34,0.47),float(i)*0.16);
    col+=trans*tint*a*rake*edge*dim;
    trans*=1.0-a;
  }
  gl_FragColor=vec4(col,1.0);
}
