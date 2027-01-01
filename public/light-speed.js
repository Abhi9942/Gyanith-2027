// Light Speed by Rahil Vahora, https://21st.dev/@rahil1202/components/light-speed
// Original fragment shader by Matthias Hurrle (@atzedent).
const fragment = `#version 300 es
precision highp float;
/*********
* made by Matthias Hurrle (@atzedent)
*/
out vec4 O;
uniform float time;
uniform vec2 resolution;

#define FC gl_FragCoord.xy
#define R  resolution
#define T  time
#define hue(a) (.6+.6*cos(6.3*(a)+vec3(0,83,21)))

float rnd(float a) {
  vec2 p = fract(a * vec2(12.9898, 78.233));
  p += dot(p, p*345.);
  return fract(p.x * p.y);
}
vec3 pattern(vec2 uv) {
  vec3 col = vec3(0.);
  for (float i=.0; i++<20.;) {
    float a = rnd(i);
    vec2 n = vec2(a, fract(a*34.56));
    vec2 p = sin(n*(T+7.) + T*.5);
    float d = dot(uv-p, uv-p);
    col += .00125/d * hue(dot(uv,uv) + i*.125 + T);
  }
  return col;
}
void main(void) {
  vec2 uv = (FC - .5 * R) / min(R.x, R.y);
  vec3 col = vec3(0.);
  float s = 2.4;
  float a = atan(uv.x, uv.y);
  float b = length(uv);
  uv = vec2(a * 5. / 6.28318, .05 / tan(b) + T);
  uv = fract(uv) - .5;
  col += pattern(uv * s);
  O = vec4(col, 1.);
}`
const vertex = `#version 300 es
void main() {
  vec2 corner = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.);
  gl_Position = vec4(corner, 0., 1.);
}`
// Keep the skyline and posters in their own layers. Cap the fill rate on
// phones, and stop drawing while the tab or directory is out of view.
export function lightSpeed(canvas) {
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false})
 if(!gl)return
 const program=gl.createProgram()
 for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const shader=gl.createShader(type)
  gl.shaderSource(shader,source)
  gl.compileShader(shader)
  gl.attachShader(program,shader)
  gl.deleteShader(shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
  gl.deleteProgram(program)
  return
 }
 gl.useProgram(program)
 const clock=gl.getUniformLocation(program,'time')
 const resolution=gl.getUniformLocation(program,'resolution')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let frame=0,last=0,time=2.2,visible=true
 function paint(){
  gl.uniform1f(clock,time)
  gl.drawArrays(gl.TRIANGLES,0,3)
 }
 function tick(now){
  frame=requestAnimationFrame(tick)
  if(now-last<1000/30-1)return
  time+=Math.min(now-last,80)*.00023
  last=now
  paint()
 }
 function sync(){
  cancelAnimationFrame(frame)
  if(document.hidden||!visible||gl.isContextLost())return
  last=performance.now()
  paint()
  if(!reduced.matches)frame=requestAnimationFrame(tick)
 }
 const size=new ResizeObserver(()=>{
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const cap=w<760?330000:760000
  const scale=Math.min(devicePixelRatio,Math.sqrt(cap/(w*h)))
  canvas.width=Math.round(w*scale)
  canvas.height=Math.round(h*scale)
  gl.viewport(0,0,canvas.width,canvas.height)
  gl.uniform2f(resolution,canvas.width,canvas.height)
  sync()
 })
 size.observe(canvas)
 const observer=new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting
  sync()
 })
 observer.observe(canvas)
 document.addEventListener('visibilitychange',sync)
 reduced.addEventListener('change',sync)
 canvas.addEventListener('webglcontextlost',sync)
 return ()=>{
  cancelAnimationFrame(frame)
  size.disconnect()
  observer.disconnect()
  document.removeEventListener('visibilitychange',sync)
  reduced.removeEventListener('change',sync)
  canvas.removeEventListener('webglcontextlost',sync)
  gl.deleteProgram(program)
  gl.getExtension('WEBGL_lose_context')?.loseContext()
 }
}
