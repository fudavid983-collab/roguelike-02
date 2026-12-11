(() => {
  'use strict';

  function randomizer(seed) {
    return () => {
      seed = Math.imul(48271, seed) >>> 0;
      return seed / 4294967296;
    };
  }

  function polygon(ctx, points, color, edge, width = 1) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    if (edge) {
      ctx.lineWidth = width;
      ctx.strokeStyle = edge;
      ctx.stroke();
    }
  }

  function line(ctx, points, color, width = 1) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  function glow(ctx, x, y, radius, color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, color);
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function circle(ctx, x, y, radius, color) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function landscape(canvas, hot = false) {
    const ctx = canvas.getContext('2d');
    const w = 1200, h = 500;
    const rnd = randomizer(56126);
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, hot ? '#130e1a' : '#101b2b');
    sky.addColorStop(.51, hot ? '#713d43' : '#486e70');
    sky.addColorStop(.72, '#1c3238');
    sky.addColorStop(1, '#080f16');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    glow(ctx, 638, 233, 310, hot ? '#ff8e5d94' : '#c7c79d91');
    glow(ctx, 250, 130, 280, '#498d8980');

    for (let i = 0; i < 170; i++) {
      const x = rnd() * w, y = rnd() * 308, len = 25 + rnd() * 210;
      line(ctx, [[x, y], [x + len, y - len / 12]], i % 3 ? '#9bbbaf13' : '#f2c8a22a', 1 + rnd() * 3);
    }
    circle(ctx, 649, 173, 34, hot ? '#ed9b6a' : '#d3d0a3');
    circle(ctx, 656, 166, 30, hot ? '#865059' : '#6e8d87');
    for (let i = 0; i < 12; i++) {
      const y = 143 + i * 5;
      line(ctx, [[609 + rnd() * 45, y], [692 + rnd() * 45, y]], '#6f878981', 1 + rnd() * 2);
    }

    for (let layer = 0; layer < 4; layer++) {
      const base = 302 + layer * 25;
      const points = [[-20, h], [-20, base]];
      for (let x = -15; x < w + 80; x += 35 + rnd() * 38) {
        const tall = (Math.abs(x - 610) / 600) * (101 - layer * 15);
        const y = base - rnd() * tall - rnd() * (64 - layer * 10);
        points.push([x, y], [x + 16, y + 16 + rnd() * 22]);
      }
      points.push([w + 80, h]);
      polygon(ctx, points, ['#476267', '#324c52', '#243c44', '#152b34'][layer]);
      if (layer < 3) {
        for (let i = 2; i < points.length - 2; i += 2) {
          const [x, y] = points[i];
          polygon(ctx, [[x,y],[x+16,y+20],[x+54,base+19],[x+9,base+10]], ['#547174','#3c565c','#2e4950'][layer]);
        }
      }
    }

    for (let i = 0; i < 38; i++) {
      const x = rnd() * w, y = 302 + rnd() * 77, bw = 10 + rnd() * 27;
      ctx.fillStyle = i % 2 ? '#1a3038' : '#213841';
      ctx.fillRect(x, y, bw, 78);
      if (i % 3 === 0) {
        ctx.fillRect(x + bw / 2, y - 27, 4, 34);
        line(ctx, [[x - 5, y - 25], [x + bw + 6, y - 25]], '#223c44', 2);
        ctx.fillStyle = '#d78a60';
        ctx.fillRect(x + 4, y + 9, 2, 3);
      }
    }
    const ground = ctx.createLinearGradient(0, 342, 0, 500);
    ground.addColorStop(0, '#35464a');
    ground.addColorStop(1, '#0e1921');
    polygon(ctx, [[0,373],[400,361],[645,329],[850,352],[1200,365],[1200,500],[0,500]], ground);
    for (let i = 0; i < 32; i++) {
      const a = i / 32;
      const y = 333 + a * a * 198, span = 14 + a * a * 430;
      line(ctx, [[642 - span, y], [645 + span, y - 5]], i % 2 ? '#233238' : '#131e23', 1 + a * 9);
      if (i % 2 === 0) line(ctx, [[646 - span, y - 2], [641 + span, y - 7]], '#5c6053', 1);
    }
    for (const end of [19, 450, 808, 1174]) {
      line(ctx, [[643 + (end - 643) * .032,329], [end,500]], '#111c24', 8);
      line(ctx, [[643 + (end - 643) * .032,329], [end + 8,500]], '#72817b', 3);
    }
    for (const [x, top, height] of [[56,66,354],[194,158,244],[452,250,110],[800,249,113],[1042,105,296],[1160,26,401]]) {
      line(ctx, [[x, top], [x, top + height]], '#15232b', height / 34);
      line(ctx, [[x - height / 10, top + height / 10], [x + height / 10, top + height / 10]], '#1b2a32', height / 55);
      if (height > 200) {
        line(ctx, [[x - 19, top + 64], [x + 19, top + 64]], '#30454b', 3);
        ctx.fillStyle = '#101d26';
        ctx.fillRect(x - 7, top + 15, 14, 22);
        glow(ctx, x, top + 24, 20, '#ff754e9c');
        circle(ctx, x, top + 24, 2.5, '#ff9b64');
      }
    }
    ctx.beginPath();
    ctx.moveTo(0, 56);
    ctx.bezierCurveTo(380, 261, 892, 235, 1200, 54);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#172832';
    ctx.stroke();
    for (let i = 0; i < 330; i++) {
      const x = rnd() * w, y = rnd() * h;
      ctx.fillStyle = i % 4 ? '#b7c3a528' : '#ffaa6c9e';
      ctx.fillRect(x, y, i % 4 ? 1 : 2, 1);
    }
  }

  function engine(canvas) {
    const c = canvas.getContext('2d');
    const edge = '#101923', rim = '#8caeab', dark = '#203d48', teal = '#37666c';
    c.save();
    c.translate(1, 12);
    glow(c, 272, 143, 102, '#58ffdc27');
    for (let i = 0; i < 9; i++) glow(c, 108 - i * 9, 65 - i * 6, 22 + i * 5, '#abc2bd1b');
    polygon(c, [[24,166],[245,146],[322,183],[100,198]], '#111a25a8');
    for (const [x, y, r] of [[76,164,20],[120,168,23],[188,166,25],[238,160,21]]) {
      circle(c,x,y,r,edge);circle(c,x,y,r-4,'#516770');circle(c,x,y,r-7,dark);
      for (let i=0;i<6;i++) {
        const a = i * Math.PI / 3;
        line(c,[[x,y],[x+Math.cos(a)*r*.68,y+Math.sin(a)*r*.68]],'#80958e',2);
      }
      circle(c,x,y,5,'#829c97');
    }
    polygon(c,[[39,131],[57,77],[118,65],[144,84],[235,93],[278,110],[287,151],[245,176],[102,155],[47,155]],dark,edge,4);
    polygon(c,[[51,103],[63,75],[120,66],[145,84],[132,118],[64,120]],teal,rim,1.5);
    polygon(c,[[57,82],[64,60],[115,51],[138,67],[124,78]],'#4c747c',edge,3);
    polygon(c,[[76,90],[105,85],[102,103],[72,107]],'#94e3d4',edge,3);
    polygon(c,[[112,84],[125,82],[133,89],[127,102],[109,101]],'#5aacaa',edge,2);
    polygon(c,[[137,99],[155,84],[229,89],[264,105],[245,116],[149,108]],'#80a9a5',edge,2);
    polygon(c,[[142,111],[246,119],[247,149],[140,139]],teal,edge,2);
    for (let i=0;i<6;i++) {
      const x=150+i*14;
      polygon(c,[[x,112+i],[x+5,113+i],[x+4,138+i],[x-1,137+i]],i%2?'#668f8f':'#496e77');
    }
    for (let i=0;i<3;i++) {
      const x=175+i*17;
      polygon(c,[[x,87],[x+1,68-i*4],[x+12,68-i*4],[x+13,90]],dark,edge,2);
      line(c,[[x,69-i*4],[x+13,69-i*4]],rim,2);
    }
    polygon(c,[[246,117],[273,103],[289,119],[287,149],[248,163]],'#47747a',edge,3);
    polygon(c,[[257,124],[272,116],[281,124],[279,138],[258,144]],edge,rim,2);
    glow(c,271,129,34,'#75ffe3af');
    circle(c,271,129,6,'#b6ffeb');
    polygon(c,[[236,151],[282,140],[307,163],[276,180],[231,171]],'#38535a',edge,3);
    for (let i=0;i<5;i++) line(c,[[243+i*9,153-i*2],[256+i*9,174+i*.5]],i%2?'#141f28':'#dca364',4);
    line(c,[[57,131],[134,129],[230,142]],'#8fbeae',2);
    line(c,[[57,139],[104,142],[231,156]],'#162831',4);
    ctxLabel(c,'07',83,131,'#cadaad',13);
    c.restore();
  }

  function ctxLabel(c, text, x, y, color, size) {
    c.fillStyle = color;
    c.font = '800 ' + size + 'px monospace';
    c.fillText(text,x,y);
  }

  function hostile(canvas, model, angry = false) {
    const c = canvas.getContext('2d');
    c.clearRect(0,0,320,220);
    const boss = model === 'beacon', moth = model === 'moth', elite = model === 'warden';
    const edge = '#181821', trim = '#e9a374', mid = boss ? '#773f51' : '#754d46';
    const light = boss ? '#ab6373' : '#ae7356';
    glow(c,157,136,124,boss ? '#f45d9738' : '#ff713b33');
    if (angry) {
      glow(c,163,74,104,'#e45dbe92');
      for (const direction of [-1,1]) {
        c.save();
        c.translate(163, 63);
        c.scale(direction, 1);
        const arc = [[6,-26],[28,-43],[50,-13],[44,-3],[79,7],[68,18],[111,35]];
        line(c, arc, '#f774ce66', 9);
        line(c, arc, '#ffe4fd', 2.5);
        c.restore();
      }
    }
    polygon(c,[[25,186],[107,166],[261,173],[305,197],[63,206]],'#10141ca3');
    const leg = (a,b,d,f) => {
      line(c,[a,b,d,f],edge,16);
      line(c,[a,b,d,f],mid,10);
      line(c,[a,b,d],trim,2);
      circle(c,b[0],b[1],9,edge);circle(c,b[0],b[1],4,light);
      polygon(c,[[f[0]-13,f[1]+5],[f[0]+1,f[1]-5],[f[0]+9,f[1]+4]],edge);
    };
    leg([122,115],[66,104],[39,142],[25,179]);
    leg([220,106],[269,95],[289,132],[299,180]);
    if (moth) {
      for (const direction of [-1,1]) {
        c.save(); c.translate(167,87); c.scale(direction,1);
        polygon(c,[[0,49],[33,-9],[115,-49],[93,21],[42,58]],mid,edge,3);
        polygon(c,[[33,-9],[115,-49],[71,13],[42,34]],light,trim,1.5);
        line(c,[[26,36],[68,19],[99,-25]],'#ffc682',3);
        c.restore();
      }
    }
    if (boss || elite) {
      const y = boss ? 11 : 36;
      polygon(c,[[126,102],[135,y+34],[151,y+15],[163,y],[175,y+15],[192,y+34],[209,104]],mid,edge,4);
      polygon(c,[[163,y+7],[150,y+36],[156,87],[168,89],[178,y+40]],light,trim,2);
      glow(c,163,y+30,angry ? 60 : 36,angry ? '#ff77e1e0' : '#ff878cb2');
      circle(c,163,y+30,angry ? 8 : 5,'#ffddd1');
      line(c,[[122,92],[105,y+44],[125,y+48]],trim,4);
      line(c,[[203,94],[226,y+44],[207,y+48]],trim,4);
    }
    polygon(c,[[75,124],[105,91],[155,75],[215,84],[255,111],[244,143],[215,160],[130,155],[90,147]],mid,edge,4);
    polygon(c,[[105,92],[155,76],[216,85],[242,103],[172,104],[101,124],[73,125]],light,edge,3);
    polygon(c,[[101,124],[175,104],[232,108],[210,132],[132,147],[89,144]],'#3b3037',edge,2);
    line(c,[[87,121],[107,103],[155,86],[209,92]],trim,2);
    for (let i=0;i<5;i++) {
      const x=134+i*16, y=126-i*2;
      line(c,[[x,y],[x+5,y-8]],'#ffc46c',2.5);
    }
    polygon(c,[[70,120],[90,113],[111,124],[102,145],[72,155],[60,142]],light,edge,3);
    glow(c,80,137,32,'#ff6c387f');
    polygon(c,[[68,139],[83,126],[95,130],[91,138],[75,147]],'#ffbd76',edge,1.5);
    leg([127,144],[83,149],[60,174],[54,196]);
    leg([206,144],[243,155],[253,183],[272,200]);
    for (const [x,y] of [[124,104],[156,97],[190,96],[228,106],[115,136],[218,130]]) circle(c,x,y,2.5,trim);
  }

  const palette = {
    Attack: ['#612a27','#ef8f57','#ffcf90'],
    Guard: ['#1c4449','#79c4b9','#dbf8d8'],
    Signal: ['#564524','#e9b964','#fff0a8']
  };

  function moduleArt(canvas, id) {
    const c = canvas.getContext('2d');
    const steam = id === 'economizer';
    const trim = steam ? '#ebae6d' : '#92d6c5';
    const fill = steam ? '#694935' : '#345b59';
    c.fillStyle = '#15252c';
    c.fillRect(0, 0, 240, 104);
    glow(c, 120, 54, 93, trim + '5b');
    for (let x = 0; x < 240; x += 12) line(c, [[x,0],[x,104]], trim + '25');
    for (let y = 8; y < 104; y += 12) line(c, [[0,y],[240,y]], trim + '25');
    const rim = '#15222a';
    if (steam) {
      for (let i = 0; i < 3; i++) {
        const x = 70 + 34 * i;
        polygon(c, [[x,33],[x+20,24],[x+33,32],[x+33,77],[x+19,88],[x,80]], fill, rim, 4);
        line(c, [[x+4,35],[x+19,29],[x+29,34]], trim, 2);
        for (let y = 44; y < 79; y += 10) line(c, [[x+4,y],[x+19,y+4],[x+29,y-1]], trim, 2);
      }
      line(c, [[58,49],[58,19],[111,19],[111,28]], rim, 10);
      line(c, [[58,49],[58,19],[111,19],[111,28]], trim, 4);
      line(c, [[169,75],[187,75],[187,53]], trim, 5);
    } else {
      for (const y of [31, 72]) {
        line(c, [[57,52],[77,y],[91,y]], rim, 11);
        line(c, [[57,52],[77,y],[91,y]], trim, 4);
        line(c, [[146,y],[164,y],[185,52]], trim, 4);
      }
      circle(c, 120, 52, 41, rim);
      circle(c, 120, 52, 35, trim);
      circle(c, 120, 52, 30, fill);
      for (let i = 0; i < 8; i++) {
        const angle = Math.PI * i / 4;
        line(c, [[120 + 12 * Math.cos(angle),52 + 12 * Math.sin(angle)],
          [120 + 29 * Math.cos(angle),52 + 29 * Math.sin(angle)]], trim, 5);
      }
      circle(c, 120, 52, 12, rim);
      circle(c, 120, 52, 7, '#c5fff0');
    }
  }

  function cardArt(canvas, card) {
    const c = canvas.getContext('2d');
    const [base, ink, shine] = palette[card.kind];
    const r = randomizer(5656 + card.name.length * 100);
    const g = c.createLinearGradient(0,0,175,90);
    g.addColorStop(0, '#111a24');
    g.addColorStop(.63, base);
    g.addColorStop(1, '#15242a');
    c.fillStyle = g;
    c.fillRect(0,0,200,90);
    glow(c,101,48,69,ink+'45');
    for (let i=0;i<29;i++) {
      const x=r()*210, y=r()*92;
      line(c,[[x,y],[x+8+r()*37,y-13-r()*15]],ink+(i%4?'31':'82'),i%7===0?2:1);
    }
    c.save();
    c.translate(100,46);
    if (card.art === 'lance') {
      glow(c, 12, -3, 50, '#ffbb775c');
      polygon(c, [[-57,24],[-31,-2],[24,-21],[57,-14],[35,6],[-26,30]], ink, '#192327', 4);
      polygon(c, [[-29,5],[20,-15],[39,-12],[22,0],[-27,19]], base, shine, 2);
      for (let i = 0; i < 3; i++) {
        const x = -23 + i * 12, y = 12 - i * 5;
        circle(c, x, y, 6, '#21222a');
        circle(c, x, y, 3, shine);
      }
      line(c, [[20,8],[42,-1],[57,-18]], shine, 3);
      line(c, [[46,3],[76,-11]], ink, 2);
      line(c, [[48,-19],[71,-29]], shine, 2);
    } else if (card.art === 'valve') {
      polygon(c, [[-42,-12],[42,-12],[42,15],[-42,15]], base, ink, 3);
      circle(c, 0, 0, 29, '#152025');
      circle(c, 0, 0, 23, ink);
      circle(c, 0, 0, 17, base);
      line(c, [[0,-17],[0,17]], shine, 5);
      line(c, [[-15,-8],[15,8]], shine, 5);
      line(c, [[15,-8],[-15,8]], shine, 5);
      circle(c, 0, 0, 6, shine);
    } else if (card.art === 'bulkhead') {
      polygon(c,[[-28,-28],[1,-36],[30,-22],[28,19],[4,37],[-25,22]],ink,'#152025',4);
      polygon(c,[[-22,-19],[0,-26],[22,-16],[21,13],[4,26],[-19,15]],base,shine,2);
      line(c,[[0,-24],[1,25]],ink,3);
      line(c,[[-18,3],[21,-7]],shine,3);
    } else if (card.art === 'stoke') {
      polygon(c,[[-39,25],[-31,-17],[-11,-31],[30,-23],[40,-6],[30,29],[-13,36]],base,ink,3);
      polygon(c,[[-24,15],[-19,-12],[-6,-21],[21,-15],[30,-3],[22,20],[-10,24]],'#1c2227',ink,2);
      glow(c,2,6,31,ink+'a0');
      polygon(c,[[-13,17],[-16,6],[-7,-7],[-2,3],[6,-14],[15,-5],[19,7],[13,18]],ink);
      polygon(c,[[-8,17],[-6,7],[-1,11],[8,-3],[11,6],[8,17]],shine);
      line(c,[[-30,27],[-11,32],[29,25]],shine,2);
    } else if (card.art === 'flare') {
      glow(c,0,0,42,ink+'b0');
      polygon(c,[[-30,29],[-9,6],[-15,-9],[2,-6],[6,-38],[14,-14],[38,-26],[23,-2],[31,10],[10,9],[12,27],[0,16],[-13,33]],ink);
      polygon(c,[[-13,18],[-5,3],[-7,-11],[6,-4],[16,-20],[14,-4],[27,-4],[11,3],[9,13],[2,8]],shine);
    } else if (card.art === 'spike') {
      polygon(c,[[-49,35],[-21,3],[40,-30],[56,-29],[48,-16],[-13,16],[-36,35]],ink,'#162029',3);
      line(c,[[-32,25],[-16,9],[49,-25]],shine,3);
      polygon(c,[[-23,-3],[-7,-9],[5,6],[-11,15]],base,shine,2);
    } else {
      polygon(c,[[-43,27],[-43,2],[-21,-20],[16,-29],[36,-15],[43,3],[26,16],[-5,23],[-22,33]],ink,'#1c2024',4);
      polygon(c,[[-31,4],[-12,-13],[14,-20],[25,-12],[6,2],[-20,13]],base,shine,2);
      polygon(c,[[8,8],[33,-9],[43,3],[26,16]],shine,base,3);
      line(c,[[-25,23],[-7,15]],shine,3);
    }
    c.restore();
  }

  globalThis.CinderArt = { landscape, engine, hostile, cardArt, moduleArt };
})();
