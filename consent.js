/* Aviso de cookies — Bezerra Strategic
   O rastreamento e o chat do HubSpot só carregam depois que a pessoa aceita.
   Quem recusa navega normalmente, sem cookies de medição. */
(function () {
  var KEY = 'bs_cookies';
  var HS = '//js.hs-scripts.com/51784410.js';
  var PRIV = 'privacidade.html';
  try { PRIV = new URL('privacidade.html', document.currentScript.src).href; } catch (e) {}

  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function loadHubspot() {
    if (document.getElementById('hs-script-loader')) return;
    var s = document.createElement('script');
    s.id = 'hs-script-loader'; s.async = true; s.defer = true; s.src = HS;
    document.body.appendChild(s);
  }

  function banner() {
    var b = document.createElement('div');
    b.setAttribute('role', 'dialog');
    b.setAttribute('aria-label', 'Aviso de cookies');
    b.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:680px;margin:0 auto;' +
      'background:#0B1D33;color:#F2EEE4;border:1px solid #B8963E;border-radius:6px;padding:16px 18px;' +
      'font:14px/1.5 Inter,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35)';
    b.innerHTML = '<p style="margin:0 0 12px">Uso cookies para medir as visitas e para o chat funcionar. ' +
      'Você pode recusar e continuar navegando. Detalhes na <a href="' + PRIV + '" style="color:#D9BE72">política de privacidade</a>.</p>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
      '<button type="button" data-a="1" style="background:#B8963E;color:#0B1D33;border:0;border-radius:3px;padding:10px 18px;font:600 14px Inter,system-ui,sans-serif;cursor:pointer">Aceitar</button>' +
      '<button type="button" data-a="0" style="background:transparent;color:#F2EEE4;border:1px solid rgba(242,238,228,.45);border-radius:3px;padding:10px 18px;font:600 14px Inter,system-ui,sans-serif;cursor:pointer">Recusar</button></div>';
    b.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('button') : null;
      if (!t) return;
      var ok = t.getAttribute('data-a') === '1';
      set(ok ? 'sim' : 'nao');
      if (ok) loadHubspot();
      b.parentNode.removeChild(b);
    });
    document.body.appendChild(b);
  }

  function init() {
    var v = get();
    if (v === 'sim') loadHubspot();
    else if (v !== 'nao') banner();
  }
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
})();
