'use strict';

const art = (() => {
  const scene = document.getElementById('sauna');
  const backdrop = document.createElement('canvas');
  backdrop.width = scene.width;
  backdrop.height = scene.height;
  const centers = [43, 105, 167];
  const ink = '#241323';
  let ctx;
  let seed = 19;
  function rnd(n) {
    seed = (seed * 16807) % 2147483647;
    return Math.floor(seed / 2147483647 * n);
  }
  function box(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function cut(x, y, w, h, r, color) {
    box(x + r, y, w - 2*r, h, color);
    box(x, y + r, w, h - 2*r, color);
  }
  function shade(x, y, w, h, ...colors) {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
    box(x, y, w, h, g);
  }
  function glow(x, y, r, color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'transparent');
    box(x-r, y-r, 2*r, 2*r, g);
  }
  function star(x, y, r, color) {
    box(x-r, y, r*2+1, 1, color);
    box(x, y-r, 1, r*2+1, color);
    if (r > 2) box(x-1, y-1, 3, 3, color);
  }
  function forest() {
    const sky = document.getElementById('forest');
    const w = sky.width = Math.ceil(innerWidth / 3);
    const h = sky.height = Math.ceil(innerHeight / 3);
    ctx = sky.getContext('2d');
    seed = 123;
    shade(0, 0, w, h, '#100e20', '#301a31', '#61303b', '#201327');
    for (let i=0; i<w*h/580; i++) {
      const x = rnd(w), y = rnd(h*.7);
      if (i%12 === 0) star(x, y, 1, '#e99a6266');
      else box(x, y, 1, 1, '#e6a58d55');
    }
    for (let j=0; j<3; j++) {
      const color = ['#331c31','#21152b','#130f20'][j];
      for (let x=-8; x<w+40; x+=8+j*7+rnd(12)) {
        const height = Math.round(h*(.26 + j*.025 + Math.abs(x/w-.5)*.4) + rnd(h*.22));
        pine(x, h-height, height, color);
      }
    }
    for (let i=0; i<w*h/1300; i++) {
      const x = rnd(w), y = rnd(h);
      box(x, y, 1, 1+rnd(2), '#fa995066');
    }
  }
  function pine(x, y, h, color) {
    box(x, y, 1, h, color);
    for (let i=1; i<h; i++) {
      const tier = (i*6/h)%1;
      const r = Math.floor(i*.19*(.48 + tier*.7) + rnd(2));
      box(x-r, y+i, 2*r+1, 1, color);
    }
  }

  function logo() {
    ctx = document.getElementById('logo').getContext('2d');
    const glyphs = {
      S:[15,31,24,14,3,31,30], A:[14,31,27,27,31,27,27], U:[27,27,27,27,27,31,14],
      N:[25,25,29,31,23,19,19], K:[27,27,30,28,30,27,27], L:[24,24,24,24,24,31,31],
      O:[14,31,27,27,27,31,14], I:[31,4,4,4,4,4,31], M:[17,27,21,21,17,17,17],
      T:[31,4,4,4,4,4,4], R:[30,17,17,30,20,18,17]
    };
    function letters(text, x, y, size, step, color) {
      [...text].forEach((ch, i) => glyphs[ch].forEach((row, j) => {
        for (let k=0; k<5; k++) if (row & (16>>k)) box(x+i*step+k*size, y+j*size, size, size, color);
      }));
    }
    const g = ctx.createLinearGradient(0, 0, 0, 22);
    ['#fff8b6','#ffdb62','#ffae37','#ff8b29'].forEach((c,i) => g.addColorStop(i/3,c));
    for (let i=5; i>=0; i--) letters('SAUNAKLONKKU', 6, 1+i, 3, 18, i>3 ? '#381423' : i ? '#b34120' : g);
    Object.assign(glyphs, { A:[14,17,17,31,17,17,17], L:[16,16,16,16,16,16,31], S:[15,16,16,14,1,1,30], U:[17,17,17,17,17,17,14], O:[14,17,17,17,17,17,14] });
    letters('SIMULATOR', 66, 31, 1, 11, '#ffe4ad');
    for (const x of [38, 185]) star(x, 34, 3, '#ffa442');
    box(44,34,15,1,'#c87342'); box(165,34,15,1,'#c87342');
  }

  function wood(x,y,w,h,top,face,dark) {
    box(x,y,w,h,ink); box(x,y,w,h-2,face); box(x,y,w,2,top); box(x,y+h-4,w,2,dark);
    for (let i=0; i<w/6; i++) box(x+rnd(w-14), y+2+rnd(h-6), 3+rnd(11), 1, i%2 ? dark : top);
  }
  function windowView() {
    cut(69,12,72,48,2,'#43202a');
    wood(71,13,68,46,'#ffb34e','#a54c2b','#61302a');
    box(74,16,62,38,'#29162a');
    shade(76,18,58,34,'#222251','#4d61a0','#eca07b');
    for (let i=0; i<26; i++) box(77+rnd(56),19+rnd(15),1,1,'#ffe9b9');
    glow(115,27,11,'#ffeba955');
    cut(111,22,9,10,2,'#ffefb0'); box(110,25,11,4,'#ffefb0');
    for (let x=76; x<134; x++) box(x, 39+Math.round(Math.sin(x*.18)*2),1,8,'#483967');
    box(76,43,58,9,'#51639a');
    for (let i=0; i<20; i++) box(109+rnd(10),43+rnd(9),rnd(6),1,'#ffce87');
    for (const [x,h] of [[79,19],[85,26],[90,16],[95,12],[126,15],[131,24]]) pine(x,51-h,h,'#192543');
    box(103,17,4,36,'#472235'); box(103,17,1,36,'#8e4838');
    wood(67,54,76,8,'#ffbd5b','#b85b30','#773229');
  }
  function lamp() {
    glow(23,43,41,'#ff8612df');
    cut(13,30,20,26,2,ink); box(15,32,16,20,'#c0581b');
    shade(16,33,14,18,'#ffbd28','#ffffbd','#ff9821');
    box(19,33,7,17,'#fffbb0');
    for (let y=32;y<=52;y+=6) {
      box(14,y,18,2,'#73342a'); box(14,y+2,18,1,'#fe992b');
    }
    glow(22,42,23,'#ffbd3e80');
  }
  function whisk() {
    box(178,19,4,5,ink); box(179,19,2,2,'#ffce7e');
    for (let i=-3;i<=3;i++) {
      for (let y=0;y<27;y++) box(179+Math.round(i*y*.16),23+y,2,2,'#6b3924');
    }
    for (let i=0;i<100;i++) {
      const y = rnd(21), x = 179+Math.round((rnd(17)-8)*(.38+y*.055));
      cut(x,33+y,3+rnd(3),4+rnd(5),1,['#364029','#61702b','#868630','#465725','#b09b32'][rnd(5)]);
    }
    box(177,26,7,5,'#583122'); box(177,27,7,2,'#efaa4e');
  }
  function cabin() {
    ctx = backdrop.getContext('2d');
    seed = 85;
    cut(0,0,210,198,4,ink); cut(1,1,208,196,3,'#9b492c'); cut(2,2,206,193,2,'#ffb654');
    cut(3,3,204,191,2,'#542132');
    ctx.save(); ctx.beginPath(); ctx.rect(5,5,200,187); ctx.clip();
    shade(5,5,200,187,'#351628','#994526','#df702c','#532033','#201326');
    for (let x=6; x<205; x+=15) {
      box(x,5,2,105,'#4e2026'); box(x+2,5,1,105,'#ffad524f');
      box(x+3,5,13,105,`rgba(46,8,24,${rnd(18)/100})`);
      for (let i=0;i<22;i++) box(x+3+rnd(12),6+rnd(86),1,3+rnd(16),i%2?'#ffbf6b25':'#46132240');
      cut(x+5,16+rnd(57),4,7,1,'#5d22298c');
    }
    wood(5,5,200,10,'#b45a30','#78332a','#50212b');
    glow(23,76,74,'#ff972d88'); glow(198,95,80,'#ff932777');
    windowView(); lamp(); whisk();
    for (const x of [55,151]) {
      box(x,69,6,37,'#54202a'); box(x,69,2,37,'#e98134');
    }
    for (const y of [71,85]) wood(5,y,200,13,'#ffb04e','#b9532a','#913b25');
    shade(5,110,200,82,'#170f20','#26152a','#432133');
    for (let x=5;x<205;x+=16) {
      box(x,116,2,63,'#190f20'); box(x+2,118,1,59,'#65314255');
      for(let j=0;j<8;j++) box(x+4+rnd(11),137+rnd(28),1,3+rnd(10),'#160e2055');
    }
    for (const y of [176,184]) wood(5,y,200,9,'#7e3a35','#502532','#35192b');
    for (const x of [9,70,132,194]) {
      box(x,113,9,67,ink); box(x+1,117,6,60,'#542330'); box(x+1,122,1,53,'#984331');
      box(x+4,139,1,21,'#74302e');
    }
    shade(5,115,200,30,'#110b1b','#170c1c00');
    wood(5,102,200,10,'#ffca65','#eb8833','#bf5929');
    wood(5,111,200,15,'#ffb451','#b85a2c','#7b3226');
    for (const x of centers) {
      cut(x+17,109,13,7,2,ink);
      box(x+19,115,9,1,'#ffbe53');
    }
    for(const x of [12,74,136,198]) { box(x,116,3,3,'#50212a'); box(x,116,2,1,'#f1a057'); }
    // Water bucket and ladle.
    box(11,154,3,23,ink);
    for(let i=0;i<7;i++) box(9+i,152+i*2,3,4,'#d77b36');
    cut(5,165,21,20,2,ink); box(6,167,18,15,'#a04a29');
    for(let x=7;x<25;x+=5) box(x,168,2,13,'#e98b39');
    for(const y of [168,177]) box(6,y,19,2,'#553546');
    // Small cast-iron stove.
    glow(201,152,38,'#ff560d88');
    cut(184,155,25,31,2,ink); box(186,159,20,23,'#46303d');
    for(let x=185;x<208;x+=5) { box(x,158,2,22,'#815050'); box(x,159,1,14,'#dc6832'); }
    box(187,167,16,13,ink); shade(189,169,12,9,'#e74017','#ffbc32');
    for(let x=190;x<201;x+=4) box(x,169,2,9,'#6a282a');
    box(184,154,21,4,'#221723');
    for(let i=0;i<12;i++) {
      const x=185+rnd(17), y=146+rnd(8);
      cut(x,y,7,6,1,ink); cut(x+1,y+1,5,4,1,'#70515a'); box(x+2,y,3,1,'#ed9460');
    }
    box(185,156,20,1,'#ff8432');
    shade(5,5,200,25,'#200f24bf','#200f2400');
    cut(8,8,43,14,2,'#200e1ed9'); cut(159,8,43,14,2,'#200e1ed9');
    ctx.restore();
  }

  const skins = [
    ['#ffb967','#d96939','#8e3828','#59252a','#933923','#55c7e4','#2970a5'],
    ['#ffce8b','#e48853','#a34534','#b1a1a1','#fff2d6','#87d69b','#318482'],
    ['#ffa265','#da5740','#9e3430','#963121','#ef621c','#ff8170','#b83843']
  ];
  function bather(i, t, man, speaking, golden) {
    const [skin,mid,shadow,hair,light,cloth,fold] = skins[i];
    const jump = Math.round(man.bounce*22);
    const watching = man.action === 'look';
    const breath = Math.round(Math.sin(t*2.7 + i*2));
    ctx.save(); ctx.translate(centers[i], 57-jump);
    if (golden || man.safe) glow(0,22,38,golden ? '#ffdd26fa' : '#59ffa88c');
    // Feet hang in front of the bench, knees tucked into striped towels.
    for (const s of [-1,1]) {
      ctx.save(); ctx.scale(s,1);
      cut(5,51,13,22,2,ink); cut(5,64,16,10,2,ink);
      box(7,53,9,17,mid); box(8,56,6,12,skin); cut(7,65,12,7,1,skin);
      box(7,70,11,2,mid); box(11,68,1,2,mid); box(14,68,1,2,mid);
      ctx.restore();
    }
    ctx.save(); ctx.translate(0, breath);
    cut(-21,24,42,28,5,ink); cut(-19,26,38,24,4,mid);
    cut(-17,27,34,19,3,skin); box(-14,28,28,5,mid);
    for (const s of [-1,1]) {
      ctx.save(); ctx.scale(s,1);
      cut(15,29,10,20,3,ink); cut(14,30,9,17,2,mid); box(17,31,5,10,skin);
      box(13,35,2,10,shadow); box(6,37,5,2,mid);
      ctx.restore();
    }
    ctx.restore();
    cut(-21,44,42,14,3,ink); cut(-19,45,38,11,2,fold);
    box(-18,45,36,6,cloth); box(-18,46,36,1,'#fff1c8'); box(-18,52,36,2,cloth);
    box(-4,47,3,9,fold); box(6,45,2,9,fold); box(9,45,2,10,'#ffedd0');
    for (const s of [-1,1]) {
      ctx.save(); ctx.scale(s,1);
      cut(11,39,13,10,2,ink); cut(12,40,11,7,2,mid); box(13,40,9,5,skin);
      box(15,43,1,3,mid); box(18,43,1,3,mid); ctx.restore();
    }
    ctx.translate(0, breath + (watching ? 5 : 0));
    for (const x of [-19,12]) { cut(x,13,8,11,2,ink); cut(x+1,15,6,7,1,mid); }
    cut(-16,0,32,30,5,ink); cut(-13,-2,26,34,5,ink);
    cut(-14,1,28,28,4,mid); cut(-12,0,24,30,4,skin); box(-14,9,27,13,skin);
    box(-10,1,12,2,'#ffe1a1'); box(-12,4,4,2,'#ffe1a1');
    if (i===0) {
      for (const x of [-16,12]) { box(x,8,4,8,hair); box(x+1,6,3,3,light); }
    } else if (i===1) {
      cut(-16,-1,32,12,3,ink); cut(-12,-7,24,12,3,ink); box(-4,-10,8,4,ink);
      cut(-10,-5,20,10,3,hair); box(-5,-7,9,10,light); cut(-13,0,26,8,2,light);
      box(-15,5,30,5,hair); box(-14,5,28,3,light); box(-2,-5,3,10,'#5484b0'); box(-9,0,16,2,'#5484b0');
    } else {
      cut(-17,-2,34,15,4,ink); box(-11,-5,17,5,ink); box(3,-7,7,7,ink);
      cut(-15,-1,30,12,3,hair); box(-9,-3,14,6,light); box(4,-5,4,5,light);
      box(-15,4,30,5,'#fff1cb'); box(-15,6,30,2,'#e04631');
    }
    for(const s of [-1,1]) {
      ctx.save(); ctx.scale(s,1);
      box(4,11,7,2,hair); box(9,18,4,3,'#f87552');
      if (jump || watching) {
        box(3,14,8,6,'#fff5cd'); box(5,watching?17:15,3,3,ink);
        if(watching) box(3,12,4,2,hair);
      } else {
        box(4,16,6,2,ink); box(10,15,1,2,ink);
      }
      if (i!==0) {
        box(11,20,4,8,hair); box(8,24,5,7,hair); box(4,28,6,5,hair);
        box(12,20,2,5,light);
      }
      ctx.restore();
    }
    if(i!==0) { cut(-9,25,18,10,3,hair); box(-6,29,11,4,light); box(-2,31,5,4,hair); }
    cut(-10,21,20,5,1,hair); box(-8,20,16,3,light); box(-3,17,6,5,mid); box(-2,17,4,2,'#ffd092');
    if (jump || ((speaking || man.action === 'talk') && Math.sin(t*21)>0)) {
      cut(-4,23,8,7,1,ink);
      box(-2,27,4,2,'#ee7458');
    }
    else { box(-4,25,8,2,ink); if(!watching) box(-2,27,4,1,ink); }
    if (!jump && man.action === 'drink') {
      const sip = Math.round(2*Math.sin(t*6));
      cut(-23,26+sip,11,16,2,ink); cut(-21,27+sip,8,14,2,skin);
      cut(-20,21+sip,15,13,2,ink); box(-18,23+sip,11,9,'#e78a19');
      box(-17,24+sip,9,2,'#ffec70'); box(-19,23+sip,2,9,'#ffd658');
      cut(-9,21+sip,5,12,1,'#fffbd2'); cut(-21,29+sip,7,5,1,skin);
      for (let k=0;k<3;k++) cut(-21+k*3,19-((Math.floor(t*13)+k*5)%13),3,3,1,'#ffef9d');
    } else if (!jump && man.action === 'pour') {
      for (let k=0;k<14;k++) box(14+k,37-k,3,4,'#81402a');
      cut(19,19,12,9,2,ink); cut(20,20,10,6,1,'#ecae57'); box(21,20,9,2,'#9cebff');
      for (let k=0;k<3;k++) box(26+k*2,24+(Math.floor(t*24)+k*8)%22,2,4,'#94ecff');
      cut(13,34,8,6,1,skin);
    } else if (!jump && man.action === 'talk' && !speaking) {
      cut(14,9,16,9,2,ink); cut(15,10,14,7,1,'#fff1c8'); box(16,16,3,3,'#fff1c8');
      for (let k=0;k<3;k++) box(17+4*k,12,2,2,ink);
    }
    if (golden) {
      box(-12,-12,24,5,'#ffbd25');
      for (let k=-1;k<=1;k++) cut(k*9-3,-17,6,7,1,'#fff076');
      for (let k=0;k<5;k++) star((k%2?1:-1)*23, k*12-6,2,'#fff495');
    }
    ctx.restore();
  }

  const outline = '#160f20', skin = '#ffbd83', tan = '#d87950', beard = '#75422e';
  function portrait(x, y, blink, lookingUp) {
    ctx.save(); ctx.translate(x,y);
    // Tousled hair escaping from the folded ribbed hat.
    for (const side of [-1,1]) {
      ctx.save(); ctx.scale(side,1);
      cut(10,9,7,13,2,outline); cut(13,14,6,6,1,outline);
      cut(11,10,5,11,1,'#ae6536'); cut(14,15,4,4,1,'#e7a14e');
      box(14,12,2,2,'#ffd181'); box(12,19,3,2,'#efa95a');
      cut(14,9,5,6,1,outline); cut(15,10,3,4,1,'#f1ae61');
      cut(15,18,5,5,1,outline); cut(15,18,4,4,1,'#bf743d'); box(17,18,2,2,'#ffca73');
      ctx.restore();
    }
    cut(-13,10,27,19,3,outline); cut(-10,22,21,10,3,outline);
    cut(-12,11,25,17,3,tan); cut(-11,11,23,16,2,skin);
    cut(-15,18,4,6,1,tan); cut(12,18,4,6,1,tan);
    cut(-13,1,26,12,4,outline); box(-8,0,15,2,outline);
    cut(-11,2,22,10,3,'#197869'); box(-7,1,12,2,'#48b490');
    for(let i=-8;i<10;i+=3) box(i,4,1,4,'#36aa8d');
    cut(-15,7,30,7,1,outline); box(-14,8,28,5,'#105450');
    box(-13,8,25,3,'#258d79'); box(-12,8,20,1,'#5ed9a2');
    box(-3,7,7,6,outline); box(-2,9,4,2,'#fefad7'); box(0,10,3,2,outline);
    // Heavy round frames, a raised eyebrow and a crooked grin.
    box(-9,14,6,1,beard); box(4,13,6,1,beard); box(-2,18,5,2,outline);
    for (const cx of [-6,7]) {
      cut(cx-6,14,12,11,3,outline); box(cx-5,15,10,9,outline);
      cut(cx-4,16,8,7,2,blink ? skin : '#fff3ce');
      if (blink) box(cx-3,19,6,1,beard);
      else {
        const py = lookingUp ? 16 : 18;
        box(cx,py,3,4,'#362124'); box(cx,py,1,1,'white');
      }
      box(cx-4,16,2,1,'#bbdbcb');
    }
    box(-1,21,4,3,tan); box(0,21,2,1,'#ffdda0');
    for(const dx of [-10,9]) box(dx,24,3,1,'#f28a64');
    cut(-10,25,21,4,1,beard); cut(-7,27,15,4,1,beard);
    box(-7,25,15,3,tan); box(-5,25,10,1,beard); box(-3,27,8,1,outline);
    if (lookingUp) box(-2,28,6,1,'#ffedbc');
    box(5,26,2,1,outline); box(-4,30,7,1,'#a36037');
    ctx.restore();
  }
  function pointingArm(x, tip) {
    // The wrist follows the index finger, but the shoulder stays on the body.
    const elbow = Math.round((tip+15+165)/2);
    for (let i=0;i<2;i++) {
      const color = i ? tan : outline;
      for (let n=0;n<=12;n++) {
        const y = Math.round(165+(elbow-165)*n/12);
        cut(x-15+n+i,y-4+i,9-2*i,9-2*i,2,color);
      }
      cut(x-3+i,tip+12+i,8-2*i,elbow-tip-7-2*i,2,color);
    }
    box(x-1,tip+14,3,elbow-tip-13,skin);
    // Dark shoulder tattoo.
    const band = Math.round(165+(elbow-165)*.4);
    box(x-12,band-2,5,4,'#243047'); box(x-10,band-3,2,7,'#243047'); box(x-8,band-2,2,2,'#3c5661');
    const finger = Math.min(9,Math.max(0,154-tip));
    const knuckles = tip+9;
    cut(x-5,knuckles,12,10,2,outline); cut(x-4,knuckles+1,10,8,2,tan);
    box(x-3,knuckles+1,8,4,skin); box(x+1,knuckles+1,1,3,tan); box(x+4,knuckles+1,1,3,tan);
    if (finger) {
      const top = knuckles-finger;
      cut(x-4,top,6,finger+3,1,outline); cut(x-3,top+1,4,finger+2,1,skin);
      box(x-2,top+2,2,2,'#ffe6b5'); box(x,top+5,1,5,tan);
    }
    if (tip<126) {
      // The front plank hides the section of finger behind it.
      ctx.drawImage(backdrop,x-5,115,12,11,x-5,115,12,11);
      if (tip<109) {
        star(x-6,tip-1,2,'#ffdd57'); star(x+6,tip-3,2,'#fff6b8');
      }
    }
  }
  function klonkku(x,t,direction,charge,poke) {
    const lift = poke ? Math.min(1,poke/.45) : charge;
    const reach = Math.min(1,(1-poke)/.18,poke/.45);
    const tip = Math.round(154-25*lift-26*reach);
    const stride = direction ? Math.round(3*Math.sin(t*35)) : 0;
    const head = 135 + Math.round(Math.sin(t*4) + 2*charge - reach*2) - Math.abs(stride);
    glow(x,160,32,'#ffab5036'); cut(x-20,179,40,4,2,'#180f22');
    if (direction) {
      for (let k=0;k<3;k++) box(x-direction*(26+k*3)-4,159+k*6,7+k*2,1,'#ffcd7990');
    }
    // Crouched legs, denim shorts, belt and supporting hand.
    cut(x-19,168,34,13,3,outline); cut(x-17,169,30,9,2,'#35618d');
    box(x-15,169,27,3,'#78adcf'); box(x-4+stride,174,5,7,outline);
    cut(x-14,159,26,14,3,outline); cut(x-12,160,22,10,2,tan);
    box(x-8,161,16,8,skin); box(x-3,170,5,3,'#eac88d');
    cut(x-19,162,10,16,3,outline); cut(x-17,164,6,12,2,skin);
    cut(x-21,174,13,8,2,outline); cut(x-19,175,10,5,1,skin);
    box(x-16,178,1,2,tan); box(x-13,178,1,2,tan);
    pointingArm(x+23,tip);
    portrait(x-3+direction*3,head,t%4.8>4.65 && !lift,lift>0);
  }
  function heart(x,active) {
    const c = active?'#fa4243':'#694050';
    box(x+1,11,3,1,c); box(x+6,11,3,1,c); box(x,12,10,4,c);
    for(let k=1;k<=4;k++) box(x+k,15+k,10-k*2,1,c);
    if(active) box(x+1,12,2,2,'#ffd4aa');
  }
  function alertMark(x,danger,t) {
    const y = 53+Math.round(Math.sin(8*t));
    cut(x-9,y,18,18,3,ink); cut(x-8,y+1,16,16,3,danger?'#ed373e':'#ffce45');
    box(x-2,y+17,4,3,ink);
    if(danger) { box(x-2,y+3,4,8,'white'); box(x-2,y+12,4,3,'white'); }
    else { box(x-4,y+3,8,2,ink); box(x+2,y+5,3,4,ink); box(x-1,y+8,4,3,ink); box(x-1,y+12,3,2,ink); }
  }
  function draw(state, t) {
    ctx = scene.getContext('2d'); ctx.clearRect(0,0,210,198); ctx.drawImage(backdrop,0,0);
    const {x,charge,poke,lives,men,special,goldLane} = state;
    for(let i=0; i<3; i++) bather(i,t,men[i],state.speaker===i,goldLane===i);
    for(let i=0; i<22; i++) {
      const p = (t*.32+i*.177)%1;
      const sx = Math.round(193 + 4*Math.sin(p*8+i*12));
      cut(sx-3,142-Math.round(47*p),5+i%6,4,1,`rgba(255,235,201,${.13*(1-p)})`);
      const dx = 13+Math.round((i*37+t*4)%181);
      box(dx,100-Math.round(p*88),1,1,'#ffe5a181');
    }
    if(special==='steam') {
      ctx.globalAlpha = Math.min(1,state.remaining)*.19;
      for(let k=0;k<32;k++) cut(5+(k*37+Math.round(t*20))%160,23+(k*23+Math.round(state.remaining*13))%82,40,9,4,'#fffde0');
      ctx.globalAlpha = 1;
    }
    const playerX = Math.round(x);
    const direction = state.target === -1 || poke ? 0 : Math.sign(centers[state.target]-x);
    klonkku(playerX,t,direction,charge,poke);
    if (special==='dark') {
      box(5,23,200,169,'#0c0819f8');
      for (let i=0;i<3;i++) {
        const y = 73-Math.round(men[i].bounce*22);
        for (const dx of [-7,6]) {
          cut(centers[i]+dx-4,y,8,6,1,'#fff6d8');
          box(centers[i]+dx-1,y+(men[i].safe?0:3),3,3,ink);
        }
      }
      for (const dx of [-9,4]) {
        cut(Math.round(x)+dx-4,151,8,7,2,'#b1ff95'); box(Math.round(x)+dx,151,3,4,ink);
      }
    }
    if (charge > 0) {
      cut(playerX-18,183,36,7,1,ink);
      box(playerX-16,185,32,3,'#654359');
      box(playerX-16,185,Math.ceil(charge*32),3,'#ffe179');
    } else {
      for (let k=0;k<4;k++) box(playerX-4+k,185+k,9-2*k,1,'#ffe179');
    }
    men.forEach((m,i) => {
      const cx = i === 1 ? (state.speaker === 0 ? 136 : 74) : centers[i] + (i-1)*26;
      if (m.bounce>0) {
        const y = 70-Math.round((.5-m.bounce)*22);
        ctx.font = '13px Jersey,monospace'; ctx.textAlign='center'; ctx.lineWidth=3;
        ctx.strokeStyle=ink; ctx.fillStyle='#ffec66';
        const label = m.reward ? '+'+m.reward : 'Hyvä!';
        ctx.strokeText(label,cx,y,27); ctx.fillText(label,cx,y,27);
      } else if(m.action==='look' || m.action==='warn') alertMark(cx,m.action==='look',t);
      else if(m.safe) {
        cut(cx-7,54,14,13,2,ink); cut(cx-6,55,12,11,2,i===goldLane ? '#ffcf46' : '#64f597');
        for (let k=0;k<3;k++) box(cx-4+k,60+k,2,2,ink);
        for (let k=0;k<6;k++) box(cx-2+k,62-k,2,2,ink);
      }
    });
    for(let i=0;i<3;i++) heart(12+i*12, lives>i);
    if (state.combo>0) box(161,20,Math.ceil(39*state.combo),1,'#ffd354');
  }
  forest(); window.addEventListener('resize',forest); logo(); cabin();
  return {draw, centers};
})();
