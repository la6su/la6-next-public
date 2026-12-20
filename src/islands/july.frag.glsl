#version 300 es
precision highp float;
in vec2 uv;
out vec4 colour;
uniform sampler2D plate;
uniform vec4 area;
uniform float time, strength;
uniform bool portrait;

// Interpolate four neighbouring air cells. Wrapping the row index makes
// the upward drift repeat without a cut, even while the camera moves.
float air(vec2 p, float rows) {
  p.y += rows*time;
  vec2 i = floor(p);
  vec2 f = smoothstep(0.,1.,fract(p));
  vec4 x = i.x+vec4(0.,1.,0.,1.);
  vec4 y = mod(i.y+vec4(0.,0.,1.,1.),rows);
  vec4 h = fract(x*.1031+y*.11369);
  h *= h+33.33;
  h = fract(h*h*2.)*2.-1.;
  vec2 v = mix(h.xz,h.yw,f.x);
  return mix(v.x,v.y,f.y);
}

void main() {
  vec2 at = area.xy + uv*area.zw;
  vec2 origin = portrait ? vec2(.48,.558) : vec2(.49,.585);
  vec2 scale = portrait ? vec2(.5628,1.) : vec2(1.,.5628);
  vec2 p = (at-origin)*scale;

  // z runs from the bend to the birch shade. Fade in along the road
  // below the herd so the distant pasture stays sharp.
  float z = (at.y-origin.y)/(portrait ? .142 : .205);
  float centre = portrait
    ? .48-.21*smoothstep(-.05,.50,z)+.04*smoothstep(.55,1.,z)
    : .49-.22*smoothstep(0.,.79,z);
  float radius = portrait
    ? .058+.29*smoothstep(.03,.93,z)
    : .065+.25*smoothstep(.07,1.,z);
  float heat = (1.-smoothstep(.62,1.,abs(at.x-centre)/radius))
             * smoothstep(.15,.58,z)*(1.-smoothstep(.9,1.16,z));
  if (heat == 0.) {
    colour = vec4(0.);
    return;
  }

  // A slow crosswind bends the image sideways. Smaller currents break up
  // the silhouettes independently of the broad drift.
  float plume = air(p*vec2(29.,64.),19.);
  float eddy = air(p*vec2(83.,142.)+.64*plume,33.);
  vec2 wave = sin(p.yx*vec2(302.,142.) + time*6.2831853*vec2(17.,13.)
                + vec2(2.1,-1.7)*plume);
  vec2 offset = (wave+vec2(eddy,plume)*.75)*vec2(.0022,.0016)*heat*strength;
  vec3 light = textureLod(plate,at+offset/scale,0.).rgb;
  float haze = smoothstep(-.18,.92,plume+.4*eddy);
  light += (1.-light)*(.065*haze*heat*strength);
  float edge = smoothstep(0.,.095,1.-uv.x)*smoothstep(0.,.075,min(uv.y,1.-uv.y));
  float alpha = edge*smoothstep(0.,.68,heat)*.88;
  colour = vec4(light*alpha,alpha);
}
