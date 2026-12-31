// Closed curves swept by a circular section. The angle around the tube
// supplies a continuous coordinate for the engraved lines in the shader.
type Vec = [number, number, number];
const { sin, cos, PI } = Math;
const tau = 2 * PI;

const curves = [
  // Trefoil
  (t: number): Vec => [sin(t) + 2 * sin(2*t), 2 * cos(2*t) - cos(t), -1.12 * sin(3*t)],
  // Figure eight
  (t: number): Vec => [(2 + cos(2*t)) * cos(3*t), (2 + cos(2*t)) * sin(3*t), sin(4*t)],
  // Cinquefoil
  (t: number): Vec => [(2 + 0.88 * cos(5*t)) * cos(2*t), (2 + 0.88 * cos(5*t)) * sin(2*t), 0.95 * sin(5*t)],
];

function cross([x,y,z]: Vec, [a,b,c]: Vec): Vec {
  return [y*c-z*b, z*a-x*c, x*b-y*a];
}

function unit([x,y,z]: Vec): Vec {
  const length = Math.hypot(x,y,z);
  return [x / length, y / length, z / length];
}

function sweep(index: number) {
  const path = curves[index];
  const steps = 640, sides = 64;
  const vertices = new Float32Array((steps+1)*(sides+1)*8);
  const indices = new Uint16Array(steps*sides*6);
  let v = 0, k = 0;
  for (let i = 0; i <= steps; i++) {
    const t = tau*i/steps;
    const p = path(t);
    const a = path(t-0.001), b = path(t+0.001);
    const tangent = unit([b[0]-a[0], b[1]-a[1], b[2]-a[2]]);
    const normal = unit(cross(tangent, [0,0,1]));
    const binormal = cross(tangent, normal);
    const radius = [0.77, 0.52, 0.62][index];
    for (let j = 0; j <= sides; j++) {
      const angle = tau*j/sides;
      for (let d = 0; d < 3; d++) {
        const n = normal[d]*cos(angle) + binormal[d]*sin(angle);
        vertices[v+d] = p[d] + radius*n;
        vertices[v+d+3] = n;
      }
      vertices[v+6] = i / steps;
      vertices[v+7] = j / sides;
      v += 8;
      if (j === sides || i === steps) continue;
      const first = i*(sides+1) + j;
      const next = first + sides+1;
      indices[k++] = first;
      indices[k++] = first+1;
      indices[k++] = next;
      indices[k++] = next;
      indices[k++] = first+1;
      indices[k++] = next+1;
    }
  }
  return { vertices, indices };
}

const vertex = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 coordinates;
uniform vec3 angles;
out vec3 N;
out vec3 P;
out vec2 uv;
void main(){
  vec3 c = cos(angles), s = sin(angles);
  mat3 R = mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.)
         * mat3(c.y,0.,-s.y,0.,1.,0.,s.y,0.,c.y)
         * mat3(1.,0.,0.,0.,c.x,s.x,0.,-s.x,c.x);
  P = R * position;
  N = R * normal;
  uv = coordinates;
  gl_Position = vec4(P.xy / 4.03, -P.z / 5., 1.);
}`;

const fragment = `#version 300 es
precision highp float;
in vec3 N;
in vec3 P;
in vec2 uv;
out vec4 color;

float grain(vec2 st) {
  vec3 p = fract(vec3(st.xyx)*.1031);
  p += dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}

void main() {
  vec3 n = normalize(N);
  vec3 ref = reflect(vec3(0,0,-1), n);
  float edge = pow(1.-abs(n.z), 2.);
  float key = max(0., dot(n,normalize(vec3(-.52,.68,.56))));
  float strip = exp(-7.*abs(ref.x + .35*ref.y + .24));
  float softbox = smoothstep(.18, .98, ref.y);
  float bounce = pow(max(0.,dot(n,normalize(vec3(.7,-.32,.48)))), 6.);
  float front = smoothstep(-2.2,1.8,P.z);
  float metal = .07 + .56*key + .33*softbox + .66*strip + .42*edge + .18*bounce;

  // Fine milled filaments with filtered detail at silhouettes.
  float winding = uv.y + uv.x*2. + .065*sin(uv.x*18.84956);
  float line = winding * 128.;
  float aa = 1. - smoothstep(.32, .85, fwidth(line));
  float groove = .5 + .5*cos(6.283185*line);
  float filament = mix(.59, pow(groove,.55),aa);
  float ripple = .5 + .5*cos(line*1.570796);
  float light = (.21+1.03*filament)*(.86+.22*ripple*aa);
  float fleck = grain(gl_FragCoord.xy);
  vec3 silver = mix(vec3(.62,.67,.73),vec3(1.,.99,.94),key);
  vec3 material = silver * metal;
  float warm = smoothstep(.16, .93, -n.y*.57+n.x*.71+.12*P.x-.08*P.y);
  material = mix(material,vec3(1.,.22,.045)*(.42+.8*bounce+.62*edge+.37*strip),warm);
  material += vec3(1.,.32,.09)*edge*warm;
  material *= light * (.47+.74*front);
  color = vec4(material*(.77+.46*fleck)+vec3(.037,.035,.033),1.);
}`;

// Returns null on devices without GPU support. The still render underneath
// remains visible until the first frame has actually been drawn.
export function createKnot(canvas: HTMLCanvasElement, index: number) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!gl) return null;
  const program = gl.createProgram();
  if (!program) return null;
  for (const [kind, source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const) {
    const shader = gl.createShader(kind);
    if (!shader) { gl.deleteProgram(program); return null; }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  const { vertices, indices } = sweep(index);
  const buffer = gl.createBuffer(), elements = gl.createBuffer();
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elements);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  for (let i = 0; i < 3; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, i === 2 ? 2 : 3,gl.FLOAT,false,32,i*12);
  }
  gl.enable(gl.DEPTH_TEST);
  const angles = gl.getUniformLocation(program, "angles");
  return {
    draw(pitch: number, yaw: number, roll: number) {
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(angles,pitch,yaw,roll);
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteBuffer(elements);
      gl.deleteProgram(program);
    },
  };
}
