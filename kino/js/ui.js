/* Бірінші экран: сұр үй сыланады, екі стильге ауысады, кеш түседі.
   p.a — классика сылағы (0..1), p.b — райт сылағы, p.k — кеш. Бәрі айналдыруға байланған, қол ізі бөлек маскаға түседі. */
window.Ui = function (cv, src, done) {
  var gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  var MW = 640, MH = 482, p = { a: 0, b: 0, k: 0, x: .5 }, dirty = true, painting = 0, dead = false;

  /* қолмен сылау маскасы + кеуіп үлгеретін ізі */
  function mk() { var c = document.createElement('canvas'); c.width = MW; c.height = MH; var g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, MW, MH); return [c, g]; }
  var hand = mk(), dry = mk();

  /* қалақтың жүру реті: әр нүктеге «қашан сыланатыны» жазылады */
  function order(seed, ys, flip) {
    var rows = ys.length;
    var o = mk(), g = o[1], rnd = (function (s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; })(seed), all = [];
    g.fillStyle = '#fff'; g.fillRect(0, 0, MW, MH);
    for (var r = 0; r < rows; r++) {
      var y = MH * ys[r], dir = (r + (flip ? 1 : 0)) % 2 ? -1 : 1, t0 = r / rows * .8, n = 4;
      for (var i = 0; i < n; i++) all.push({ y: y + (rnd() - .5) * 12, x0: dir > 0 ? (i / n) * MW - 40 : MW - (i / n) * MW + 40, len: (MW / n + 90) * dir, t: t0 + i / n * .2 + rnd() * .03, bow: (rnd() - .5) * 46, w: MH * .165 });
    }
    all.sort(function (a, b) { return b.t - a.t; });
    all.forEach(function (s) {
      for (var k = 0; k < 54; k++) {           /* қыл ізі: жиегі тегіс болмасын */
        var u = k / 53 - .5, j = rnd(), t = Math.min(.97, s.t + j * .035 + Math.abs(u) * .05), l = s.len * (.86 + j * .22);
        var gr = g.createLinearGradient(s.x0, 0, s.x0 + l, 0), c0 = Math.round(t * 250), c1 = Math.round(Math.min(.99, t + .13) * 250);
        gr.addColorStop(0, 'rgb(' + c0 + ',' + c0 + ',' + c0 + ')'); gr.addColorStop(1, 'rgb(' + c1 + ',' + c1 + ',' + c1 + ')');
        g.strokeStyle = gr; g.lineWidth = s.w / 34 + 1; g.lineCap = 'round'; g.beginPath(); g.moveTo(s.x0, s.y + u * s.w); g.quadraticCurveTo(s.x0 + l / 2, s.y + u * s.w + s.bow, s.x0 + l, s.y + u * s.w); g.stroke();
      }
    });
    return o[0];
  }

  var VS = '#version 300 es\nin vec2 q;out vec2 s;void main(){s=q*.5+.5;s.y=1.-s.y;gl_Position=vec4(q,0.,1.);}';
  var FS = `#version 300 es
precision highp float;in vec2 s;out vec4 O;
uniform sampler2D A,C,R,H,D,U,W;uniform vec4 V;uniform vec3 P;uniform vec2 S;uniform float T;
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5453);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
float L(vec3 c){return dot(c,vec3(.299,.587,.114));}
float cov(sampler2D m,vec2 u,float p,float e){float t=texture(m,u).r+(n1(u*vec2(70.,150.))-.5)*.014;return smoothstep(t-e,t+e*.4,p*1.14-.05);}
float box(vec2 u,vec4 r){vec2 a=smoothstep(r.xy-.002,r.xy+.002,u)*(1.-smoothstep(r.zw-.002,r.zw+.002,u));return a.x*a.y;}
vec3 wet(vec3 base,vec3 next,float c,float d,vec2 g,vec2 u){
  float df=smoothstep(.05,.18,length(base-next))*smoothstep(.050,.058,u.x)*(1.-smoothstep(.918,.927,u.x))*smoothstep(.268,.290,u.y)*(1.-smoothstep(.738,.748,u.y));
  df*=1.-smoothstep(.07,.15,next.r-next.b)*(1.-smoothstep(.34,.50,L(next)));   /* ағаш төбеге, терезе мен есікке сылақ жақпаймыз */
  df*=1.-max(max(box(u,vec4(.199,.385,.343,.557)),box(u,vec4(.655,.370,.812,.556))),max(box(u,vec4(.421,.382,.524,.612)),box(u,vec4(.660,.645,.820,.700))));
  float tex=n1(u*vec2(26.,210.)+n1(u*9.)*3.)*.65+n1(u*vec2(700.,520.))*.35;
  vec3 pl=vec3(.715,.722,.72)*(.80+.16*smoothstep(.1,.6,L(base))+.13*tex);
  pl+=clamp(dot(g,vec2(-.75,-.9))*.20,-.20,.16);              /* жаңа сылақтың қыры жарық пен көлеңке береді */
  vec3 w=mix(next,pl,df*(1.-d));
  return mix(base,w,c);}
float lamp(vec2 u,vec2 p,vec2 r){vec2 d=(u-p)/r;return exp(-dot(d,d));}
void main(){
  vec2 u=(s-V.xy)*V.zw,c=clamp(u,vec2(.001,.013),vec2(.999,.996));
  vec2 px=vec2(1./640.,1./482.);
  vec3 a=texture(A,c,-.6).rgb,k=texture(C,c,-.6).rgb,r=texture(R,c,-.6).rgb;
  float h=smoothstep(.25,.62,texture(H,c).r+(n1(c*vec2(120.,200.))-.5)*.16),hd=texture(D,c).r;
  float ca=max(h,cov(U,c,P.x,.022)),da=max(smoothstep(.35,.9,hd),cov(U,c,P.x-.15,.07));
  float hx=texture(H,c+vec2(px.x,0)).r-texture(H,c-vec2(px.x,0)).r,hy=texture(H,c+vec2(0,px.y)).r-texture(H,c-vec2(0,px.y)).r;
  float e=.0032;vec2 ga=vec2(cov(U,c+vec2(e,0),P.x,.022)-cov(U,c-vec2(e,0),P.x,.022),cov(U,c+vec2(0,e*1.33),P.x,.022)-cov(U,c-vec2(0,e*1.33),P.x,.022));
  vec3 col=wet(a,k,ca,da,ga+vec2(hx,hy)*1.1,c);
  float cb=cov(W,c,P.y,.022),db=cov(W,c,P.y-.15,.07);
  vec2 gb=vec2(cov(W,c+vec2(e,0),P.y,.022)-cov(W,c-vec2(e,0),P.y,.022),cov(W,c+vec2(0,e*1.33),P.y,.022)-cov(W,c-vec2(0,e*1.33),P.y,.022));
  col=wet(col,r,cb,db,gb,c);
  /* кадрдан тыс: аспан жоғары, аула төмен созылады */
  float up=1.-smoothstep(-.03,.16,u.y);vec3 sky=mix(textureLod(A,vec2(mix(c.x,.5,.6),.05),7.).rgb,textureLod(R,vec2(mix(c.x,.5,.6),.05),7.).rgb,max(ca*.0+P.x,P.y));col=mix(col,sky*(1.+.06*u.y),up);
  float dn=smoothstep(.93,1.03,u.y);
  /* кеш */
  if(P.z>0.){float K=P.z,l=L(col);float inX=smoothstep(.045,.055,c.x);float isSky=max(up,smoothstep(.52,.66,l)*smoothstep(-.015,.03,col.b-col.r)*(1.-smoothstep(mix(.50,.27,inX),mix(.58,.345,inX),c.y)));
    float yy=clamp(u.y,-.7,1.);
    vec3 night=pow(max(col,0.),vec3(1.22))*vec3(.235,.29,.45);
    vec3 ns=mix(vec3(.085,.125,.255),vec3(.62,.37,.30),smoothstep(-.40,.36,yy))*(.62+.55*l);
    night=mix(night,ns,isSky);
    float w1=smoothstep(.12,.42,K),w2=smoothstep(.30,.60,K),w3=smoothstep(.48,.80,K);
    float gls=smoothstep(.07,.20,l);
    float win=box(c,vec4(.201,.388,.341,.553))*w1+box(c,vec4(.657,.388,.811,.553))*w2+box(c,vec4(.428,.389,.520,.606))*w1*.9+box(c,vec4(.662,.650,.816,.696))*w3*.6;
    night+=win*gls*vec3(1.,.66,.30)*(.38+.75*l)*(1.-isSky);
    vec2 as=vec2(1.,.5625);vec3 al=pow(max(col,0.),vec3(1.1));float g=0.;
    vec2 sc=vec2(.030,.088);
    g+=lamp(c,vec2(.1467,.506),sc)*w2+lamp(c,vec2(.618,.506),sc)*w2+lamp(c,vec2(.8644,.506),sc)*w3;
    vec2 ss=vec2(.062,.088);float so=lamp(c,vec2(.1813,.365),ss)+lamp(c,vec2(.2817,.365),ss)+lamp(c,vec2(.483,.365),ss);
    vec2 st=vec2(.022,.018);float sp=lamp(c,vec2(.4104,.634),st)+lamp(c,vec2(.537,.634),st)+lamp(c,vec2(.4083,.673),st)+lamp(c,vec2(.5405,.673),st)+lamp(c,vec2(.4055,.719),st)+lamp(c,vec2(.5467,.719),st);
    float fl=lamp(c,vec2(.476,.80),vec2(.20,.085))*.7;
    night+=al*vec3(1.35,.82,.40)*(g*1.10+so*.95*w1+fl*w3)*(1.-isSky)+vec3(1.,.62,.26)*sp*w3*(.10+.9*l);
    vec2 cr=vec2(.0045,.014),cs=vec2(.0085,.0045),cp=vec2(.0035,.0045);
    float core=(lamp(c,vec2(.1467,.482),cr)+lamp(c,vec2(.1467,.528),cr)+lamp(c,vec2(.618,.482),cr)+lamp(c,vec2(.618,.528),cr))*w2*.55+(lamp(c,vec2(.8644,.482),cr)+lamp(c,vec2(.8644,.528),cr))*w3*.55+(lamp(c,vec2(.1813,.3226),cs)+lamp(c,vec2(.2817,.3226),cs)+lamp(c,vec2(.483,.3226),cs))*w1
     +(lamp(c,vec2(.4104,.627),cp)+lamp(c,vec2(.537,.627),cp)+lamp(c,vec2(.4083,.666),cp)+lamp(c,vec2(.5405,.666),cp)+lamp(c,vec2(.4055,.712),cp)+lamp(c,vec2(.5467,.712),cp))*w3;
    night+=core*vec3(1.,.80,.48);
    col=mix(col,night,smoothstep(0.,.62,K));}
  vec3 gd=mix(vec3(.40,.40,.41),vec3(.055,.075,.14),smoothstep(0.,.6,P.z));col=mix(col,gd,dn);
  col+=(n1(gl_FragCoord.xy*1.7+T)-.5)*.018;O=vec4(col,1.);}`;
  function sh(t, x) { var o = gl.createShader(t); gl.shaderSource(o, x); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
  var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(gl.getAttribLocation(pr, 'q')); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'q'), 2, gl.FLOAT, false, 0, 0);
  var loc = {}; ['A', 'C', 'R', 'H', 'D', 'U', 'W', 'V', 'P', 'S', 'T'].forEach(function (n) { loc[n] = gl.getUniformLocation(pr, n); });
  function tex(i, im, mip) { var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); if (mip) gl.generateMipmap(gl.TEXTURE_2D); }
  function up(i, c) { gl.activeTexture(gl.TEXTURE0 + i); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, c); }

  var view = [0, 0, 1, 1], q = 1, slow = 0, prev = 0;   /* q: құрылғы үлгермесе, сапа біртіндеп төмендейді */
  function fit() {
    var w = cv.clientWidth, h = cv.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2, Math.max(1, 2200 / w)) * q; if (!w) return;
    cv.width = Math.round(w * d); cv.height = Math.round(h * d); gl.viewport(0, 0, cv.width, cv.height); dirty = true;
  }
  function frame() {                          /* кең экранда кадр толық, телефонда үй ірі, камера жылжиды */
    var w = cv.clientWidth, h = cv.clientHeight, wide = w / h > 1.15, ih, iw, x, y;
    var AR = 1445 / 1088;
    if (wide) { iw = w; ih = iw / AR; x = 0; y = Math.max(h * .20 - .168 * ih, Math.min(h * .03, h - .80 * ih)); if (y + ih < h) { ih = h - y; iw = ih * AR; x = (w - iw) / 2; } }
    else { ih = h * .50; iw = ih * AR; if (iw < w) { iw = w; ih = iw / AR; } var hv = w / iw / 2, cx = Math.min(1 - hv, Math.max(hv, .37 + p.x * .27)); x = w / 2 - iw * cx; y = h * .355; }
    view = [x / w, y / h, w / iw, h / ih];
  }
  function draw(t) {
    if (dead) return; requestAnimationFrame(draw);
    var r = cv.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    if (painting > 0) { dry[1].globalAlpha = .045; dry[1].drawImage(hand[0], 0, 0); dry[1].globalAlpha = 1; up(3, hand[0]); up(4, dry[0]); painting--; dirty = true; }
    if (!dirty) { prev = 0; return; } dirty = false; frame();
    if (prev) { var dt = t - prev; slow = dt > 42 && dt < 200 ? slow + 1 : Math.max(0, slow - .5); if (slow > 14 && q > .55) { q *= .8; slow = 0; fit(); dirty = false; } } prev = t;
    gl.uniform4f(loc.V, view[0], view[1], view[2], view[3]); gl.uniform3f(loc.P, p.a, p.b, p.k); gl.uniform1f(loc.T, 1); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  var last = null;
  function stroke(cx, cy) {                   /* қалақ: бағытқа көлденең жалпақ із */
    var r = cv.getBoundingClientRect(), x = ((cx - r.left) / r.width - view[0]) * view[2] * MW, y = ((cy - r.top) / r.height - view[1]) * view[3] * MH, g = hand[1], R = Math.max(26, 60 * view[2]) * .9;
    if (last && Math.hypot(x - last[0], y - last[1]) < 1.5) return;
    var f = last || [x - 10, y + 3], a = Math.atan2(y - f[1], x - f[0]) + Math.PI / 2;
    for (var i = 0; i < 26; i++) { var u = (i / 25 - .5) * 2, ox = Math.cos(a) * u * R, oy = Math.sin(a) * u * R; g.strokeStyle = 'rgba(255,255,255,' + (.35 + .6 * Math.random()) * (1 - .35 * u * u) + ')'; g.lineWidth = R / 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(f[0] + ox, f[1] + oy); g.lineTo(x + ox, y + oy); g.stroke(); }
    last = [x, y]; painting = 110;
  }
  var n = 0, im = src.map(function (u) { var i = new Image(); i.onload = function () { if (++n < src.length) return;
    tex(0, im[0], true); tex(1, im[1], true); tex(2, im[2], true); tex(3, hand[0]); tex(4, dry[0]); tex(5, order(11, [.45, .54, .37, .63, .71, .30, .80, .89, .98, .22, .13, .03], 0)); tex(6, order(29, [.41, .50, .59, .67, .33, .75, .85, .94, .26, .17, .08, .01], 1));
    ['A', 'C', 'R', 'H', 'D', 'U', 'W'].forEach(function (k, j) { gl.uniform1i(loc[k], j); }); fit(); frame(); requestAnimationFrame(draw); done && done(); }; i.src = u; return i; });
  addEventListener('resize', fit); cv.addEventListener('webglcontextlost', function () { dead = true; });
  return { p: p, touch: function () { dirty = true; }, stroke: stroke, lift: function () { last = null; } };
};
