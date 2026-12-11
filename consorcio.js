/* Comparativo genérico: consórcio x imóvel na planta — Bezerra Strategic (v2: prazos 150/180/240, taxa 22%, fluxo médio, vender/usar/financiar)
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

  var TAXA = 0.22, ADES = 0.02, SBPE = 0.1205, ENTREGA = 52, ENTRADA_MIN = 7;

  // Financiamento SAC, em reais de hoje (custo = juros reais pagos). TR não entra na conta.
  function fin(F, N, rAA, i) {
    var rm = Math.pow(1 + rAA, 1 / 12) - 1, am = F / N, bal = F, out = 0, first = 0, k;
    for (k = 1; k <= N; k++) { var pay = am + bal * rm; if (k === 1) first = pay; out += pay / Math.pow(1 + i, k / 12); bal -= am; }
    return { first: first, cost: out - F };
  }
  // Consórcio: taxa total fixa de 22% (2% de adesão), contemplação por lance no mês mc. Em reais de hoje.
  function cons(o) {
    var N = o.N, total = o.V * (1 + TAXA), A = o.V * ADES, reg = (total - A) / N;
    var red = Math.max(reg - 0.5 * o.V / N, 0), p = o.red ? red : reg, segM = o.seg * o.V;
    var mc = Math.min(o.mc, N - 1);
    var Le = o.V * Math.min(Math.max(o.emb, 0), 0.25);
    var paidP = A + p * mc, bal0 = Math.max(total - paidP, 0);
    var Lp = Math.min(o.V * o.lp, Math.max(bal0 - Le, 0));
    var bal = Math.max(bal0 - Le - Lp, 0), rem = N - mc, p1 = (rem > 0 ? bal / rem : 0) + segM;
    var paid = paidP + Lp + segM * mc, disp = o.V - Le, X = o.agio * disp;
    return { N: N, A: A, p: p + segM, p1: p1, first: p + A + segM, Le: Le, Lp: Lp, disp: disp, mc: mc, paid: paid, X: X, res: X - paid,
      roi: paid > 0 ? (X - paid) / paid : 0, cost: o.V * TAXA + segM * N };
  }
  // Fluxo da planta com entrada ajustada (a diferença sai das parcelas mensais).
  function ajusta(f, entrada) {
    var d = entrada - f.entrada, m = Math.max(f.mensal.pct - d, 0), extra = d - (f.mensal.pct - m);
    return { entrada: entrada, mensal: { n: f.mensal.n, pct: m }, reforco: { n: f.reforco.n, pct: Math.max(f.reforco.pct - Math.max(extra, 0), 0) }, chaves: f.chaves };
  }
  function pagoAte(f, S) {
    var base = f.entrada, k;
    base += f.mensal.pct * Math.min(f.mensal.n, S) / f.mensal.n;
    for (k = 1; k <= f.reforco.n; k++) { if (12 * k <= S) base += f.reforco.pct / f.reforco.n; }
    return base;
  }

  function mount(sel, cfg) {
    var root = document.querySelector(sel);
    if (!root) return;
    if (!document.getElementById('cs-css')) {
      var st = document.createElement('style'); st.id = 'cs-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    var s = { V: 1000000, N: 240, red: true, emb: 25, lp: 0, mc: 6, agio: 35, seg: 0, fl: 0, ent: cfg.fluxos[0].entrada, S: 24, g: 8, i: 6.75, y: 0.5, modo: 'vender' };
    var h = '<div class="wrap"><div class="cs-grid"><div class="cs-ctl">';
    h += '<div class="cs-f"><label for="cs-v">Valor do imóvel e da carta (R$)</label><input class="cs-in" id="cs-v" inputmode="numeric" autocomplete="off"><small>Usamos o mesmo valor nos dois caminhos para comparar.</small></div>';
    h += '<div class="cs-f"><span class="cs-lbl" id="cs-ml">O que você faz no fim</span><div class="cs-chips" role="group" aria-labelledby="cs-ml"><button type="button" class="cs-chip" data-modo="vender">Vender</button><button type="button" class="cs-chip" data-modo="usar">Usar e alugar</button><button type="button" class="cs-chip" data-modo="financiar">Ficar e financiar</button></div><small id="cs-mn"></small></div>';
    h += '<div class="cs-h">Consórcio <span style="font-weight:400;font-size:.85rem;color:var(--muted,#5C6B7A)">· cenário mais favorável</span></div>';
    h += '<div class="cs-f"><span class="cs-lbl" id="cs-nl">Prazo do plano</span><div class="cs-chips" role="group" aria-labelledby="cs-nl"><button type="button" class="cs-chip" data-n="150">150 meses</button><button type="button" class="cs-chip" data-n="180">180 meses</button><button type="button" class="cs-chip" data-n="240">240 meses</button></div><small>Taxa total de 22% do plano (2% paga na adesão), em qualquer prazo.</small></div>';
    h += '<div class="cs-f"><span class="cs-lbl" id="cs-pl">Parcela</span><div class="cs-chips" role="group" aria-labelledby="cs-pl"><button type="button" class="cs-chip" data-red="0">Integral</button><button type="button" class="cs-chip" data-red="1">Reduzida em 50%</button></div></div>';
    h += '<div class="cs-f"><label for="cs-emb">Lance embutido (% da carta)</label><div class="cs-row"><input type="range" id="cs-emb" min="0" max="25" step="1"><output id="cs-embo" for="cs-emb"></output></div><small>Sai da própria carta: o crédito que sobra é menor. Máximo de 25%.</small></div>';
    h += '<div class="cs-f"><label for="cs-lp">Lance com dinheiro seu (% da carta)</label><div class="cs-row"><input type="range" id="cs-lp" min="0" max="40" step="1"><output id="cs-lpo" for="cs-lp"></output></div></div>';
    h += '<div class="cs-f"><label for="cs-mc">Mês da contemplação</label><div class="cs-row"><input type="range" id="cs-mc" min="2" max="60" step="1"><output id="cs-mco" for="cs-mc"></output></div><small>Hipótese favorável. A contemplação depende da assembleia e do lance dos outros participantes, e não é garantida.</small></div>';
    h += '<div class="cs-f"><span class="cs-lbl" id="cs-al">Ágio na venda da carta</span><div class="cs-chips" role="group" aria-labelledby="cs-al"><button type="button" class="cs-chip" data-agio="0">0%</button><button type="button" class="cs-chip" data-agio="10">10%</button><button type="button" class="cs-chip" data-agio="20">20%</button><button type="button" class="cs-chip" data-agio="35">35%</button></div><small>Percentual sobre o crédito que o comprador paga a mais. Depende do mercado e não é garantido.</small></div>';
    h += '<details class="cs-adv"><summary>Seguro do consórcio</summary><div class="cs-f"><label for="cs-seg">Seguro mensal (% da carta)</label><div class="cs-row"><input type="range" id="cs-seg" min="0" max="0.1" step="0.005"><output id="cs-sego" for="cs-seg"></output></div><small>Padrão em zero, o mais favorável. Se o seu plano tiver seguro, ajuste.</small></div></details>';
    h += '<div class="cs-h">Imóvel na planta <span style="font-weight:400;font-size:.85rem;color:var(--muted,#5C6B7A)">· média dos lançamentos</span></div>';
    h += '<div class="cs-f"><span class="cs-lbl" id="cs-fl">Fluxo de pagamento</span><div class="cs-chips" role="group" aria-labelledby="cs-fl" id="cs-flc"></div><small id="cs-fln"></small></div>';
    h += '<div class="cs-f"><label for="cs-ent">Entrada (% do valor, mínimo ' + ENTRADA_MIN + '%)</label><div class="cs-row"><input type="range" id="cs-ent" min="' + ENTRADA_MIN + '" max="40" step="0.5"><output id="cs-ento" for="cs-ent"></output></div><small>A diferença em relação ao fluxo escolhido sai das parcelas mensais.</small></div>';
    h += '<div class="cs-f" id="cs-Sw"><label for="cs-S">Revender a unidade no mês</label><div class="cs-row"><input type="range" id="cs-S" min="6" max="48" step="1"><output id="cs-So" for="cs-S"></output></div><small>A revenda antes da entrega depende de a incorporadora permitir a cessão do contrato.</small></div>';
    h += '<div class="cs-f" id="cs-yw"><label for="cs-y">Aluguel líquido por mês (% do valor do imóvel)</label><div class="cs-row"><input type="range" id="cs-y" min="0.2" max="1" step="0.05"><output id="cs-yo" for="cs-y"></output></div></div>';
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
    var map = { emb: 'cs-emb', lp: 'cs-lp', mc: 'cs-mc', seg: 'cs-seg', ent: 'cs-ent', S: 'cs-S', g: 'cs-g', i: 'cs-i', y: 'cs-y' };
    Object.keys(map).forEach(function (k) { $(map[k]).value = s[k]; });
    var NOTAS = {
      vender: 'Consórcio: vende a carta contemplada com ágio. Planta: revende a unidade antes da entrega.',
      usar: 'Consórcio: compra o imóvel com a carta e aluga até o fim do plano. Planta: recebe as chaves, financia o saldo e aluga até o mesmo ponto.',
      financiar: 'Consórcio: compra o imóvel com a carta e financia o lance embutido. Planta: recebe as chaves e financia o saldo em 30 anos. Resultado considera todos os custos.'
    };

    function render() {
      var f0 = cfg.fluxos[s.fl], f = ajusta(f0, Math.max(s.ent, ENTRADA_MIN));
      var q = (1 + s.g / 100) / (1 + s.i / 100), V = s.V, T = ENTREGA, y = s.y / 100;
      var C = cons({ V: V, N: s.N, red: s.red, seg: s.seg / 100, emb: s.emb / 100, lp: s.lp / 100, mc: s.mc, agio: s.agio / 100 });
      $('cs-embo').textContent = pc(s.emb, 0); $('cs-lpo').textContent = pc(s.lp, 0); $('cs-mco').textContent = s.mc + ' meses';
      $('cs-sego').textContent = pc(s.seg, 3); $('cs-ento').textContent = pc(s.ent, 1);
      $('cs-So').textContent = s.S + ' meses'; $('cs-go').textContent = pc(s.g, 1); $('cs-io').textContent = pc(s.i, 2); $('cs-yo').textContent = pc(s.y, 2);
      $('cs-fln').textContent = f0.nota || '';
      $('cs-mn').textContent = NOTAS[s.modo];
      $('cs-Sw').style.display = s.modo === 'vender' ? '' : 'none';
      $('cs-yw').style.display = s.modo === 'usar' ? '' : 'none';
      var on = function (a, fn) { Array.prototype.forEach.call(root.querySelectorAll('[' + a + ']'), function (b) { b.setAttribute('aria-pressed', String(fn(b.getAttribute(a)))); }); };
      on('data-red', function (v) { return (v === '1') === s.red; });
      on('data-agio', function (v) { return parseFloat(v) === s.agio; });
      on('data-n', function (v) { return parseInt(v, 10) === s.N; });
      on('data-fl', function (v) { return parseInt(v, 10) === s.fl; });
      on('data-modo', function (v) { return v === s.modo; });

      var cL, pL, cRes, pRes, cLines = [], pLines = [], cSub, pSub;
      var pagoT = pagoAte(f, T) + f.chaves, pagoV = Math.min(pagoT, 100) / 100 * V, restoV = Math.max(V - pagoV, 0);
      var VT = V * Math.pow(q, T / 12), pRows;
      if (s.modo === 'vender') {
        var base = Math.min(pagoAte(f, s.S), 100), paid = V * base / 100, Vs = V * Math.pow(q, s.S / 12), gain = Vs - V;
        cRes = C.res; pRes = gain;
        cSub = 'Contemplação no mês ' + C.mc + ' e venda da carta com ágio';
        cLines = [['1ª parcela (com adesão)', brl(C.first)], ['Parcela até a contemplação', brl(C.p)], ['Lance embutido (sai da carta)', brl(C.Le)], ['Lance com dinheiro seu', brl(C.Lp)], ['Você coloca até a venda', brl(C.paid)], ['Ágio recebido (' + pc(s.agio, 0) + ' do crédito)', brl(C.X)]];
        pSub = 'Revenda da unidade no mês ' + s.S;
        pLines = [['Você paga até a revenda', brl(paid) + ' · ' + pc(base, 0)], ['Valor estimado na revenda', brl(Vs)], ['Valorização no período', sgn(gain)]];
        cRoi = C.paid > 0 ? C.res / C.paid : 0; pRoi = paid > 0 ? gain / paid : 0;
      } else if (s.modo === 'usar') {
        var N = s.N, k, rentC = 0, rentP = 0;
        for (k = C.mc + 1; k <= N; k++) rentC += y * V * Math.pow(q, k / 12);
        for (k = T + 1; k <= N; k++) rentP += y * V * Math.pow(q, k / 12);
        var VN = V * Math.pow(q, N / 12), Vm = V * Math.pow(q, C.mc / 12), S0 = Math.max(0, Vm - V);
        var pocket = V + C.cost + S0;
        var ff = fin(restoV, Math.max(N - T, 12), SBPE, s.i / 100);
        cRes = VN + rentC - pocket;
        pRes = (VN - V) + rentP - ff.cost;
        cSub = 'Compra no mês ' + C.mc + ' e aluga até o mês ' + N;
        cLines = [['Total pago ao consórcio (taxas incluídas)', brl(V + C.cost)], ['Complemento do lance embutido e da valorização', brl(C.Le + S0)], ['Aluguéis recebidos até o mês ' + N, brl(rentC)], ['Valor do imóvel no mês ' + N, brl(VN)]];
        pSub = 'Chaves no mês ' + T + ' e aluguel até o mês ' + N;
        pLines = [['Pago até as chaves', brl(pagoV) + ' · ' + pc(Math.min(pagoT, 100), 0)], ['Saldo financiado em ' + Math.max(N - T, 12) + ' meses', brl(restoV)], ['Juros do financiamento (valor de hoje)', brl(ff.cost)], ['Aluguéis recebidos até o mês ' + N, brl(rentP)], ['Valor do imóvel no mês ' + N, brl(VN)]];
        cRoi = null; pRoi = null;
      } else {
        var fe = fin(C.Le, 360, SBPE, s.i / 100), ffp = fin(restoV, 360, SBPE, s.i / 100);
        var gT = V * (Math.pow(q, T / 12) - 1);
        cRes = gT - C.cost - fe.cost;
        pRes = (VT - V) - ffp.cost;
        cSub = 'Compra no mês ' + C.mc + ', posse até o mês ' + T;
        cLines = [['Custo total do plano (taxas e seguro)', brl(C.cost)], ['Lance embutido financiado em 30 anos', brl(C.Le)], ['Juros do financiamento (valor de hoje)', brl(fe.cost)], ['Valorização até o mês ' + T, sgn(gT)]];
        pSub = 'Chaves no mês ' + T + ', saldo financiado em 30 anos';
        pLines = [['Pago até as chaves', brl(pagoV) + ' · ' + pc(Math.min(pagoT, 100), 0)], ['Saldo financiado', brl(restoV)], ['Juros do financiamento (valor de hoje)', brl(ffp.cost)], ['Valorização até as chaves', sgn(VT - V)]];
        cRoi = null; pRoi = null;
      }
      var li = function (a) { return '<div class="cs-li"><span>' + a[0] + '</span><span>' + a[1] + '</span></div>'; };
      var key = function (r, roi, w) { return '<div class="cs-li cs-key"><span>Resultado estimado</span><span>' + sgn(r) + (roi !== null && roi !== undefined ? ' · ' + pc(roi * 100, 0) + ' ' + w : '') + '</span></div>'; };
      var o = '<div class="cs-cols">';
      o += '<div class="cs-card cs-dark"><h3>Consórcio</h3><p class="cs-s">' + cSub + '</p>' + cLines.map(li).join('') + key(cRes, cRoi, 'sobre o que você coloca') + '</div>';
      o += '<div class="cs-card"><h3>Imóvel na planta</h3><p class="cs-s">' + pSub + '</p>' + pLines.map(li).join('') + key(pRes, pRoi, 'sobre o que você paga') + '</div></div>';
      var cw = cRes > pRes;
      o += '<div class="cs-verdict">Neste cenário, o <b>' + (cw ? 'consórcio' : 'imóvel na planta') + '</b> deixa o maior resultado (' + sgn(cw ? cRes : pRes) + ' contra ' + sgn(cw ? pRes : cRes) + '). O consórcio está no cenário mais favorável (lance embutido de ' + pc(s.emb, 0) + ', contemplação no mês ' + C.mc + (s.modo === 'vender' ? ', ágio de ' + pc(s.agio, 0) : '') + '), que depende da assembleia e de haver comprador. ';
      if (s.modo === 'vender') o += 'Sem ágio, o consórcio fica em ' + sgn(-C.paid) + '. ';
      o += 'A planta depende da valorização' + (s.modo === 'vender' ? ' e da cessão do contrato.' : ' e do financiamento do saldo.') + '</div>';
      o += '<p class="cs-warn">A carta de consórcio não compra imóvel na planta (sem habite-se, as administradoras não liberam o crédito). Os caminhos são comparados como alternativas de investimento. Fluxo médio: entrega estimada em ' + T + ' meses, com base na média dos lançamentos. O consórcio, se levado até o fim, custaria ' + brl(C.cost) + ' em taxas e seguro.</p>';
      o += '<a class="btn btn-gold cs-cta" href="' + cfg.wa + '">Quero comparar com a minha situação</a>';
      $('cs-out').innerHTML = o;
      $('cs-fine').textContent = 'Simulação ilustrativa, em reais de hoje, com hipóteses ajustáveis. Não é promessa, garantia nem recomendação de investimento: contemplação, ágio, aluguel e valorização podem ser menores, iguais ou maiores. Financiamento do saldo com juros de 12,05% ao ano (média SBPE), sem TR. Não estão considerados imposto sobre ganho de capital, comissão de venda, ITBI, taxa de transferência da carta e condomínio. Regras reais constam do contrato de cada administradora e de cada incorporadora.';
    }
    var cRoi, pRoi;

    root.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null;
      if (!b) return;
      if (b.hasAttribute('data-red')) s.red = b.getAttribute('data-red') === '1';
      if (b.hasAttribute('data-agio')) s.agio = parseFloat(b.getAttribute('data-agio'));
      if (b.hasAttribute('data-n')) s.N = parseInt(b.getAttribute('data-n'), 10);
      if (b.hasAttribute('data-modo')) s.modo = b.getAttribute('data-modo');
      if (b.hasAttribute('data-fl')) { s.fl = parseInt(b.getAttribute('data-fl'), 10); s.ent = Math.max(cfg.fluxos[s.fl].entrada, ENTRADA_MIN); $('cs-ent').value = s.ent; }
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
