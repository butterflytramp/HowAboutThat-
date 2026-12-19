(() => {
  'use strict';
  const root = document.querySelector('.studio-letter-art[data-kaboom]');
  if (!root) return;
  const canvas = root.querySelector('canvas');
  const context = canvas.getContext('2d');
  if (!context || typeof Path2D === 'undefined') return;
  const geometry = {"silhouette":"M901,119L905,119L905,123L892,262L888,332L934,324L983,319L1115,313L1136,267L1169,206L1171,206L1173,214L1200,337L1206,337L1309,310L1371,298L1257,425L1268,440L1288,460L1288,462L1355,536L1184,508L1148,589L1119,661L1122,679L1150,772L1158,806L968,839L812,871L806,871L803,864L803,861L790,862L604,902L599,902L598,895L592,894L345,946L317,799L263,812L257,727L192,740L183,740L201,624L176,629L172,629L172,627L204,472L264,454L257,361L233,367L231,366L242,254L468,205L529,190L534,190L535,200L539,201L802,143Z","glyphs":[{"path":"M447,246L451,247L464,331L483,433L422,445L409,378L397,379L363,386L373,451L322,461L311,462L285,319L280,279L342,267L352,327L378,323L398,318L388,258Z","x":381.5,"y":354.0,"word":0},{"path":"M550,225L572,225L587,228L605,236L616,244L629,258L641,279L647,299L650,322L650,338L646,362L638,380L627,395L617,404L596,416L565,423L551,423L533,420L516,413L499,401L484,384L474,365L469,350L465,326L466,303L470,287L478,270L489,255L504,242L520,233ZM526,325L533,348L540,357L552,364L566,364L579,356L586,342L587,325L585,314L579,300L571,291L561,286L549,286L543,288L533,296L527,309Z","x":557.5,"y":324.0,"word":0},{"path":"M870,162L871,171L858,278L851,368L794,378L760,298L753,386L693,397L638,268L615,215L676,203L708,292L711,295L718,194L767,184L803,276L806,279L810,175Z","x":743.0,"y":279.5,"word":0},{"path":"M366,466L371,466L385,501L443,621L458,657L382,670L368,638L363,638L308,649L306,650L306,658L302,684L223,699L241,578L260,487L278,482ZM340,583L341,578L320,532L318,533L317,546L311,591L339,587Z","x":340.5,"y":582.5,"word":1},{"path":"M552,434L571,435L588,440L598,446L608,457L614,471L614,493L607,508L596,519L585,526L603,530L611,534L620,542L625,550L629,563L629,587L625,599L619,609L603,623L580,633L520,644L460,655L423,458L517,439ZM496,495L500,518L532,513L542,509L544,506L547,503L547,493L541,487L525,487L498,492ZM509,570L513,594L544,589L556,582L559,571L557,566L550,561L510,566Z","x":526.5,"y":544.5,"word":1},{"path":"M718,403L742,405L758,410L774,419L791,435L803,453L809,467L815,491L817,510L816,536L813,551L804,573L793,588L780,600L763,610L746,616L719,619L697,617L680,611L662,600L651,590L638,573L629,555L623,535L620,516L620,494L623,477L634,451L646,435L658,424L676,413L696,406ZM685,513L689,529L695,540L707,551L716,554L725,554L735,550L745,539L749,527L749,511L748,500L740,482L731,473L725,470L709,469L698,474L689,485L685,499Z","x":718.5,"y":511.0,"word":1},{"path":"M967,366L970,366L971,368L991,484L992,519L987,538L978,554L966,567L951,577L934,584L920,587L891,588L870,583L849,570L835,552L824,525L809,448L800,397L862,386L883,504L887,512L896,520L910,522L920,518L927,509L929,491L909,377Z","x":896.0,"y":477.0,"word":1},{"path":"M1109,340L1112,341L1121,393L1081,401L1106,546L1047,557L1040,523L1021,412L984,418L975,365Z","x":1048.0,"y":448.5,"word":1},{"path":"M451,673L457,674L466,735L416,745L442,894L371,907L363,864L346,758L296,767L288,704Z","x":377.0,"y":790.0,"word":2},{"path":"M804,613L811,613L847,691L901,800L907,817L830,830L818,800L814,800L757,811L755,840L752,841L614,865L600,787L593,787L552,796L563,872L496,884L482,799L464,678L465,671L529,660L539,725L540,729L544,729L589,719L582,684L578,651L647,639L682,845L684,848L687,792L694,718L706,630ZM790,741L793,741L793,739L774,697L767,683L765,691L760,747Z","x":685.5,"y":748.5,"word":2},{"path":"M991,581L998,581L999,584L1008,642L966,649L965,654L992,802L920,815L914,780L895,663L892,662L852,669L842,608Z","x":925.0,"y":698.0,"word":2},{"path":"M1079,565L1081,565L1082,571L1088,622L1095,711L1039,721L1037,710L1018,628L1010,578Z","x":1052.5,"y":643.0,"word":2},{"path":"M1101,724L1105,724L1106,726L1115,781L1044,793L1040,793L1031,737Z","x":1073.0,"y":759.0,"word":2}]};
  const silhouette = new Path2D(geometry.silhouette);
  const lettering = new Path2D(geometry.glyphs.map(letter => letter.path).join(''));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const red = '#ff0800';
  const black = '#000000';
  const duration = 3.4 / .53;
  let time = 0;
  let playing = !reduced.matches;
  let visible = false;
  let prior = 0;
  let frame = 0;
  let width = 0;
  let height = 0;

  function transform(scale, rotation, paint) {
    context.save();
    context.translate(768, 512);
    context.rotate(rotation);
    context.scale(scale, scale);
    context.translate(-768, -512);
    paint();
    context.restore();
  }

  function draw() {
    if (!width || !height) return;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = black;
    context.fillRect(0, 0, canvas.width, canvas.height);
    const pixelRatio = canvas.width / width;
    const cover = Math.max(width / 1536, height / 1024);
    const contain = Math.min(width / 1536, height / 1024);
    context.scale(pixelRatio, pixelRatio);
    context.translate(width / 2, height / 2);
    context.scale(cover, cover);
    context.translate(-768, -512);

    for (let index = 0; index < 17; index++) {
      const depth = (index / 5 + time * .53) % 3.4;
      const size = Math.exp(depth - 1.5);
      transform(size, 0, () => {
        context.lineJoin = 'miter';
        context.miterLimit = 8;
        context.strokeStyle = red;
        context.lineWidth = 29 / Math.max(.6, size);
        context.stroke(silhouette);
      });
    }

    const plateScale = .86 * contain / cover;
    transform(plateScale, 0, () => {
      context.strokeStyle = black;
      context.lineWidth = 24;
      context.lineJoin = 'miter';
      context.stroke(silhouette);
      context.fillStyle = red;
      context.fill(silhouette, 'evenodd');
      context.fillStyle = black;
      context.fill(lettering, 'evenodd');
    });
    root.dataset.ready = 'true';
  }

  function stopFrame() {
    cancelAnimationFrame(frame);
    frame = 0;
    prior = 0;
  }
  function tick(now) {
    frame = 0;
    if (!playing || !visible || document.hidden) return;
    if (prior) time = (time + (now - prior) / 1000) % duration;
    prior = now;
    draw();
    frame = requestAnimationFrame(tick);
  }
  function schedule() {
    if (playing && visible && !document.hidden && !frame) frame = requestAnimationFrame(tick);
  }
  function resize() {
    const bounds = root.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    draw();
  }

  document.addEventListener('visibilitychange', () => {
    stopFrame();
    schedule();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      stopFrame();
      schedule();
    }).observe(root);
  } else visible = true;
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(root);
  else window.addEventListener('resize', resize, { passive: true });
  reduced.addEventListener('change', event => {
    time = 0;
    playing = !event.matches;
    stopFrame();
    draw();
    schedule();
  });
  resize();
  schedule();
})();
