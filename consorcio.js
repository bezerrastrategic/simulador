/* Comparativo genérico: consórcio x imóvel na planta — Bezerra Strategic
   Uso: Consorcio.mount('#cons', { fluxos: [...], wa: 'https://wa.me/...' })
   Simulação ilustrativa, em reais de hoje, com hipóteses ajustáveis pelo visitante.
   Não usa tabela de nenhuma administradora: taxas e prazos são hipóteses do próprio visitante. */
(function () {
  var CSS = [
    '.cs{padding:56px 0}',
    '.cs-grid{display:grid;grid-template-columns:1fr;gap:30px}',
    '@media (min-width:900px){.cs-grid{grid-template-columns:.9fr 1.1fr;gap:44px;align-items:start}}',
    '.cs-ctl{display:flex;flex-direction:column;gap:20px}',
    '.cs-h{font-family:"Fraunces",Georgia,serif;font-size:1.15rem;margin:6px 0 -6px;color:var(--accent,#8A6E24)}',
    '.cs-f label,.cs-f .cs-lbl{display:block;font-weight:600;font-size:.95rem;margin-bottom:6px}',
    '.cs-f small{display:block;color:var(--muted,#5C6B7A);font-size:.84rem;margin-top:6px;line-height:1.45}',
    '.cs-in{width:100%;padding:12px 14px;border:1px solid var(--rule,rgba(11,29,51,.2));border-radius:3px;background:var(--surface,#fff);color:var(--ink,#0B1D33);font:inherit}',
    '.cs-row{display:flex;align-items:center;gap:14px}',
    '.cs-row input[type=range]{flex:1;min-width:0;accent-color:var(--brass,#B8963E)}',
    '.cs-row output{min-width:4.4em;text-align:right;font-weight:600;font-variant-numeric:tabular-nums}',
    '.cs-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}',
    '.cs-chip{border:1px solid var(--rule,rgba(11,29,51,.2));background:transparent;color:var(--ink,#0B1D33);padding:8px 12px;border-radius:3px;font:inherit;font-size:.88rem;cursor:pointer}',
    '.cs-chip[aria-pressed=true]{background:var(--brass,#B8963E);border-color:var(--brass,#B8963E);color:#0B1D33;font-weight:600}',
    '.cs-chip:focus-visible,.cs-in:focus-visible,.cs-row input:focus-visible,.cs-adv summary:focus-visible{outline:2px solid var(--brass-light,#D9BE72);outline-offset:3px}',
    '.cs-adv{border:1px solid var(--rule,rgba(11,29,51,.2));border-radius:3px;padding:14px 16px;background:var(--surface,#fff)}',
    '.cs-adv summary{cursor:pointer;font-weight:600}',
    '.cs-adv .cs-f{margin-top:14px}',
    '.cs-res{display:flex;flex-direction:column;gap:16px}',
    '.cs-cols{display:grid;grid-template-columns:1fr;gap:16px}',
        '.cs-card{border:1px solid var(--rule,rgba(11,29,51,.2));border-radius:3px;background:var(--surface,#fff);padding:20px 20px 8px}',
    '.cs-card.cs-dark{background:var(--navy,#0B1D33);color:#F2EEE4;border-color:transparent}',
    '.cs-card h3{font-family:"Fraunces",Georgia,serif;font-size:1.2rem;line-height:1.2}',
    '.cs-card .cs-s{color:var(--muted,#5C6B7A);font-size:.86rem;margin:2px 0 10px}',
    '.cs-dark .cs-s{color:rgba(242,238,228,.7)}',
    '.cs-li{display:flex;justify-content:space-between;gap:16px;padding:11px 0;border-top:1px solid var(--rule,rgba(11,29,51,.15));font-size:.92rem}',
    '.cs-dark .cs-li{border-top-color:rgba(242,238,228,.14)}',
    '.cs-li span:first-child{color:var(--muted,#5C6B7A)}',
    '.cs-dark .cs-li span:first-child{color:rgba(242,238,228,.78)}',
    '.cs-li span:last-child{font-weight:600;text-align:right;font-variant-numeric:tabular-nums}',
    '.cs-key{flex-direction:column;gap:2px}',
    '.cs-key span:last-child{text-align:left;color:var(--accent,#8A6E24);font-family:"Fraunces",Georgia,serif;font-size:1.15rem}',
    '.cs-dark .cs-key span:last-child{color:var(--brass-light,#D9BE72)}',
    '.cs-verdict{padding:16px 18px;border-left:3px solid var(--brass,#B8963E);background:var(--surface,#fff);border-top:1px solid var(--rule,rgba(11,29,51,.15));border-right:1px solid var(--rule,rgba(11,29,51,.15));border-bottom:1px solid var(--rule,rgba(11,29,51,.15));font-size:.95rem;line-height:1.55}',
    '.cs-warn{font-size:.88rem;color:var(--muted,#5C6B7A);line-height:1.55}',
    '.cs-fine{margin-top:20px;color:var(--muted,#5C6B7A);font-size:.82rem;line-height:1.55;max-width:86ch}',
    '.cs-cta{margin-top:18px;display:inline-flex}'
  ].join('\n');

  function brl(v) { return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }); }
  function sgn(v) { return (v >= 0 ? '+' : '−') + brl(Math.abs(v)); }
  function pc(v, d) { return v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }) + '%'; }

  // Consórcio: contemplação por lance (embutido + próprio) no mês mc e venda da carta com ágio. Em reais de hoje.
  function cons(o) {
    var N = o.N, total = o.V * (1 + o.tau), A = o.V * o.adm, reg = (total - A) / N;
    var red = Math.max(reg - 0.5 * o.V / N, 0), p = o.red ? red : reg, segM = o.seg * o.V;
    var mc = Math.min(o.mc, N - 1);
    var Le = o.V * Math.min(Math.max(o.emb, 0), 0.25);
    var paidP = A + p * mc, bal0 = Math.max(total - paidP, 0);
    var Lp = Math.min(o.V * o.lp, Math.max(bal0 - Le, 0));
    var bal = Math.max(bal0 - Le - Lp, 0), rem = N - mc, p1 = rem > 0 ? bal / rem : 0;
    var paid = paidP + Lp + segM * mc, disp = o.V - Le, X = o.agio * disp;
    return { total: total, A: A, p: p, p1: p1 + segM, first: p + A + segM, Le: Le, Lp: Lp, disp: disp, mc: mc,
      paid: paid, X: X, res: X - paid, roi: paid > 0 ? (X - paid) / paid : 0, custo: o.V * o.tau + segM * N };
  }
  // Planta: revenda (cessão do contrato) no mês S. Nas chaves não há pagamento antes da entrega.
  function planta(f, V, S, g, i) {
    var base = f.entrada, k;
    base += f.mensal.pct * Math.min(f.mensal.n, S) / f.mensal.n;
    for (k = 1; k <= f.reforco.n; k++) { if (12 * k <= S) base += f.reforco.pct / f.reforco.n; }
    base = Math.min(base, 100);
    var paid = V * base / 100, Vs = V * Math.pow((1 + g) / (1 + i), S / 12), gain = Vs - V;
    return { S: S, basePct: base, paid: paid, Vs: Vs, gain: gain, roi: paid > 0 ? gain / paid : 0 };
  }

  function mount(sel, cfg) {
    var root = document.querySelector(sel);
    if (!root) return;
    if (!document.getElementById('cs-css')) {
      var st = document.createElement('style'); st.id = 'cs-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    var s = { V: 1000000, N: 240, tau: 22, red: true, emb: 20, lp: 10, mc: 12, agio: 20, fl: 0, S: 24, g: 8, i: 6.75, adm: 2, seg: 0.03 };
    var h = '<div class="wrap"><div class="cs-grid"><div class="cs-ctl">';
    h += '<div class="cs-f"><label for="cs-v">Valor do imóvel e da carta (R$)</label><input class="cs-in" id="cs-v" inputmode="numeric" autocomplete="off"><small>Usamos o mesmo valor nos dois caminhos para comparar.</small></div>';
    h += '<div class="cs-h">Consórcio</div>';
    h += '<div class="cs-f"><span class="cs-lbl" id="cs-pl">Parcela</span><div class="cs-chips" role="group" aria-labelledby="cs-pl"><button type="button" class="cs-chip" data-red="0">Integral</button><button type="button" class="cs-chip" data-red="1">Reduzida em 50%</button></div><small>Na reduzida, a parcela é menor até a contemplação e o saldo é redistribuído depois.</small></div>';
    h += '<div class="cs-f"><label for="cs-emb">Lance embutido (% da carta)</label><div class="cs-row"><input type="range" id="cs-emb" min="0" max="25" step="1"><output id="cs-embo" for="cs-emb"></output></div><small>É descontado da própria carta: você recebe um crédito menor. Vai até 25%.</small></div>';
    h += '<div class="cs-f"><label for="cs-lp">Lance com dinheiro seu (% da carta)</label><div class="cs-row"><input type="range" id="cs-lp" min="0" max="40" step="1"><output id="cs-lpo" for="cs-lp"></output></div></div>';
    h += '<div class="cs-f"><label for="cs-mc">Mês em que a contemplação acontece</label><div class="cs-row"><input type="range" id="cs-mc" min="2" max="60" step="1"><output id="cs-mco" for="cs-mc"></output></div><small>Hipótese sua. A contemplação depende da assembleia e do lance dos outros participantes, e não é garantida.</small></div>';
    h += '<div class="cs-f"><span class="cs-lbl" id="cs-al">Ágio na venda da carta contemplada</span><div class="cs-chips" role="group" aria-labelledby="cs-al"><button type="button" class="cs-chip" data-agio="0">0%</button><button type="button" class="cs-chip" data-agio="10">10%</button><button type="button" class="cs-chip" data-agio="20">20%</button><button type="button" class="cs-chip" data-agio="35">35%</button></div><small>Percentual sobre o crédito que o comprador paga a mais. Depende do mercado e do grupo, e não é garantido.</small></div>';
    h += '<details class="cs-adv"><summary>Taxas do plano (ajuste com o contrato real)</summary>';
    h += '<div class="cs-f"><label for="cs-tau">Taxa total do plano (administração + fundo de reserva)</label><div class="cs-row"><input type="range" id="cs-tau" min="10" max="30" step="0.5"><output id="cs-tauo" for="cs-tau"></output></div></div>';
    h += '<div class="cs-f"><span class="cs-lbl" id="cs-nl">Prazo do plano</span><div class="cs-chips" role="group" aria-labelledby="cs-nl"><button type="button" class="cs-chip" data-n="180">180 meses</button><button type="button" class="cs-chip" data-n="200">200 meses</button><button type="button" class="cs-chip" data-n="240">240 meses</button></div></div>';
    h += '<div class="cs-f"><label for="cs-adm">Parcela de adesão (% da carta)</label><div class="cs-row"><input type="range" id="cs-adm" min="0" max="5" step="0.5"><output id="cs-admo" for="cs-adm"></output></div></div>';
    h += '<div class="cs-f"><label for="cs-seg">Seguro mensal (% da carta)</label><div class="cs-row"><input type="range" id="cs-seg" min="0" max="0.1" step="0.01"><output id="cs-sego" for="cs-seg"></output></div></div>';
    h += '</details>';
    h += '<div class="cs-h">Imóvel na planta</div>';
    h += '<div class="cs-f"><span class="cs-lbl" id="cs-fl">Fluxo de pagamento</span><div class="cs-chips" role="group" aria-labelledby="cs-fl" id="cs-flc"></div><small id="cs-fln"></small></div>';
    h += '<div class="cs-f"><label for="cs-S">Revender a unidade no mês</label><div class="cs-row"><input type="range" id="cs-S" min="6" max="48" step="1"><output id="cs-So" for="cs-S"></output></div><small>A revenda antes da entrega depende de a incorporadora permitir a cessão do contrato.</small></div>';
    h += '<div class="cs-f"><label for="cs-g">Valorização do imóvel ao ano</label><div class="cs-row"><input type="range" id="cs-g" min="0" max="20" step="0.5"><output id="cs-go" for="cs-g"></output></div></div>';
    h += '<div class="cs-f"><label for="cs-i">Correção do saldo (índice de construção) ao ano</label><div class="cs-row"><input type="range" id="cs-i" min="0" max="12" step="0.25"><output id="cs-io" for="cs-i"></output></div></div>';
    h += '</div><div class="cs-res" aria-live="polite" id="cs-out"></div></div>';
    h += '<p class="cs-fine" id="cs-fine"></p></div>';
    root.className = (root.className ? root.className + ' ' : '') + 'cs';
    root.innerHTML = h;

    function $(id) { return document.getElementById(id); }
    var chips = '';
    cfg.fluxos.forEach(function (f, k) { chips += '<button type="button" class="cs-chip" data-fl="' + k + '">' + f.label + '</button>'; });
    $('cs-flc').innerHTML = chips;
    $('cs-v').value = s.V.toLocaleString('pt-BR');
    var map = { emb: 'cs-emb', lp: 'cs-lp', mc: 'cs-mc', tau: 'cs-tau', adm: 'cs-adm', seg: 'cs-seg', S: 'cs-S', g: 'cs-g', i: 'cs-i' };
    Object.keys(map).forEach(function (k) { $(map[k]).value = s[k]; });

    function render() {
      var f = cfg.fluxos[s.fl];
      var C = cons({ V: s.V, tau: s.tau / 100, adm: s.adm / 100, N: s.N, red: s.red, seg: s.seg / 100, emb: s.emb / 100, lp: s.lp / 100, mc: s.mc, agio: s.agio / 100 });
      var P = planta(f, s.V, s.S, s.g / 100, s.i / 100);
      $('cs-embo').textContent = pc(s.emb, 0); $('cs-lpo').textContent = pc(s.lp, 0); $('cs-mco').textContent = s.mc + ' meses';
      $('cs-tauo').textContent = pc(s.tau, 1); $('cs-admo').textContent = pc(s.adm, 1); $('cs-sego').textContent = pc(s.seg, 2);
      $('cs-So').textContent = s.S + ' meses'; $('cs-go').textContent = pc(s.g, 1); $('cs-io').textContent = pc(s.i, 2);
      $('cs-fln').textContent = f.nota || '';
      Array.prototype.forEach.call(root.querySelectorAll('[data-red]'), function (b) { b.setAttribute('aria-pressed', String((b.getAttribute('data-red') === '1') === s.red)); });
      Array.prototype.forEach.call(root.querySelectorAll('[data-agio]'), function (b) { b.setAttribute('aria-pressed', String(parseFloat(b.getAttribute('data-agio')) === s.agio)); });
      Array.prototype.forEach.call(root.querySelectorAll('[data-n]'), function (b) { b.setAttribute('aria-pressed', String(parseInt(b.getAttribute('data-n'), 10) === s.N)); });
      Array.prototype.forEach.call(root.querySelectorAll('[data-fl]'), function (b) { b.setAttribute('aria-pressed', String(parseInt(b.getAttribute('data-fl'), 10) === s.fl)); });

      var o = '<div class="cs-cols">';
      o += '<div class="cs-card cs-dark"><h3>Consórcio</h3><p class="cs-s">Contemplação no mês ' + C.mc + ' e venda da carta com ágio</p>';
      o += '<div class="cs-li"><span>1ª parcela (com adesão e seguro)</span><span>' + brl(C.first) + '</span></div>';
      o += '<div class="cs-li"><span>Parcela seguinte até a contemplação</span><span>' + brl(C.p + s.seg / 100 * s.V) + '</span></div>';
      o += '<div class="cs-li"><span>Lance embutido (sai da carta)</span><span>' + brl(C.Le) + '</span></div>';
      o += '<div class="cs-li"><span>Lance com dinheiro seu</span><span>' + brl(C.Lp) + '</span></div>';
      o += '<div class="cs-li"><span>Crédito disponível depois do embutido</span><span>' + brl(C.disp) + '</span></div>';
      o += '<div class="cs-li"><span>Você coloca até a venda</span><span>' + brl(C.paid) + '</span></div>';
      o += '<div class="cs-li"><span>Ágio recebido (' + pc(s.agio, 0) + ' do crédito)</span><span>' + brl(C.X) + '</span></div>';
      o += '<div class="cs-li cs-key"><span>Resultado estimado</span><span>' + sgn(C.res) + (C.paid > 0 ? ' · ' + pc(C.roi * 100, 0) + ' sobre o que você coloca' : '') + '</span></div></div>';
      o += '<div class="cs-card"><h3>Imóvel na planta</h3><p class="cs-s">Revenda da unidade no mês ' + P.S + '</p>';
      o += '<div class="cs-li"><span>Você paga até a revenda</span><span>' + brl(P.paid) + ' · ' + pc(P.basePct, 0) + ' do valor</span></div>';
      o += '<div class="cs-li"><span>Valor estimado do imóvel na revenda</span><span>' + brl(P.Vs) + '</span></div>';
      o += '<div class="cs-li"><span>Valorização no período</span><span>' + sgn(P.gain) + '</span></div>';
      o += '<div class="cs-li cs-key"><span>Resultado estimado</span><span>' + sgn(P.gain) + (P.paid > 0 ? ' · ' + pc(P.roi * 100, 0) + ' sobre o que você paga' : '') + '</span></div></div>';
      o += '</div>';
      var cw = C.res > P.gain;
      o += '<div class="cs-verdict">Neste cenário, o <b>' + (cw ? 'consórcio' : 'imóvel na planta') + '</b> deixa o maior resultado em reais (' + sgn(cw ? C.res : P.gain) + ' contra ' + sgn(cw ? P.gain : C.res) + '), mas em prazos e com riscos diferentes: ';
      o += 'o consórcio depende de a contemplação acontecer no mês ' + C.mc + ' e de haver comprador para a carta com o ágio escolhido; a planta depende da valorização e da cessão do contrato. ';
      o += 'Se o ágio cair para 0%, o consórcio fica em ' + sgn(-C.paid) + '.</div>';
      o += '<p class="cs-warn">A carta de consórcio não compra imóvel na planta (sem habite-se, as administradoras não liberam o crédito). Os dois caminhos são comparados como alternativas de investimento, não como etapas do mesmo plano. Se você levasse o plano até o fim, o custo em taxas e seguro seria de ' + brl(C.custo) + '. Ao vender a carta, o comprador assume as parcelas restantes.</p>';
      o += '<a class="btn btn-gold cs-cta" href="' + cfg.wa + '">Quero comparar com a minha situação</a>';
      $('cs-out').innerHTML = o;
      $('cs-fine').textContent = 'Simulação ilustrativa, em reais de hoje, com hipóteses ajustáveis por você. Não é promessa, garantia nem recomendação de investimento: contemplação, ágio e valorização podem ser menores, iguais ou maiores. Não estão considerados: imposto sobre ganho de capital, comissão de venda, ITBI, taxa de transferência da carta e condomínio. Taxas e regras reais constam do contrato de cada administradora e de cada incorporadora.';
    }

    root.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null;
      if (!b) return;
      if (b.hasAttribute('data-red')) s.red = b.getAttribute('data-red') === '1';
      if (b.hasAttribute('data-agio')) s.agio = parseFloat(b.getAttribute('data-agio'));
      if (b.hasAttribute('data-n')) s.N = parseInt(b.getAttribute('data-n'), 10);
      if (b.hasAttribute('data-fl')) s.fl = parseInt(b.getAttribute('data-fl'), 10);
      render();
    });
    Object.keys(map).forEach(function (k) {
      $(map[k]).addEventListener('input', function (e) { s[k] = parseFloat(e.target.value); render(); });
    });
    $('cs-v').addEventListener('input', function (e) {
      var n = parseInt(String(e.target.value).replace(/\D/g, ''), 10);
      s.V = isNaN(n) || n <= 0 ? 1000000 : n; render();
    });
    $('cs-v').addEventListener('blur', function (e) { e.target.value = s.V.toLocaleString('pt-BR'); });
    render();
  }
  window.Consorcio = { mount: mount };
})();
