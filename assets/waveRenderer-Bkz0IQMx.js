var e={speed:.46,height:1,density:1,glow:.85,blue:[.17,.19,1],violet:[.49,.22,1],pink:[.95,.24,.88],desktop:{fps:60,dpr:1.5,segments:[320,96]},mobile:{fps:30,dpr:1.25,segments:[160,56]}};function t(t){let n=t.getContext(`webgl2`,{alpha:!1,depth:!1,antialias:!1,powerPreference:`low-power`});if(!n)return null;let r=n.createProgram();function i(){n.useProgram(null),n.deleteProgram(r),n.isContextLost()||n.getExtension(`WEBGL_lose_context`)?.loseContext()}function a(e,t){let i=n.createShader(e);n.shaderSource(i,t),n.compileShader(i),n.attachShader(r,i),n.deleteShader(i)}if(a(n.VERTEX_SHADER,`#version 300 es\r
uniform vec2 segments;\r
uniform vec2 crop;\r
uniform vec2 pointer;\r
uniform float time;\r
uniform float travel;\r
uniform float heightScale;\r
flat out int haloPass;\r
out vec2 uv;\r
out float focus;\r
out float hue;\r
out float light;\r
\r
float bell(float x) { return exp(-x*x); }\r
\r
void main() {\r
  // 각 스트립은 수평 방향 한 줄이다. z가 커질수록 카메라와 가까워진다.\r
  float u = float(gl_VertexID / 2) / segments.x;\r
  float z = float(gl_InstanceID + gl_VertexID % 2) / segments.y * 1.32 - .32;\r
  haloPass = gl_InstanceID == int(segments.y) ? 1 : 0;\r
  if (haloPass == 1) z = 0.;\r
  float advance = smoothstep(0., .92, travel);\r
  float t = time + .74*advance;\r
  float x = (u - .5) * 1.38;\r
  float drift = .025*sin(t*.71 + z*3.) + .016*sin(t*1.19 - z*2.);\r
  float p = x + .5 + drift + .052*z*sin(8.*x + t*.43);\r
  float valley = bell((p-.47)/.109);\r
  float crest = .235*valley + .16*bell((p-.98)/.092) + .09*bell((p-.07)/.104);\r
  float ripple = .019*sin(27.*p + 4.*z - t) + .012*sin(43.*p - 6.*z + .7*t);\r
  float y = .365 + heightScale*(crest + ripple + .029*sin(12.*p + 2.*z + t*.81));\r
  y += .31*z*z + .083*z*sin(10.*p + .68*t) + .055*z*cos(21.*p - 3.*z - t);\r
  float depth = 1. - .27*z;\r
  float screenX = .5 + (x + .036*z*sin(16.*p + t*.53))/depth;\r
  screenX += .012*pointer.x*(.6+z);\r
  y += .014*pointer.y*(.6+z);\r
  // 마지막 스트립을 능선 바깥으로 확장해 부드러운 광륜을 만든다.\r
  if (haloPass == 1) {\r
    z = float(gl_VertexID % 2) * .16 - .08;\r
    y += z;\r
  }\r
  vec2 position = vec2((screenX-crop.y)*crop.x, y);\r
  // 가까운 쪽의 격자가 더 빠르게 벌어지며 시선이 골짜기를 지나간다.\r
  float zoom = 1. / (1. - advance * (.48 + .29*z));\r
  vec2 center = vec2(.50, .55);\r
  position = center + (position-center)*zoom;\r
  position.y -= advance * (.09 + .06*cos(8.*p));\r
  gl_Position = vec4((position*2.-1.)*vec2(1.,-1.)*depth, -z*.5, depth);\r
  uv = vec2(u*1.38,z);\r
  hue = bell((p-.645)/.096) + .25*bell((p-.22)/.09);\r
  focus = bell((z-.39-.28*sin(18.*p+t*.46))/.25);\r
  light = smoothstep(-.32,.03,z)*(1.-smoothstep(.65,1.,z));\r
  if (haloPass == 1) light = 1.;\r
  light *= (.43+.57*smoothstep(.38,.59,screenX))*(1.-.6*valley);\r
}\r
`),a(n.FRAGMENT_SHADER,`#version 300 es\r
precision highp float;\r
flat in int haloPass;\r
in vec2 uv;\r
in float focus;\r
in float hue;\r
in float light;\r
uniform float density;\r
uniform float glow;\r
uniform float travel;\r
uniform vec3 blue;\r
uniform vec3 pink;\r
uniform vec3 violet;\r
out vec4 color;\r
\r
void main() {\r
  vec2 grid = uv * vec2(94., 23.) * density;\r
  vec2 footprint = max(fwidth(grid),vec2(.001));\r
  vec2 pixels = abs(fract(grid+.5)-.5) / footprint;\r
  // 1픽셀보다 좁게 겹치는 선은 부드러운 빛으로 합친다.\r
  vec2 visible = 1.-smoothstep(vec2(.28),vec2(.95),footprint);\r
  float width = mix(2.35,.64,focus);\r
  vec2 lines = exp(-pixels*pixels/(width*width))*visible;\r
  float wire = max(lines.x,lines.y) + .42*lines.x*lines.y;\r
  float rim = exp(-uv.y*uv.y*26.);\r
  vec3 tint = mix(blue,violet,.5+.5*sin(uv.x*24.+uv.y*2.));\r
  tint = mix(tint,pink,hue);\r
  float pulse = sin(travel*3.141593);\r
  tint = mix(tint, mix(violet, blue, .56), pulse*.62);\r
  tint *= 1. + .42*pulse;\r
  vec3 core = tint + vec3(.26,.19,.06)*focus;\r
  float halo = .06 + .23*rim + .12*exp(-min(pixels.x,pixels.y)*.38);\r
  if (haloPass == 1) {\r
    color = vec4(tint * light * glow * .37 * exp(-abs(uv.y)*74.), 1.);\r
    return;\r
  }\r
  color = vec4(light*(core*wire*(.13+.58*focus) + tint*halo*glow),1.);\r
}\r
`),n.linkProgram(r),!n.getProgramParameter(r,n.LINK_STATUS))return i(),null;n.useProgram(r),n.enable(n.BLEND),n.blendFunc(n.ONE,n.ONE);let o=e=>n.getUniformLocation(r,e),s=o(`time`),c=o(`travel`),l=o(`pointer`);n.uniform1f(o(`heightScale`),e.height),n.uniform1f(o(`density`),e.density),n.uniform1f(o(`glow`),e.glow);for(let t of[`blue`,`violet`,`pink`])n.uniform3fv(o(t),e[t]);let u;function d(r){u=r?e.mobile:e.desktop;let{clientWidth:i,clientHeight:a}=t,s=Math.min(window.devicePixelRatio,u.dpr,2560/i,1800/a),c=Math.max(1,Math.round(i*s)),l=Math.max(1,Math.round(a*s));t.width!==c&&(t.width=c),t.height!==l&&(t.height=l),n.viewport(0,0,n.drawingBufferWidth,n.drawingBufferHeight);let d=Math.max(1,3877/2181*a/i),f=window.innerWidth<=640?.62:window.innerWidth<=1024?.58:.5;return n.uniform2f(o(`crop`),d,(1-1/d)*f),n.uniform2fv(o(`segments`),u.segments),1e3/u.fps}function f(t,r,i,a=0){n.uniform1f(c,a),n.uniform1f(s,t*e.speed),n.uniform2f(l,r,i),n.clear(n.COLOR_BUFFER_BIT);let[o,d]=u.segments;n.drawArraysInstanced(n.TRIANGLE_STRIP,0,2*(o+1),d+1)}return{resize:d,draw:f,dispose:i}}export{t as createWaveRenderer};