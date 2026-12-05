// Gentle, localized displacement animates the painted artwork without moving the page.
const vertex = `
attribute vec2 position;
varying vec2 uv;
void main() {
  uv = vec2(position.x * 0.5 + 0.5, 0.5 - position.y * 0.5);
  gl_Position = vec4(position, 0., 1.);
}`;

const fragment = `
precision mediump float;
uniform sampler2D painting;
uniform float time;
uniform int scene;
varying vec2 uv;

float region(vec2 point, vec2 center, vec2 radius) {
  return 1.0 - smoothstep(0.28, 1.0, length((point - center) / radius));
}
void main() {
  float a = time * 0.70;
  vec2 p = uv;
  vec2 motion = vec2(sin(a), cos(a));
  if (scene == 0) {
    // A wide tracking shot. Each flyer rides a different current.
    p = (p - 0.5) * (0.921 + 0.014*cos(a)) + 0.5 + motion * vec2(.020,.014);
    p += vec2(.008*sin(a+1.8), .023*cos(a+1.4)) * region(uv,vec2(.20,.46),vec2(.30,.63));
    p += vec2(.016*cos(a+.5), .027*sin(a+1.1)) * region(uv,vec2(.76,.19),vec2(.31,.36));
    p += vec2(.008*sin(a), .016*cos(a)) * region(uv,vec2(.87,.66),vec2(.23,.57));
    p.y += .008*sin(uv.x*19.0-a*3.0)*region(uv,vec2(.58,.12),vec2(.17,.11));
  } else if (scene == 5) {
    // Turn the painted storm itself, within the sky above the children's heads.
    vec2 center = vec2(.811,.223);
    vec2 d = (p - center) * vec2(1.78,1.);
    float angle = .24 * sin(time*.46) * region(p,center,vec2(.38,.31));
    float c = cos(angle), s = sin(angle);
    p = center + vec2(c*d.x - s*d.y, s*d.x + c*d.y) / vec2(1.78,1.);
  } else if (scene == 1) {
    vec2 clock = vec2(.105,.683);
    vec2 clockDelta = (p-clock)*vec2(1.5,1.);
    float tilt = .066*sin(time*12.)*(.52+.48*cos(time*2.))*region(p,clock,vec2(.100,.165));
    p = clock + mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*clockDelta/vec2(1.5,1.);
    p += vec2(.025*sin(a),.002*cos(a))*region(p,vec2(.913,.458),vec2(.081,.089));
  } else if (scene == 7) {
    // The shield flexes along the line where it meets the zombies.
    p.x += .013*sin(time*2.3 - p.y*6.) * region(p,vec2(.34,.53),vec2(.13,.49));
  } else if (scene == 8) {
    p = (p-.5)*(.965 + .012*cos(a)) + .5 + motion*.006;
  } else if (scene == 2 || scene == 3) {
    p = (p-.5)*(.955 + .013*cos(a)) + .5 + motion*vec2(.008,.004);
  }
  gl_FragColor = texture2D(painting, clamp(p,0.,1.));
}`;

const shots = ["cover","morning","ride","arrival","exam","gray-sky","pendants","teamwork","victory"];

export function preparePainting(canvas: HTMLCanvasElement, image: HTMLImageElement, scene: string) {
  if (scene === "pendants" || scene === "exam") return;
  const gl = canvas.getContext("webgl", {alpha:false, antialias:false, depth:false, stencil:false});
  if (!gl) return;
  const release = () => gl.getExtension("WEBGL_lose_context")?.loseContext();
  const program = gl.createProgram();
  if (!program) { release(); return; }
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) { release(); return; }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { release(); return; }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
  gl.uniform1i(gl.getUniformLocation(program, "scene"), shots.indexOf(scene));
  const time = gl.getUniformLocation(program, "time");
  return {
    draw(seconds: number) {
      if (gl.isContextLost()) { canvas.style.opacity="0"; return; }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(time, seconds);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      canvas.style.opacity = "1";
    },
    release
  };
}
