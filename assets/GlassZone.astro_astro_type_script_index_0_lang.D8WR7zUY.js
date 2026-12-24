import{s as I,p as X}from"./gl.BzVzFivl.js";const G=`
precision highp float;
uniform vec2 uRes, uPtr, uVel, uPar;
uniform float uLevel, uDpr, uRib, uAsp, uFocus, uGlow, uDrift;
uniform sampler2D uSoft, uHaze;
vec2 cover(vec2 p) {
  float h = max(uRes.x / uAsp, uRes.y) * 1.07;
  vec2 im = vec2(h * uAsp, h);
  float ox = clamp(uRes.x * 0.5 - uFocus * im.x, uRes.x - im.x, 0.0);
  return (p - vec2(ox, (uRes.y - im.y) * 0.5)) / im;
}
void main() {
  vec2 p = gl_FragCoord.xy / uDpr;
  p.y = uRes.y - p.y;
  float u = fract(p.x / uRib) * 2.0 - 1.0;
  float e = abs(u);
  vec2 d = p - uPtr;
  float R = clamp(uRes.x * 0.2, 130.0, 300.0);
  float g = exp(-dot(d, d) / (2.0 * R * R)) * uGlow;

  vec2 q = p;
  // a cylindrical lens: each rib shows a strip a little wider than itself
  q.x += u * uRib * (0.34 + 0.5 * u * u);
  q += uPar + vec2(0.0, uDrift);
  q -= d * g * 0.16 + uVel * g;

  float ca = u * e * 2.6;
  vec3 soft = vec3(texture2D(uSoft, cover(q + vec2(ca, 0.0))).r, texture2D(uSoft, cover(q)).g, texture2D(uSoft, cover(q - vec2(ca, 0.0))).b);
  vec3 haze = texture2D(uHaze, cover(q)).rgb;
  vec3 c = mix(haze, soft, 0.62 + 0.38 * g);
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = max(mix(vec3(l), c, 1.12), 0.0);
  // the lift blue leans towards the site's navy instead of competing with the amber
  float blue = max(0.0, c.b - max(c.r, c.g));
  c += blue * vec3(0.12, 0.3, -0.28);

  // split tone: navy in the shadows, lamp-warm in the lights, with a soft shoulder
  float t = smoothstep(0.03, 0.85, l);
  vec3 tone = mix(vec3(0.66, 0.87, 1.12), vec3(1.17, 0.99, 0.82), t);
  c *= tone;
  c = c * c * (2.2 - 1.2 * c);
  c = c / (1.0 + 1.1 * l);
  c = vec3(0.022, 0.052, 0.088) + c * uLevel * (1.0 + 0.24 * g);

  // the rib itself: rounded shading, a fine seam, a crisp line of light on one side
  c *= 1.06 - 0.2 * u * u - 0.26 * smoothstep(0.9, 1.0, e);
  float hi = exp(-pow((u + 0.8) / 0.05, 2.0)) + 0.4 * exp(-pow((u + 0.62) / 0.2, 2.0));
  c += hi * (0.018 + 0.2 * uLevel * l) * (1.0 + 1.4 * g) * mix(vec3(0.82, 0.93, 1.0), vec3(1.0, 0.92, 0.78), t);
  // a trace of lamp light where the pointer is
  c += vec3(0.95, 0.58, 0.22) * g * 0.028;
  c *= 1.0 - 0.22 * smoothstep(0.5, 1.0, p.y / uRes.y);
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 200.0;
  gl_FragColor = vec4(c, 1.0);
}`,q=document.querySelector("[data-glass]"),S=document.documentElement;async function B(f){const p=f.querySelector(".gz-fixed"),l=f.querySelector("[data-glass-canvas]"),e=l.getContext("webgl",{alpha:!1,antialias:!1,depth:!1,stencil:!1,powerPreference:"low-power"});if(!e)return;const[A]=await X(e,[["attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }",G]]);e.useProgram(A),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);const i=o=>e.getUniformLocation(A,o),s={res:i("uRes"),ptr:i("uPtr"),vel:i("uVel"),par:i("uPar"),dpr:i("uDpr"),rib:i("uRib"),asp:i("uAsp"),focus:i("uFocus"),glow:i("uGlow"),drift:i("uDrift"),level:i("uLevel")};let u=0,v=0,w=!1,m=!1,h=0,x=0;const t={x:0,y:0,vx:0,vy:0,px:0,py:0,glow:0,drift:0},a={x:0,y:0,glow:0,drift:0},L=()=>{u=p.clientWidth,v=p.clientHeight;const o=Math.min(window.devicePixelRatio||1,1.5);l.width=Math.round(u*o),l.height=Math.round(v*o),e.viewport(0,0,l.width,l.height),e.uniform2f(s.res,u,v),e.uniform1f(s.dpr,l.width/u),e.uniform1f(s.rib,u<768?30:48),e.uniform1f(s.asp,16/9),e.uniform1f(s.level,Number(p.dataset.level)),e.uniform1f(s.focus,u<v?.54:.5)},y=()=>{e.uniform2f(s.ptr,t.x,t.y),e.uniform2f(s.vel,t.vx,t.vy),e.uniform2f(s.par,t.px,t.py),e.uniform1f(s.glow,t.glow),e.uniform1f(s.drift,t.drift),e.drawArrays(e.TRIANGLES,0,3)},M=o=>{const n=Math.min(48,x?o-x:16);x=o;const r=T=>1-Math.exp(-n/T),c=t.x,b=t.y;t.x+=(a.x-t.x)*r(150),t.y+=(a.y-t.y)*r(150);const g=T=>Math.max(-26,Math.min(26,T));t.vx+=(g((t.x-c)/n*30)-t.vx)*r(220),t.vy+=(g((t.y-b)/n*30)-t.vy)*r(220);const P=-(a.x/u-.5)*34*a.glow,F=-(a.y/v-.5)*22*a.glow;t.px+=(P-t.px)*r(520),t.py+=(F-t.py)*r(520),t.glow+=(a.glow-t.glow)*r(420),t.drift+=(a.drift-t.drift)*r(260),y(),(Math.abs(a.x-t.x)+Math.abs(a.y-t.y)>.3||Math.abs(t.vx)+Math.abs(t.vy)>.05||Math.abs(P-t.px)+Math.abs(F-t.py)>.05||Math.abs(a.glow-t.glow)>.004||Math.abs(a.drift-t.drift)>.1)&&w?h=requestAnimationFrame(M):(h=0,x=0)},d=()=>{m&&w&&!h&&(h=requestAnimationFrame(M))},R=(o,n)=>{t.glow<.02&&(t.x=o,t.y=n),a.x=o,a.y=n,a.glow=1,d()},E=()=>{a.glow=0,d()};window.addEventListener("pointermove",o=>{o.pointerType!=="touch"&&R(o.clientX,o.clientY)},{passive:!0}),S.addEventListener("pointerleave",E),window.addEventListener("touchstart",o=>R(o.touches[0].clientX,o.touches[0].clientY),{passive:!0}),window.addEventListener("touchmove",o=>R(o.touches[0].clientX,o.touches[0].clientY),{passive:!0}),window.addEventListener("touchend",E,{passive:!0}),window.addEventListener("touchcancel",E,{passive:!0});const _=()=>{const o=f.getBoundingClientRect();a.drift=Math.max(-1,Math.min(0,o.top/Math.max(1,o.height-v)))*-34,d()};window.addEventListener("scroll",_,{passive:!0}),new ResizeObserver(()=>{L(),m&&y(),_()}).observe(p),new IntersectionObserver(([o])=>{w=o.isIntersecting,d()},{rootMargin:"20% 0px"}).observe(f),l.addEventListener("webglcontextlost",()=>{m=!1,f.classList.remove("is-live")});const D=async(o,n,r)=>{const c=new Image;c.src=r,await c.decode(),e.activeTexture(e.TEXTURE0+o),e.bindTexture(e.TEXTURE_2D,e.createTexture()),e.texImage2D(e.TEXTURE_2D,0,e.RGB,e.RGB,e.UNSIGNED_BYTE,c);for(const[b,g]of[[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE],[e.TEXTURE_MIN_FILTER,e.LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR]])e.texParameteri(e.TEXTURE_2D,b,g);e.uniform1i(i(n),o)};Promise.all([D(0,"uSoft",p.dataset.soft),D(1,"uHaze",p.dataset.haze)]).then(()=>{L(),m=!0,y(),f.classList.add("is-live"),d()}).catch(()=>{});const U=Array.from(document.querySelectorAll(".pane:not(.pane-clear)"));window.addEventListener("pointermove",o=>{if(o.pointerType==="touch")return;const n=o.target?.closest?.(".pane:not(.pane-clear)");for(const r of U)if(r.classList.toggle("is-lit",r===n),r===n){const c=r.getBoundingClientRect();r.style.setProperty("--mx",`${o.clientX-c.left}px`),r.style.setProperty("--my",`${o.clientY-c.top}px`)}},{passive:!0})}q&&S.classList.contains("motion")&&I.then(()=>B(q)).catch(()=>{});
