const C=`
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
}`,L=document.querySelector("[data-glass]"),X=document.documentElement;function U(c){const v=c.querySelector(".gz-fixed"),u=c.querySelector("[data-glass-canvas]"),e=u.getContext("webgl",{alpha:!1,antialias:!1,depth:!1,stencil:!1,powerPreference:"low-power"});if(!e)return;const _=(o,i)=>{const a=e.createShader(o);return e.shaderSource(a,i),e.compileShader(a),a},f=e.createProgram();if(e.attachShader(f,_(e.VERTEX_SHADER,"attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }")),e.attachShader(f,_(e.FRAGMENT_SHADER,C)),e.linkProgram(f),!e.getProgramParameter(f,e.LINK_STATUS))return;e.useProgram(f),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);const M=e.getAttribLocation(f,"a");e.enableVertexAttribArray(M),e.vertexAttribPointer(M,2,e.FLOAT,!1,0,0);const s=o=>e.getUniformLocation(f,o),n={res:s("uRes"),ptr:s("uPtr"),vel:s("uVel"),par:s("uPar"),dpr:s("uDpr"),rib:s("uRib"),asp:s("uAsp"),focus:s("uFocus"),glow:s("uGlow"),drift:s("uDrift"),level:s("uLevel")};let d=0,p=0,y=!1,h=!1,g=0,x=0;const t={x:0,y:0,vx:0,vy:0,px:0,py:0,glow:0,drift:0},r={x:0,y:0,glow:0,drift:0},P=()=>{d=v.clientWidth,p=v.clientHeight;const o=Math.min(window.devicePixelRatio||1,1.5);u.width=Math.round(d*o),u.height=Math.round(p*o),e.viewport(0,0,u.width,u.height),e.uniform2f(n.res,d,p),e.uniform1f(n.dpr,u.width/d),e.uniform1f(n.rib,d<768?30:48),e.uniform1f(n.asp,16/9),e.uniform1f(n.level,Number(v.dataset.level)),e.uniform1f(n.focus,d<p?.54:.5)},R=()=>{e.uniform2f(n.ptr,t.x,t.y),e.uniform2f(n.vel,t.vx,t.vy),e.uniform2f(n.par,t.px,t.py),e.uniform1f(n.glow,t.glow),e.uniform1f(n.drift,t.drift),e.drawArrays(e.TRIANGLES,0,3)},S=o=>{const i=Math.min(48,x?o-x:16);x=o;const a=A=>1-Math.exp(-i/A),l=t.x,T=t.y;t.x+=(r.x-t.x)*a(150),t.y+=(r.y-t.y)*a(150);const w=A=>Math.max(-26,Math.min(26,A));t.vx+=(w((t.x-l)/i*30)-t.vx)*a(220),t.vy+=(w((t.y-T)/i*30)-t.vy)*a(220);const q=-(r.x/d-.5)*34*r.glow,I=-(r.y/p-.5)*22*r.glow;t.px+=(q-t.px)*a(520),t.py+=(I-t.py)*a(520),t.glow+=(r.glow-t.glow)*a(420),t.drift+=(r.drift-t.drift)*a(260),R(),(Math.abs(r.x-t.x)+Math.abs(r.y-t.y)>.3||Math.abs(t.vx)+Math.abs(t.vy)>.05||Math.abs(q-t.px)+Math.abs(I-t.py)>.05||Math.abs(r.glow-t.glow)>.004||Math.abs(r.drift-t.drift)>.1)&&y?g=requestAnimationFrame(S):(g=0,x=0)},m=()=>{h&&y&&!g&&(g=requestAnimationFrame(S))},E=(o,i)=>{t.glow<.02&&(t.x=o,t.y=i),r.x=o,r.y=i,r.glow=1,m()},b=()=>{r.glow=0,m()};window.addEventListener("pointermove",o=>{o.pointerType!=="touch"&&E(o.clientX,o.clientY)},{passive:!0}),X.addEventListener("pointerleave",b),window.addEventListener("touchstart",o=>E(o.touches[0].clientX,o.touches[0].clientY),{passive:!0}),window.addEventListener("touchmove",o=>E(o.touches[0].clientX,o.touches[0].clientY),{passive:!0}),window.addEventListener("touchend",b,{passive:!0}),window.addEventListener("touchcancel",b,{passive:!0});const D=()=>{const o=c.getBoundingClientRect();r.drift=Math.max(-1,Math.min(0,o.top/Math.max(1,o.height-p)))*-34,m()};window.addEventListener("scroll",D,{passive:!0}),new ResizeObserver(()=>{P(),h&&R(),D()}).observe(v),new IntersectionObserver(([o])=>{y=o.isIntersecting,m()},{rootMargin:"20% 0px"}).observe(c),u.addEventListener("webglcontextlost",()=>{h=!1,c.classList.remove("is-live")});const F=async(o,i,a)=>{const l=new Image;l.src=a,await l.decode(),e.activeTexture(e.TEXTURE0+o),e.bindTexture(e.TEXTURE_2D,e.createTexture()),e.texImage2D(e.TEXTURE_2D,0,e.RGB,e.RGB,e.UNSIGNED_BYTE,l);for(const[T,w]of[[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE],[e.TEXTURE_MIN_FILTER,e.LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR]])e.texParameteri(e.TEXTURE_2D,T,w);e.uniform1i(s(i),o)};Promise.all([F(0,"uSoft",v.dataset.soft),F(1,"uHaze",v.dataset.haze)]).then(()=>{P(),h=!0,R(),c.classList.add("is-live"),m()}).catch(()=>{});const G=Array.from(document.querySelectorAll(".pane"));window.addEventListener("pointermove",o=>{if(o.pointerType==="touch")return;const i=o.target?.closest?.(".pane");for(const a of G)if(a.classList.toggle("is-lit",a===i),a===i){const l=a.getBoundingClientRect();a.style.setProperty("--mx",`${o.clientX-l.left}px`),a.style.setProperty("--my",`${o.clientY-l.top}px`)}},{passive:!0})}if(L&&X.classList.contains("motion")){const c=()=>"requestIdleCallback"in window?window.requestIdleCallback(()=>U(L),{timeout:900}):setTimeout(()=>U(L),120);document.readyState==="complete"?c():window.addEventListener("load",c,{once:!0})}
