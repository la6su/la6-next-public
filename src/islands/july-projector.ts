import fragment from './july.frag.glsl?raw'

// Draw one triangle behind the cows, across the pasture and road. The much larger picture stays at native resolution.
export function projector(frame: HTMLElement) {
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    depth: false,
    antialias: false,
    powerPreference: 'low-power',
  })
  if (!gl) return
  const program = gl.createProgram()
  if (!program) return
  const attach = (type: number, source: string) => {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  attach(
    gl.VERTEX_SHADER,
    `#version 300 es
    out vec2 uv;
    void main() {
      vec2 p=vec2(gl_VertexID == 1 ? 2. : 0.,gl_VertexID == 2 ? 2. : 0.);
      gl_Position=vec4(p*2.-1.,0.,1.);
      uv=vec2(p.x,1.-p.y);
    }`,
  )
  attach(gl.FRAGMENT_SHADER, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('Using the July still', gl.getProgramInfoLog(program))
    gl.deleteProgram(program)
    return
  }
  gl.useProgram(program)
  const time = gl.getUniformLocation(program, 'time')
  const strength = gl.getUniformLocation(program, 'strength')
  const area = gl.getUniformLocation(program, 'area')
  const portrait = gl.getUniformLocation(program, 'portrait')
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  frame.append(canvas)
  return {
    upload(image: HTMLImageElement) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
      const tall = image.naturalWidth < image.naturalHeight
      gl.uniform1i(portrait, Number(tall))
      const [x, y, w, h] = tall
        ? ([0, 0.481, 0.51, 0.248] as const)
        : ([0, 0.45, 0.54, 0.38] as const)
      canvas.style.cssText = `left:${100 * x}%;top:${100 * y}%;width:${100 * w}%;height:${100 * h}%`
      gl.uniform4f(area, x, y, w, h)
    },
    resize() {
      const w = canvas.clientWidth,
        h = canvas.clientHeight
      const ratio = Math.min(devicePixelRatio, 1.5, Math.sqrt(78000 / Math.max(1, w * h)))
      canvas.width = Math.max(1, Math.floor(w * ratio))
      canvas.height = Math.max(1, Math.floor(h * ratio))
      gl.viewport(0, 0, canvas.width, canvas.height)
    },
    draw(seconds: number, heat: number) {
      gl.uniform1f(strength, heat)
      gl.uniform1f(time, (seconds % 48) / 48)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    dispose() {
      gl.deleteTexture(texture)
      gl.deleteProgram(program)
      canvas.remove()
    },
    canvas,
  }
}
