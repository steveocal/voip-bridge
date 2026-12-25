export function serveDashboard(): Response {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<meta name="theme-color" content="#0b0f19">
<title>Call Vault</title>
<link rel="manifest" href="/manifest.webmanifest">
<link rel="icon" href="/icons/icon-192.png">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<style>
*{margin:0;padding:0;box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{height:100%}
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:radial-gradient(1200px 600px at 50% -10%,#2a2a2a 0%,#000 60%);color:#ececec;height:100dvh;overflow:hidden;display:flex;justify-content:center}
.app{width:100%;max-width:430px;height:100dvh;display:flex;flex-direction:column;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)}
/* header */
.topbar{display:flex;flex-direction:column;align-items:stretch;gap:2px;padding:14px 16px 8px}
.tb-title{display:flex;align-items:center;gap:8px;width:100%;min-width:0}
.status-dot{flex-shrink:0;width:10px;height:10px;border-radius:50%;background:#888}
.status-dot.ok{background:#34d399}
.status-dot.err{background:#f87171}
.status-dot.warn{background:#f0a33c}
.user-name{flex:1;min-width:0;font-size:17px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.caller-id{font-size:12px;color:#999;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.reg-status{display:none}
.tb-btns{display:flex;align-items:center;gap:10px;margin-top:8px}
.tb-sep{width:1px;height:22px;background:#333;margin:0 2px}
.tb-ic{width:20px;height:20px;display:block;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.install-btn{flex-shrink:0;display:flex;align-items:center;gap:6px;margin-left:auto;border:1px solid #2563eb;border-radius:20px;background:none;color:#7fb2ff;font-size:12px;font-weight:600;padding:7px 12px;cursor:pointer}
.install-btn .tb-ic{width:16px;height:16px}
.install-btn:active{background:rgba(37,99,235,.2)}
/* quick routing switches: voicemail, mobile first */
.quick-btn{flex-shrink:0;width:38px;height:38px;display:flex;align-items:center;justify-content:center;border:1px solid #333;border-radius:50%;background:none;color:#888;cursor:pointer;padding:0}
.quick-btn.tb-plain{color:#ececec}
.quick-btn:active{background:#1a1a1a}
.quick-btn.on{color:#fff}
#qb-vm.on{background:rgba(220,38,38,.25);border-color:#dc2626;color:#f87171}
#qb-mob.on{background:rgba(52,211,153,.2);border-color:#34d399;color:#34d399}
.route-strip{margin:0 16px 8px;padding:8px 12px;border-radius:10px;font-size:13px;display:flex;align-items:center;gap:8px}
.route-strip.vm{background:rgba(220,38,38,.18);border:1px solid #dc2626;color:#fecaca}
.route-strip.mob{background:rgba(52,211,153,.12);border:1px solid #34d399;color:#bbf7d0}
.route-strip button{margin-left:auto;border:none;border-radius:8px;background:#2c2c2c;color:#ececec;font-size:12px;padding:5px 10px;cursor:pointer;flex-shrink:0}
.route-strip.hidden{display:none}
.route-strip.amber{background:rgba(245,158,11,.15);border:1px solid #f59e0b;color:#fde68a}
.meet-bar{margin:0 16px 8px;padding:8px 12px;border-radius:10px;font-size:13px;display:flex;align-items:center;gap:8px;background:rgba(220,38,38,.15);border:1px solid #dc2626;color:#fecaca}
.meet-bar #meet-text{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.meet-bar button{border:none;border-radius:8px;background:#2c2c2c;color:#ececec;font-size:12px;padding:5px 10px;cursor:pointer;flex-shrink:0}
.meet-bar button.stop{background:#dc2626;color:#fff}
.meet-bar .dot{width:10px;height:10px;border-radius:50%;background:#ef4444;flex-shrink:0;animation:meetblink 1.2s infinite}
.meet-bar.paused .dot{animation:none;background:#888}
.meet-bar.saving{background:#2c2c2c;border-color:#444;color:#ddd}
.meet-bar.saving .dot{animation:none;background:#60a5fa}
.meet-bar.hidden,.meet-bar button.hidden{display:none}
@keyframes meetblink{50%{opacity:.25}}
.dir-ic.meet{font-size:12px}
.h-meet-len{color:#888;font-size:12px;margin-left:4px}
.h-meet-state{color:#f87171;font-size:11px;margin-left:6px}
.meet-notes{color:#ddd;font-size:13px;margin-bottom:6px}
.meet-notes ul{margin:2px 0 6px 18px;padding:0}
.meet-notes p{margin:4px 0}
.meet-err{color:#f87171}
.install-tip{margin:0 16px 8px;padding:10px 12px;border-radius:10px;background:#1a1a1a;border:1px solid #333;font-size:12px;color:#ccc;display:flex;align-items:center;gap:8px}
.install-tip button{margin-left:auto;background:none;border:none;color:#999;font-size:14px;cursor:pointer;flex-shrink:0}
/* entry box */
.entry{display:flex;align-items:center;gap:8px;padding:8px 16px}
.entry input{flex:1;min-width:0;width:0;padding:13px 14px;border:none;border-radius:12px;background:#1a1a1a;color:#fff;font-size:20px;letter-spacing:.5px;outline:none}
.entry input::placeholder{color:#666}
.ct-field{position:relative;flex:1;min-width:0;display:flex}
.ct-field input{padding-right:44px}
.ct-x{position:absolute;right:8px;top:50%;transform:translateY(-50%);width:30px;height:30px;border:none;border-radius:15px;background:#333;color:#ddd;font-size:14px;line-height:1;cursor:pointer;padding:0}
.ct-x.hidden{display:none}
.backspace{width:46px;height:46px;border:none;border-radius:12px;background:#1a1a1a;color:#ccc;font-size:20px;cursor:pointer}
.suggestions{padding:0 16px 6px;min-height:0}
.sugg-row{display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:10px;background:#1a1a1a;margin-bottom:6px;cursor:pointer}
.sugg-row .n{font-size:15px;font-weight:600}
.sugg-row .s{font-size:13px;color:#999}
.sugg-row .call{color:#34d399;font-weight:700}
/* dialpad */
.dialpad{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;padding:12px 28px}
.key{height:66px;border:none;border-radius:50%;background:#222;color:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;user-select:none;transition:transform .05s}
.key:active{transform:scale(.94);background:#2c2c2c}
.key .digit{font-size:26px;line-height:1;font-weight:500}
.key .letters{font-size:10px;letter-spacing:2px;color:#999;margin-top:2px}
/* call action */
.callbar{display:flex;justify-content:center;gap:24px;padding:14px 0 8px}
.call-btn{width:64px;height:64px;border-radius:50%;border:none;font-size:26px;cursor:pointer;background:linear-gradient(135deg,#34d399,#10b981);box-shadow:0 4px 18px rgba(16,185,129,.4)}
.call-btn.hangup{background:linear-gradient(135deg,#f87171,#ef4444);box-shadow:0 4px 18px rgba(239,68,68,.4)}
.call-btn.hidden{display:none}
/* active call banner */
.call-banner{display:flex;align-items:center;justify-content:space-between;margin:0 16px 8px;padding:12px 14px;border-radius:12px;background:#1a1a1a;border:1px solid #333}
.call-banner .info{min-width:0}
.call-banner .remote{font-size:16px;font-weight:700}
.call-banner .state{font-size:12px;color:#6ee7b7}
.call-banner .end{width:44px;height:44px;border-radius:50%;border:none;background:#ef4444;color:#fff;font-size:18px;cursor:pointer;flex-shrink:0}
.call-banner .answer{width:44px;height:44px;border-radius:50%;border:none;background:#10b981;color:#fff;font-size:18px;cursor:pointer;flex-shrink:0;margin-right:8px}
.call-banner .keypad{width:40px;height:40px;border-radius:50%;border:none;background:#2c2c2c;color:#ececec;font-size:16px;cursor:pointer;flex-shrink:0;margin-right:8px}
.call-banner .keypad.active{background:#2563eb}
.call-ctl,.consult-bar{display:flex;gap:8px;margin:0 16px 8px}
.ring-pop{margin:0 16px 8px}
.ring-pop.hidden{display:none}
.rg-card{width:100%;max-width:560px;margin:0 auto;background:#141414;border:1px solid #10b981;border-radius:16px;padding:16px 16px 14px}
.rg-label{font-size:12px;color:#6ee7b7;text-transform:uppercase;letter-spacing:.6px}
.rg-name{font-size:24px;font-weight:700;color:#fff;margin-top:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rg-num{font-size:13px;color:#999;min-height:16px}
.rg-info{margin-top:12px;padding:10px 12px;border-radius:10px;background:#1c1c1c;font-size:13.5px;color:#ddd;line-height:1.35}
.rg-info .k{font-size:11px;color:#f0a33c;text-transform:uppercase;letter-spacing:.5px;margin-bottom:2px}
.rg-info .sub{font-size:12px;color:#999}
.rg-btns{display:flex;gap:12px;margin-top:18px}
.rg-btns button{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:84px;border:none;border-radius:16px;color:#fff;font-size:17px;font-weight:700;cursor:pointer}
.rg-btns small{font-size:11px;font-weight:400;opacity:.85}
.rg-answer{background:#10b981}
.rg-hang{background:#ef4444}
.rg-ic{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.rg-xfer{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:12px;padding:12px;border:1px solid #333;border-radius:12px;background:none;color:#ececec;font-size:14px;cursor:pointer}
.rg-xfer .rg-ic{width:20px;height:20px}
.rg-xfer.on{border-color:#4db8ff;color:#4db8ff}
.rg-exts{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px;margin-top:10px}
.rg-exts.hidden{display:none}
.rg-exts button{padding:10px 6px;border:1px solid #333;border-radius:10px;background:#1c1c1c;color:#ececec;font-size:14px;cursor:pointer;text-align:left}
.rg-exts button small{display:block;font-size:11px;color:#999}
.rg-exts button.pr-free small{color:#34d399}
.rg-exts button.pr-busy small,.rg-exts button.pr-ringing small{color:#f0a33c}
.call-ctl button,.consult-bar button,.xfer button,.parked-strip button{flex:1;padding:9px 6px;border:none;border-radius:10px;background:#2c2c2c;color:#ececec;font-size:13px;cursor:pointer}
.call-ctl button.on{background:#b45309}
.call-ctl button{display:flex;align-items:center;justify-content:center;gap:5px;padding:5px 6px;min-height:38px}
.ctl-ic{width:20px;height:20px;flex-shrink:0;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.call-ctl.hidden,.consult-bar.hidden,.xfer.hidden,.parked-strip.hidden{display:none}
.consult-bar{align-items:center;padding:8px 10px;border-radius:12px;background:#1e293b;border:1px solid #334155}
.consult-bar span{flex:2;font-size:13px;color:#cbd5e1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.consult-bar button.go{background:#10b981}
.consult-bar button#consult-merge{background:#6366f1}
.consult-bar button:disabled{opacity:.4;cursor:default}
.xfer{margin:0 16px 8px;padding:10px;border-radius:12px;background:#1a1a1a;border:1px solid #333;display:flex;flex-direction:column;gap:8px}
.xfer .row{display:flex;gap:8px}
.xfer input{flex:1;min-width:0;padding:9px 10px;border-radius:10px;border:1px solid #444;background:#111;color:#ececec;font-size:15px}
.xfer .row button.x{flex:0 0 40px}
.xfer .exts{display:flex;flex-wrap:wrap;gap:6px}
.xfer .exts button{flex:0 0 auto;padding:6px 12px}
.xfer button.go{background:#10b981}
/* transfer target picker: Extensions / Favourites / Recent / Contacts, or type a name */
.xfer .xfer-tabs{display:flex;gap:4px}
.xfer .xfer-tabs button{padding:7px 4px;font-size:12px;background:#222;color:#999}
.xfer .xfer-tabs button.active{background:#1e3a5f;color:#ececec}
.xfer-list{max-height:34vh;overflow-y:auto;display:flex;flex-direction:column;gap:4px}
.xfer-list.exts{flex-direction:row;flex-wrap:wrap;gap:6px}
.xfer-list.exts button{flex:0 0 auto;padding:6px 12px}
.xfer-row{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:10px;background:#222;cursor:pointer}
.xfer-row.on{background:#1e3a5f}
.xfer-row .n{flex:1;min-width:0;font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.xfer-row .s{font-size:12px;color:#999;white-space:nowrap}
.xfer-list .empty{padding:12px 0}
.xfer-list.exts button.pr{display:flex;align-items:center;gap:6px;text-align:left}
.xfer-list.exts button.pr.on{background:#1e3a5f}
.pr-dot{width:9px;height:9px;border-radius:50%;flex:0 0 auto;background:#555}
.pr-free .pr-dot{background:#3fb950}
.pr-app .pr-dot{background:#3fb950;opacity:.45}
.pr-ringing .pr-dot{background:#d29922;animation:prblink 1s infinite}
.pr-busy .pr-dot{background:#f85149}
.pr-offline{opacity:.55}
.pr-txt{display:flex;flex-direction:column;line-height:1.2}
.pr-txt small{font-size:11px;color:#999}
@keyframes prblink{50%{opacity:.3}}
.parked-strip{display:flex;flex-wrap:wrap;gap:6px;margin:0 16px 8px;align-items:center;font-size:13px;color:#aaa}
.parked-strip button{flex:0 0 auto;background:#1e3a5f}
.hidden{display:none!important}
/* views */
.views{flex:1;overflow-y:auto;padding:4px 16px 8px;min-height:0}
/* dial view = call history: search + toolbar on top, the list (or T9 matches) scrolls, keypad pinned to the bottom */
#view-dial{display:flex;flex-direction:column;height:100%;min-height:0}
#view-dial .entry,#view-dial .hist-toolbar{flex-shrink:0}
#view-dial .hist-toolbar{position:static}
.dial-scroll{flex:1;overflow-y:auto;min-height:60px}
#view-dial .suggestions{padding:4px 0}
#dial-entry{padding:6px 0 0}
#dialpad,#ct-dialpad{gap:8px 12px;padding:8px 28px 4px}
#dialpad .key,#ct-dialpad .key{height:56px}
/* contacts: same shape as History — filter on top, list scrolls, search + keypad at the bottom */
#view-contacts{display:flex;flex-direction:column;height:100%;min-height:0}
#view-contacts .ct-filter{flex-shrink:0;margin:6px 0 8px}
#ct-entry{padding:6px 0 0}
.sugg-row b{color:#4db8ff;font-weight:700}
.sugg-row .call{background:none;border:none;font-size:18px;cursor:pointer;padding:4px 6px;flex-shrink:0}
.dir-ic{display:inline-block;flex-shrink:0;line-height:1;text-align:center}
.dir-ic.out{color:#3b82f6}
.dir-ic.in{color:#22c55e}
.dir-ic.missed{color:#ef4444}
#view-dial .call-panel{flex:1;flex-shrink:1;overflow-y:auto;min-height:0}
.dial-bottom{flex-shrink:0}
.view h2{font-size:15px;color:#999;margin:10px 0;font-weight:600}
.contact-row{display:flex;align-items:center;gap:12px;padding:12px 4px;border-bottom:1px solid #444}
.hist-row{padding:4px 4px;border-bottom:1px solid #444;cursor:pointer}
.hist-main{display:flex;align-items:center;gap:8px;min-height:34px}
.hist-row .ic{font-size:18px}
.hist-row .dir-ic{font-size:16px;width:18px}
.hist-row .h-time{font-size:13px;color:#999;font-variant-numeric:tabular-nums;flex-shrink:0;width:40px}
.hist-row .who{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* missed-call owner (src/missed.ts): who is calling back, or who did */
.h-own{flex-shrink:0;border:none;cursor:pointer;font:inherit;font-size:11px;padding:3px 8px;border-radius:9px;white-space:nowrap;max-width:96px;overflow:hidden;text-overflow:ellipsis}
.h-own.open{background:#3f1d1d;color:#fca5a5}
.h-own.mine{background:#1e3a5f;color:#93c5fd}
.h-own.theirs{background:#2c2c2c;color:#d1d5db}
.h-own.spam{background:#3a2a0a;color:#fbbf24}
.h-own.done{background:none;color:#6b7280;padding:3px 2px}
.missed-banner{flex-shrink:0;margin:0 0 6px;padding:8px 12px;border-radius:10px;background:#2a1414;color:#fca5a5;font-size:13px;cursor:pointer}
.missed-banner b{color:#fff;font-weight:600}
.missed-banner.on{background:#1e3a5f;color:#bfdbfe}
.hist-main .h-ic{width:30px;height:30px;flex-shrink:0;margin:0;background:none;border:none;border-radius:8px;font-size:15px;color:#ececec;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}
.hist-main .h-ic:active{background:#262626}
.hist-main .h-ic.dim{opacity:.35}
.hist-main .hist-play{color:#34d399;font-size:13px}
.hist-row .who,.contact-row .cname{font-size:15px;font-weight:600}
.hist-row .sub,.contact-row .sub{font-size:12px;color:#999}
.contact-row .cname-text{cursor:text;border-bottom:1px dashed transparent}
.contact-row .cname-text:hover{border-bottom-color:#555}
.contact-row .cname-edit{font:inherit;font-size:15px;font-weight:600;color:#fff;background:#111;border:1px solid #2563eb;border-radius:6px;padding:3px 6px;width:100%;max-width:320px;outline:none}
.contact-row .cname-status{font-size:11px;font-weight:400;color:#34d399;margin-left:6px}
.contact-row .cname-status.err{color:#f87171}
.hist-row .meta{margin-left:auto;font-size:12px;color:#999;text-align:right}
.hist-actions{display:flex;gap:6px;margin:8px 0 2px 30px}
.hist-action{background:#1a1a1a;border:none;color:#ccc;width:30px;height:30px;border-radius:8px;font-size:14px;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.hist-action:active{background:#262626}
#audio-hint{position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:1000;background:#f5a623;color:#1a1100;padding:7px 14px;border-radius:999px;font-size:13px;font-weight:600;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.5);white-space:nowrap}
#audio-hint.hidden{display:none}
.hist-play{background:#1a1a1a;border:none;color:#34d399;width:30px;height:30px;border-radius:50%;font-size:13px;cursor:pointer;margin-left:8px;flex-shrink:0}
.hist-play:active{background:#262626}
.hist-player{margin:6px 0 4px 26px;font-size:12px;color:#999}
.hist-tx-btn{flex-shrink:0;width:46px;height:46px;border:none;border-radius:10px;background:#1a1a1a;color:#ececec;font-size:17px;cursor:pointer}
.hist-tx-btn.on{background:linear-gradient(135deg,#4db8ff,#2563eb)}
.hist-tx-btn .srch-ic{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;vertical-align:middle}
.hist-tabs button.on{background:#2563eb;color:#fff}
.hist-match{margin:0 0 4px 74px;font-size:12.5px;color:#ccc;font-style:italic;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hist-match mark{background:#f7c948;color:#000;border-radius:2px;font-style:normal}
.hist-player audio{width:100%;height:36px}
.hist-transcript{margin-top:6px;max-height:40vh;overflow-y:auto;font-size:13px;line-height:1.45;color:#ccc}
.hist-transcript .tl{padding:2px 0;cursor:pointer}
.hist-transcript .tl .ts{color:#4db8ff;margin-right:6px;font-variant-numeric:tabular-nums}
.hist-transcript .tl .who{font-weight:600;margin-right:4px;color:#f5a623}
.hist-transcript .tl.us .who{color:#34d399}
.hist-transcript .tl.tr{padding-left:14px;color:#999;font-style:italic}
.hist-transcript .tl.hit{background:#3a3210;border-radius:6px}
#cd-pane-transcript .hist-transcript{max-height:none}
.hist-transcript button{background:#2c2c2c;border:none;color:#ececec;border-radius:8px;padding:6px 10px;font-size:12px;cursor:pointer}
.set-note{font-size:12px;color:#9ca3af;margin:6px 0 2px}
.set-note.err{color:#f87171}
.set-google{display:flex;align-items:center;gap:8px;margin:4px 0}
#view-settings,#view-params{max-width:560px;margin:0 auto;width:100%}
#view-params .cp-tabs{margin:0 0 10px;padding:0;position:sticky;top:44px;z-index:6;background:#000}
#view-params .cp-tabs{flex-wrap:wrap;overflow:visible}
#view-params .cp-tab{flex:0 0 auto;font-size:13px;padding:9px 10px}
#view-params .ptable .p-group.tabbed{display:none}
#view-settings .cp-tabs{margin:0 0 12px;padding:0;position:sticky;top:44px;z-index:6;background:#000}
#view-settings .cp-tab{font-size:13px;padding:10px 8px}
.set-foot{position:sticky;bottom:0;background:#000;padding:10px 0 6px;border-top:1px solid #1c1c1c;margin-top:10px}
.set-install{width:100%;padding:11px;border:none;border-radius:10px;background:#2c2c2c;color:#ececec;font-size:14px;cursor:pointer;margin-bottom:10px}
.set-pane > .loc-box:first-child{border-top:0;margin-top:0;padding-top:0}
.set-google .set-note{flex:1;margin:0}
.set-google .acc-mini{width:auto;height:30px;padding:0 10px;font-size:13px}
.contact-row .mini-call{width:38px;height:38px;border-radius:50%;border:none;background:#10b981;color:#fff;font-size:16px;cursor:pointer;flex-shrink:0}
.empty{color:#666;text-align:center;padding:28px 0;font-size:14px}
.day-head{font-size:11px;font-weight:700;letter-spacing:.5px;color:#888;text-transform:uppercase;padding:14px 4px 6px;position:sticky;top:0;z-index:2;background:#000}
.contact-row.selected{background:#262626;border-radius:10px;padding-left:8px;padding-right:8px}
.msg-row{display:flex;align-items:flex-start;gap:12px;padding:12px 4px;border-bottom:1px solid #444}
.msg-row .ic{font-size:18px}
.msg-row .who{font-size:14px;font-weight:600}
.msg-row .subj{font-size:13px;color:#ccc;margin-top:1px}
.msg-row .sub{font-size:12px;color:#999;margin-top:2px}
.msg-row .meta{margin-left:auto;font-size:12px;color:#999;flex-shrink:0}
/* bottom menu */
.bottom-menu{display:flex;border-top:1px solid #222;background:#0a0a0a;padding:6px 0 env(safe-area-inset-bottom);position:relative}
/* "+" on the hang-up button: hang up, then dictate a note for the call */
.fab-plus{position:absolute;left:calc(50% + 20px);top:-50px;width:46px;height:46px;border-radius:50%;border:2px solid #0a0a0a;background:#f5f5f5;color:#111;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;z-index:2;box-shadow:0 2px 10px rgba(0,0,0,.55)}
.fab-plus .ico-note-add{width:30px;height:30px}
/* note page with a + badge: used on the hang-up button and History rows */
.ico-note-add{fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.ico-note-add .pl{fill:#10b981;stroke:none}
.ico-note-add .plx{stroke:#fff;stroke-width:2.2}
.hist-main .h-add{width:38px;height:38px}
.hist-main .h-add .ico-note-add{width:28px;height:28px}
.fab-plus:active{transform:scale(.92)}
.menu-btn{flex:1;background:none;border:none;color:#888;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 0;font-size:10px}
.menu-btn .ico{font-size:20px}
.menu-btn svg.ico{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.menu-btn.active{color:#4db8ff}
/* during a call the bar is Hold, Mute, hang up, Speaker, Menu */
.bottom-menu.in-call .idle-only,.bottom-menu:not(.in-call) .call-only{display:none}
.menu-btn.on{color:#f0a33c}
.menu-btn:disabled{opacity:.35;cursor:default}
.menu-btn .alt,.menu-btn.on .norm{display:none}
.menu-btn.on .alt{display:inline}
.dial-fab .fab svg.ph{width:30px;height:30px;fill:none;stroke:#fff;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;transition:transform .15s}
.dial-fab.in-call .fab svg.ph{transform:rotate(135deg)}
/* big green handset button in the bottom bar: dials a typed number, otherwise opens the keypad; red during a call = hang up */
.dial-fab{flex:1;background:none;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}
.dial-fab .fab{width:64px;height:64px;margin:-26px 0 -4px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:30px;background:linear-gradient(135deg,#34d399,#10b981);box-shadow:0 4px 18px rgba(16,185,129,.45)}
.dial-fab:active .fab{transform:scale(.95)}
.dial-fab.pad .fab{background:#2a2a2a;box-shadow:0 4px 14px rgba(0,0,0,.5);color:#e5e7eb}
.dial-fab.in-call .fab{background:linear-gradient(135deg,#f87171,#ef4444);box-shadow:0 4px 18px rgba(239,68,68,.45)}
.callbar{display:none}
/* settings screen: compact fields */
#view-settings .set-field{margin-bottom:8px}
#view-settings .set-field label{font-size:11px;margin-bottom:3px}
#view-settings .set-field input[type=text],#view-settings .set-field input[type=number],#view-settings .acc-select{padding:8px 10px;font-size:14px;border-radius:8px}
#view-settings textarea{min-height:56px;padding:8px 10px}
#view-settings .switch-row{margin-bottom:8px}
#view-settings .dev-hint{margin-top:8px;font-size:11px}
.set-grid{display:grid;grid-template-columns:1fr 1fr;gap:0 8px}
.set-grid .wide{grid-column:1/-1}
.acc-row{display:flex;gap:6px;margin-bottom:8px}
.acc-row .acc-select{flex:1;min-width:0}
.acc-mini{flex-shrink:0;width:38px;border:none;border-radius:8px;background:#2c2c2c;color:#ececec;font-size:16px;cursor:pointer}
.acc-mini.del{background:#3f1d1d}
.set-actions{display:flex;gap:8px;margin-top:4px}
.set-actions button{flex:1;width:auto;padding:11px;border:none;border-radius:10px;font-size:15px;font-weight:600;cursor:pointer}
.set-cancel{background:#2c2c2c;color:#ececec}
/* menu + settings */
.menu-icon{background:none;border:none;color:#ececec;font-size:22px;cursor:pointer;padding:4px;line-height:1;flex-shrink:0}
.route-sheet{position:fixed;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;z-index:60}
.route-sheet .rs-card{background:#161616;border:1px solid #2c2c2c;border-radius:16px 16px 0 0;padding:14px 14px 20px;width:100%;max-width:420px;display:flex;flex-direction:column;gap:8px}
.route-sheet .rs-title{font-size:13px;color:#aaa;text-align:center;margin-bottom:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.route-sheet button{padding:13px;border:none;border-radius:12px;background:#2c2c2c;color:#ececec;font-size:15px;cursor:pointer;text-align:left}
.route-sheet button.auto{outline:2px solid #10b981}
.route-sheet button.cancel{text-align:center;background:#1a1a1a;color:#aaa}
/* voice note sheet */
#note-sheet .ns-mic{text-align:center;font-size:17px;font-weight:600;padding:16px}
#note-sheet .ns-mic.rec{background:#7f1d1d;color:#fecaca}
#note-sheet .ns-status{font-size:13px;color:#aaa;text-align:center;min-height:17px}
#note-sheet .ns-status.err{color:#fca5a5}
#note-sheet textarea{width:100%;min-height:84px;padding:10px 12px;border:none;border-radius:10px;background:#1f1f1f;color:#fff;font:inherit;font-size:15px;resize:vertical;outline:none}
#note-sheet .ns-fu{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:13px;color:#aaa}
#note-sheet .ns-fu button{padding:7px 11px;border-radius:16px;font-size:13px;text-align:center}
#note-sheet .ns-fu button.on{background:#10b981;color:#04210f;font-weight:600}
#note-sheet .ns-fu input{padding:6px 8px;border:none;border-radius:8px;background:#1f1f1f;color:#fff;font:inherit;font-size:13px;color-scheme:dark}
#note-sheet .set-actions button{text-align:center}
.h-sim{font-size:11px;margin-left:4px;opacity:.8}
.modal{position:fixed;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;z-index:50;padding:20px}
.modal-card{background:#161616;border:1px solid #2c2c2c;border-radius:16px;padding:20px;width:100%;max-width:360px}
.modal-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;font-size:17px;font-weight:700}
.modal-head button{background:none;border:none;color:#999;font-size:18px;cursor:pointer}
.modal.hidden{display:none}
.setup-text{font-size:14.5px;line-height:1.5;color:#ddd;margin:0 0 16px}
.setup-actions{display:flex;flex-direction:column;gap:8px}
.setup-actions a,.setup-actions button{display:block;text-align:center;padding:12px;border-radius:10px;font-size:15px;font-weight:600;text-decoration:none;cursor:pointer;border:1px solid #333;background:none;color:#ececec}
.setup-actions .go{background:#2563eb;border-color:#2563eb;color:#fff}
.set-field{margin-bottom:16px}
.set-field label{display:block;font-size:12px;color:#999;margin-bottom:6px}
.set-field input[type=text],.set-field input[type=number]{width:100%;padding:12px 14px;border:none;border-radius:10px;background:#1a1a1a;color:#fff;font-size:15px;outline:none}
.acc-select{width:100%;padding:12px 14px;border:none;border-radius:10px;background:#1a1a1a;color:#fff;font-size:15px;outline:none;appearance:none;-webkit-appearance:none}
.acc-actions{display:flex;gap:8px;margin-bottom:16px}
.acc-actions button{flex:1;padding:11px;border:none;border-radius:10px;font-size:14px;font-weight:600;cursor:pointer}
.acc-save{background:linear-gradient(135deg,#34d399,#10b981);color:#04210f}
.acc-delete{background:#3f1d1d;color:#fca5a5}
.acc-new{background:#2c2c2c;color:#ececec}
.switch-row{display:flex;align-items:center;justify-content:space-between;padding:4px 0;margin-bottom:16px}
.switch-row span{font-size:15px}
/* Sound outputs (desktop): ringing and call audio on different devices */
.sink-row{display:flex;gap:8px;align-items:center}
.sink-row select{flex:1;min-width:0}
.sink-row button{flex:0 0 auto;padding:11px 12px;border:none;border-radius:10px;background:#2c2c2c;color:#ececec;font-size:14px;cursor:pointer}
.loc-box{border-top:1px solid #333;margin:4px 0 10px;padding-top:8px}
.loc-box .loc-title{font-size:13px;font-weight:600;margin-bottom:6px}
.loc-box .loc-row{display:flex;gap:6px;align-items:center;margin-bottom:6px}
.loc-box select,.loc-box input{flex:1;min-width:0}
.loc-box button{padding:6px 10px;border-radius:6px;border:1px solid #444;background:#2a2a2a;color:inherit;font-size:13px}
.loc-box .loc-status{font-size:12px;color:#999;line-height:1.5}
.loc-box .loc-warn{color:#e0a030}
.blk-list{max-height:180px;overflow-y:auto;margin-bottom:6px}
.blk-row{display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid #222;font-size:13px}
.blk-row .blk-who{flex:1;min-width:0}
.blk-row .blk-sub{display:block;font-size:11px;color:#888;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.switch{position:relative;width:48px;height:28px;flex-shrink:0}
.switch input{opacity:0;width:0;height:0}
.switch .track{position:absolute;inset:0;background:#444;border-radius:28px;cursor:pointer;transition:background .15s}
.switch .track::before{content:"";position:absolute;top:3px;left:3px;width:22px;height:22px;background:#fff;border-radius:50%;transition:transform .15s}
.switch input:checked + .track{background:#4db8ff}
.switch input:checked + .track::before{transform:translateX(20px)}
.save-btn{width:100%;padding:13px;border:none;border-radius:12px;background:linear-gradient(135deg,#4db8ff,#2563eb);color:#fff;font-size:16px;font-weight:600;cursor:pointer}
.dev-hint{font-size:12px;color:#999;margin-top:10px;text-align:center}
/* desktop full-screen */
@media (min-width:900px){
  .app{max-width:1200px}
  .dialpad{max-width:380px;margin:0 auto}
  .detail-card{max-width:760px}
  .compose-card{max-width:720px}
}
/* selection highlight */
.hist-row.selected,.msg-row.selected{background:#262626;border-radius:10px}
/* parameter table */
.p-head{display:flex;align-items:center;gap:8px;padding:2px 0 8px;position:sticky;top:0;z-index:6;background:#000}
.p-filter{width:100%;box-sizing:border-box;padding:9px 12px;border:none;border-radius:10px;background:#1a1a1a;color:#fff;font-size:14px;outline:none;margin-bottom:4px}
.ptable{width:100%;border-collapse:collapse;font-size:13px}
.ptable td{padding:7px 4px;border-bottom:1px solid #1c1c1c;vertical-align:middle}
.ptable tr.hidden{display:none}
.ptable .p-group td{padding:16px 4px 6px;font-size:11px;font-weight:700;letter-spacing:.5px;color:#f0a33c;text-transform:uppercase;border-bottom:1px solid #2c2c2c}
.ptable .p-name{width:46%;line-height:1.25}
.ptable tr.changed .p-name{color:#ffd479}
.p-note{font-size:11px;color:#888;margin-top:2px;line-height:1.3;font-weight:400}
.p-val{width:32%}
.p-select{width:100%;box-sizing:border-box;min-width:64px;padding:7px 4px;border:none;border-radius:8px;background:#1a1a1a;color:#fff;font-size:13px;outline:none}
.p-val input{width:100%;box-sizing:border-box;min-width:64px;padding:7px 8px;border:none;border-radius:8px;background:#1a1a1a;color:#fff;font-size:14px;outline:none}
.p-val input.bad{outline:1px solid #ef4444}
.p-unit{display:block;font-size:10px;color:#888;margin-top:1px}
.p-def{color:#888;font-size:12px;text-align:right;white-space:nowrap}
.p-reset{background:none;border:none;color:#4db8ff;cursor:pointer;font-size:15px;padding:2px 4px}
.p-foot{padding:14px 0 8px;text-align:center}
.p-foot button{width:100%;padding:11px;border:none;border-radius:10px;background:#2c2c2c;color:#ececec;font-size:14px;cursor:pointer;margin-bottom:8px}
/* voicemail */
.vm-sync{font-size:12px;color:#34d399;margin:2px 0 10px}
.vm-sync.pending{color:#f0a33c}
.vm-head{font-size:11px;font-weight:700;letter-spacing:.5px;color:#f0a33c;text-transform:uppercase;padding:14px 0 6px;border-bottom:1px solid #2c2c2c}
.vm-row{display:flex;align-items:center;gap:8px;padding:8px 2px;border-bottom:1px solid #1c1c1c}
.vm-row.active{background:#10241b;border-radius:10px}
.vm-row input[type=radio]{width:18px;height:18px;flex-shrink:0;accent-color:#34d399;margin:0 2px}
.vm-name{flex:1;min-width:0;font-size:14px}
input.vm-name{padding:7px 8px;border:none;border-radius:8px;background:#1a1a1a;color:#fff;outline:none}
.vm-stock{color:#ccc;padding:7px 0}
.vm-dur{font-size:12px;color:#999;flex-shrink:0}
.vm-row .hist-play{margin-left:0}
.vm-del{background:none;border:none;font-size:15px;cursor:pointer;padding:4px;flex-shrink:0;opacity:.8}
.vm-del.armed{background:#3f1d1d;border-radius:8px;opacity:1;font-size:12px;color:#fca5a5}
.vm-add{display:flex;gap:8px;margin-top:12px}
.vm-add button{flex:1;padding:11px;border:none;border-radius:10px;background:#2c2c2c;color:#ececec;font-size:14px;cursor:pointer}
.vm-add button.rec{background:#7f1d1d;color:#fff}
.hist-toolbar{display:flex;gap:6px;padding:6px 0 8px;position:sticky;top:0;z-index:5;background:#000}
.hist-toolbar button{flex:1;padding:10px 2px;border:none;border-radius:10px;background:#2c2c2c;color:#ececec;font-size:13px;cursor:pointer;white-space:nowrap}
.hist-toolbar button:disabled{opacity:.35;cursor:default}
/* 📱 call via / move to my mobile: white outline handset */
.mob-ic{width:26px;height:26px;display:block;flex-shrink:0}
.hist-toolbar .mob-btn{flex:0 0 52px;padding:4px 0;display:flex;align-items:center;justify-content:center}
.hist-toolbar .mob-btn.hidden{display:none}
.hist-toolbar .mob-btn.busy{opacity:.5}
/* second row under the toolbar while a call is selected: voice note / notes / transcript / play */
#hist-call-actions{padding-top:0}
#hist-call-actions.hidden{display:none}
#hist-call-actions button{display:flex;align-items:center;justify-content:center;gap:4px}
#hist-call-actions .ico-note-add{width:20px;height:20px}
#hist-call-actions .hca-play:not(:disabled){color:#34d399}
#ctl-mobile.hidden{display:none}
/* History swipes: either way archives; undo toast */
#history-list{position:relative}
#history-list .hist-row{touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
/* selecting several calls (long-press / Ctrl-click) */
#history-list.bulk .hist-main::before{content:"";flex-shrink:0;width:18px;height:18px;border-radius:50%;border:2px solid #555;box-sizing:border-box}
#history-list.bulk .hist-row.bulk-on{background:#16263d;border-radius:10px}
#history-list.bulk .hist-row.bulk-on .hist-main::before{border-color:#4db8ff;background:#4db8ff;box-shadow:inset 0 0 0 3px #16263d}
.action-bar button:disabled{opacity:.4;cursor:default}
.hist-row.swiping,.hist-row.swipe-back,.hist-row.swipe-go{position:relative;z-index:1;background:#000}
.hist-row.swiping{transition:none}
.hist-row.swipe-go{transition:transform .18s ease-out,opacity .18s ease-out;opacity:0}
.hist-row.swipe-back{transition:transform .15s ease-out}
.hist-swipe-bg{position:absolute;top:0;bottom:0;display:flex;align-items:center;font-size:13px;font-weight:600;padding:0 16px;pointer-events:none}
.vb-toast{position:fixed;left:50%;width:max-content;box-sizing:border-box;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:60;display:flex;align-items:center;gap:14px;max-width:92vw;padding:10px 14px;border-radius:12px;background:#2c2c2c;color:#ececec;font-size:14px;box-shadow:0 6px 24px rgba(0,0,0,.6)}
.vb-toast.hidden{display:none}
/* Reports (📊): dark chart chrome from the dataviz reference palette */
#view-reports{max-width:900px;margin:0 auto;width:100%}
.rp-csv{margin-left:auto;background:#1f1f1f;border:none;color:#c3c2b7;font-size:12px;padding:6px 10px;border-radius:8px;cursor:pointer;flex-shrink:0}
.rp-filters{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:2px 0 8px}
.rp-filters button{flex:0 0 auto;padding:7px 11px;border:none;border-radius:16px;background:#1f1f1f;color:#c3c2b7;font-size:13px;cursor:pointer}
.rp-filters button.on{background:#1e3a5f;color:#f0efec;font-weight:600}
.rp-filters button.on::before{content:"✓ ";font-weight:700}
.rp-custom{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:8px;font-size:13px;color:#898781}
.rp-custom input{padding:7px 8px;border:none;border-radius:8px;background:#1a1a1a;color:#fff;font:inherit;font-size:13px;color-scheme:dark}
.rp-custom button{padding:7px 12px;border:none;border-radius:8px;background:#2563eb;color:#fff;font-size:13px;cursor:pointer}
#view-reports .cp-tabs{margin:0 0 10px;padding:0}
#view-reports .cp-tab{font-size:13px;padding:10px 8px}
#rp-body{transition:opacity .15s}
#rp-body.rp-loading{opacity:.5}
.rp-range{font-size:12px;color:#898781;margin:2px 0 10px}
.rp-hero{margin:4px 0 14px}
.rp-hv{font-size:48px;font-weight:600;line-height:1.05;color:#f0efec}
.rp-hl{font-size:14px;color:#c3c2b7;margin:2px 0 4px}
.rp-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-bottom:14px}
.rp-tile{background:#111;border-radius:12px;padding:10px 12px}
.rp-tl{font-size:12px;color:#c3c2b7}
.rp-tv{font-size:22px;font-weight:600;color:#f0efec;margin:2px 0}
.rp-tn{font-size:11px;color:#898781;margin-top:3px;line-height:1.3}
.rp-delta{display:block;font-size:11px;color:#898781}
.rp-delta.good{color:#0ca30c}
.rp-delta.bad{color:#d03b3b}
.rp-vs{color:#898781}
.rp-h{font-size:13px;color:#c3c2b7;margin:6px 0;font-weight:600}
.rp-note{font-size:12px;color:#898781;margin:0 0 8px}
.rp-foot{font-size:11px;color:#898781;margin:12px 0 4px;line-height:1.4}
.rp-tablewrap{overflow-x:auto;scrollbar-color:#333 transparent}
.rp-nw{white-space:nowrap}
.rp-table{width:100%;border-collapse:collapse;font-size:13px}
.rp-table th{font-weight:600;color:#898781;font-size:11px;text-align:left;padding:6px;border-bottom:1px solid #2c2c2a;white-space:nowrap}
.rp-table td{padding:7px 6px;border-bottom:1px solid #1c1c1b;color:#f0efec;vertical-align:top}
.rp-table .n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.rp-sub{font-size:11px;color:#898781}
.rp-bar,.rp-meter{height:4px;border-radius:2px;background:#1c2a3d;margin-top:4px;min-width:40px}
.rp-bar i,.rp-meter i{display:block;height:100%;border-radius:2px;background:#3987e5}
.rp-seg{display:flex;gap:2px;height:8px;margin:4px 0 6px}
.rp-seg i{border-radius:4px}
.rp-legend{display:flex;flex-wrap:wrap;gap:12px;font-size:12px;color:#c3c2b7;margin:2px 0 6px}
.rp-legend b{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:5px;vertical-align:-1px}
.rp-go{width:100%;padding:11px;border:none;border-radius:10px;background:#2c2c2c;color:#ececec;font-size:14px;margin-top:10px;cursor:pointer}
.rp-card{background:#111;border-radius:12px;padding:12px;margin-bottom:12px}
.rp-ch{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:6px}
.rp-ct{font-size:14px;font-weight:600;color:#f0efec}
.rp-cs{font-size:11px;color:#898781}
.rp-tbtn{background:#1f1f1f;border:none;color:#c3c2b7;font-size:12px;padding:5px 10px;border-radius:8px;cursor:pointer;flex-shrink:0}
.rp-plot{position:relative}
.rp-plot.hidden,.rp-tview.hidden,.rp-legend.hidden{display:none}
.rp-svg{display:block;max-width:100%;height:auto}
.rp-ax{fill:#898781;font-size:10px;font-variant-numeric:tabular-nums}
.rp-val{fill:#c3c2b7;font-size:10px;font-weight:600}
.rp-hit{outline:none}
.rp-tip{position:absolute;z-index:3;background:#262626;border:1px solid rgba(255,255,255,.1);border-radius:8px;padding:7px 9px;font-size:12px;pointer-events:none;min-width:110px;box-shadow:0 6px 18px rgba(0,0,0,.5)}
.rp-tiph{color:#c3c2b7;font-size:11px;margin-bottom:4px;white-space:nowrap}
.rp-tipr{display:flex;align-items:center;gap:6px;white-space:nowrap;line-height:1.6}
.rp-tipr i{width:10px;height:2px;border-radius:1px;flex-shrink:0}
.rp-tipr i.none{background:transparent}
.rp-tipr b{color:#f0efec;font-weight:600}
.rp-tipr span{color:#898781}
.rp-scale{display:flex;align-items:center;gap:2px;font-size:11px;color:#898781;margin-top:6px;flex-wrap:wrap}
.rp-scale b{width:14px;height:8px;border-radius:2px}
.rp-scale span{margin:0 6px}
.vb-toast button{background:none;border:none;color:#4db8ff;font-weight:700;font-size:14px;cursor:pointer;padding:4px;white-space:nowrap;flex-shrink:0}
.hist-toolbar button.green:not(:disabled){background:linear-gradient(135deg,#34d399,#10b981);color:#04210f;font-weight:600}
/* action bar */
.action-bar{position:fixed;left:50%;transform:translateX(-50%);bottom:76px;background:#1a1a1a;border:1px solid #2c2c2c;border-radius:14px;padding:8px;display:flex;gap:8px;z-index:45;box-shadow:0 8px 30px rgba(0,0,0,.6);max-width:94vw}
.action-bar button{background:#2c2c2c;border:none;color:#ececec;padding:10px 16px;border-radius:10px;font-size:14px;cursor:pointer;white-space:nowrap}
.action-bar button.primary{background:linear-gradient(135deg,#4db8ff,#2563eb)}
.action-bar button.green{background:linear-gradient(135deg,#34d399,#10b981);color:#04210f}
.action-bar button.x{background:none;padding:10px;color:#999}
/* full-screen detail + compose modals */
.full-modal{position:fixed;inset:0;background:rgba(5,8,16,.86);z-index:60;display:flex;flex-direction:column;overflow:hidden;padding:16px}
.detail-card{background:#161616;border:1px solid #2c2c2c;border-radius:16px;margin:auto;width:100%;max-width:720px;max-height:92vh;display:flex;flex-direction:column;overflow:hidden}
.detail-head{display:flex;align-items:center;justify-content:space-between;padding:16px 20px;border-bottom:1px solid #2c2c2c;flex-shrink:0}
.detail-head .t{font-size:17px;font-weight:700}
.detail-head button{background:none;border:none;color:#999;font-size:20px;cursor:pointer}
.detail-body{flex:1;overflow-y:auto;padding:18px 20px;line-height:1.55}
.detail-foot{display:flex;gap:10px;padding:14px 20px;border-top:1px solid #2c2c2c;flex-shrink:0;flex-wrap:wrap}
.detail-foot button{flex:1;min-width:110px;padding:12px;border:none;border-radius:12px;font-size:15px;font-weight:600;cursor:pointer;background:#2c2c2c;color:#ececec}
.detail-foot button.primary{background:linear-gradient(135deg,#4db8ff,#2563eb)}
.detail-foot button.green{background:linear-gradient(135deg,#34d399,#10b981);color:#04210f}
.detail-row{display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-bottom:1px solid #222;font-size:14px}
.detail-row .k{color:#999;flex-shrink:0}
.detail-row .v{text-align:right;word-break:break-word}
.msg-body{margin-top:14px;font-size:15px;color:#ececec;white-space:pre-wrap;word-break:break-word}
.msg-html{display:block;width:100%;min-height:200px;margin-top:14px;border:0;border-radius:8px;background:#fff}
.compose-card{background:#161616;border:1px solid #2c2c2c;border-radius:16px;margin:auto;width:100%;max-width:640px;display:flex;flex-direction:column;overflow:hidden;max-height:92vh}
.comp-ai-bar{display:flex;align-items:center;gap:10px;padding:8px 20px 0;font-size:12px;color:#9aa0a6}
.comp-ai-bar b{color:#fbbf24}
.comp-ai-bar.busy{color:#fbbf24}
.comp-ai-bar.err{color:#f87171}
.detail-foot button.ai{background:linear-gradient(135deg,#f59e0b,#d97706);color:#1a1000}
.compose-field{padding:12px 20px;border-bottom:1px solid #222}
.compose-field label{display:block;font-size:11px;color:#999;margin-bottom:4px}
.compose-field input,.compose-field textarea{width:100%;background:none;border:none;color:#fff;font-size:15px;outline:none;resize:none;font-family:inherit}
.compose-field textarea{min-height:220px}
/* colored headings + accents */
.user-name{color:#4db8ff}
.detail-head .t{color:#4db8ff}
.modal-head{color:#4db8ff}
.day-head{color:#f0a33c}
.view h2{color:#f0a33c;border-left:3px solid #f0a33c;padding-left:8px}
#view-contacts h2{color:#4db8ff;border-left-color:#4db8ff}
#view-messages h2{color:#34d399;border-left-color:#34d399}
#view-activities h2{color:#f7c948;border-left-color:#f7c948}
/* activities */
.act-row{display:flex;align-items:center;gap:10px;padding:10px 4px 10px 10px;border-bottom:1px solid #222;border-left:3px solid #10b981;cursor:pointer}
.act-row.overdue{border-left-color:#ef4444}
.act-row.today{border-left-color:#f0a33c}
.act-row .info{flex:1;min-width:0}
.act-row .t{font-size:15px;font-weight:600}
.act-row .sub{font-size:12px;color:#999;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.act-row .due{font-size:12px;color:#10b981}
.act-row.overdue .due{color:#ef4444}
.act-row.today .due{color:#f0a33c}
.act-row .act-done{width:38px;height:38px;border-radius:50%;border:1px solid #333;background:none;color:#ccc;font-size:16px;cursor:pointer;flex-shrink:0}
.act-row .mini-call{width:38px;height:38px;border-radius:50%;border:none;background:#10b981;color:#fff;font-size:16px;cursor:pointer;flex-shrink:0}
.act-row .mini-call:disabled{background:#333;color:#666;cursor:default}
.act-row.event{border-left-color:#4db8ff}
.act-row.event .due{color:#4db8ff}
.act-row .act-meet{width:38px;height:38px;border-radius:50%;border:1px solid #333;display:flex;align-items:center;justify-content:center;text-decoration:none;font-size:16px;flex-shrink:0}
.act-note{font-size:12px;color:#f0a33c;padding:8px 4px}
.menu-btn{position:relative}
.nav-badge{position:absolute;top:2px;left:50%;margin-left:6px;min-width:16px;height:16px;padding:0 4px;border-radius:8px;background:#ef4444;color:#fff;font-size:10px;font-weight:700;line-height:16px;text-align:center}
/* audit log, privacy */
.au-list{margin-top:8px}
.au-row{padding:8px 10px;border-radius:8px;background:#151515;margin-bottom:6px}
.au-top{display:flex;gap:6px;align-items:baseline;flex-wrap:wrap;font-size:13px}
.au-act{font-weight:600}
.au-tgt{color:#4db8ff}
.au-at{margin-left:auto;color:#888;font-size:11px}
.au-sub{color:#999;font-size:12px;margin-top:2px;word-break:break-word}
.pv-check{display:flex;gap:8px;align-items:center;font-size:13px;margin:6px 0}
.loc-box .pv-check input{flex:0 0 auto}
#au-q{padding:8px 10px;border:none;border-radius:8px;background:#1a1a1a;color:#fff;font-size:14px;outline:none}
#view-settings button.danger{background:#7f1d1d;border-color:#b91c1c;color:#fff}
/* contacts source filter */
.ct-filter{display:flex;gap:6px;margin:0 0 10px;overflow-x:auto;scrollbar-width:none}
.ct-filter button{flex:0 0 auto;display:flex;align-items:center;gap:5px;background:#1a1a1a;border:1px solid #2c2c2c;border-radius:16px;color:#bbb;font-size:13px;padding:6px 12px;cursor:pointer}
.ct-filter button.active{background:#4db8ff;border-color:#4db8ff;color:#04121f;font-weight:600}
.ct-filter img,.src-ico{width:16px;height:16px;border-radius:3px;vertical-align:-3px}
.src-tag{font-size:12px;margin-left:6px;opacity:.8}
.msg-row .subj{color:#e6e6e6}
/* favourites star */
.fav-star{flex-shrink:0;background:none;border:none;font-size:24px;line-height:1;cursor:pointer;padding:2px 4px;color:#888;width:38px}
.fav-star.on{color:#f7c948}
/* in-call panel: tabs (Sales/Quotations, Call History, Emails, Notes, Jot) */
.call-panel{margin:8px 16px 0;background:#1a1a1a;border:1px solid #2c2c2c;border-radius:14px;overflow:hidden}
/* The caller's name is in the call banner above, so the panel doesn't repeat it; its head only holds the notes' saved status. */
.cp-head{padding:6px 14px 0;display:flex;align-items:center;gap:8px;min-height:6px}
.cp-caller{display:none}
.cp-tabs{display:flex;border-bottom:1px solid #2c2c2c;padding:0 4px;margin-top:8px;overflow-x:auto;scrollbar-width:none}
.cp-tab{flex:1 0 auto;background:none;border:none;color:#999;font-size:11.5px;font-weight:600;padding:10px 6px;cursor:pointer;border-bottom:2px solid transparent;white-space:nowrap}
.cp-tab.active{color:#4db8ff;border-bottom-color:#4db8ff}
.cp-body{padding:12px 14px;max-height:500px;overflow-y:auto}
.cp-pane textarea{width:100%;min-height:120px;background:#111;border:1px solid #2c2c2c;border-radius:10px;color:#fff;font-size:14px;padding:12px 14px;outline:none;resize:none;font-family:inherit;line-height:1.5}
.cp-pane .tox-tinymce{border-color:#2c2c2c}
.cp-quote-row{display:flex;justify-content:space-between;gap:8px;padding:10px 4px;border-bottom:1px solid #444;font-size:14px}
.cp-quote-row .n{font-weight:600}
.cp-quote-row .n .dt{font-weight:400;color:#999;font-size:12px}
.cp-quote-row .items{color:#ccc;font-size:12.5px;font-family:ui-monospace,Menlo,Consolas,monospace;margin-top:2px}
.cp-quote-row .st{color:#999;font-size:12px}
.cp-quote-row .amt{color:#34d399;font-weight:700;flex-shrink:0}
.dtmf-sent{min-height:34px;text-align:center;font-size:24px;letter-spacing:3px;color:#ececec;font-variant-numeric:tabular-nums;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;direction:rtl}
.dtmf-sent:empty::before{content:"Tap keys to send tones";direction:ltr;font-size:13px;letter-spacing:0;color:#666}
#dtmf-pad{padding:8px 4px 4px;max-width:340px;margin:0 auto}
.cp-hist-row{display:flex;justify-content:space-between;padding:9px 4px;border-bottom:1px solid #222;font-size:13px;color:#ccc}
.jot-toolbar{display:flex;align-items:center;gap:8px;margin-bottom:8px}
.jot-status{font-size:12px;color:#34d399;margin-left:auto;white-space:nowrap}
.save-chip{background:#2c2c2c;border:none;color:#ececec;padding:8px 12px;border-radius:8px;font-size:13px;cursor:pointer;flex-shrink:0}
/* Jot engine: toolbar + scrollable canvas viewport (see createJot()) */
.jt-wrap{display:flex;flex-direction:column;gap:8px}
.jt-toolbar{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.jt-btn{background:#2c2c2c;border:none;color:#ececec;width:34px;height:34px;border-radius:8px;font-size:15px;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;flex-shrink:0}
.jt-btn.ghost{background:none;border:1px solid #333;color:#999}
.jt-btn.jt-mode.active{background:#2563eb;color:#fff}
.jt-btn.armed{background:#2563eb;color:#fff}
.jt-btn svg{width:20px;height:20px;display:block}
.jt-btn.jt-zoom-label{width:auto;padding:0 8px;font-size:12px}
.jt-wordinfo{margin-left:auto;font-size:11px;color:#888;white-space:nowrap;font-variant-numeric:tabular-nums}
.jt-convinfo{font-size:11px;color:#34d399;white-space:nowrap}
.jt-sep{width:1px;align-self:stretch;background:#2c2c2c;margin:2px 4px}
.jt-text{width:100%;border-radius:10px;background:#1e1e1e;border:1px solid #2c2c2c;padding:14px 16px;overflow-y:auto;white-space:pre-wrap;font-size:16px;line-height:1.55;color:#e9ecef;box-sizing:border-box}
.jt-text.hidden,.jt-canvas-wrap.hidden{display:none}
.jt-text-note{color:#999;font-style:italic}
.jt-text-saved{margin-top:8px;font-size:12px;color:#34d399;font-style:normal;min-height:15px}
.jt-text{display:flex;flex-direction:column}
.jt-text-edit{flex:1;width:100%;min-height:120px;background:transparent;border:none;outline:none;resize:none;color:#e9ecef;font:inherit;font-size:16px;line-height:1.55;padding:0}
#jot-canvas .jt-text{height:420px}
.jt-btn.jt-totext{width:auto;padding:0 9px;font-weight:700;font-size:14px}
.jt-canvas-wrap{width:100%;border-radius:10px;background:#1e1e1e;border:1px solid #2c2c2c;overflow:hidden}
.jt-canvas-wrap canvas{display:block;cursor:none}
#jot-canvas .jt-canvas-wrap{height:300px}
/* Notes: the text on top and the handwriting pad under it (Write), or just
   the text (Type); 🎙 Speak adds dictated text in either */
.nb-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0;flex-shrink:0}
/* the pad's tools sit in the bar, only while writing; the editor's
   formatting toolbar shows only while typing */
.nb-bar .jt-toolbar{flex-wrap:nowrap}
.nb-bar .jt-wordinfo{display:none}
.nb-type .nb-bar .jt-toolbar{display:none}
.nb-write .tox .tox-editor-header{display:none}
.nb-bar button{flex:0 0 auto;padding:7px 12px;border:none;border-radius:10px;background:#2c2c2c;color:#ececec;font-size:13px;cursor:pointer}
.nb-bar button.on{background:#2563eb;color:#fff}
.nb-bar button.rec{background:#b91c1c;color:#fff}
.nb-bar .nb-status{font-size:12px;color:#999;margin-left:auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.nb-type .nb-pad{display:none}
.nb-pad{margin-top:8px;flex:0 0 auto!important}
/* handwriting strip under the notes: two white lines and a dotted one,
   read a word or two at a time straight into the text (like Gboard) */
.hw-wrap{display:flex;flex-direction:column}
.hw-box{display:flex;border-radius:12px;background:#1e1e1e;border:1px solid #2c2c2c;overflow:hidden}
.hw-pad{position:relative;flex:1;min-width:0;overflow:hidden;touch-action:none}
.hw-pad canvas{display:block;touch-action:none;cursor:crosshair}
/* keys beside the strip: ⌫ ⌫word / ↶ ⇥ / ✓ ↵ */
.hw-keys{display:grid;grid-template-columns:repeat(2,40px);grid-auto-rows:1fr;gap:3px;padding:3px;border-left:1px solid #2c2c2c}
.hw-keys button{min-width:0;border:none;border-radius:8px;background:#2c2c2c;color:#ececec;font-size:15px;cursor:pointer;white-space:nowrap;padding:0;touch-action:manipulation}
.hw-keys button:active{background:#3a3a3a}
.hw-keys button[data-key="ret"]{background:#1e3a5f}
.hw-keys button[data-key="read"]{background:#14532d}
/* in a call, Notes fills the panel so the strip sits at the bottom */
#view-dial .call-panel:has(#cp-pane-notes.nb-write:not(.hidden)){display:flex;flex-direction:column;margin-bottom:54px}
/* (the margin keeps the keys clear of the hang-up and note buttons that stand up out of the bottom bar) */
#view-dial .call-panel:has(#cp-pane-notes.nb-write:not(.hidden)) .cp-body{flex:1;min-height:0;max-height:none;display:flex;flex-direction:column}
#cp-pane-notes.nb-write:not(.hidden){flex:1;min-height:0;display:flex;flex-direction:column}
#cp-pane-notes.nb-write #jot-canvas{margin-top:auto}
#cd-pane-notes.nb-write #cd-notes-host{flex:1}
.fu-pane.nb-write #fu-notes{flex:1}
#cp-pane-notes.nb-write .tox-tinymce{flex:1 1 auto;min-height:150px;height:auto!important}
#cp-pane-notes.nb-write #call-notes{flex:1 1 auto;min-height:150px}
#cp-pane-notes.nb-type .tox-tinymce{height:340px!important}
/* call detail view: in-screen (not a dialog), Details/Notes/Jot tabs, sized for phones */
.cd-head{display:flex;align-items:center;gap:8px;padding:2px 0 10px}
.cd-back{background:none;border:none;color:#4db8ff;font-size:24px;line-height:1;cursor:pointer;padding:4px 8px;flex-shrink:0}
.cd-back .back-ic{width:28px;height:28px;display:block;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.cd-title{flex:1;min-width:0}
/* notes / transcript of a call fill the screen: no bottom menu */
.bottom-menu.auto-hide{display:none}
/* Follow-up: the Notes way of writing (Write / Type / Speak) for a to-do */
.fu-view{position:fixed;inset:0;z-index:55;background:#0a0a0a;display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top) + 6px) 16px calc(env(safe-area-inset-bottom) + 10px);max-width:430px;margin:0 auto}
.fu-pane{flex:1;min-height:0;display:flex;flex-direction:column}
#fu-notes{flex:0 0 30%;width:100%;padding:12px 14px;border:1px solid #2c2c2c;border-radius:10px;background:#111;color:#ececec;font:inherit;font-size:15px;line-height:1.5;outline:none;resize:none}
.fu-pane.nb-type #fu-notes{flex:1}
#fu-jot-canvas{flex:1;min-height:0}
#fu-jot-canvas .jt-canvas-wrap,#fu-jot-canvas .jt-text{flex:1;min-height:180px;height:auto}
.fu-view .ns-fu{margin-top:8px}
.fu-view .set-actions{margin-top:10px}
.nb-bar button[data-nbm="followup"]{background:#14532d;color:#d1fae5}
.cd-name{font-size:17px;font-weight:700;color:#ececec;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cd-sub{font-size:12px;color:#999}
.cd-callback{background:linear-gradient(135deg,#34d399,#10b981);border:none;color:#04210f;width:40px;height:40px;border-radius:50%;font-size:17px;cursor:pointer;flex-shrink:0}
.cd-callback.hidden{display:none}
.cd-body{padding-top:6px}
/* call detail fills the screen: the open tab (Details / Notes / Transcript / Jot) takes all the height left under the tabs */
#view-call-detail{display:flex;flex-direction:column;height:100%;min-height:0}
#view-call-detail .cd-head,#view-call-detail .cp-tabs,#view-call-detail .cd-footer{flex-shrink:0}
#view-call-detail .cd-body{flex:1;min-height:0;display:flex;flex-direction:column}
#view-call-detail .cp-pane{flex:1;min-height:0;display:flex;flex-direction:column;overflow-y:auto}
#cd-pane-notes{overflow:hidden}
#cd-notes-host{display:flex;flex-direction:column;min-height:120px}
#cd-pane-notes.nb-type #cd-notes-host{flex:1}
#cd-notes-host .tox-tinymce{flex:1;height:auto!important;width:100%!important}
#cd-notes-host textarea{flex:1}
#cd-pane-transcript .hist-transcript{flex:1;min-height:0;overflow-y:auto}
#cd-jot-canvas{flex:1;min-height:0}
#cd-jot-canvas .jt-canvas-wrap,#cd-jot-canvas .jt-text{flex:1;min-height:200px;height:auto}
#view-call-detail .cd-footer{padding:4px 0 0}
.ct-name-edit{width:100%;font:inherit;font-size:16px;font-weight:600;color:#fff;background:#111;border:1px solid #2c2c2c;border-radius:8px;padding:9px 11px;outline:none}
.ct-name-edit:focus{border-color:#2563eb}
.ct-label{display:flex;justify-content:space-between;font-size:12px;color:#999;margin:4px 0 6px}
.ct-addr{white-space:pre-line;text-align:right}
.ct-totals{display:flex;gap:10px;margin:14px 0 6px}
.ct-total{flex:1;background:#1a1a1a;border:1px solid #2c2c2c;border-radius:12px;padding:12px}
.ct-total .k{font-size:12px;color:#999}
.ct-total .v{font-size:19px;font-weight:700;color:#34d399;margin-top:2px}
.ct-total .n{font-size:11px;color:#777}
.cd-footer{padding:16px 0 4px}
.qt-panel{margin:10px 0 0;background:#111;border:1px solid #2c2c2c;border-radius:12px;padding:8px;max-height:200px;overflow-y:auto}
.qt-panel .qt-head{font-size:11px;color:#999;text-transform:uppercase;letter-spacing:.5px;padding:4px 8px 8px}
.qt-row{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:8px;cursor:pointer;font-size:14px}
.qt-row:active,.qt-row:hover{background:#262626}
.qt-row .code{color:#4db8ff;font-weight:700;font-size:13px;min-width:30px}
.qt-row .txt{flex:1;color:#ececec}
/* settings textarea */
.set-field textarea{width:100%;padding:12px 14px;border:none;border-radius:10px;background:#1a1a1a;color:#fff;font-size:14px;outline:none;resize:none;font-family:inherit;line-height:1.5;min-height:110px}
/* TinyMCE dark editors */
.tox-tinymce{border-radius:10px}
.compose-field .tox-tinymce{border:0}
</style>
</head>
<body>
<div class="app">
  <header class="topbar">
    <div class="tb-title"><span class="status-dot warn" id="status-dot" title="Loading…"></span><span class="user-name" id="acc-name-display">Ext 201</span></div>
    <div class="caller-id" id="acc-caller-display">Caller ID: +44 7520 658657</div>
    <div class="reg-status" id="phone-status">Loading…</div>
    <div class="tb-btns">
      <button class="quick-btn tb-plain" onclick="openSettings()" aria-label="Configuration" title="Configuration"><svg class="tb-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/><circle cx="12" cy="12" r="6.8"/></svg></button>
      <button class="quick-btn tb-plain" onclick="openReports()" aria-label="Reports" title="Reports"><svg class="tb-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20.5h16"/><path d="M6.5 20.5v-6"/><path d="M11 20.5V8"/><path d="M15.5 20.5v-9"/><path d="M20 20.5V4"/></svg></button>
      <button class="quick-btn tb-plain" onclick="openParams()" aria-label="Parameters" title="Parameters"><svg class="tb-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/></svg></button>
      <span class="tb-sep"></span>
      <button class="quick-btn" id="qb-vm" onclick="quickToggle('direct')" title="My calls straight to voicemail" aria-label="My calls straight to voicemail"><svg class="tb-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="6.5" cy="12" r="3.5"/><circle cx="17.5" cy="12" r="3.5"/><path d="M6.5 15.5h11"/></svg></button>
      <button class="quick-btn" id="qb-mob" onclick="quickToggle('mobileFirst')" title="Ring my mobile straight away" aria-label="Ring my mobile straight away"><svg class="tb-ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="2" width="11" height="20" rx="2.5"/><path d="M10.5 18.6h3"/></svg></button>
      <button class="install-btn hidden" id="install-btn" onclick="installApp()"><svg class="tb-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5v11"/><path d="M7.5 10l4.5 4.5 4.5-4.5"/><path d="M4.5 16.5v2a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-2"/></svg>Install</button>
    </div>
  </header>

  <div class="install-tip hidden" id="install-tip">
    Tap <strong>Share</strong> then <strong>Add to Home Screen</strong> to install.
    <button onclick="dismissInstallTip()" aria-label="Dismiss">✕</button>
  </div>

  <div class="install-tip hidden" id="update-tip">
    <span id="update-text"></span>
    <button onclick="dismissAppUpdate()" aria-label="Dismiss">✕</button>
  </div>

  <div class="meet-bar hidden" id="meet-bar"><span class="dot"></span><span id="meet-text"></span><button id="meet-pause" onclick="meetPause()">⏸ Pause</button><button class="stop" onclick="meetStop()">⏹ Stop</button></div>
  <div class="route-strip vm hidden" id="pbx-strip" role="alert"><span id="pbx-text"></span></div>
  <div class="route-strip hidden" id="route-strip"><span id="route-text"></span><button id="route-off">Turn off</button></div>

  <div class="call-banner hidden" id="call-banner">
    <div class="info">
      <div class="remote" id="banner-remote"></div>
      <div class="state" id="banner-state"></div>
    </div>
    <button class="keypad hidden" id="banner-keypad" onclick="toggleInCallKeypad()" aria-label="Keypad">⌨️</button>
    <button class="answer hidden" id="banner-answer" onclick="answerCall()">📞</button>
    <button class="end" onclick="hangup()">📴</button>
  </div>
  <!-- Incoming call, at the top of the main page in place of the call banner:
       who, their last call and quote, then answer / voicemail / transfer -->
  <div class="ring-pop hidden" id="ring-pop" role="region" aria-label="Incoming call">
    <div class="rg-card">
      <div class="rg-label">Incoming call</div>
      <div class="rg-name" id="rg-name"></div>
      <div class="rg-num" id="rg-num"></div>
      <div class="rg-info"><div class="k">Last call</div><div id="rg-last">…</div></div>
      <div class="rg-info"><div class="k">Last quote</div><div id="rg-quote">…</div></div>
      <div class="rg-btns">
        <button class="rg-answer" onclick="answerCall()"><svg class="rg-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.2 3.5h3.3l1.6 4.4-2.1 1.5a11.5 11.5 0 0 0 6.6 6.6l1.5-2.1 4.4 1.6v3.3a2 2 0 0 1-2.1 2A16.9 16.9 0 0 1 3.2 5.6a2 2 0 0 1 2-2.1z"/></svg>Answer</button>
        <button class="rg-hang" onclick="hangup()"><svg class="rg-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="6.5" cy="12" r="3.5"/><circle cx="17.5" cy="12" r="3.5"/><path d="M6.5 15.5h11"/></svg>Hang up<small>to voicemail</small></button>
      </div>
      <button class="rg-xfer" id="rg-xfer-btn" onclick="toggleRingExts()"><svg class="rg-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h14"/><path d="M13.5 7l5 5-5 5"/><path d="M20.5 5v14"/></svg>Transfer to extension</button>
      <div class="rg-exts hidden" id="rg-exts"></div>
    </div>
  </div>
  <!-- Setup link from the onboarding email (checkSetupLink) -->
  <div class="modal hidden" id="setup-modal" role="dialog" aria-label="Set up">
    <div class="modal-card">
      <div class="modal-head"><span id="setup-title">Set up Call Vault</span><button onclick="closeSetupModal()" aria-label="Close">✕</button></div>
      <p class="setup-text" id="setup-text"></p>
      <div class="setup-actions" id="setup-actions"></div>
    </div>
  </div>
  <div class="call-ctl hidden" id="call-ctl">
    <button id="ctl-xfer" onclick="openTransfer()"><svg class="ctl-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h14"/><path d="M13.5 7l5 5-5 5"/><path d="M20.5 5v14"/></svg>Transfer</button>
    <button id="ctl-add" onclick="openAddCall()" title="Add someone: call them, then Merge into a conference"><svg class="ctl-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8"/><path d="M18.2 14.4c2 .8 3.3 2.8 3.3 5.6"/></svg>Conference</button>
    <button id="ctl-park" onclick="parkCall()"><svg class="ctl-ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M9.5 17V7.5h3.3a2.8 2.8 0 0 1 0 5.6H9.5"/></svg>Park</button>
    <button id="ctl-mobile" onclick="moveToMobile()" title="Move this call to my mobile"><svg class="ctl-ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="2" width="11" height="20" rx="2.5"/><path d="M10.5 18.6h3"/></svg>Mobile</button>
  </div>
  <div class="xfer hidden" id="xfer-panel">
    <div class="row"><input id="xfer-input" type="text" placeholder="Extension, number or name" autocomplete="off" autocapitalize="off"><button class="x" onclick="closeTransfer()" aria-label="Close">✕</button></div>
    <div class="xfer-tabs" id="xfer-tabs">
      <button data-src="ext" onclick="setTransferSource('ext')">Extensions</button>
      <button data-src="fav" onclick="setTransferSource('fav')">★ Favourites</button>
      <button data-src="recent" onclick="setTransferSource('recent')">Recent</button>
      <button data-src="contacts" onclick="setTransferSource('contacts')">Contacts</button>
    </div>
    <div class="xfer-list" id="xfer-list"></div>
    <div class="row"><button class="go" id="xfer-now" onclick="blindTransfer()">Transfer now</button><button id="xfer-talk" onclick="consultTransfer()">Talk first</button></div>
  </div>
  <div class="consult-bar hidden" id="consult-bar">
    <span id="consult-state"></span>
    <button class="go" id="consult-merge" onclick="mergeCall()">👥 Merge</button>
    <button class="go" id="consult-xfer" onclick="completeTransfer()">✓ Transfer</button>
    <button onclick="cancelConsult()">✕ Back</button>
  </div>
  <div class="parked-strip hidden" id="parked-strip"></div>

  <div class="views">
    <!-- DIAL VIEW -->
    <div class="view" id="view-dial">
      <div class="hist-toolbar hist-tabs" id="hist-toolbar">
        <button data-src="calls" class="on" onclick="setHistTab('calls')">📞 Calls</button>
        <button data-src="transcripts" onclick="setHistTab('transcripts')">💬 Transcripts</button>
        <button data-src="emails" onclick="setHistTab('emails')">✉️ Emails</button>
      </div>
      <div class="hist-toolbar hidden" id="hist-call-actions">
        <button data-action="email" onclick="histAction('email')" title="Email">✉️ Email</button>
        <button data-action="details" onclick="histAction('details')" title="Details">📄 Details</button>
        <button data-action="contact" onclick="histAction('contact')" title="Contact">👤 Contact</button>
        <button data-action="notes" onclick="histCallAction('notes')" title="Notes">📝 Notes</button>
        <button data-action="transcript" onclick="histCallAction('transcript')" title="Transcript">💬</button>
        <button data-action="block" onclick="histAction('block')" title="Block this number: its calls are rejected">🚫</button>
      </div>
      <div class="missed-banner hidden" id="missed-banner" onclick="toggleMissedOnly()"></div>
      <div class="dial-scroll" id="history-list"><div class="empty">Loading…</div></div>
      <div class="dial-scroll suggestions hidden" id="dial-suggestions"></div>
      <div class="dial-scroll hidden" id="hist-emails"></div>
      <div class="call-panel hidden" id="call-panel">
        <div class="cp-head">
          <div class="cp-caller" id="cp-caller-name">Unknown caller</div>
          <span class="jot-status" id="cp-save-status"></span>
        </div>
        <div class="cp-tabs">
          <button class="cp-tab" data-tab="sales" onclick="switchCallTab('sales')">Sales / Quotations</button>
          <button class="cp-tab" data-tab="history" onclick="switchCallTab('history')">Call History</button>
          <button class="cp-tab" data-tab="emails" onclick="switchCallTab('emails')">Emails</button>
          <button class="cp-tab active" data-tab="notes" onclick="switchCallTab('notes')">Notes</button>
          <button class="cp-tab hidden" data-tab="keypad" id="cp-tab-keypad" onclick="switchCallTab('keypad')">Keypad</button>
        </div>
        <div class="cp-body">
          <div class="cp-pane hidden" id="cp-pane-sales"><div class="empty">—</div></div>
          <div class="cp-pane hidden" id="cp-pane-history"><div class="empty">—</div></div>
          <div class="cp-pane hidden" id="cp-pane-emails"><div class="empty">—</div></div>
          <div class="cp-pane nb-write" id="cp-pane-notes">
            <div class="nb-bar" data-nb="call"><button data-nbm="write" title="Write by hand: words go into the notes after a short pause">🖊 Write</button><button data-nbm="type" title="Type into the notes">⌨ Type</button><button data-nbm="speak" title="Speak: what you say is added to the notes">🎙 Speak</button><button data-nbm="followup" title="Follow-up: a to-do for this call, written like a note">📅 Follow-up</button><span class="nb-status" id="jot-status"></span></div>
            <textarea id="call-notes" placeholder="Call notes… (press # for quick text)" autocomplete="off"></textarea>
            <div class="qt-panel hidden" id="qt-panel">
              <div class="qt-head">Quick text — tap to insert</div>
              <div id="qt-list"></div>
            </div>
            <div class="nb-pad" id="jot-canvas"></div>
          </div>
          <div class="cp-pane hidden" id="cp-pane-keypad">
            <div class="dtmf-sent" id="dtmf-sent"></div>
            <div class="dialpad" id="dtmf-pad">
              <button class="key" data-d="1"><span class="digit">1</span><span class="letters"></span></button>
              <button class="key" data-d="2"><span class="digit">2</span><span class="letters">ABC</span></button>
              <button class="key" data-d="3"><span class="digit">3</span><span class="letters">DEF</span></button>
              <button class="key" data-d="4"><span class="digit">4</span><span class="letters">GHI</span></button>
              <button class="key" data-d="5"><span class="digit">5</span><span class="letters">JKL</span></button>
              <button class="key" data-d="6"><span class="digit">6</span><span class="letters">MNO</span></button>
              <button class="key" data-d="7"><span class="digit">7</span><span class="letters">PQRS</span></button>
              <button class="key" data-d="8"><span class="digit">8</span><span class="letters">TUV</span></button>
              <button class="key" data-d="9"><span class="digit">9</span><span class="letters">WXYZ</span></button>
              <button class="key" data-d="*"><span class="digit">*</span><span class="letters"></span></button>
              <button class="key" data-d="0"><span class="digit">0</span><span class="letters"></span></button>
              <button class="key" data-d="#"><span class="digit">#</span><span class="letters"></span></button>
            </div>
          </div>
        </div>
      </div>
      <div class="dial-bottom" id="dial-bottom">
        <div class="entry" id="dial-entry">
          <input id="dial-input" type="text" placeholder="Number or name (T9)" autocomplete="off" autocapitalize="off">
          <button class="backspace" id="dial-back" title="Backspace" aria-label="Backspace">⌫</button>
          <button class="backspace" id="dial-bksp" title="Clear all" aria-label="Clear all">✕</button>
          <button class="hist-tx-btn" id="hist-search-btn" onclick="histSearch()" title="Search" aria-label="Search"><svg class="srch-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg></button>
        </div>
        <div class="dialpad" id="dialpad">
          <button class="key" data-d="1"><span class="digit">1</span><span class="letters"></span></button>
          <button class="key" data-d="2"><span class="digit">2</span><span class="letters">ABC</span></button>
          <button class="key" data-d="3"><span class="digit">3</span><span class="letters">DEF</span></button>
          <button class="key" data-d="4"><span class="digit">4</span><span class="letters">GHI</span></button>
          <button class="key" data-d="5"><span class="digit">5</span><span class="letters">JKL</span></button>
          <button class="key" data-d="6"><span class="digit">6</span><span class="letters">MNO</span></button>
          <button class="key" data-d="7"><span class="digit">7</span><span class="letters">PQRS</span></button>
          <button class="key" data-d="8"><span class="digit">8</span><span class="letters">TUV</span></button>
          <button class="key" data-d="9"><span class="digit">9</span><span class="letters">WXYZ</span></button>
          <button class="key" data-d="*"><span class="digit">*</span><span class="letters"></span></button>
          <button class="key" data-d="0"><span class="digit">0</span><span class="letters">+</span></button>
          <button class="key" data-d="#"><span class="digit">#</span><span class="letters"></span></button>
        </div>
        <div class="callbar" id="dial-callbar">
          <button class="call-btn" id="btn-call" onclick="dialAction()">📞</button>
          <button class="call-btn hangup hidden" id="btn-end" onclick="hangup()">📴</button>
        </div>
      </div>
    </div>

    <!-- REPORTS VIEW (📊): date range, then a tab per report -->
    <div class="view hidden" id="view-reports">
      <div class="p-head">
        <button class="cd-back" onclick="closeReports()" aria-label="Back"><svg class="back-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4.5L7.5 12l7.5 7.5"/></svg></button>
        <div class="cd-title"><strong>Reports</strong></div>
        <span class="jot-status" id="rp-status"></span>
        <button class="rp-csv" onclick="reportsCsv()" title="Download these figures as a spreadsheet (CSV)">⬇ CSV</button>
      </div>
      <div class="rp-filters" id="rp-ranges">
        <button data-r="today" onclick="setReportRange('today')">Today</button>
        <button data-r="7" onclick="setReportRange('7')">7 days</button>
        <button data-r="30" class="on" onclick="setReportRange('30')">30 days</button>
        <button data-r="90" onclick="setReportRange('90')">90 days</button>
        <button data-r="month" onclick="setReportRange('month')">This month</button>
        <button data-r="lastmonth" onclick="setReportRange('lastmonth')">Last month</button>
        <button data-r="custom" onclick="setReportRange('custom')">Custom…</button>
      </div>
      <div class="rp-custom hidden" id="rp-custom">
        <input type="date" id="rp-from" aria-label="From"> to <input type="date" id="rp-to" aria-label="To">
        <button onclick="loadReports()">Show</button>
      </div>
      <div class="cp-tabs" id="rp-tabs" role="tablist">
        <button class="cp-tab active" data-tab="overview" onclick="setReportTab('overview')">Overview</button>
        <button class="cp-tab" data-tab="graphs" onclick="setReportTab('graphs')">Graphs</button>
        <button class="cp-tab" data-tab="people" onclick="setReportTab('people')">People</button>
        <button class="cp-tab" data-tab="numbers" onclick="setReportTab('numbers')">Numbers</button>
        <button class="cp-tab" data-tab="missed" onclick="setReportTab('missed')">Missed calls</button>
      </div>
      <div id="rp-body"></div>
    </div>

    <!-- PARAMETERS VIEW: per-device tunables, a tab per group -->
    <div class="view hidden" id="view-params">
      <div class="p-head">
        <button class="cd-back" onclick="closeParams()" aria-label="Back"><svg class="back-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4.5L7.5 12l7.5 7.5"/></svg></button>
        <div class="cd-title"><strong>Parameters</strong></div>
        <span class="jot-status" id="params-status"></span>
      </div>
      <div class="cp-tabs" id="params-tabs" role="tablist"></div>
      <input class="p-filter" id="params-filter" type="text" placeholder="Search all parameters" autocomplete="off" autocapitalize="off">
      <table class="ptable" id="params-table"></table>
      <div class="p-foot">
        <button id="params-reset-all" onclick="resetAllParams()">Reset all to defaults</button>
        <div class="p-note">Saved automatically, on this device only. Jot values apply to Jot pages opened afterwards.</div>
      </div>
    </div>

    <!-- SETTINGS VIEW (the ☰ menu): one screen, a tab per section -->
    <div class="view hidden" id="view-settings">
      <div class="p-head">
        <button class="cd-back" onclick="cancelSettings()" aria-label="Back"><svg class="back-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4.5L7.5 12l7.5 7.5"/></svg></button>
        <div class="cd-title"><strong>Configuration</strong></div>
        <span class="jot-status" id="vm-status"></span>
      </div>
      <div class="cp-tabs" id="set-tabs" role="tablist">
        <button class="cp-tab" data-tab="account" onclick="setSettingsTab('account')">Account</button>
        <button class="cp-tab" data-tab="calls" onclick="setSettingsTab('calls')">Calls</button>
        <button class="cp-tab" data-tab="voicemail" onclick="setSettingsTab('voicemail')">Voicemail</button>
        <button class="cp-tab" data-tab="blocked" onclick="setSettingsTab('blocked')">Blocked</button>
        <button class="cp-tab" data-tab="limits" onclick="setSettingsTab('limits')">Limits</button>
        <button class="cp-tab" data-tab="retention" onclick="setSettingsTab('retention')">Retention</button>
        <button class="cp-tab hidden admin-only" data-tab="privacy" onclick="setSettingsTab('privacy')">Privacy</button>
        <button class="cp-tab hidden admin-only" data-tab="audit" onclick="setSettingsTab('audit')">Audit</button>
        <button class="cp-tab" data-tab="device" onclick="setSettingsTab('device')">Device</button>
        <button class="cp-tab" data-tab="text" onclick="setSettingsTab('text')">Quick text</button>
      </div>
      <div class="set-body">
    <div class="set-pane" data-pane="account">
    <button class="set-install hidden" id="menu-install-btn" onclick="menuInstallApp()">⬇ Install App</button>

    <div class="acc-row">
      <select id="set-account" class="acc-select" onchange="onAccountSelect()"></select>
      <button class="acc-mini" onclick="newAccount()" title="New account" aria-label="New account">＋</button>
      <button class="acc-mini del" onclick="deleteAccount()" title="Delete account" aria-label="Delete account">🗑</button>
    </div>
    <div class="hidden" id="push-state" style="font-size:12px;color:#9ca3af;margin:6px 0 2px"></div>
    <div id="session-state" class="set-note">Not signed in</div>
    <div class="set-google"><span id="google-state" class="set-note">Google: …</span><button class="acc-mini" id="google-connect" onclick="connectGoogle()">Connect</button><button class="acc-mini del hidden" id="google-disconnect" onclick="disconnectGoogle()" title="Disconnect Google">✕</button></div>

    <div id="account-editor" class="hidden">
      <div class="set-grid">
        <div class="set-field"><label>Name</label><input id="acc-name" type="text" placeholder="Asterisk (WebPhone 201)" autocomplete="off"></div>
        <div class="set-field"><label>Caller ID</label><input id="acc-callerid" type="text" placeholder="+44 7520 658657" autocomplete="off"></div>
        <div class="set-field"><label>Username</label><input id="acc-username" type="text" placeholder="201" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
        <div class="set-field"><label>Password</label><input id="acc-password" type="text" placeholder="SIP password from Odoo" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
        <div class="set-field wide"><label>Proxy / Server</label><input id="acc-server" type="text" placeholder="wss://host/ws" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
        <div class="set-field"><label>Transport</label>
          <select id="acc-transport" class="acc-select">
            <option value="wss">WSS (secure WebSocket)</option>
            <option value="ws">WS (WebSocket)</option>
            <option value="udp">UDP</option>
            <option value="tcp">TCP</option>
            <option value="tls">TLS</option>
          </select>
        </div>
        <div class="set-field"><label>Domain</label><input id="acc-domain" type="text" placeholder="64.176.184.11" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
      </div>
    </div>

    <div class="switch-row">
      <span>Dev Mode</span>
      <label class="switch"><input type="checkbox" id="set-dev"><span class="track"></span></label>
    </div>

    </div>

    <div class="set-pane" data-pane="device">
    <div class="loc-box hidden" id="loc-box">
      <div class="loc-title">📍 Location tracking</div>
      <div id="loc-signed-out">
        <div class="loc-row">
          <select id="loc-employee" class="acc-select"></select>
          <input id="loc-pin" type="password" inputmode="numeric" placeholder="PIN" autocomplete="off">
          <button onclick="staffSignIn()">Sign in</button>
        </div>
      </div>
      <div id="loc-signed-in" class="hidden">
        <div class="loc-row"><span id="loc-name" style="flex:1"></span><button onclick="staffSignOut()">Sign out</button></div>
        <div class="loc-row">
          <button onclick="staffFixPermissions()">Location: always</button>
          <button onclick="staffBattery()">Battery</button>
          <button onclick="staffAutostart()">Autostart</button>
        </div>
      </div>
      <div class="loc-status" id="loc-status"></div>
    </div>

    <div id="sink-box" class="hidden">
      <div class="set-field">
        <label>Ringing plays on</label>
        <div class="sink-row"><select id="set-ring-sink" class="acc-select" onchange="setSink('ring', this.value)"></select><button onclick="testSink('ring')" title="Play a ring on this output">🔔 Test</button></div>
      </div>
      <div class="set-field">
        <label>Call audio plays on</label>
        <div class="sink-row"><select id="set-call-sink" class="acc-select" onchange="setSink('call', this.value)"></select><button onclick="testSink('call')" title="Play a tone on this output">🔊 Test</button></div>
      </div>
    </div>

    </div>

    <div class="set-pane" data-pane="blocked">
    <div class="loc-box" id="blk-box">
      <div class="loc-title">🚫 Blocked numbers</div>
      <div class="set-note" style="margin:0 0 6px">Calls from these numbers are rejected before any phone rings, and never reach History or Odoo.</div>
      <div class="blk-list" id="blk-list"><div class="set-note">Loading…</div></div>
      <div class="loc-row">
        <input id="blk-number" type="tel" placeholder="Number to block" autocomplete="off">
        <input id="blk-label" type="text" placeholder="Why (optional)" autocomplete="off">
        <button onclick="addBlockedFromSettings()">Block</button>
      </div>
      <div class="switch-row" style="margin-bottom:4px">
        <span style="font-size:13px">Block withheld numbers <span id="blk-withheld-hits" class="set-note"></span></span>
        <label class="switch"><input type="checkbox" id="blk-withheld" onchange="setBlockWithheld(this.checked)"><span class="track"></span></label>
      </div>
    </div>

    </div>

    <div class="set-pane" data-pane="limits">
    <div class="loc-box" id="lim-box">
      <div class="loc-title">📵 Outgoing call limits</div>
      <div class="set-note" style="margin:0 0 6px">The PBX refuses an outgoing call ("all circuits are busy") once one of these is reached. They cover everything that goes out through the trunk: calls from extensions, 📱 calls via a mobile, forwards, mobile legs of ring groups and queues, and website callbacks. They cap what a stolen password could cost.</div>
      <div class="set-field"><label>Calls at once, all together</label><input id="lim-atOnce" type="number" min="1" step="1"></div>
      <div class="set-field"><label>Calls at once from one extension</label><input id="lim-perExt" type="number" min="1" step="1"></div>
      <div class="set-field"><label>Calls one extension can start in an hour</label><input id="lim-extHour" type="number" min="1" step="1"></div>
      <div class="set-field"><label>Calls the PBX can start in an hour, all together</label><input id="lim-allHour" type="number" min="1" step="1"></div>
      <div class="loc-row"><button onclick="saveCallLimits()">Save limits</button><span class="set-note" id="lim-status"></span></div>
      <div class="set-note" id="lim-hits"></div>
    </div>
    <div class="loc-box" id="desk-box">
      <div class="loc-title">☎️ Desk phone networks</div>
      <div class="set-note" style="margin:0 0 6px">Extensions set to a desk phone or SIP app in Odoo connect straight to the PBX, so the PBX only accepts them from these networks: the office's public IP address, or a range such as 81.2.3.0/24, one per line. Leave it empty and no desk phone can connect. Browser and app extensions aren't affected: they always come in through the website.</div>
      <textarea id="desk-nets" rows="3" placeholder="81.2.3.4" style="width:100%;box-sizing:border-box;font-family:monospace"></textarea>
      <div class="loc-row"><button onclick="saveCallLimits()">Save networks</button><span class="set-note" id="desk-status"></span></div>
      <div class="set-note">Admins get an email and a phone notification when an extension dials an international or premium-rate number, a call is refused at the limits, a password is guessed repeatedly, or someone dials 999.</div>
    </div>
    </div>

    <div class="set-pane" data-pane="retention">
    <div class="loc-box" id="ret-box">
      <div class="loc-title">🗑️ How long calls are kept</div>
      <div class="set-note" style="margin:0 0 6px">In days, counted from the call. 0 keeps them for ever. Calls marked ⭐ Important (on the call's Details tab) are never removed. Copies already sent to Odoo are not affected. The clean-up runs every hour.</div>
      <div class="set-field"><label>Delete recordings and voicemail messages after</label><input id="ret-recordingsDays" type="number" min="0" step="1"></div>
      <div class="set-field"><label>Delete transcripts after</label><input id="ret-transcriptsDays" type="number" min="0" step="1"></div>
      <div class="set-field"><label>Delete the whole call (History, notes, summary, recording, transcript) after</label><input id="ret-callsDays" type="number" min="0" step="1"></div>
      <div class="loc-row"><button id="ret-save" onclick="saveRetention(false)">Save</button><button id="ret-confirm" class="hidden" onclick="saveRetention(true)">Confirm</button></div>
      <div class="set-note hidden" id="ret-admin-note">Only Odoo administrators can change these.</div>
      <div class="set-note" id="ret-status"></div>
      <div class="set-note" id="ret-last"></div>
    </div>
    </div>

    <div class="set-pane" data-pane="privacy">
    <div class="loc-box">
      <div class="loc-title">🔐 A caller's data (UK GDPR requests)</div>
      <div class="set-note" style="margin:0 0 6px">For a request to see, or to delete, what we hold about someone. Enter their phone number; it matches every way it's written (07…, +44 7…, 447…).</div>
      <div class="set-field"><label>Phone number</label><input id="pv-number" type="text" inputmode="tel" placeholder="07700 900123" autocomplete="off"></div>
      <div class="loc-row"><button onclick="privacyExport()">⬇ Export their data</button><button onclick="privacyCheck()">🗑 Erase…</button></div>
      <div class="set-note" id="pv-status"></div>
      <div class="hidden" id="pv-erase">
        <div class="set-note" id="pv-summary"></div>
        <label class="pv-check"><input type="checkbox" id="pv-important" onchange="privacyCheck()"> Also erase calls marked ⭐ Important</label>
        <div class="set-field"><label>Type the number again to confirm</label><input id="pv-confirm" type="text" inputmode="tel" autocomplete="off"></div>
        <div class="loc-row"><button class="danger" onclick="privacyErase()">Erase for good</button><button onclick="privacyCancel()">Cancel</button></div>
      </div>
      <div class="set-note" style="margin-top:8px">Erasing removes their calls from History (notes, summaries, transcripts), the recordings on the phone system (within a few hours), the call copies in Odoo, website callback requests and spam marks. It does not touch the Odoo contact, their quotes or invoices, emails in Gmail, or a block on their number: deal with those yourself if the request covers them. Everything here goes in the Audit log.</div>
    </div>
    </div>

    <div class="set-pane" data-pane="audit">
    <div class="loc-box">
      <div class="loc-title">📜 Audit log</div>
      <div class="set-note" style="margin:0 0 6px">Who listened to recordings, signed in, changed retention, limits or blocked numbers, exported or erased someone's data, and every 999 call. Kept for <span id="au-days">2 years</span>.</div>
      <div class="loc-row">
        <select id="au-action" class="acc-select" onchange="loadAudit(false)">
          <option value="">Everything</option>
          <option value="recording.">Recordings</option>
          <option value="auth.">Sign-ins</option>
          <option value="privacy.">Data requests</option>
          <option value="retention.">Retention</option>
          <option value="limits.">Call limits</option>
          <option value="block.">Blocked numbers</option>
          <option value="call.emergency">999 calls</option>
          <option value="call.">Flagged calls</option>
          <option value="alert.">Alerts sent</option>
        </select>
        <input id="au-q" type="text" placeholder="Search name, number, IP" autocomplete="off" style="flex:1;min-width:0">
      </div>
      <div id="au-list" class="au-list"><div class="empty">Loading…</div></div>
      <div class="loc-row"><button id="au-more" class="hidden" onclick="loadAudit(true)">More</button></div>
    </div>
    </div>

    <div class="set-pane" data-pane="calls">
    <div class="set-field">
      <label>My mobile — during a call, Mobile moves the caller here; otherwise the mobile button rings it, then calls the number</label>
      <input id="set-mobile" type="tel" placeholder="+66…" autocomplete="off">
    </div>

    <div class="switch-row hidden" id="sim-auto-row">
      <span>Phone contacts call from the SIM</span>
      <label class="switch"><input type="checkbox" id="set-sim-auto" onchange="setSimAuto(this.checked)"><span class="track"></span></label>
    </div>
    </div>

    <div class="set-pane" data-pane="text">
    <div class="set-field">
      <label>Quick Text — one per line: #nn **text** (e.g. #1 **Order received**)</label>
      <textarea id="set-quicktext" placeholder="#1 **Order received**&#10;#2 **Call back later**"></textarea>
    </div>

    </div>


    <div class="set-pane" data-pane="voicemail">
      <div class="vm-sync" id="vm-sync"></div>
      <div class="switch-row">
        <span>My calls straight to voicemail<div class="p-note">Your extensions and mobile don't ring; callers for you hear the greeting. Others' phones still ring.</div></span>
        <label class="switch"><input type="checkbox" id="vm-direct" onchange="setVmDirect(this.checked)"><span class="track"></span></label>
      </div>
      <div class="switch-row">
        <span>Ring my mobile straight away<div class="p-note">Off: your mobile joins after the delay set on your user in Odoo, so the app and desk phones get first go. On: it rings with them.</div></span>
        <label class="switch"><input type="checkbox" id="vm-mobile-first" onchange="setMobileFirst(this.checked)"><span class="track"></span></label>
      </div>
      <div class="vm-head">Greeting</div>
      <div id="vm-list"><div class="empty">Loading…</div></div>
      <div class="vm-add">
        <button id="vm-rec-btn" onclick="toggleVmRecording()">🎙 Record</button>
        <button onclick="document.getElementById('vm-file').click()">⬆ Upload audio</button>
      </div>
      <input type="file" id="vm-file" accept="audio/*" class="hidden">
      <div class="p-foot"><div class="p-note">Calls nobody answers within 45s, or that hit busy phones, go to voicemail. Messages appear in History with ▶ and a transcript.</div></div>
    </div>

      </div>
      <div class="set-foot" id="set-foot">
        <div class="set-actions">
      <button class="set-cancel" onclick="cancelSettings()">Cancel</button>
      <button class="save-btn" onclick="applyAndReconnect()">Save</button>
    </div>
    <div class="dev-hint">Save reconnects with these settings. Dev Mode skips the server connection.</div>
      </div>
    </div>

    <!-- CALL DETAIL VIEW (drill-down from History — in-screen, not a dialog) -->
    <div class="view hidden" id="view-call-detail">
      <div class="cd-head">
        <button class="cd-back" onclick="closeCallDetailView()" aria-label="Back"><svg class="back-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4.5L7.5 12l7.5 7.5"/></svg></button>
        <div class="cd-title">
          <div class="cd-name" id="cd-caller-name">Call</div>
          <div class="cd-sub" id="cd-caller-sub"></div>
        </div>
        <button class="cd-callback hidden" id="cd-callback-btn" onclick="dialBackSelected()">📞</button>
      </div>
      <div class="cp-tabs">
        <button class="cp-tab" data-tab="details" onclick="switchCallDetailTab('details')">Details</button>
        <button class="cp-tab" data-tab="notes" onclick="switchCallDetailTab('notes')">Notes</button>
        <button class="cp-tab" data-tab="transcript" onclick="switchCallDetailTab('transcript')">Transcript</button>
      </div>
      <div class="cd-body">
        <div class="cp-pane hidden" id="cd-pane-details"></div>
        <div class="cp-pane hidden nb-write" id="cd-pane-notes">
          <div class="nb-bar" data-nb="cd"><button data-nbm="write" title="Write by hand: words go into the notes after a short pause">🖊 Write</button><button data-nbm="type" title="Type into the notes">⌨ Type</button><button data-nbm="speak" title="Speak: what you say is added to the notes">🎙 Speak</button><button data-nbm="followup" title="Follow-up: a to-do for this call, written like a note">📅 Follow-up</button><span class="nb-status" id="cd-jot-status"></span></div>
          <div id="cd-notes-host"><div class="empty">Loading…</div></div>
          <div class="nb-pad" id="cd-jot-canvas"></div>
        </div>
        <div class="cp-pane hidden" id="cd-pane-transcript"></div>
      </div>
      <div class="cd-footer">
        <span class="jot-status" id="cd-save-status"></span>
      </div>
    </div>

    <!-- CONTACT DETAIL VIEW (drill-down from Contacts / History) -->
    <div class="view hidden" id="view-contact-detail">
      <div class="cd-head">
        <button class="cd-back" onclick="closeContactView()" aria-label="Back"><svg class="back-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4.5L7.5 12l7.5 7.5"/></svg></button>
        <div class="cd-title">
          <div class="cd-name" id="ct-name">Contact</div>
          <div class="cd-sub" id="ct-sub"></div>
        </div>
        <button class="cd-callback hidden" id="ct-dial-btn" onclick="dialContactView()">📞</button>
      </div>
      <div class="cp-tabs">
        <button class="cp-tab active" data-tab="details" onclick="switchContactTab('details')">Details</button>
        <button class="cp-tab" data-tab="sales" onclick="switchContactTab('sales')">Sales / Purchases</button>
        <button class="cp-tab" data-tab="messages" onclick="switchContactTab('messages')">Emails</button>
        <button class="cp-tab" data-tab="calls" onclick="switchContactTab('calls')">Calls</button>
      </div>
      <div class="cd-body">
        <div class="cp-pane" id="ct-pane-details"></div>
        <div class="cp-pane hidden" id="ct-pane-sales"></div>
        <div class="cp-pane hidden" id="ct-pane-messages"></div>
        <div class="cp-pane hidden" id="ct-pane-calls"></div>
      </div>
    </div>

    <!-- ACTIVITIES VIEW (Odoo activities + Google Calendar) -->
    <div class="view hidden" id="view-activities">
      <h2>📋 Activities</h2>
      <div id="activities-list"><div class="empty">Loading…</div></div>
    </div>

    <!-- CONTACTS VIEW -->
    <div class="view hidden" id="view-contacts">
      <div class="ct-filter" id="ct-filter">
        <button data-src="all" onclick="setContactsTab('all')">All</button>
        <button data-src="fav" class="active" onclick="setContactsTab('fav')">★ Favourites</button>
        <button data-src="phone" onclick="setContactsTab('phone')">📱 Phone</button>
        <button data-src="odoo" onclick="setContactsTab('odoo')"><img src="/icons/icon-192.png" alt="">Odoo</button>
        <button data-src="gmail" onclick="setContactsTab('gmail')">✉️ Gmail</button>
      </div>
      <div class="dial-scroll" id="contacts-list"><div class="empty">Type to search</div></div>
      <div class="dial-bottom" id="ct-bottom">
        <div class="entry" id="ct-entry">
          <div class="ct-field">
            <input id="contact-search" type="text" placeholder="Search contacts (name, number or T9)" autocomplete="off" autocapitalize="off">
            <button class="ct-x hidden" id="ct-clear" title="Clear search" aria-label="Clear search">✕</button>
          </div>
          <button class="backspace" id="ct-back" title="Backspace" aria-label="Backspace">⌫</button>
        </div>
        <div class="dialpad hidden" id="ct-dialpad">
          <button class="key" data-d="1"><span class="digit">1</span><span class="letters"></span></button>
          <button class="key" data-d="2"><span class="digit">2</span><span class="letters">ABC</span></button>
          <button class="key" data-d="3"><span class="digit">3</span><span class="letters">DEF</span></button>
          <button class="key" data-d="4"><span class="digit">4</span><span class="letters">GHI</span></button>
          <button class="key" data-d="5"><span class="digit">5</span><span class="letters">JKL</span></button>
          <button class="key" data-d="6"><span class="digit">6</span><span class="letters">MNO</span></button>
          <button class="key" data-d="7"><span class="digit">7</span><span class="letters">PQRS</span></button>
          <button class="key" data-d="8"><span class="digit">8</span><span class="letters">TUV</span></button>
          <button class="key" data-d="9"><span class="digit">9</span><span class="letters">WXYZ</span></button>
          <button class="key" data-d="*"><span class="digit">*</span><span class="letters"></span></button>
          <button class="key" data-d="0"><span class="digit">0</span><span class="letters">+</span></button>
          <button class="key" data-d="#"><span class="digit">#</span><span class="letters"></span></button>
        </div>
      </div>
    </div>

    <!-- MESSAGES VIEW -->
    <div class="view hidden" id="view-messages">
      <h2 id="msg-title">✉️ Emails</h2>
      <div id="messages-list"><div class="empty">Select a contact to view emails</div></div>
    </div>
  </div>

  <nav class="bottom-menu" id="bottom-menu">
    <button class="menu-btn idle-only active" data-view="dial" onclick="navHistory()"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3.5 4.5v4h4"/><path d="M12 7.5V12l3 2"/></svg><span>History</span><b class="nav-badge hidden" id="hist-badge" title="Missed calls nobody is calling back"></b></button>
    <button class="menu-btn idle-only" data-view="activities" onclick="switchView('activities')"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.8h6V4"/><path d="M9 12.5l2 2 4-4"/></svg><span>Activities</span><b class="nav-badge hidden" id="act-badge"></b></button>
    <button class="menu-btn call-only" id="nav-hold" onclick="toggleHold()"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><g class="norm"><path d="M9 5.5v13"/><path d="M15 5.5v13"/></g><path class="alt" d="M8 5.5l11 6.5-11 6.5z"/></svg><span class="norm">Hold</span><span class="alt">Resume</span></button>
    <button class="menu-btn call-only" id="nav-mute" onclick="toggleMute()"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0"/><path d="M12 17.5V21"/><path class="alt" d="M4 4l16 16"/></svg><span class="norm">Mute</span><span class="alt">Muted</span></button>
    <button class="dial-fab" id="nav-dial" onclick="navDialAction()" aria-label="Dial"><span class="fab"></span></button>
    <button class="fab-plus call-only" id="nav-hangplus" onclick="hangupAndNote()" aria-label="Hang up and add a note" title="Hang up and add a note"><svg class="ico-note-add" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21H12"/><path d="M14 3l5 5v3"/><path d="M14 3v5h5"/><path d="M8 12h6M8 15.5h3"/><circle class="pl" cx="17.5" cy="17.5" r="4.5"/><path class="plx" d="M17.5 15.3v4.4M15.3 17.5h4.4"/></svg></button>
    <button class="menu-btn idle-only" data-view="contacts" onclick="switchView('contacts')"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8"/><path d="M18.2 14.4c2 .8 3.3 2.8 3.3 5.6"/></svg><span>Contacts</span></button>
    <button class="menu-btn idle-only" data-view="messages" onclick="switchView('messages')"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/></svg><span>Emails</span></button>
    <button class="menu-btn call-only" id="nav-speaker" onclick="toggleSpeaker()"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9.2a4 4 0 0 1 0 5.6"/><path d="M18.2 6.6a7.6 7.6 0 0 1 0 10.8"/></svg><span>Speaker</span></button>
    <button class="menu-btn call-only" id="nav-callmenu" onclick="toggleCallMenu()"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/></svg><span>Menu</span></button>
  </nav>
  <div class="action-bar hidden" id="action-bar"></div>
</div>


<div class="route-sheet hidden" id="route-sheet" onclick="if (event.target === this) closeRouteSheet()">
  <div class="rs-card" id="route-sheet-card"></div>
</div>
<div class="fu-view hidden" id="fu-view">
  <div class="cd-head">
    <button class="cd-back" onclick="closeFollowUp()" aria-label="Back"><svg class="back-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4.5L7.5 12l7.5 7.5"/></svg></button>
    <div class="cd-title"><div class="cd-name">📅 Follow-up</div><div class="cd-sub" id="fu-sub"></div></div>
  </div>
  <div class="fu-pane nb-write" id="fu-pane">
    <div class="nb-bar" data-nb="fu"><button data-nbm="write" title="Write by hand: words go into the text after a short pause">🖊 Write</button><button data-nbm="type" title="Type">⌨ Type</button><button data-nbm="speak" title="Speak: what you say is added">🎙 Speak</button><span class="nb-status" id="fu-status"></span></div>
    <textarea id="fu-notes" placeholder="What to follow up" autocomplete="off"></textarea>
    <div class="nb-pad" id="fu-jot-canvas"></div>
  </div>
  <div class="ns-fu" id="fu-when">Due:
    <button data-days="1">Tomorrow</button><button data-days="3">3 days</button><button data-days="7">1 week</button><button data-days="14">2 weeks</button>
    <input type="date" id="fu-date" aria-label="Follow-up date">
  </div>
  <div class="set-actions">
    <button class="set-cancel" onclick="closeFollowUp()">Cancel</button>
    <button class="acc-save" id="fu-save" onclick="saveFollowUp()">Add follow-up</button>
  </div>
</div>
<div class="route-sheet hidden" id="note-sheet" onclick="if (event.target === this) closeNoteSheet()">
  <div class="rs-card">
    <div class="rs-title" id="ns-title">Add to call</div>
    <button class="ns-mic" id="ns-mic" onclick="toggleNoteRecording()">🎙 Tap to speak</button>
    <div class="ns-status" id="ns-status"></div>
    <textarea id="ns-text" placeholder="Your note (say it, or type it)"></textarea>
    <div class="ns-fu" id="ns-fu">Follow up:
      <button data-days="">None</button><button data-days="1">Tomorrow</button><button data-days="3">3 days</button><button data-days="7">1 week</button>
      <input type="date" id="ns-date" aria-label="Follow-up date">
    </div>
    <div class="set-actions">
      <button class="set-cancel" onclick="closeNoteSheet()">Cancel</button>
      <button class="acc-save" id="ns-save" onclick="saveNoteSheet()">Add to call</button>
    </div>
  </div>
</div>

<div class="full-modal hidden" id="detail-modal">
  <div class="detail-card">
    <div class="detail-head"><span class="t" id="detail-title">Detail</span><button onclick="closeDetail()">✕</button></div>
    <div class="detail-body" id="detail-body"></div>
    <div class="detail-foot" id="detail-foot"></div>
  </div>
</div>

<div class="full-modal hidden" id="compose-modal">
  <div class="compose-card">
    <div class="detail-head"><span class="t" id="compose-title">✉️ New Message</span><button onclick="closeCompose()">✕</button></div>
    <div class="compose-field"><label>To</label><input id="comp-to" type="text" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
    <div class="compose-field"><label>Subject</label><input id="comp-subject" type="text" autocomplete="off"></div>
    <div class="compose-field"><label>Message</label><textarea id="comp-body"></textarea></div>
    <div class="comp-ai-bar" id="comp-ai-status"></div>
    <div class="detail-foot">
      <button class="primary" id="comp-send" onclick="sendCompose()">Send</button>
      <button class="ai" id="comp-ai" onclick="aiAssist()" title="Ctrl+1">✨ AI</button>
      <button onclick="closeCompose()">Cancel</button>
    </div>
  </div>
</div>

<script>
// ── config ─────────────────────────────────────────────────────
var API = "https://voip-bridge.wandering-mode-c597.workers.dev";

// ── Signing in ─────────────────────────────────────────────────
// The worker is multi-user: each extension belongs to an Odoo user, and
// calls, activities, settings and Google are that user's. The page signs in
// with the active SIP account's extension and password and sends the token
// it gets on every API call; a 401 (expired, or the account changed) signs
// in again once and retries.
var sessionToken = localStorage.getItem("vb_session") || "";
var sessionInfo = null, sessionError = "", signingIn = null;
var rawFetch = window.fetch.bind(window);
function signIn() {
  if (signingIn) return signingIn;
  var a = activeAccount();
  if (!a || !a.username || !a.password) {
    sessionError = "Add your extension and password to sign in";
    renderSessionState();
    return Promise.resolve(null);
  }
  signingIn = rawFetch(API + "/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ext: String(a.username), password: a.password })
  }).then(function(r) {
    return r.json().then(function(d) {
      sessionToken = r.ok && d.token ? d.token : "";
      sessionInfo = r.ok ? d.user : null;
      sessionError = r.ok ? "" : (d.error || "Sign-in failed");
      try { localStorage.setItem("vb_session", sessionToken); } catch (e) {}
      renderSessionState();
      return sessionInfo;
    });
  }).catch(function() {
    sessionError = "Can't reach the server to sign in";
    renderSessionState();
    return null;
  }).then(function(u) { signingIn = null; return u; });
  return signingIn;
}
function renderSessionState() {
  var el = document.getElementById("session-state");
  if (!el) return;
  el.textContent = sessionInfo ? "Signed in as " + sessionInfo.name + " (ext " + sessionInfo.ext + ")" : (sessionError || "Not signed in");
  el.classList.toggle("err", !sessionInfo && !!sessionError);
}
function withSession(init) {
  init = init || {};
  var h = new Headers(init.headers || {});
  if (sessionToken) h.set("Authorization", "Bearer " + sessionToken);
  var out = {};
  for (var k in init) out[k] = init[k];
  out.headers = h;
  return out;
}
window.fetch = function(input, init) {
  var url = typeof input === "string" ? input : input.url;
  if (url.indexOf(API) !== 0 || url.indexOf(API + "/auth/") === 0) return rawFetch(input, init);
  var ready = sessionToken ? Promise.resolve() : signIn();
  return ready.then(function() { return rawFetch(input, withSession(init)); }).then(function(r) {
    if (r.status !== 401) return r;
    sessionToken = "";
    return signIn().then(function(u) { return u ? rawFetch(input, withSession(init)) : r; });
  });
};
function apiMe() {
  if (!sessionToken) return;
  fetch(API + "/auth/me").then(function(r) { return r.json(); }).then(function(d) {
    if (d.user) { sessionInfo = d.user; sessionError = ""; renderSessionState(); }
  }).catch(function() {});
}

// ── Google account (each user connects their own) ──────────────
var googleAcct = null;
function loadGoogleState() {
  var el = document.getElementById("google-state");
  if (!el) return;
  fetch(API + "/google/status").then(function(r) { return r.json(); }).then(function(d) {
    googleAcct = d.account || null;
    renderGoogleState();
  }).catch(function() { el.textContent = "Google: unavailable"; });
}
function renderGoogleState() {
  var el = document.getElementById("google-state");
  el.textContent = googleAcct ? "Google: " + googleAcct.email : "Google: not connected (Gmail emails and contacts)";
  document.getElementById("google-connect").textContent = googleAcct ? "Reconnect" : "Connect";
  document.getElementById("google-disconnect").classList.toggle("hidden", !(googleAcct && googleAcct.own));
}
function connectGoogle() {
  if (!sessionToken) { signIn().then(function(u) { if (u) connectGoogle(); }); return; }
  // Google refuses to sign in inside the app's WebView, so in the app this
  // opens the system browser; either way Google's answer comes back here.
  location.href = API + "/google/connect?session=" + encodeURIComponent(sessionToken) + "&back=" + encodeURIComponent(location.origin + location.pathname);
}
function disconnectGoogle() {
  fetch(API + "/google/disconnect", { method: "POST" }).then(loadGoogleState).catch(function() {});
}
// Back from Google's consent screen: say how it went and tidy the URL.
(function() {
  var g = new URLSearchParams(location.search).get("google");
  if (!g) return;
  history.replaceState(null, "", location.pathname);
  document.addEventListener("DOMContentLoaded", function() {
    setStatus(g === "connected" ? "✅ Google account connected" : "⚠️ " + g, g !== "connected");
  });
})();

// ── Parameter table ────────────────────────────────────────────
// Every tunable that used to be a hardcoded literal is declared here once
// (label, unit, default, valid range). Overrides are per-device
// (localStorage "vb_params") and applied at startup: code reads PV.<id>, or
// the JOT_*/... globals that a parameter's setter assigns.
var PARAMS = [], PV = {};
function defParam(group, id, label, def, o, set) {
  o = o || {};
  PARAMS.push({ group: group, id: id, label: label, def: def, type: o.choices ? "choice" : (typeof def === "string" ? "text" : "number"),
    choices: o.choices || null, unit: o.unit || "", min: o.min, max: o.max, step: o.step || 1, note: o.note || "", set: set || null });
  PV[id] = def;
}
var G_CALL = "Calls & audio", G_LIST = "Lists & search", G_TIME = "Timing (typing & taps)";
var J_INK = "Jot: ink", J_WORD = "Jot: word detection", J_LAY = "Jot: layout & splitting", J_DOT = "Jot: periods", J_GEST = "Jot: gestures", J_BOX = "Jot: page & zoom";

defParam(G_CALL, "parkExtension", "Park extension", 700, { min: 1, max: 99999, step: 1, note: "Asterisk's parking extension; Park transfers the call there" });
defParam(G_CALL, "longPressCallMs", "Hold 📞 for SIM/VoIP", 550, { unit: "ms", min: 250, max: 2000, step: 50, note: "Long-press on a call button (Android app) to choose VoIP or the SIM" });
defParam(G_CALL, "presencePollMs", "Who's free refresh", 3000, { unit: "ms", min: 1000, max: 30000, step: 500, note: "How often the transfer panel checks who is free, ringing or on a call" });
defParam(G_CALL, "parkedPollMs", "Parked calls refresh", 5000, { unit: "ms", min: 1000, max: 60000, step: 500, note: "How often the parked-calls strip is checked" });
defParam(G_CALL, "wsKeepAliveSec", "WebSocket keep-alive", 25, { unit: "s", min: 0, max: 300, step: 5, note: "Ping the SIP server this often (0 = off); applies on next connect" });
defParam(G_CALL, "reconnectMinMs", "Reconnect first retry", 2000, { unit: "ms", min: 500, max: 60000, step: 500, note: "Wait before the first reconnect after the connection drops; doubles on each failure" });
defParam(G_CALL, "reconnectMaxMs", "Reconnect max retry", 60000, { unit: "ms", min: 5000, max: 600000, step: 1000, note: "Longest wait between reconnect attempts" });
defParam(G_CALL, "reconnectCheckMs", "Connection check interval", 30000, { unit: "ms", min: 5000, max: 600000, step: 1000, note: "How often to check the softphone is still registered (change applies after reload)" });
defParam(G_CALL, "regTimeoutMs", "SIP registration timeout", 8000, { unit: "ms", min: 1000, max: 120000, step: 500, note: "Give up if the server never answers REGISTER" }, function(v) { REG_TIMEOUT_MS = v; });
defParam(G_CALL, "sipLoadTimeoutMs", "SIP.js load timeout", 15000, { unit: "ms", min: 1000, max: 120000, step: 1000 });
defParam(G_CALL, "defaultWs", "Default SIP WebSocket", "wss://64.176.184.11.nip.io/ws", { note: "Used for new accounts and a blank Proxy field" }, function(v) { DEFAULT_WS = v; });
defParam(G_CALL, "defaultDomain", "Default SIP domain", "64.176.184.11", { note: "Used when an account has no domain" });
defParam(G_CALL, "autoAnswerWindowMs", "Answer-tap window", 30000, { unit: "ms", min: 1000, max: 300000, step: 1000, note: "After tapping the call notification, a call arriving within this time auto-answers" });
defParam(G_CALL, "autoAnswerDelayMs", "Auto-answer delay", 400, { unit: "ms", min: 0, max: 5000, step: 50, note: "Pause between the call ringing in and answering it" });
defParam(G_CALL, "ringIntervalMs", "Incoming ring repeat", 3000, { unit: "ms", min: 1000, max: 15000, step: 250 });
defParam(G_CALL, "ringbackIntervalMs", "Ringback tone repeat", 3000, { unit: "ms", min: 1000, max: 15000, step: 250 });
defParam(G_CALL, "longPressPlusMs", "Hold 0 for +", 600, { unit: "ms", min: 200, max: 3000, step: 50, note: "Long-press time on the 0 key" });

defParam(G_LIST, "historyLimit", "History rows loaded", 200, { min: 1, max: 1000, step: 10 });
defParam(G_LIST, "callPanelHistoryLimit", "Call history in call panel", 20, { min: 1, max: 200, step: 5 });
defParam(G_LIST, "suggestionsLimit", "Contact suggestions while dialling", 6, { min: 1, max: 30 });
defParam(G_LIST, "contactsLimit", "Contacts loaded", 100, { min: 1, max: 1000, step: 10 });
defParam(G_LIST, "callPanelMessagesLimit", "Emails in call panel", 100, { min: 1, max: 500, step: 10 });
defParam(G_LIST, "contactMessagesLimit", "Emails per contact", 100, { min: 1, max: 500, step: 10 });
defParam(G_LIST, "contactOrdersLimit", "Sales orders per contact", 100, { min: 1, max: 100, step: 5 });
defParam(G_LIST, "recentMessagesDays", "Recent emails: days back", 7, { unit: "days", min: 1, max: 90 });
defParam(G_LIST, "recentMessagesLimit", "Recent emails: max", 50, { min: 1, max: 500, step: 10 });

defParam(G_TIME, "suggestDebounceMs", "Dial T9 search delay", 60, { unit: "ms", min: 0, max: 2000, step: 10, note: "Wait after typing before searching" });
defParam(G_TIME, "historyDebounceMs", "History search delay", 250, { unit: "ms", min: 0, max: 2000, step: 10 });
defParam(G_TIME, "contactsDebounceMs", "Contacts search delay", 250, { unit: "ms", min: 0, max: 2000, step: 10 });
defParam(G_TIME, "doubleTapMs", "Double-tap window", 300, { unit: "ms", min: 100, max: 1000, step: 10, note: "Contacts / email rows" });
defParam(G_TIME, "hwPauseMs", "Handwriting read delay", 800, { unit: "ms", min: 200, max: 5000, step: 50, note: "Notes handwriting strip: pause after the last stroke before the ink is read into the text" });
defParam(G_TIME, "hwLineGap", "Handwriting line gap", 52, { unit: "px", min: 24, max: 140, step: 2, note: "Notes handwriting strip: height between the two white lines (the strip is a bit under twice this)" });
defParam(G_TIME, "hwMidline", "Handwriting dotted line", 0.67, { min: 0.2, max: 0.9, step: 0.01, note: "Where the dotted line sits between the two white lines (0 = top line, 1 = bottom line)" });
defParam(G_TIME, "jotAutoConvertMs", "Jot auto-convert delay", 1500, { unit: "ms", min: 0, max: 30000, step: 100, note: "Wait after the last finished word before the handwriting is read and copied into the notes" });
defParam(G_TIME, "jotTextAutosaveMs", "Jot text edit autosave delay", 800, { unit: "ms", min: 200, max: 10000, step: 100, note: "Wait after the last keystroke before copying edited Aa text into the notes" });
defParam(G_TIME, "contactRenameAutosaveMs", "Contact rename autosave delay", 900, { unit: "ms", min: 200, max: 10000, step: 100, note: "Wait after the last keystroke before saving the name to Odoo" });
defParam(G_TIME, "notesAutosaveMs", "Notes autosave delay", 900, { unit: "ms", min: 200, max: 10000, step: 100, note: "Wait after the last edit before saving" });
defParam(G_TIME, "quickTextTimeoutMs", "Quick-text panel timeout", 4000, { unit: "ms", min: 500, max: 30000, step: 500 });

defParam(J_INK, "jotInk", "Ink colour", "#e9ecef", { note: "CSS colour" }, function(v) { JOT_INK = v; });
defParam(J_INK, "jotStrokeSize", "Stroke width", 5, { unit: "px", min: 0.5, max: 30, step: 0.5 }, function(v) { JOT_STROKE_OPTS.size = v; });
defParam(J_INK, "jotStrokeThinning", "Stroke thinning", 0.6, { min: -1, max: 1, step: 0.05, note: "How much speed thins the line" }, function(v) { JOT_STROKE_OPTS.thinning = v; });
defParam(J_INK, "jotStrokeSmoothing", "Stroke smoothing", 0.5, { min: 0, max: 1, step: 0.05 }, function(v) { JOT_STROKE_OPTS.smoothing = v; });
defParam(J_INK, "jotStrokeStreamline", "Stroke streamline", 0.5, { min: 0, max: 1, step: 0.05 }, function(v) { JOT_STROKE_OPTS.streamline = v; });
defParam(J_INK, "jotDefaultPressure", "Default pen pressure", 0.5, { min: 0.05, max: 1, step: 0.05, note: "For mouse / pens that report no pressure" });

defParam(J_WORD, "jotNewWordPauseMs", "New word: pause", 900, { unit: "ms", min: 0, max: 10000, step: 50, note: "A new word needs BOTH this pause AND the gap below" });
defParam(J_WORD, "jotNewWordGapMm", "New word: gap", 2, { unit: "mm", min: 0, max: 100, step: 0.5, note: "Sideways distance from the word so far (or distance below it), on screen; ink above the word never counts" });
defParam(J_WORD, "jotNewLineMm", "New line = new word", 2, { unit: "mm", min: 0, max: 50, step: 0.5, note: "A stroke whose middle is this far below the word so far starts a new word straight away, with no pause needed" });
defParam(J_WORD, "jotWordSettleMs", "Word settle delay", 2500, { unit: "ms", min: 500, max: 20000, step: 100, note: "With no new stroke for this long, the word is laid out; the next stroke then always starts a new word" });
defParam(J_WORD, "jotEdgeZonePct", "End of line zone", 15, { unit: "%", min: 0, max: 50, step: 1, note: "A stroke ending in this right-hand part of the screen leaves no room to write on: the line is laid out and read without waiting (0 = off)" });
defParam(J_WORD, "jotEdgeSettleMs", "End of line delay", 800, { unit: "ms", min: 0, max: 5000, step: 50, note: "Wait after a stroke in the end of line zone before laying out and reading (time to dot an i or cross a t)" });
// Touch devices lay out at ~160 CSS px per inch (Android dp / iOS points), desktops at 96.
var JOT_DEFAULT_PX_PER_MM = (window.matchMedia && window.matchMedia("(pointer: coarse)").matches ? 160 : 96) / 25.4;
defParam(J_WORD, "jotPxPerMm", "Screen px per mm", JOT_DEFAULT_PX_PER_MM, { unit: "px/mm", min: 1, max: 20, step: 0.01, note: "CSS pixels per real millimetre (~6.3 on phones, ~3.8 on desktops)" }, function(v) { JOT_PX_PER_MM = v; });

defParam(J_LAY, "jotMaxTilt", "Max levelling tilt", 30, { unit: "deg", min: 0, max: 90, step: 1, note: "Cap on how far a run is rotated flat" }, function(v) { JOT_MAX_TILT = v * Math.PI / 180; });
defParam(J_LAY, "jotLineHeight", "Line height", 42, { unit: "px", min: 10, max: 200, step: 1 }, function(v) { JOT_LINE_HEIGHT = v; });
defParam(J_LAY, "jotWordHeight", "Word height", 26, { unit: "px", min: 5, max: 150, step: 1, note: "Handwriting is scaled to this" }, function(v) { JOT_WORD_HEIGHT = v; });
defParam(J_LAY, "jotWordGap", "Word gap", 10, { unit: "px", min: 0, max: 100, step: 1 }, function(v) { JOT_WORD_GAP = v; });
defParam(J_LAY, "jotParaMargin", "Paragraph margin", 14, { unit: "px", min: 0, max: 100, step: 1 }, function(v) { JOT_PARA_MARGIN = v; });
defParam(J_LAY, "jotParaTop", "Top padding", 32, { unit: "px", min: 0, max: 200, step: 1 }, function(v) { JOT_PARA_TOP = v; });
defParam(J_LAY, "jotRunScaleMax", "Max handwriting enlargement", 4, { min: 1, max: 20, step: 0.5, note: "Upper limit when scaling small writing up to word height" });
defParam(J_LAY, "jotUntiltedSpread", "Upright threshold", 0.15, { min: 0, max: 1, step: 0.05, note: "Sideways spread below this fraction of height = upright, no tilt (an I with serifs needs ~0.35)" });
defParam(J_LAY, "jotMinRunHeight", "Minimum writing height", 10, { unit: "px", min: 1, max: 100, step: 1, note: "Floor when scaling handwriting to word height" });
defParam(J_LAY, "jotMinWordWidth", "Minimum word width", 10, { unit: "px", min: 1, max: 100, step: 1 });
defParam(J_LAY, "jotBoxBottomPad", "Space below last line", 10, { unit: "px", min: 0, max: 100, step: 1 });

defParam(J_DOT, "jotDotMaxRaw", "Tap size counted as a period", 6, { unit: "px", min: 0, max: 50, step: 1 }, function(v) { JOT_DOT_MAX_RAW = v; });
defParam(J_DOT, "jotDotScale", "Period render scale", 0.5, { min: 0.1, max: 3, step: 0.05 }, function(v) { JOT_DOT_SCALE = v; });
defParam(J_DOT, "jotDotWidth", "Period layout width", 8, { unit: "px", min: 0, max: 60, step: 1 }, function(v) { JOT_DOT_WIDTH = v; });

defParam(J_GEST, "jotGestureMinLen", "Gesture leg minimum length", 22, { unit: "px", min: 5, max: 200, step: 1, note: "Backspace / Return strokes; screen px, zoom-independent" }, function(v) { JOT_GESTURE_MIN_LEN = v; });
defParam(J_GEST, "jotGestureStraightness", "Gesture straightness", 0.7, { min: 0.3, max: 1, step: 0.05, note: "Net travel / path length, per leg" }, function(v) { JOT_GESTURE_STRAIGHTNESS = v; });
defParam(J_GEST, "jotGestureAxisDominance", "Gesture axis dominance", 1.6, { min: 1, max: 6, step: 0.1, note: "One axis must beat the other by this ratio" }, function(v) { JOT_GESTURE_AXIS_DOMINANCE = v; });
var GESTURE_PATHS = ["left-down", "down-left", "right-down", "down-right", "left-up", "up-left", "right-up", "up-right"];
defParam(J_GEST, "jotGestureBackspace", "Backspace gesture", "left-down", { choices: GESTURE_PATHS, note: "Pen path: first leg, then second leg. Must differ from Return" });
defParam(J_GEST, "jotGestureReturn", "Return gesture", "down-left", { choices: GESTURE_PATHS, note: "Starts a new handwriting box; the finished box is read in the background" });

defParam(J_BOX, "jotZoomMin", "Zoom minimum", 0.25, { min: 0.05, max: 1, step: 0.05 });
defParam(J_BOX, "jotZoomMax", "Zoom maximum", 4, { min: 1, max: 20, step: 0.5 });
defParam(J_BOX, "jotZoomStep", "Zoom button step", 1.25, { min: 1.05, max: 3, step: 0.05 });
defParam(J_BOX, "jotHitPad", "Touch tolerance (erase)", 10, { unit: "px", min: 0, max: 60, step: 1 });
defParam(J_BOX, "jotViewportMinW", "Canvas minimum width", 280, { unit: "px", min: 100, max: 2000, step: 10 });
defParam(J_BOX, "jotViewportMinH", "Canvas minimum height", 200, { unit: "px", min: 100, max: 2000, step: 10 });

// Asterisk moved from the old VPS to the odoo20 server (Nov 2026): SIP
// accounts and parameter overrides saved on a device with the old address
// are moved to the new one when they're loaded, and saved back.
var OLD_PBX_HOST = "64.176.181.195", PBX_HOST = "64.176.184.11";
function movePbxHost(v) { return typeof v === "string" ? v.split(OLD_PBX_HOST).join(PBX_HOST) : v; }
function paramOverrides() {
  try {
    var raw = localStorage.getItem("vb_params") || "{}";
    if (raw.indexOf(OLD_PBX_HOST) >= 0) { raw = movePbxHost(raw); localStorage.setItem("vb_params", raw); }
    var o = JSON.parse(raw); return (o && typeof o === "object") ? o : {};
  } catch (e) { return {}; }
}
function saveParamOverrides(o) { try { localStorage.setItem("vb_params", JSON.stringify(o)); } catch (e) {} }
function hasOverride(o, id) { return Object.prototype.hasOwnProperty.call(o, id); }
function paramFind(id) { for (var i = 0; i < PARAMS.length; i++) if (PARAMS[i].id === id) return PARAMS[i]; return null; }
function paramFmt(v) { return typeof v === "number" ? String(parseFloat(v.toPrecision(6))) : String(v); }
function paramChoiceLabel(c) { return String(c).split("-").join(", then "); }
function paramField(p, attrs) {
  if (p.type === "choice") {
    var h = '<select class="p-select" data-id="' + p.id + '">';
    for (var i = 0; i < p.choices.length; i++) h += '<option value="' + esc(p.choices[i]) + '"' + (p.choices[i] === PV[p.id] ? " selected" : "") + '>' + esc(paramChoiceLabel(p.choices[i])) + '</option>';
    return h + '</select>';
  }
  return '<input data-id="' + p.id + '"' + attrs + ' value="' + esc(paramFmt(PV[p.id])) + '" autocomplete="off">';
}
function paramValid(p, v) {
  if (p.type === "choice") return p.choices.indexOf(v) !== -1;
  if (p.type === "text") return typeof v === "string" && v.trim() !== "";
  if (typeof v !== "number" || !isFinite(v)) return false;
  if (p.min !== undefined && v < p.min) return false;
  if (p.max !== undefined && v > p.max) return false;
  return true;
}
function paramApply(p, v) {
  PV[p.id] = v;
  if (p.set) p.set(v);
  if (p.group.indexOf("Jot") === 0) {
    // derived from the layout values above
    JOT_BOX_MIN_HEIGHT = JOT_PARA_TOP + JOT_LINE_HEIGHT;
  }
}
function applyAllParams() {
  var o = paramOverrides();
  for (var i = 0; i < PARAMS.length; i++) {
    var p = PARAMS[i];
    if (hasOverride(o, p.id) && paramValid(p, o[p.id])) paramApply(p, o[p.id]);
  }
}

var paramTimers = {}, paramStatusTimer = null, resetAllArmed = null;
function paramStatus(msg, bad) {
  var el = document.getElementById("params-status");
  el.textContent = msg;
  el.style.color = bad ? "#f87171" : "";
  clearTimeout(paramStatusTimer);
  if (!bad) paramStatusTimer = setTimeout(function() { el.textContent = ""; }, 2500);
}
// Parameters is its own screen (top bar), a tab per group like Configuration.
// Typing in the search box looks across every group.
var paramsReturnView = "dial", paramsTab = "";
function openParams() {
  var from = currentViewName();
  if (from !== "params") paramsReturnView = from;
  if (!paramsTab) { try { paramsTab = localStorage.getItem("vb_params_tab") || ""; } catch (e) {} }
  document.getElementById("params-filter").value = "";
  switchView("params");
  renderParams();
}
function closeParams() { switchView(paramsReturnView || "dial"); }
// Short tab names so the tabs fit a phone screen (wrapping onto a second row).
var PARAM_TAB_LABEL = { "Calls & audio": "Calls", "Lists & search": "Lists", "Timing (typing & taps)": "Timing",
  "Jot: ink": "Jot ink", "Jot: word detection": "Jot words", "Jot: layout & splitting": "Jot layout",
  "Jot: periods": "Jot periods", "Jot: gestures": "Jot gestures", "Jot: page & zoom": "Jot page" };
function paramGroups() {
  var g = [];
  PARAMS.forEach(function(p) { if (g.indexOf(p.group) === -1) g.push(p.group); });
  return g;
}
function setParamsTab(g) {
  paramsTab = g;
  try { localStorage.setItem("vb_params_tab", g); } catch (e) {}
  document.getElementById("params-filter").value = "";
  filterParams();
  var btn = document.querySelector("#params-tabs .cp-tab.active");
  if (btn && btn.scrollIntoView) btn.scrollIntoView({ block: "nearest", inline: "nearest" });
}
function renderParams() {
  var o = paramOverrides(), html = "", grp = "";
  for (var i = 0; i < PARAMS.length; i++) {
    var p = PARAMS[i];
    if (p.group !== grp) { grp = p.group; html += '<tr class="p-group"><td colspan="3">' + esc(grp) + '</td></tr>'; }
    var changed = hasOverride(o, p.id) && paramValid(p, o[p.id]);
    var attrs = p.type === "text" ? ' type="text" autocapitalize="off" spellcheck="false"'
      : ' type="number" step="' + p.step + '"' + (p.min !== undefined ? ' min="' + p.min + '"' : "") + (p.max !== undefined ? ' max="' + p.max + '"' : "");
    html += '<tr class="p-row' + (changed ? " changed" : "") + '" data-id="' + p.id + '" data-g="' + esc(p.group) + '" data-search="' + esc((p.group + " " + p.label + " " + p.id).toLowerCase()) + '">'
      + '<td class="p-name">' + esc(p.label) + (p.note ? '<div class="p-note">' + esc(p.note) + '</div>' : "") + '</td>'
      + '<td class="p-val">' + paramField(p, attrs) + (p.unit ? '<span class="p-unit">' + esc(p.unit) + '</span>' : "") + '</td>'
      + '<td class="p-def">' + esc(p.type === "choice" ? paramChoiceLabel(p.def) : paramFmt(p.def)) + '<button class="p-reset" data-id="' + p.id + '" title="Reset to default"' + (changed ? "" : ' style="visibility:hidden"') + '>↺</button></td></tr>';
  }
  document.getElementById("params-table").innerHTML = html;
  var groups = paramGroups();
  if (groups.indexOf(paramsTab) === -1) paramsTab = groups[0] || "";
  document.getElementById("params-tabs").innerHTML = groups.map(function(g) {
    return '<button class="cp-tab" data-g="' + esc(g) + '" title="' + esc(g) + '">' + esc(PARAM_TAB_LABEL[g] || g) + '</button>';
  }).join("");
  filterParams();
}
document.getElementById("params-tabs").addEventListener("click", function(e) {
  var b = e.target.closest(".cp-tab");
  if (b) setParamsTab(b.getAttribute("data-g"));
});
function filterParams() {
  var q = document.getElementById("params-filter").value.trim().toLowerCase();
  var rows = document.querySelectorAll("#params-table tr");
  var groupRow = null, groupHas = false;
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    if (r.classList.contains("p-group")) {
      if (groupRow) groupRow.classList.toggle("hidden", !groupHas);
      groupRow = r; groupHas = false;
      continue;
    }
    var show = q ? r.getAttribute("data-search").indexOf(q) !== -1 : r.getAttribute("data-g") === paramsTab;
    r.classList.toggle("hidden", !show);
    if (show) groupHas = true;
  }
  if (groupRow) groupRow.classList.toggle("hidden", !groupHas);
  // On a tab the tab names the group; group headings only help a search.
  document.querySelectorAll("#params-table .p-group").forEach(function(g) { g.classList.toggle("tabbed", !q); });
  document.querySelectorAll("#params-tabs .cp-tab").forEach(function(b) { b.classList.toggle("active", !q && b.getAttribute("data-g") === paramsTab); });
}
function commitParam(id, inp) {
  var p = paramFind(id);
  if (!p) return;
  clearTimeout(paramTimers[id]);
  var raw = inp.value.trim();
  var v = p.type === "number" ? (raw === "" ? NaN : Number(raw)) : raw;
  if (!paramValid(p, v)) {
    inp.classList.add("bad");
    paramStatus("⚠ " + p.label + ": " + (p.type === "number" ? "enter a number" + (p.min !== undefined ? " from " + p.min : "") + (p.max !== undefined ? " to " + p.max : "") : "can't be empty"), true);
    return;
  }
  inp.classList.remove("bad");
  var o = paramOverrides();
  var same = p.type === "number" ? Math.abs(v - p.def) < 0.0001 : v === p.def;
  if (same) { delete o[id]; paramApply(p, p.def); } else { o[id] = v; paramApply(p, v); }
  saveParamOverrides(o);
  var row = inp.closest(".p-row");
  row.classList.toggle("changed", !same);
  row.querySelector(".p-reset").style.visibility = same ? "hidden" : "visible";
  paramStatus("Saved ✓ " + p.label, false);
}
function resetParam(id) {
  var p = paramFind(id);
  if (!p) return;
  var o = paramOverrides();
  delete o[id];
  saveParamOverrides(o);
  paramApply(p, p.def);
  renderParams();
  paramStatus("Reset ✓ " + p.label, false);
}
function resetAllParams() {
  var btn = document.getElementById("params-reset-all");
  if (!resetAllArmed) {
    btn.textContent = "Tap again to confirm";
    resetAllArmed = setTimeout(function() { resetAllArmed = null; btn.textContent = "Reset all to defaults"; }, 3000);
    return;
  }
  clearTimeout(resetAllArmed); resetAllArmed = null;
  btn.textContent = "Reset all to defaults";
  saveParamOverrides({});
  for (var i = 0; i < PARAMS.length; i++) paramApply(PARAMS[i], PARAMS[i].def);
  renderParams();
  paramStatus("All parameters reset ✓", false);
}
document.getElementById("params-filter").addEventListener("input", filterParams);
document.getElementById("params-table").addEventListener("input", function(e) {
  var inp = e.target.closest("input,select");
  if (!inp) return;
  var id = inp.getAttribute("data-id");
  clearTimeout(paramTimers[id]);
  paramTimers[id] = setTimeout(function() { commitParam(id, inp); }, 700);
});
document.getElementById("params-table").addEventListener("change", function(e) {
  var inp = e.target.closest("input,select");
  if (inp) commitParam(inp.getAttribute("data-id"), inp);
});
document.getElementById("params-table").addEventListener("click", function(e) {
  var b = e.target.closest(".p-reset");
  if (b) resetParam(b.getAttribute("data-id"));
});
var DEFAULT_WS = "wss://64.176.184.11.nip.io/ws";
var settings = loadSettings();
var accounts = loadAccounts();
var activeAccountId = localStorage.getItem("vb_activeAccount") || "";
var favourites = loadFavourites();

function loadFavourites() {
  try {
    var raw = localStorage.getItem("vb_favourites");
    if (raw) { var a = JSON.parse(raw); if (Array.isArray(a)) return a; }
  } catch (e) {}
  return [];
}
function persistFavourites() {
  try { localStorage.setItem("vb_favourites", JSON.stringify(favourites)); } catch (e) {}
  try {
    fetch(API + "/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ favourites: JSON.stringify(favourites) })
    });
  } catch (e) {}
}
function isFav(id) { id = String(id); for (var i = 0; i < favourites.length; i++) if (String(favourites[i].id) === id) return true; return false; }
function toggleFav(c) {
  var id = c && c.id != null ? String(c.id) : null;
  if (id == null) return;
  if (isFav(id)) { favourites = favourites.filter(function(x) { return String(x.id) !== id; }); }
  else { favourites.push({ id: id, name: c.name || "", num: c.mobile || c.phone || "", email: c.email || "" }); }
  persistFavourites();
}

// Asterisk picks the outbound number per extension ([outbound-dial] on the
// VPS): 201 sends 01283 246491, the rest the voip.ms mobile number. The
// Caller ID field only labels it.
var OUTBOUND_CLI = "+44 7520 658657";
function defaultCallerId(ext) { return String(ext) === "201" ? "+44 1283 246491" : OUTBOUND_CLI; }
function defaultAccounts() {
  return [
    // No extension or password built in: each person enters their own
    // (Settings → Account), which also signs the page in.
    { id: "asterisk", name: "My extension", username: "", password: "", server: DEFAULT_WS, transport: "wss", domain: "64.176.184.11", callerId: OUTBOUND_CLI }
  ];
}
function loadAccounts() {
  try {
    var raw = localStorage.getItem("vb_accounts");
    if (raw) {
      var a = JSON.parse(raw);
      if (Array.isArray(a) && a.length) {
        // Accounts saved for the old PBX address point at the new one.
        if (raw.indexOf(OLD_PBX_HOST) >= 0) {
          a.forEach(function(x) { x.server = movePbxHost(x.server); x.domain = movePbxHost(x.domain); });
          try { localStorage.setItem("vb_accounts", JSON.stringify(a)); } catch (e) {}
        }
        // Accounts saved before the switch still carry the Twilio number.
        a.forEach(function(x) { if (!x.callerId || x.callerId.replace(/ /g, "") === "+447898117226") x.callerId = defaultCallerId(x.username); });
        return a;
      }
    }
  } catch (e) {}
  return defaultAccounts();
}
// This softphone's SIP extension, sent with call events and history requests
// so calls taken on a hidden extension (see calllegs.ts) only show there.
function myExtension() {
  var a = activeAccount();
  return (a && a.username) ? String(a.username) : "";
}
function activeAccount() {
  if (activeAccountId) {
    for (var i = 0; i < accounts.length; i++) if (accounts[i].id === activeAccountId) return accounts[i];
  }
  return accounts[0] || null;
}
function persistAccounts() {
  // Deliberately local-only (localStorage), never synced to the shared
  // server-side settings row: two devices are meant to run different SIP
  // identities (e.g. desktop on 201, phone on 202) at the same time. That
  // used to push here too, so whichever device saved last would silently
  // overwrite what every other device loads on its next boot() — causing
  // exactly the kind of duplicate/flapping registration that made a single
  // decline look like it needed a second one.
  try {
    localStorage.setItem("vb_accounts", JSON.stringify(accounts));
    localStorage.setItem("vb_activeAccount", activeAccountId);
  } catch (e) {}
  // The account decides who we are to the server, so sign in as it again.
  sessionToken = "";
  signIn();
}

function loadSettings() {
  try {
    return {
      devMode: localStorage.getItem("vb_devMode") === "1",
      quickText: localStorage.getItem("vb_quickText") || "",
      mobileNumber: localStorage.getItem("vb_mobileNumber") || ""
    };
  } catch (e) { return { devMode: false, quickText: "", mobileNumber: "" }; }
}
function saveSettings() {
  try {
    localStorage.setItem("vb_devMode", settings.devMode ? "1" : "0");
    localStorage.setItem("vb_quickText", settings.quickText || "");
    localStorage.setItem("vb_mobileNumber", settings.mobileNumber || "");
  } catch (e) {}
  try {
    fetch(API + "/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ devMode: settings.devMode ? "1" : "0", quickText: settings.quickText || "", mobileNumber: settings.mobileNumber || "" })
    });
  } catch (e) {}
}

// Load sip.js lazily so the page renders even if the CDN is slow/unreachable.
// Self-hosted on the Worker (/sip.min.js); falls back to jsdelivr if needed.
function loadSipJs() {
  return new Promise(function(resolve, reject) {
    if (typeof SIP !== "undefined") { resolve(); return; }
    var s = document.createElement("script");
    s.src = API + "/sip.min.js";
    s.onload = function() { resolve(); };
    s.onerror = function() {
      var s2 = document.createElement("script");
      s2.src = "https://cdn.jsdelivr.net/npm/sip.js@0.16.0/dist/sip.min.js";
      s2.onload = function() { resolve(); };
      s2.onerror = function() { reject(new Error("sip.js CDN failed")); };
      document.head.appendChild(s2);
    };
    document.head.appendChild(s);
    setTimeout(function() { if (typeof SIP === "undefined") reject(new Error("sip.js load timeout")); }, PV.sipLoadTimeoutMs);
  });
}

// ── TinyMCE rich text (call notes + email compose) ─────────────
// Open-source (GPL) build from jsDelivr — no API key, no domain nag.
// Loaded lazily on first use.
var tinyMceLoadPromise = null;
function loadTinyMce() {
  if (typeof tinymce !== "undefined") return Promise.resolve();
  if (!tinyMceLoadPromise) {
    tinyMceLoadPromise = new Promise(function(resolve, reject) {
      var s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/tinymce@6/tinymce.min.js";
      s.onload = function() { resolve(); };
      s.onerror = function() { reject(new Error("tinymce load failed")); };
      document.head.appendChild(s);
    });
  }
  return tinyMceLoadPromise;
}

var tinyReady = { "call-notes": false, "comp-body": false };

function initCallNotesEditor() {
  if (tinyReady["call-notes"]) return;
  tinyReady["call-notes"] = true;
  tinymce.init({
    target: document.getElementById("call-notes"),
    menubar: false,
    statusbar: false,
    plugins: "lists link table code fullscreen autolink",
    toolbar: "undo redo | blocks | bold italic underline | forecolor backcolor | bullist numlist | link table | blockquote | removeformat | code fullscreen",
    height: 180,
    branding: false,
    skin: "oxide-dark",
    content_css: "dark",
    setup: function(editor) { editor.on("input change undo redo", scheduleCallSave); watchNoteEditor(editor); }
  });
}
// Plain-textarea fallback (TinyMCE failed to load) still autosaves on input.
document.getElementById("call-notes").addEventListener("input", function() { scheduleCallSave(); });

function initComposeEditor() {
  var el = document.getElementById("comp-body");
  if (tinyReady["comp-body"]) { tinymce.get("comp-body").setContent(el.value); return; }
  tinyReady["comp-body"] = true;
  tinymce.init({
    target: el,
    menubar: false,
    statusbar: false,
    plugins: "lists link table code fullscreen autolink",
    toolbar: "undo redo | blocks | bold italic underline strikethrough | forecolor backcolor | bullist numlist | link table | blockquote | removeformat | code fullscreen",
    height: 320,
    branding: false,
    skin: "oxide-dark",
    content_css: "dark",
    setup: function(editor) {
      editor.on("keydown", function(e) { if (e.ctrlKey && e.key === "1") { e.preventDefault(); aiAssist(); } });
    }
  });
}

// ── softphone runtime state ────────────────────────────────────

var sipUA, sipSession, currentCall, heldSession, muted = false, onHold = false;
var regTimer = null, REG_TIMEOUT_MS = 8000;

// ── audio unlock (autoplay policy) ─────────────────────────────
// Chrome keeps a page silent until it has been clicked, and a call can
// arrive on a freshly loaded, untouched tab. So one AudioContext is created
// up front, resumed by the first click/key press, and reused for every ring;
// while it's still locked a pill asks for that click.
var sharedAudioCtx = null;
function sharedAudio() {
  if (!sharedAudioCtx) {
    try { sharedAudioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    sharedAudioCtx.onstatechange = updateAudioHint;
    applySink(sharedAudioCtx, "ring");
  }
  return sharedAudioCtx;
}
// ── sound outputs (desktop browsers) ───────────────────────────
// Ringing and call audio can go to different devices, e.g. ring on the
// speakers so it's heard across the room while the call itself is in the
// headset. The ringtone has its own AudioContext (sharedAudio), the call
// the remote <audio> element and the outgoing ringback; each is pointed at
// its device with setSinkId. Device ids are per computer, so they stay in
// localStorage and aren't synced. A device that's gone (headset unplugged)
// falls back to the system default.
var SINK_KEYS = { ring: "vb_ringSink", call: "vb_callSink" };
function sinkSupported() {
  return !ringerPlugin() && !!(navigator.mediaDevices && navigator.mediaDevices.enumerateDevices)
    && typeof HTMLMediaElement !== "undefined" && "setSinkId" in HTMLMediaElement.prototype
    && typeof AudioContext !== "undefined" && "setSinkId" in AudioContext.prototype;
}
function sinkId(kind) { try { return localStorage.getItem(SINK_KEYS[kind]) || ""; } catch (e) { return ""; } }
function applySink(target, kind) {
  if (!target || !sinkSupported() || typeof target.setSinkId !== "function") return Promise.resolve();
  var id = sinkId(kind);
  if ((target.sinkId || "") === id) return Promise.resolve();
  return target.setSinkId(id).catch(function() { return target.setSinkId("").catch(function() {}); });
}
function applyAllSinks() {
  if (sharedAudioCtx) applySink(sharedAudioCtx, "ring");
  if (remoteAudioEl) applySink(remoteAudioEl, "call");
  if (rbCtx) applySink(rbCtx, "call");
}
function setSink(kind, id) {
  try { if (id) localStorage.setItem(SINK_KEYS[kind], id); else localStorage.removeItem(SINK_KEYS[kind]); } catch (e) {}
  applyAllSinks();
}
function renderSinkSettings() {
  var box = document.getElementById("sink-box");
  box.classList.toggle("hidden", !sinkSupported());
  if (!sinkSupported()) return;
  navigator.mediaDevices.enumerateDevices().then(function(devs) {
    var outs = devs.filter(function(d) { return d.kind === "audiooutput" && d.deviceId && d.deviceId !== "default" && d.deviceId !== "communications"; });
    ["ring", "call"].forEach(function(kind) {
      var sel = document.getElementById("set-" + kind + "-sink"), cur = sinkId(kind), found = !cur;
      var html = '<option value="">System default</option>';
      outs.forEach(function(d, i) {
        if (d.deviceId === cur) found = true;
        html += '<option value="' + esc(d.deviceId) + '">' + esc(d.label || "Output " + (i + 1)) + '</option>';
      });
      if (!found) html += '<option value="' + esc(cur) + '">Saved device (not connected)</option>';
      sel.innerHTML = html;
      sel.value = cur;
    });
  }).catch(function() {});
}
// A short tone on the chosen output: one ring for ringing, a beep for calls.
function testSink(kind) {
  var ctx;
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  applySink(ctx, kind).then(function() { return ctx.resume(); }).then(function() {
    var t0 = ctx.currentTime, g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t0);
    g.gain.exponentialRampToValueAtTime(0.2, t0 + 0.02);
    g.gain.setValueAtTime(0.2, t0 + 0.9);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 1);
    g.connect(ctx.destination);
    (kind === "ring" ? [440, 480] : [400, 450]).forEach(function(f) {
      var o = ctx.createOscillator(); o.frequency.value = f; o.connect(g); o.start(t0); o.stop(t0 + 1);
    });
    setTimeout(function() { ctx.close().catch(function() {}); }, 1300);
  }).catch(function() { ctx.close().catch(function() {}); });
}
if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) {
  // Headset plugged back in: put each sound back on its chosen device.
  navigator.mediaDevices.addEventListener("devicechange", function() {
    applyAllSinks();
    if (currentViewName() === "settings") renderSinkSettings();
  });
}

function unlockAudio() {
  var ctx = sharedAudio();
  if (ctx && ctx.state !== "running") ctx.resume().then(updateAudioHint).catch(function() {});
  askCallNotifications();
}
document.addEventListener("pointerdown", unlockAudio, true);
document.addEventListener("keydown", unlockAudio, true);
function updateAudioHint() {
  var el = document.getElementById("audio-hint");
  if (!el) {
    el = document.createElement("div");
    el.id = "audio-hint";
    el.className = "hidden";
    el.textContent = "🔇 Click anywhere to enable call ringing";
    document.body.appendChild(el);
  }
  var ctx = sharedAudio();
  el.classList.toggle("hidden", settings.devMode || !ctx || ctx.state === "running");
}

// ── desktop notification for incoming calls (web only) ─────────
// Shown when the tab isn't in front, so a call is visible with the browser
// minimised or on another tab. The native app has its own (FCM) notification.
var callNotif = null, notifAsked = false;
function callNotificationsSupported() { return ("Notification" in window) && !nativePush(); }
function askCallNotifications() {
  if (notifAsked || !callNotificationsSupported() || Notification.permission !== "default") return;
  notifAsked = true;
  try { Notification.requestPermission(); } catch (e) {}
}
function showCallNotification(who) {
  closeCallNotification();
  if (!callNotificationsSupported() || Notification.permission !== "granted") return;
  if (!document.hidden && document.hasFocus()) return;
  try {
    callNotif = new Notification("Incoming call", { body: who || "Unknown caller", tag: "vb-incoming-call", requireInteraction: true });
    callNotif.onclick = function() { window.focus(); closeCallNotification(); };
  } catch (e) { callNotif = null; }
}
function closeCallNotification() {
  if (callNotif) { try { callNotif.close(); } catch (e) {} callNotif = null; }
}

// ── incoming-call ringtone (dual-tone, 1s on / 3s off, looped) ─
// Vibration runs alongside the tone, not instead of it — it's a fallback
// for when audio is blocked by autoplay policy (Chrome/Android; iOS Safari
// has never implemented the Vibration API at all, and desktop has no
// hardware to vibrate), not a guaranteed workaround for it: browsers apply
// the same "needs a recent user gesture" restriction to vibrate() as they
// do to audio autoplay, so on a completely untouched tab neither may fire.
// Each ring hangs off ringGain, so stopping cuts off a tone mid-beep without
// closing the shared context.
// In the Android app (1.6+) the native Ringer plugin rings instead: the phone's
// own ringtone on the ringer volume, following silent/vibrate mode. The Web
// Audio tone is on the media volume and can be silent in the WebView.
var ringGain = null, ringTimer = null, nativeRinging = false;
function ringerPlugin() {
  var Cap = window.Capacitor;
  if (!Cap || !Cap.isNativePlatform || !Cap.isNativePlatform()) return null;
  if (Cap.isPluginAvailable && !Cap.isPluginAvailable("Ringer")) return null;
  return (Cap.Plugins && Cap.Plugins.Ringer) || null;
}
function startRingtone() {
  stopRingtone();
  var R = ringerPlugin();
  if (R) { nativeRinging = true; R.start().catch(function() {}); return; }
  var ctx = sharedAudio();
  if (ctx) {
    applySink(ctx, "ring"); // in case it was refused earlier (no permission yet) or the device came back
    if (ctx.state !== "running") ctx.resume().catch(function() {});
    ringGain = ctx.createGain();
    ringGain.connect(ctx.destination);
  }
  ringCycle();
}
function ringCycle() {
  var ctx = sharedAudioCtx;
  if (ctx && ringGain) {
    var t0 = ctx.currentTime;
    var gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.exponentialRampToValueAtTime(0.2, t0 + 0.02);
    gain.gain.setValueAtTime(0.2, t0 + 0.9);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 1);
    gain.connect(ringGain);
    var osc1 = ctx.createOscillator(); osc1.type = "sine"; osc1.frequency.value = 440;
    var osc2 = ctx.createOscillator(); osc2.type = "sine"; osc2.frequency.value = 480;
    osc1.connect(gain); osc2.connect(gain);
    osc1.start(t0); osc2.start(t0);
    osc1.stop(t0 + 1); osc2.stop(t0 + 1);
  }
  try { if (navigator.vibrate) navigator.vibrate([400, 200, 400]); } catch (e) {}
  ringTimer = setTimeout(ringCycle, PV.ringIntervalMs);
}
function stopRingtone() {
  if (nativeRinging) { nativeRinging = false; var R = ringerPlugin(); if (R) R.stop().catch(function() {}); }
  if (ringTimer) { clearTimeout(ringTimer); ringTimer = null; }
  if (ringGain) { try { ringGain.disconnect(); } catch (e) {} ringGain = null; }
  closeCallNotification();
  try { if (navigator.vibrate) navigator.vibrate(0); } catch (e) {}
}

// ── outgoing ringback (UK-style 400+450Hz double burst) ────────
// Only used when the far end says "180 Ringing" without sending early-media
// audio (SDP) of its own — if the carrier does send ringback in-band, that
// plays through the remote-audio element instead and this stays silent.
var rbCtx = null, rbTimer = null;
function startRingback() {
  if (rbCtx) return;
  try { rbCtx = new (window.AudioContext || window.webkitAudioContext)(); applySink(rbCtx, "call"); rbCtx.resume().catch(function() {}); } catch (e) { rbCtx = null; return; }
  rbCycle();
}
function rbCycle() {
  if (!rbCtx) return;
  var t0 = rbCtx.currentTime;
  var gain = rbCtx.createGain();
  gain.gain.value = 0.1;
  gain.connect(rbCtx.destination);
  [0, 0.6].forEach(function(off) {
    [400, 450].forEach(function(f) {
      var o = rbCtx.createOscillator(); o.type = "sine"; o.frequency.value = f;
      o.connect(gain); o.start(t0 + off); o.stop(t0 + off + 0.4);
    });
  });
  rbTimer = setTimeout(rbCycle, PV.ringbackIntervalMs);
}
function stopRingback() {
  if (rbTimer) { clearTimeout(rbTimer); rbTimer = null; }
  if (rbCtx) { try { rbCtx.close(); } catch (e) {} rbCtx = null; }
}

// ── view switching ─────────────────────────────────────────────
// The big green button. From another tab it lands on History (the dial view)
// with the keypad open. There: a typed number gets dialled; otherwise it
// opens/closes the keypad under the list (open by default). During a call it
// hangs up.
var dialKeypadOpen = true;
var DIALPAD_ICON = '<svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true">'
  + [3, 9, 15, 21].map(function(y) { return [5, 12, 19].map(function(x) { return '<circle cx="' + x + '" cy="' + y + '" r="2.3"/>'; }).join(""); }).join("")
  + '</svg>';
var PHONE_ICON = '<svg class="ph" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.2 3.5h3.3l1.6 4.4-2.1 1.5a11.5 11.5 0 0 0 6.6 6.6l1.5-2.1 4.4 1.6v3.3a2 2 0 0 1-2.1 2A16.9 16.9 0 0 1 3.2 5.6a2 2 0 0 1 2-2.1z"/></svg>';
// History pressed while History is already showing clears the box.
function navHistory() {
  if (onDialView()) {
    var inp = document.getElementById("dial-input");
    if (inp.value) { inp.value = ""; onDialInput(); if (histTab !== "calls") histSearch(); }
    return;
  }
  switchView("dial");
}
function onDialView() { return !document.getElementById("view-dial").classList.contains("hidden"); }
function onContactsView() { return !document.getElementById("view-contacts").classList.contains("hidden"); }
function navDialAction() {
  if (currentCall) { hangup(); return; }
  if (onContactsView()) { ctKeypadOpen = !ctKeypadOpen; updateCtKeypad(); return; }
  if (!onDialView()) { switchView("dial"); dialKeypadOpen = true; updateDialBottomVisibility(); return; }
  if (histTab !== "calls") { setHistTab("calls"); dialKeypadOpen = true; updateDialBottomVisibility(); return; }
  if (document.getElementById("dial-input").value.trim()) { dialAction(); return; }
  dialKeypadOpen = !dialKeypadOpen;
  updateDialBottomVisibility();
}
document.addEventListener("DOMContentLoaded", updateDialBottomVisibility);
document.addEventListener("DOMContentLoaded", function() { updateMobileBtn(); });

function switchView(name) {
  if (name === "history") name = "dial"; // History and the dialpad are one screen now
  if (histBulk && name !== "dial") endHistBulk();
  var views = document.querySelectorAll(".view");
  for (var i = 0; i < views.length; i++) views[i].classList.add("hidden");
  document.getElementById("view-" + name).classList.remove("hidden");
  var btns = document.querySelectorAll(".menu-btn");
  for (var j = 0; j < btns.length; j++) btns[j].classList.remove("active");
  var b = document.querySelector('.menu-btn[data-view="' + name + '"]');
  if (b) b.classList.add("active");
  if (name === "dial") { loadHistory(); loadT9Corpus(); }
  if (name === "activities") loadActivities();
  if (name === "contacts") { loadContacts(document.getElementById("contact-search").value); loadT9Corpus(); }
  if (name === "messages") loadMessages();
  updateDialBottomVisibility();
}
// A call's Notes or Transcript gets the whole screen: the bottom menu goes
// (and comes back on Details, on leaving, or when a call starts).
function updateBottomMenuHide() {
  var hide = !currentCall && currentViewName() === "call-detail" && (activeCdTab === "notes" || activeCdTab === "transcript");
  document.getElementById("bottom-menu").classList.toggle("auto-hide", hide);
}

// ── dialpad input ──────────────────────────────────────────────
var pressTimer = null, longPressFired = false;

function insertChar(c) {
  var inp = document.getElementById("dial-input");
  inp.value += c;
  onDialInput();
}

function backspace() {
  var inp = document.getElementById("dial-input");
  inp.value = inp.value.slice(0, -1);
  onDialInput();
}

document.getElementById("dial-back").addEventListener("click", function() {
  var inp = document.getElementById("dial-input");
  if (!inp.value) return;
  backspace();
  if (histTab !== "calls" && !inp.value) histSearch();
});
// ✕ clears the box (and what it was searching).
document.getElementById("dial-bksp").addEventListener("click", function() {
  var inp = document.getElementById("dial-input");
  // Empty box on Transcripts: ✕ drops the person they were narrowed to.
  if (!inp.value && histTab === "transcripts" && histTxPerson) { histTxPerson = null; inp.placeholder = txPlaceholder(); loadHistory(); return; }
  if (!inp.value) return;
  inp.value = "";
  onDialInput();
  if (histTab !== "calls") histSearch();
});

function keyDown(d) {
  if (inCall()) { padTone(d); return; }
  if (d === "0") { longPressFired = false; pressTimer = setTimeout(function() { longPressFired = true; insertChar("+"); }, PV.longPressPlusMs); return; }
  insertChar(d);
}
function keyUp(d) {
  if (inCall()) return;
  if (d === "0") { clearTimeout(pressTimer); if (!longPressFired) insertChar("0"); }
}

var pad = document.getElementById("dialpad");
pad.addEventListener("pointerdown", function(e) {
  var k = e.target.closest(".key"); if (!k) return; keyDown(k.getAttribute("data-d"));
});
pad.addEventListener("pointerup", function(e) {
  var k = e.target.closest(".key"); if (!k) return; keyUp(k.getAttribute("data-d"));
});

// ── in-call DTMF + quick text ──────────────────────────────────
var qtBuffer = "", qtTimer = null;

function inCall() { return currentCall && currentCall.state === "active"; }

function padTone(d) {
  if (d === "#") {
    var p = document.getElementById("qt-panel");
    if (!p.classList.contains("hidden")) closeQuickText(); else openQuickText();
    return;
  }
  // While quick-text panel is open, digits select a #nn code instead of DTMF.
  var panel = document.getElementById("qt-panel");
  if (!panel.classList.contains("hidden") && /^[0-9]$/.test(d)) { qtBuffer += d; tryQuickText(); return; }
  sendDtmf(d);
}

function sendDtmf(tone) {
  if (!sipSession) return;
  try {
    var sdh = sipSession.sessionDescriptionHandler;
    if (sdh && sdh.sendDtmf) { sdh.sendDtmf(tone); return; }
  } catch (e) {}
  try { if (sipSession.sendDTMF) sipSession.sendDTMF(tone); } catch (e) {}
}

// Keypad tab: unlike the dial keypad, # here is a real tone (IVRs need it),
// not the quick-text shortcut.
function sendDtmfFromPad(d) {
  if (!inCall()) return;
  sendDtmf(d);
  var el = document.getElementById("dtmf-sent");
  el.textContent = (el.textContent + d).slice(-40);
}
document.getElementById("dtmf-pad").addEventListener("pointerdown", function(e) {
  var k = e.target.closest(".key"); if (!k) return;
  e.preventDefault();
  sendDtmfFromPad(k.getAttribute("data-d"));
});

function quickTexts() {
  var out = [];
  var lines = String(settings.quickText || "").split(String.fromCharCode(10));
  for (var i = 0; i < lines.length; i++) {
    var line = lines[i].trim();
    if (!line || line.charAt(0) !== "#") continue;
    var rest = line.slice(1);
    var j = 0;
    while (j < rest.length && j < 2 && rest.charAt(j) >= "0" && rest.charAt(j) <= "9") j++;
    if (j === 0) continue;
    var code = rest.slice(0, j);
    var text = rest.slice(j).trim();
    // strip surrounding ** markers (e.g. "#1 **Order received**")
    if (text.indexOf("**") === 0) text = text.slice(2);
    if (text.length >= 2 && text.lastIndexOf("**") === text.length - 2) text = text.slice(0, -2);
    text = text.trim();
    if (text) out.push({ code: code, text: text });
  }
  return out;
}

function renderQuickText() {
  var el = document.getElementById("qt-list");
  var items = quickTexts();
  if (!items.length) { el.innerHTML = '<div class="qt-row"><span class="txt">No quick text set — add lines like <b>#1 **Order received**</b> in Settings.</span></div>'; return; }
  el.innerHTML = items.map(function(q) {
    return '<div class="qt-row" data-code="' + esc(q.code) + '" data-text="' + esc(q.text) + '"><span class="code">#' + esc(q.code) + '</span><span class="txt">' + esc(q.text) + '</span></div>';
  }).join("");
}

function openQuickText() {
  qtBuffer = "";
  renderQuickText();
  var panel = document.getElementById("qt-panel");
  panel.classList.remove("hidden");
  // auto-close after a few seconds if the user doesn't pick a code
  clearTimeout(qtTimer);
  qtTimer = setTimeout(function() { panel.classList.add("hidden"); qtBuffer = ""; }, PV.quickTextTimeoutMs);
}

function tryQuickText() {
  var items = quickTexts();
  var exact = null, prefix = false;
  for (var i = 0; i < items.length; i++) {
    if (items[i].code === qtBuffer) { exact = items[i]; break; }
    if (items[i].code.indexOf(qtBuffer) === 0) prefix = true;
  }
  if (exact) { addNoteLine(exact.text); closeQuickText(); return; }
  if (qtBuffer.length >= 2 || !prefix) { closeQuickText(); }
}

function closeQuickText() {
  clearTimeout(qtTimer);
  document.getElementById("qt-panel").classList.add("hidden");
  qtBuffer = "";
}

// Tap a quick-text row to insert it directly.
document.getElementById("qt-list").addEventListener("click", function(e) {
  var row = e.target.closest(".qt-row");
  if (!row) return;
  var text = row.getAttribute("data-text");
  if (text) addNoteLine(text);
  closeQuickText();
});

// ── call notes ─────────────────────────────────────────────────
function addNoteLine(text) {
  var ed = (typeof tinymce !== "undefined") ? tinymce.get("call-notes") : null;
  if (ed) {
    var cur = ed.getContent();
    ed.setContent(cur ? (cur + "<br>" + esc(text)) : esc(text));
  } else {
    var ta = document.getElementById("call-notes");
    var cur = ta.value;
    ta.value = cur ? (cur + String.fromCharCode(10) + text) : text;
    ta.scrollTop = ta.scrollHeight;
  }
}
// The old Jot tab put its text into the notes as one "From Jot" block; the
// pad only checks for it, so ink already read there isn't loaded back.
var JOT_NOTES_HEAD = "✍️ From Jot";
// The From Jot block's text, from the editor, its textarea, or stored html.
function getJotTextFromNotes(editorId, html) {
  var ed = (typeof tinymce !== "undefined") ? tinymce.get(editorId) : null;
  if (ed && !ed.initialized) ed = null;
  var ta = document.getElementById(editorId);
  if (!ed && html.indexOf("data-jot-text") < 0 && ta) {
    var head = JOT_NOTES_HEAD + ":", i = ta.value.indexOf(head);
    if (i < 0) return "";
    var end = ta.value.indexOf(NL + NL, i);
    return ta.value.slice(i + head.length + 1, end >= 0 ? end : undefined);
  }
  var box = document.createElement("div");
  box.innerHTML = ed ? ed.getContent() : html;
  var block = box.querySelector("[data-jot-text]");
  if (!block) return "";
  var ps = block.querySelectorAll("p"), lines = [];
  for (var k = 1; k < ps.length; k++) lines.push(ps[k].textContent.split(String.fromCharCode(160)).join(" ").trim());
  return lines.join(NL);
}
// ── Notes: one text, written by hand, typed or spoken ──────────
// The Notes tab (in a call, and a call's detail view) is the call's notes
// text with a handwriting pad under it. 🖊 Write: a Return (gesture or ↵)
// reads the pad's ink and adds it onto the end of the notes. ⌨ Type: the pad
// goes and you type in the notes. 🎙 Speak: what you say is transcribed
// (POST /dictate) and added to the end. Write/Type is remembered per device.
var NB = {
  call: { pane: "cp-pane-notes", editor: "call-notes", status: "jot-status",
    jot: function() { return liveJot; }, initJot: function() { initJotEditor(); },
    key: function() { return currentCall ? currentCall.id : null; },
    save: function() { scheduleCallSave(); },
    add: function(text) { noteSnap("call-notes"); insertNoteText("call-notes", text); scheduleCallSave(); } },
  cd: { pane: "cd-pane-notes", editor: "cd-notes", status: "cd-jot-status",
    jot: function() { return cdJot; }, initJot: function() { if (!cdJot) initCallDetailJot(); },
    key: function() { return cdOpenCallId; },
    save: function() { scheduleCallDetailSave(); },
    add: function(text) { noteSnap("cd-notes"); cdAppendNoteLine(text); } },
  fu: { pane: "fu-pane", editor: "fu-notes", status: "fu-status",
    jot: function() { return fuJot; }, initJot: function() { initFollowUpJot(); },
    key: function() { return fu ? fu.callId : null; },
    save: function() {},
    add: function(text) { noteSnap("fu-notes"); fuAppend(text); } }
};
function noteMode() { try { return localStorage.getItem("vb_noteMode") === "type" ? "type" : "write"; } catch (e) { return "write"; } }
function applyNoteMode(which) {
  var cfg = NB[which], pane = document.getElementById(cfg.pane), m = noteMode();
  pane.classList.toggle("nb-write", m === "write");
  pane.classList.toggle("nb-type", m === "type");
  var btns = pane.querySelectorAll(".nb-bar [data-nbm]");
  for (var i = 0; i < btns.length; i++) { var bm = btns[i].getAttribute("data-nbm"); if (bm !== "speak") btns[i].classList.toggle("on", bm === m); }
  setNotesInputMode(cfg.editor);
  // The pad measures itself when it's made, so only once it's on screen.
  if (m === "write") cfg.initJot();
}
function setNoteMode(which, m) {
  if (m === "type") { var j = NB[which].jot(); if (j) j.commit(); } // ink still on the pad goes into the text
  try { localStorage.setItem("vb_noteMode", m); } catch (e) {}
  applyNoteMode(which);
  if (m === "type") focusNotesEnd(NB[which].editor);
}
// The pad's tools (pen, draw, erase, undo, zoom, clear, ↵) go into the
// Write/Type/Speak bar, before the status; a pad made again replaces them.
function mountJotToolbar(which, host) {
  var bar = document.querySelector('.nb-bar[data-nb="' + which + '"]'), tb = host.querySelector(".jt-toolbar");
  var old = bar.querySelectorAll(".jt-toolbar");
  for (var i = 0; i < old.length; i++) old[i].remove();
  if (tb) bar.insertBefore(tb, bar.querySelector(".nb-status"));
}
function setNbStatus(which, msg) { var el = document.getElementById(NB[which].status); if (el) el.textContent = msg; }
// Adds the text onto the end of the notes, carrying on the last paragraph
// after a space (or a new paragraph if the notes end with something else,
// e.g. a list or an image). Without the editor (still loading), into the
// stored html.
function appendNoteLine(editorId, text, getHtml, setHtml) {
  var ed = (typeof tinymce !== "undefined") ? tinymce.get(editorId) : null;
  if (ed && !ed.initialized) ed = null;
  if (ed) {
    var body = ed.getBody(), last = body.lastElementChild;
    if (last && last.nodeName === "P" && !last.querySelector("img")) {
      var cur = last.textContent.split(NBSP).join(" ").trim();
      if (!cur) last.textContent = NBSP + text;
      else {
        var br = last.lastChild;   // drop a trailing <br> so the words follow on
        if (br && br.nodeName === "BR") br.remove();
        last.appendChild(ed.getDoc().createTextNode(leadSpace(last.textContent) + text));
      }
    } else ed.dom.add(body, "p", {}, ed.dom.encode(NBSP + text));
    ed.undoManager.add();
    try { ed.getWin().scrollTo(0, ed.getDoc().documentElement.scrollHeight); } catch (e) {}
    return;
  }
  if (setHtml) {
    var h = (getHtml() || "").trimEnd();
    if (/<[/]p>$/i.test(h) && !/<p[^>]*>[ ]*<[/]p>$/i.test(h)) setHtml(h.slice(0, -4) + " " + esc(text) + "</p>");
    else setHtml(h + "<p>&nbsp;" + esc(text) + "</p>");
  }
  var ta = document.getElementById(editorId);
  if (ta) ta.value = (ta.value.trim() ? ta.value.trimEnd() : "") + " " + text;
}
function cdAppendNoteLine(text) {
  insertNoteText("cd-notes", text, function() { return cdLoadedNotes.notes_html || ""; }, function(h) { cdLoadedNotes.notes_html = h; });
  scheduleCallDetailSave();
}
function focusNotesEnd(editorId) {
  var ed = (typeof tinymce !== "undefined") ? tinymce.get(editorId) : null;
  if (ed && ed.initialized) { ed.focus(); ed.selection.select(ed.getBody(), true); ed.selection.collapse(false); return; }
  var ta = document.getElementById(editorId);
  if (ta) ta.focus();
}
// 🎙 Speak: record until tapped again (at most NOTE_MAX_SECONDS), then add
// the words to the end of the notes of the call it was started on.
var dictation = null;   // { which, key, rec, stream, timer, btn, discard }
function toggleDictation(which) {
  if (dictation) { var same = dictation.which === which; stopDictation(false); if (same) return; }
  if (!navigator.mediaDevices || !window.MediaRecorder) { setNbStatus(which, "This device can't record"); return; }
  var btn = document.querySelector('.nb-bar[data-nb="' + which + '"] [data-nbm="speak"]');
  var d = { which: which, key: NB[which].key(), btn: btn };
  dictation = d;
  navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, noiseSuppression: true, autoGainControl: true } }).then(function(stream) {
    if (dictation !== d) { stream.getTracks().forEach(function(t) { t.stop(); }); return; }
    var rec = new MediaRecorder(stream), chunks = [], started = Date.now();
    d.rec = rec; d.stream = stream;
    rec.ondataavailable = function(e) { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = function() {
      clearInterval(d.timer);
      stream.getTracks().forEach(function(t) { t.stop(); });
      btn.classList.remove("rec"); btn.textContent = "🎙 Speak";
      if (dictation === d) dictation = null;
      if (d.discard || !chunks.length) { setNbStatus(which, ""); return; }
      setNbStatus(which, "Writing it down…");
      new Blob(chunks, { type: rec.mimeType }).arrayBuffer().then(function(buf) {
        return audioToWav(buf, 16000, NOTE_MAX_SECONDS, "at most 3 minutes at a time");
      }).then(function(wav) {
        return fetch(API + "/dictate", { method: "POST", headers: { "Content-Type": "audio/wav" }, body: wav });
      }).then(function(r) { return r.json(); }).then(function(res) {
        if (res.error) throw new Error(res.error);
        if (NB[which].key() !== d.key) { setNbStatus(which, ""); return; } // moved to another call
        if (!res.text) { setNbStatus(which, "Didn't catch that"); return; }
        NB[which].add(res.text);
        setNbStatus(which, "");
      }).catch(function(err) { setNbStatus(which, "Couldn't transcribe: " + err.message); });
    };
    var tick = function() {
      var secs = Math.floor((Date.now() - started) / 1000);
      btn.textContent = "■ Stop " + fmtDur(secs);
      if (secs >= NOTE_MAX_SECONDS) stopDictation(false);
    };
    btn.classList.add("rec");
    setNbStatus(which, "Listening…");
    tick();
    d.timer = setInterval(tick, 500);
    rec.start();
  }).catch(function(err) {
    if (dictation === d) dictation = null;
    setNbStatus(which, "No microphone: " + err.message);
  });
}
function stopDictation(discard) {
  var d = dictation;
  if (!d) return;
  dictation = null;
  d.discard = discard;
  if (d.rec && d.rec.state !== "inactive") d.rec.stop();
  else if (d.btn) { d.btn.classList.remove("rec"); d.btn.textContent = "🎙 Speak"; }
}
document.addEventListener("click", function(e) {
  var b = e.target.closest(".nb-bar [data-nbm]");
  if (!b) return;
  var which = b.closest(".nb-bar").getAttribute("data-nb"), m = b.getAttribute("data-nbm");
  if (m === "speak") toggleDictation(which);
  else if (m === "followup") openFollowUp(which);
  else setNoteMode(which, m);
});

// ── in-call panel: caller name + tabs ───────────────────────────
var activeCpTab = "notes";
var currentCallPartner = null;

function showCallPanel(show) {
  document.getElementById("call-panel").classList.toggle("hidden", !show);
  if (!show) { closeQuickText(); currentCallPartner = null; document.getElementById("dtmf-sent").textContent = ""; return; }
  if (activeCpTab === "keypad" && !inCall()) activeCpTab = "notes";
  updateCallPanelCaller();
  switchCallTab(activeCpTab || "notes");
}

// Who's on the line: Odoo contact, else the phone's own contact, else the
// caller-ID name, else just the number.
function callerName() {
  if (!currentCall) return "";
  if (currentCall.name) return currentCall.name;
  var dev = deviceContactFor(currentCall.remote);
  return (dev && dev.name) || currentCall.cidName || "";
}
function callerLabel() {
  if (!currentCall) return "";
  var n = callerName(), num = currentCall.remote || "";
  return n && num && n !== num ? n + " — " + num : n || num || "Unknown caller";
}
function updateCallPanelCaller() {
  var el = document.getElementById("cp-caller-name");
  if (!currentCall) return;
  el.textContent = callerLabel();
  currentCallPartner = null;
  var call = currentCall;
  fetch(API + "/caller-lookup?number=" + encodeURIComponent(currentCall.remote)).then(function(r){return r.json();}).then(function(d){
    if (!currentCall || currentCall !== call) return;
    if (d.found) {
      currentCallPartner = { id: d.id, name: d.name };
      var had = callerName();
      currentCall.name = d.name;
      el.textContent = callerLabel();
      if (!currentCall.conf) document.getElementById("banner-remote").textContent = callerLabel();
      // Still ringing in the background: re-show the notification with the name.
      if (callNotif && currentCall.state === "ringing" && had !== d.name) showCallNotification(callerLabel());
      if (activeCpTab === "sales") loadQuotationsTab();
      if (activeCpTab === "emails") loadEmailsTab();
    }
    // Likely spam (src/spam.ts): say so in place of the auto-made name.
    if (d.spam && (!d.found || /^[0-9][0-9][/][0-9][0-9][/][0-9][0-9] /.test(d.name || ""))) {
      currentCall.name = "⚠️ Likely spam";
      el.textContent = callerLabel();
      if (!currentCall.conf) document.getElementById("banner-remote").textContent = callerLabel();
      if (callNotif && currentCall.state === "ringing") showCallNotification(callerLabel());
    }
  }).catch(function(){});
}

function switchCallTab(tab) {
  activeCpTab = tab;
  var tabs = document.querySelectorAll(".cp-tab");
  for (var i = 0; i < tabs.length; i++) tabs[i].classList.toggle("active", tabs[i].getAttribute("data-tab") === tab);
  var panes = document.querySelectorAll(".cp-pane");
  for (var j = 0; j < panes.length; j++) panes[j].classList.toggle("hidden", panes[j].id !== "cp-pane-" + tab);
  if (tab === "notes" && !tinyReady["call-notes"]) loadTinyMce().then(initCallNotesEditor).catch(function() {});
  if (tab === "history") loadCallHistoryTab();
  if (tab === "sales") loadQuotationsTab();
  if (tab === "emails") loadEmailsTab();
  if (tab === "notes") applyNoteMode("call");
  document.getElementById("banner-keypad").classList.toggle("active", tab === "keypad");
}

// ── Jot: handwriting canvas (perfect-freehand, vendored inline — ~5KB, no
// network request, no framework) ────────────────────────────────
// Vendored from perfect-freehand@1.2.3 (MIT, github.com/steveruizok/perfect-freehand).
var PerfectFreehand=(()=>{var Q=Object.defineProperty;var zn=Object.getOwnPropertyDescriptor;var An=Object.getOwnPropertyNames;var bn=Object.prototype.hasOwnProperty;var In=(n,t)=>{for(var r in t)Q(n,r,{get:t[r],enumerable:!0})},Tn=(n,t,r,u)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of An(t))!bn.call(n,i)&&i!==r&&Q(n,i,{get:()=>t[i],enumerable:!(u=zn(t,i))||u.enumerable});return n};var jn=n=>Tn(Q({},"__esModule",{value:!0}),n);var Nn={};In(Nn,{default:()=>Kn,getStroke:()=>yn,getStrokeOutlinePoints:()=>dn,getStrokePoints:()=>xn});var{PI:wn}=Math,F=wn+1e-4,rn=.5,un=[1,1];function on(n,t,r,u=i=>i){return n*u(.5-t*(.5-r))}var{min:U}=Math;function gn(n,t,r){let u=U(1,t/r);return U(1,n+(U(1,1-u)-n)*(u*.275))}function Fn(n){return[-n[0],-n[1]]}function g(n,t){return[n[0]+t[0],n[1]+t[1]]}function en(n,t,r){return n[0]=t[0]+r[0],n[1]=t[1]+r[1],n}function L(n,t){return[n[0]-t[0],n[1]-t[1]]}function X(n,t,r){return n[0]=t[0]-r[0],n[1]=t[1]-r[1],n}function y(n,t){return[n[0]*t,n[1]*t]}function V(n,t,r){return n[0]=t[0]*r,n[1]=t[1]*r,n}function On(n,t){return[n[0]/t,n[1]/t]}function vn(n){return[n[1],-n[0]]}function W(n,t){let r=t[0];return n[0]=t[1],n[1]=-r,n}function sn(n,t){return n[0]*t[0]+n[1]*t[1]}function Rn(n,t){return n[0]===t[0]&&n[1]===t[1]}function _n(n){return Math.hypot(n[0],n[1])}function cn(n,t){let r=n[0]-t[0],u=n[1]-t[1];return r*r+u*u}function Mn(n){return On(n,_n(n))}function qn(n,t){return Math.hypot(n[1]-t[1],n[0]-t[0])}function Y(n,t,r){let u=Math.sin(r),i=Math.cos(r),e=n[0]-t[0],o=n[1]-t[1],c=e*i-o*u,v=e*u+o*i;return[c+t[0],v+t[1]]}function ln(n,t,r,u){let i=Math.sin(u),e=Math.cos(u),o=t[0]-r[0],c=t[1]-r[1],v=o*e-c*i,P=o*i+c*e;return n[0]=v+r[0],n[1]=P+r[1],n}function fn(n,t,r){return g(n,y(L(t,n),r))}function Bn(n,t,r,u){let i=r[0]-t[0],e=r[1]-t[1];return n[0]=t[0]+i*u,n[1]=t[1]+e*u,n}function mn(n,t,r){return g(n,y(t,r))}var l=[0,0],d=[0,0],x=[0,0];function Cn(n,t){let r=mn(n,Mn(vn(L(n,g(n,[1,1])))),-t),u=[],i=1/13;for(let e=i;e<=1;e+=i)u.push(Y(r,n,F*2*e));return u}function Dn(n,t,r){let u=[],i=1/r;for(let e=i;e<=1;e+=i)u.push(Y(t,n,F*e));return u}function En(n,t,r){let u=L(t,r),i=y(u,.5),e=y(u,.51);return[L(n,i),L(n,e),g(n,e),g(n,i)]}function Gn(n,t,r,u){let i=[],e=mn(n,t,r),o=1/u;for(let c=o;c<1;c+=o)i.push(Y(e,n,F*3*c));return i}function Hn(n,t,r){return[g(n,y(t,r)),g(n,y(t,r*.99)),L(n,y(t,r*.99)),L(n,y(t,r))]}function hn(n,t,r){return n===!1||n===void 0?0:n===!0?Math.max(t,r):n}function Jn(n,t,r){return n.slice(0,10).reduce((u,i)=>{let e=i.pressure;return t&&(e=gn(u,i.distance,r)),(u+e)/2},n[0].pressure)}function dn(n,t={}){let{size:r=16,smoothing:u=.5,thinning:i=.5,simulatePressure:e=!0,easing:o=s=>s,start:c={},end:v={},last:P=!1}=t,{cap:M=!0,easing:O=s=>s*(2-s)}=c,{cap:f=!0,easing:h=s=>--s*s*s+1}=v;if(n.length===0||r<=0)return[];let p=n[n.length-1].runningLength,A=hn(c.taper,r,p),b=hn(v.taper,r,p),Z=(r*u)**2,I=[],z=[],$=Jn(n,e,r),a=on(r,i,n[n.length-1].pressure,o),C,D=n[0].vector,T=n[0].point,R=T,S=T,k=R,E=!1;for(let s=0;s<n.length;s++){let{pressure:K}=n[s],{point:m,vector:j,distance:Ln,runningLength:w}=n[s],q=s===n.length-1;if(!q&&p-w<3)continue;i?(e&&(K=gn($,Ln,r)),a=on(r,i,K,o)):a=r/2,C===void 0&&(C=a);let Pn=w<A?O(w/A):1,Sn=p-w<b?h((p-w)/b):1;a=Math.max(.01,a*Math.min(Pn,Sn));let nn=(q?n[s]:n[s+1]).vector,N=q?1:sn(j,nn),kn=sn(j,D)<0&&!E,tn=N!==null&&N<0;if(kn||tn){W(l,D),V(l,l,a);for(let B=0;B<=1;B+=.07692307692307693)X(d,m,l),ln(d,d,m,F*B),S=[d[0],d[1]],I.push(S),en(x,m,l),ln(x,x,m,F*-B),k=[x[0],x[1]],z.push(k);T=S,R=k,tn&&(E=!0);continue}if(E=!1,q){W(l,j),V(l,l,a),I.push(L(m,l)),z.push(g(m,l));continue}Bn(l,nn,j,N),W(l,l),V(l,l,a),X(d,m,l),S=[d[0],d[1]],(s<=1||cn(T,S)>Z)&&(I.push(S),T=S),en(x,m,l),k=[x[0],x[1]],(s<=1||cn(R,k)>Z)&&(z.push(k),R=k),$=K,D=j}let G=[n[0].point[0],n[0].point[1]],H=n.length>1?[n[n.length-1].point[0],n[n.length-1].point[1]]:g(n[0].point,[1,1]),J=[],_=[];if(n.length===1){if(!(A||b)||P)return Cn(G,C||a)}else{A||b&&n.length===1||(M?J.push(...Dn(G,z[0],13)):J.push(...En(G,I[0],z[0])));let s=vn(Fn(n[n.length-1].vector));b||A&&n.length===1?_.push(H):f?_.push(...Gn(H,s,a,29)):_.push(...Hn(H,s,a))}return I.concat(_,z.reverse(),J)}var an=[0,0];function pn(n){return n!=null&&n>=0}function xn(n,t={}){let{streamline:r=.5,size:u=16,last:i=!1}=t;if(n.length===0)return[];let e=.15+(1-r)*.85,o=Array.isArray(n[0])?n:n.map(({x:f,y:h,pressure:p=rn})=>[f,h,p]);if(o.length===2){let f=o[1];o=o.slice(0,-1);for(let h=1;h<5;h++)o.push(fn(o[0],f,h/4))}o.length===1&&(o=[...o,[...g(o[0],un),...o[0].slice(2)]]);let c=[{point:[o[0][0],o[0][1]],pressure:pn(o[0][2])?o[0][2]:.25,vector:[...un],distance:0,runningLength:0}],v=!1,P=0,M=c[0],O=o.length-1;for(let f=1;f<o.length;f++){let h=i&&f===O?[o[f][0],o[f][1]]:fn(M.point,o[f],e);if(Rn(M.point,h))continue;let p=qn(h,M.point);if(P+=p,f<O&&!v){if(P<u)continue;v=!0}X(an,M.point,h),M={point:h,pressure:pn(o[f][2])?o[f][2]:rn,vector:Mn(an),distance:p,runningLength:P},c.push(M)}return c[0].vector=c[1]?.vector||[0,0],c}function yn(n,t={}){return dn(xn(n,t),t)}var Kn=yn;return jn(Nn);})();

// ── Jot engine: Jot (one auto-growing, word-wrapping page of handwriting,
// read into the notes) / Draw (freehand pencil ink) / Erase, undo, zoom, save/load ──
var JOT_INK = "#e9ecef";
var JOT_STROKE_OPTS = { size: 5, thinning: 0.6, smoothing: 0.5, streamline: 0.5 };
// End-of-word detection: a stroke on a new line (see jtOnNewLine) is always a
// new word; otherwise a new stroke starts a new word only when BOTH
//   pause since the previous stroke lifted >= PV.jotNewWordPauseMs
//   AND gap (on screen, mm) between the new stroke and the word so far >= PV.jotNewWordGapMm.
// Anything else joins the current word. Separately, a word settles (is laid
// out into its box) after PV.jotWordSettleMs with no new stroke; that is
// final — the raw ink moves into the text flow, so there is nothing left to
// measure a gap against.
var JOT_PX_PER_MM = JOT_DEFAULT_PX_PER_MM;  // CSS px per real mm
function jtStartsNewWord(pauseMs, gapMm) {
  return pauseMs >= PV.jotNewWordPauseMs && gapMm >= PV.jotNewWordGapMm;
}
// Gap (logical px) between the word so far and a new stroke, measured along
// the writing direction: the sideways gap, or how far the stroke sits wholly
// BELOW the word (the next line). Space above the word doesn't count, so a
// T's crossbar, an i/j dot or an accent written above the letter stays part
// of the word however high it floats, as long as it overlaps it sideways.
function jtWordGap(word, stroke) {
  var dx = Math.max(0, word.minX - stroke.maxX, stroke.minX - word.maxX);
  var below = Math.max(0, stroke.minY - word.maxY);
  return Math.max(dx, below);
}
// Writing on the next line down always starts a new word, however quickly:
// the stroke's middle sits at least PV.jotNewLineMm (on screen) below the
// bottom of the word so far. Descenders and a T's crossbar never get there.
function jtOnNewLine(word, stroke, scale) {
  var midY = (stroke.minY + stroke.maxY) / 2;
  return (midY - word.maxY) * scale / JOT_PX_PER_MM >= PV.jotNewLineMm;
}
// Cap the leveling rotation: a lone near-vertical stroke (e.g. a single "l")
// has no horizontal spread, so the best-fit line through it is ~90° and
// would otherwise get "leveled" straight into a horizontal line.
var JOT_MAX_TILT = 30 * Math.PI / 180;
var JOT_LINE_HEIGHT = 42;
var JOT_WORD_HEIGHT = 26;     // normalized word height (logical px)
var JOT_WORD_GAP = 10;
var JOT_PARA_MARGIN = 14;
var JOT_PARA_TOP = 32;
// A standalone tap (near-zero movement) reads as a period, not a letter —
// left to the normal word-height scaling it would blow up into a blob
// (the height floor that scaling divides by is much bigger than a tap).
var JOT_DOT_MAX_RAW = 6;   // raw local px — a lone stroke this small or smaller is a tap
var JOT_DOT_SCALE = 0.5;   // fixed small render scale for a period
var JOT_DOT_WIDTH = 8;     // layout width reserved for a period
// Jot-mode commands: a single continuous stroke with one corner — two straight,
// roughly perpendicular legs (see jtClassifyGesture). The pen's path decides it,
// in order: e.g. "left-down" is draw leftward, turn, draw downward. Two paths
// are commands, chosen in Parameters (Jot: gestures):
//   Backspace  (default left-down)  undoes the in-progress word, or the last
//              committed action if nothing's in progress.
//   Return     (default down-left)  inserts a line break: the next word starts
//              on the next line, left-aligned.
// Each leg must be reasonably long and straight, so ordinary letters (which
// curve) are never mistaken for a command.
var JOT_GESTURE_MIN_LEN = 22;         // screen px — minimum net travel per leg (zoom-independent)
var JOT_GESTURE_STRAIGHTNESS = 0.7;   // net displacement / actual path length, per leg
var JOT_GESTURE_AXIS_DOMINANCE = 1.6; // one axis must outrun the other by this ratio, per leg
// The page box (one per Jot page) word-wraps at its width and grows down.
var JOT_BOX_MIN_WIDTH = 80;
var JOT_BOX_MIN_HEIGHT = JOT_PARA_TOP + JOT_LINE_HEIGHT;
var JOT_BOX_GAP = 10;        // space between handwriting boxes (a Return starts a new one)

function jtOutline(pts) { return PerfectFreehand.getStroke(pts, JOT_STROKE_OPTS); }
function jtFillOutline(ctx, outline) {
  if (!outline || outline.length < 3) return;
  ctx.beginPath();
  ctx.moveTo(outline[0][0], outline[0][1]);
  for (var i = 1; i < outline.length; i++) ctx.lineTo(outline[i][0], outline[i][1]);
  ctx.closePath();
  ctx.fill();
}
function jtBBox(pts) {
  var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (var i = 0; i < pts.length; i++) {
    var x = pts[i][0], y = pts[i][1];
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
  }
  return { minX: minX, minY: minY, maxX: maxX, maxY: maxY };
}
function jtBBoxUnion(a, b) {
  return { minX: Math.min(a.minX, b.minX), minY: Math.min(a.minY, b.minY), maxX: Math.max(a.maxX, b.maxX), maxY: Math.max(a.maxY, b.maxY) };
}
// Straight-line direction of one leg of a candidate gesture stroke — the
// dominant cardinal axis + sign of its net displacement — or null if it's
// too short/curved/diagonal to count as a deliberate straight leg.
function jtLegDir(pts, scale) {
  var p0 = pts[0], pN = pts[pts.length - 1];
  var dx = pN[0] - p0[0], dy = pN[1] - p0[1];
  var net = Math.hypot(dx, dy);
  if (net * (scale || 1) < JOT_GESTURE_MIN_LEN) return null;
  var pathLen = 0;
  for (var i = 1; i < pts.length; i++) pathLen += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  if (!pathLen || net / pathLen < JOT_GESTURE_STRAIGHTNESS) return null;
  var adx = Math.abs(dx), ady = Math.abs(dy);
  if (adx > ady * JOT_GESTURE_AXIS_DOMINANCE) return { axis: "x", sign: dx < 0 ? -1 : 1 };
  if (ady > adx * JOT_GESTURE_AXIS_DOMINANCE) return { axis: "y", sign: dy < 0 ? -1 : 1 };
  return null;
}
// The point of a stroke that deviates furthest from the straight line
// between its endpoints — the corner of an L-shaped gesture stroke.
function jtFindCorner(pts) {
  var p0 = pts[0], pN = pts[pts.length - 1];
  var cx = pN[0] - p0[0], cy = pN[1] - p0[1];
  var chordLen = Math.hypot(cx, cy) || 1;
  var ux = cx / chordLen, uy = cy / chordLen;
  var best = -1, bestDist = -1;
  for (var i = 1; i < pts.length - 1; i++) {
    var vx = pts[i][0] - p0[0], vy = pts[i][1] - p0[1];
    var proj = vx * ux + vy * uy;
    var perpx = vx - proj * ux, perpy = vy - proj * uy;
    var dist = Math.hypot(perpx, perpy);
    if (dist > bestDist) { bestDist = dist; best = i; }
  }
  return best;
}
// Classifies a single completed Jot-mode stroke as the "backspace" or
// "return" L-shaped command (see the constants above), or null if it's just
// ordinary handwriting.
function jtClassifyGesture(pts, scale) {
  if (pts.length < 3) return null;
  var corner = jtFindCorner(pts);
  if (corner < 1 || corner > pts.length - 2) return null;
  var leg1 = jtLegDir(pts.slice(0, corner + 1), scale);
  var leg2 = jtLegDir(pts.slice(corner), scale);
  if (!leg1 || !leg2 || leg1.axis === leg2.axis) return null;
  // The command is the pen's path: the first leg's direction, then the
  // second's ("left-down" = draw leftward, turn, draw downward). Order matters,
  // so the same two legs drawn the other way round can be a different command.
  // Which path is Backspace and which is Return is set in Parameters
  // (Jot: gestures); anything else, including a plain "L", is just ink.
  var code = jtDirName(leg1) + "-" + jtDirName(leg2);
  if (code === PV.jotGestureBackspace) return "backspace";
  if (code === PV.jotGestureReturn) return "return";
  return null;
}
function jtDirName(l) { return l.axis === "x" ? (l.sign < 0 ? "left" : "right") : (l.sign < 0 ? "up" : "down"); }
// Best-fit line through a whole written run's combined points -> rotation
// to level it, and the run's own centroid (mx,my) to rotate around.
function jtPCAFrame(pts) {
  var n = pts.length, mx = 0, my = 0;
  for (var i = 0; i < n; i++) { mx += pts[i][0]; my += pts[i][1]; }
  mx /= n; my /= n;
  var sxx = 0, syy = 0, sxy = 0;
  for (i = 0; i < n; i++) { var dx = pts[i][0] - mx, dy = pts[i][1] - my; sxx += dx * dx; syy += dy * dy; sxy += dx * dy; }
  var angle;
  // A run with little to no horizontal spread (e.g. a single vertical
  // stroke like "I" or "l") has no reliable tilt to measure — sxy is just
  // noise there, and atan2 turns that noise into an essentially random
  // +/-90 degree result. Rather than clamp that noise to +/-JOT_MAX_TILT
  // (still visibly wrong, and unstable in sign), treat it as untilted.
  if (Math.sqrt(sxx / n) < Math.sqrt(syy / n) * PV.jotUntiltedSpread) {
    angle = 0;
  } else {
    angle = 0.5 * Math.atan2(2 * sxy, sxx - syy);
    // Handwriting is only ever leveled clockwise (or left untilted), never
    // counterclockwise — a negative (counterclockwise) result gets zeroed,
    // not mirrored, since mirroring would invent a tilt that was never there.
    angle = Math.min(0, angle);
    angle = Math.max(-JOT_MAX_TILT, angle);
  }
  return { mx: mx, my: my, angle: angle };
}
function jtToLocal(pt, frame) {
  var cos = Math.cos(-frame.angle), sin = Math.sin(-frame.angle);
  var dx = pt[0] - frame.mx, dy = pt[1] - frame.my;
  return [dx * cos - dy * sin, dx * sin + dy * cos];
}
// Lay out one word from its raw strokes — the strokes are never split again
// here; word boundaries are decided only by jtStartsNewWord (pause AND gap).
// The word's own extent decides its rotation and scale. "prevRotate"/
// "prevScale" are the previously-committed word's (or null), borrowed by a
// word of 1-2 strokes since that's too little ink for its own leveling/sizing
// estimate to be reliable.
function jtMakeWord(strokes, prevRotate, prevScale) {
  var allPts = [];
  for (var i = 0; i < strokes.length; i++) for (var j = 0; j < strokes[i].length; j++) allPts.push(strokes[i][j]);
  var frame = jtPCAFrame(allPts);
  function extent(angle) {
    var f = { mx: frame.mx, my: frame.my, angle: angle };
    var e = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity };
    for (var k = 0; k < allPts.length; k++) {
      var lp = jtToLocal(allPts[k], f);
      if (lp[0] < e.minX) e.minX = lp[0]; if (lp[0] > e.maxX) e.maxX = lp[0];
      if (lp[1] < e.minY) e.minY = lp[1]; if (lp[1] > e.maxY) e.maxY = lp[1];
    }
    return e;
  }
  var own = extent(frame.angle);
  var ownH = Math.max(own.maxY - own.minY, PV.jotMinRunHeight);
  var isDot = strokes.length === 1 && (own.maxX - own.minX) <= JOT_DOT_MAX_RAW && (own.maxY - own.minY) <= JOT_DOT_MAX_RAW;
  var isShort = strokes.length <= 2;
  var useRotate = (isShort && typeof prevRotate === "number") ? prevRotate : frame.angle;
  var useScale = (isShort && typeof prevScale === "number") ? prevScale : Math.min(JOT_WORD_HEIGHT / ownH, PV.jotRunScaleMax);
  // Borrowing a different angle than the word was leveled at: recompute its
  // extent against that angle so the anchor matches the rendered rotation.
  var e = useRotate === frame.angle ? own : extent(useRotate);
  var cos2 = Math.cos(useRotate), sin2 = Math.sin(useRotate);
  return {
    rawStrokes: strokes,
    anchor: [e.minX * cos2 - e.maxY * sin2 + frame.mx, e.minX * sin2 + e.maxY * cos2 + frame.my],
    rotate: useRotate,
    scale: isDot ? JOT_DOT_SCALE : useScale,
    width: isDot ? JOT_DOT_WIDTH : Math.max(e.maxX - e.minX, PV.jotMinWordWidth) * useScale,
    height: JOT_WORD_HEIGHT,
    dot: isDot
  };
}

// notesText, if given, links the page's text to the call's notes:
// save(text) stores a conversion or edit, saved() returns what's there.
// The handwriting is read automatically (PV.jotAutoConvertMs after the last
// finished word) and saved into the notes; Aa shows/edits that text.
// pad, if given, makes it the Notes tab's handwriting pad instead: nothing
// is read until a Return (gesture or ↵), then that ink is read, its text is
// handed to pad.onLine(text) (added to the end of the notes) and the ink
// leaves the pad. pad.alreadyInNotes() says whether ink saved by the old
// Jot tab was already read into the notes (then it isn't loaded back).
function createJot(hostEl, onChange, notesText, pad) {
  hostEl.innerHTML = "";
  hostEl.classList.add("jt-wrap");

  var toolbar = document.createElement("div");
  toolbar.className = "jt-toolbar";
  toolbar.innerHTML =
    '<button class="jt-btn jt-mode active" data-mode="jot" title="Jot: handwriting, read into the notes">🖊️</button>' +
    '<button class="jt-btn jt-mode" data-mode="draw" title="Freehand drawing">✏️</button>' +
    '<button class="jt-btn jt-mode" data-mode="erase" title="Erase">🧽</button>' +
    '<span class="jt-sep"></span>' +
    '<button class="jt-btn" data-act="undo" title="Undo">↶</button>' +
    '<button class="jt-btn" data-act="zoomout" title="Zoom out">−</button>' +
    '<button class="jt-btn jt-zoom-label" data-act="zoomreset" title="Reset zoom">100%</button>' +
    '<button class="jt-btn" data-act="zoomin" title="Zoom in">+</button>' +
    '<span class="jt-sep"></span>' +
    '<button class="jt-btn ghost" data-act="clear" title="Clear all">🗑</button>' +
    (pad ? '<button class="jt-btn jt-totext" data-act="commit" title="Return: read this line into the notes">↵</button>'
      : '<button class="jt-btn jt-totext" data-act="totext" title="Show / edit the text saved to Notes (tap again for the ink)">Aa</button>') +
    '<span class="jt-wordinfo" title="Last stroke: pause, gap from the word, and the decision"></span>' +
    '<span class="jt-convinfo"></span>';
  hostEl.appendChild(toolbar);
  var convInfo = toolbar.querySelector(".jt-convinfo");

  var canvasWrap = document.createElement("div");
  canvasWrap.className = "jt-canvas-wrap";
  var canvas = document.createElement("canvas");
  canvasWrap.appendChild(canvas);
  hostEl.appendChild(canvasWrap);
  var textView = document.createElement("div");
  textView.className = "jt-text hidden";
  hostEl.appendChild(textView);

  var ctx = canvas.getContext("2d");
  var dpr = window.devicePixelRatio || 1;
  // The canvas element always exactly fills its viewport (never grows with
  // content) — the document itself is unbounded, and "camera" below is the
  // window onto it. This keeps the canvas backing store viewport-sized
  // (cheap, no browser canvas-size limits) instead of trying to size a DOM
  // element to hold everything ever written.
  var viewportW = Math.max(PV.jotViewportMinW, canvasWrap.getBoundingClientRect().width || hostEl.getBoundingClientRect().width || 320);
  var viewportH = Math.max(PV.jotViewportMinH, canvasWrap.getBoundingClientRect().height || 420);
  canvas.width = viewportW * dpr;
  canvas.height = viewportH * dpr;
  canvas.style.width = viewportW + "px";
  canvas.style.height = viewportH + "px";
  canvas.style.touchAction = "none";
  // DOC_WIDTH is only informational (persisted for reference / as an SVG
  // width floor) — the page box wraps at the width it was opened at.
  var DOC_WIDTH = viewportW;
  function updateDocWidth() {
    DOC_WIDTH = Math.max(160, viewportW / camera.scale);
  }

  // One page box, always there and always the write target in Jot mode, so
  // writing starts the moment the tab opens. It spans the screen width at
  // 100% zoom and grows downward as words are laid out.
  var mode = "jot";       // "jot" | "draw" | "erase" | null (deselected -> pan/zoom)
  var camera = { x: 0, y: 0, scale: 1 }; // document-space coords of viewport top-left, and zoom
  var nextId = 1;
  var drawStrokes = {};   // id -> { points:[[x,y,p],...], bbox } — freehand pencil ink, not in the box
  var box = { wrapWidth: Math.max(JOT_BOX_MIN_WIDTH, viewportW), h: JOT_BOX_MIN_HEIGHT, words: [], segs: [] };
  var actions = [];        // undo log (words/breaks, strokes, erases — not pan/zoom)
  var current = null;      // in-progress stroke while pointer is down
  var writingWord = null;  // { strokes:[...], bbox } — raw ink of the word being written
  var wordPauseTimer = null;
  var lastStrokeUpAt = 0;  // performance.now() when the last Jot stroke lifted
  var strokeDownAt = 0;    // performance.now() when the in-progress Jot stroke landed
  var erasing = false;
  var activePointers = {}; // pointerId -> {x,y}, for pan/pinch-zoom
  var panState = null;     // {x,y} last client point, while 1 finger drags with no tool selected
  var pinchState = null;   // {dist, anchorDoc}, while 2 fingers are down

  // Text conversion state. textSig() names the words currently on the page;
  // convertedSig is the one the notes' text was read from, so a conversion
  // only runs when the words actually changed (drawing never triggers one).
  // Each box is read on its own: segTexts caches a box's text by its words
  // (segSig), so only the box that changed is sent again.
  var jotTextCache = null, jotTextMode = false, jotTextSaveTimer = null;
  var convertTimer = null, convertSeq = 0, convertedSig = "";
  var segTexts = {}, segReading = {};
  // Pad mode: ink being read (drawn faded), and the reads in order, so lines
  // reach the notes in the order they were written.
  var readingIds = {}, padChain = Promise.resolve();

  function notifyChange() { scheduleAutoConvert(); if (onChange) onChange(); }

  function pointerIds() { return Object.keys(activePointers); }
  function pointerDistance(ids) {
    var a = activePointers[ids[0]], b = activePointers[ids[1]];
    return Math.hypot(a.x - b.x, a.y - b.y);
  }
  function pointerMidpoint(ids) {
    var a = activePointers[ids[0]], b = activePointers[ids[1]];
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  }
  function updateZoomLabel() {
    var label = toolbar.querySelector(".jt-zoom-label");
    if (label) label.textContent = Math.round(camera.scale * 100) + "%";
  }

  // Lays the words out into boxes stacked down the page: each Return (a
  // hidden marker word, see jtBreakWord) closes the box it ends and starts a
  // new one below. Each box word-wraps at wrapWidth and grows with its words.
  // A Return in a box with no words yet does nothing, so there's never an
  // empty box above another.
  function relayoutBox() {
    var segs = [], seg = null, top = 0;
    function openSeg() { seg = { top: top, h: JOT_BOX_MIN_HEIGHT, words: [], closed: false, line: 0, x: JOT_PARA_MARGIN }; segs.push(seg); }
    function sizeSeg() {
      seg.h = Math.max(Math.ceil(JOT_PARA_TOP + seg.line * JOT_LINE_HEIGHT + JOT_PARA_MARGIN + PV.jotBoxBottomPad), JOT_BOX_MIN_HEIGHT);
      top = seg.top + seg.h + JOT_BOX_GAP;
    }
    var maxWidth = box.wrapWidth - JOT_PARA_MARGIN * 2;
    openSeg();
    for (var i = 0; i < box.words.length; i++) {
      var w = box.words[i];
      if (w.isBreak) {
        w.line = seg.line; w.x = JOT_PARA_MARGIN; w.y = seg.top + JOT_PARA_TOP;
        if (seg.words.length) { seg.closed = true; sizeSeg(); openSeg(); }
        continue;
      }
      if (seg.x + w.width > maxWidth && seg.x > JOT_PARA_MARGIN) { seg.line++; seg.x = JOT_PARA_MARGIN; }
      w.line = seg.line;
      w.x = seg.x;
      w.y = seg.top + JOT_PARA_TOP + seg.line * JOT_LINE_HEIGHT;
      seg.x += w.width + JOT_WORD_GAP;
      seg.words.push(w);
    }
    sizeSeg();
    box.segs = segs;
    box.h = seg.top + seg.h;
  }

  function hasText() {
    for (var i = 0; i < box.words.length; i++) if (!box.words[i].isBreak) return true;
    return false;
  }
  function textSig() {
    var ids = [];
    for (var i = 0; i < box.words.length; i++) ids.push(box.words[i].id);
    return ids.join(",");
  }

  function redraw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, viewportW, viewportH);
    if (!box.words.length && !writingWord && !current && !Object.keys(drawStrokes).length) {
      ctx.fillStyle = "#666";
      ctx.font = "14px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(mode === "draw" ? "Draw anywhere" : "Write here", viewportW / 2, viewportH / 2);
      ctx.textAlign = "start";
    }
    // Everything below is drawn in document space; this transform maps it
    // through the camera (pan + zoom) onto the viewport-sized canvas.
    ctx.setTransform(camera.scale * dpr, 0, 0, camera.scale * dpr, -camera.x * camera.scale * dpr, -camera.y * camera.scale * dpr);
    ctx.strokeStyle = "#3a3a3a";
    ctx.lineWidth = 1 / camera.scale;
    for (var si = 0; si < box.segs.length; si++) {
      var sg = box.segs[si];
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(2, sg.top + 2, box.wrapWidth - 4, sg.h - 4, 8);
      else ctx.rect(2, sg.top + 2, box.wrapWidth - 4, sg.h - 4);
      ctx.stroke();
    }
    ctx.fillStyle = JOT_INK;
    for (var id in drawStrokes) jtFillOutline(ctx, jtOutline(drawStrokes[id].points));
    for (var wi = 0; wi < box.words.length; wi++) {
      var w = box.words[wi];
      if (w.isBreak) continue;
      ctx.save();
      if (readingIds[w.id]) ctx.globalAlpha = 0.35;
      ctx.translate(w.x, w.y);
      ctx.rotate(-w.rotate);
      ctx.scale(w.scale, w.scale);
      ctx.translate(-w.anchor[0], -w.anchor[1]);
      for (var s = 0; s < w.rawStrokes.length; s++) jtFillOutline(ctx, jtOutline(w.rawStrokes[s]));
      ctx.restore();
    }
    if (writingWord) for (var ws = 0; ws < writingWord.strokes.length; ws++) jtFillOutline(ctx, jtOutline(writingWord.strokes[ws]));
    if (current) jtFillOutline(ctx, jtOutline(current.points));
  }

  // A Return is stored as its own zero-width "word" (rather than a flag
  // deferred onto whatever gets written next) so it's captured in the
  // actions/words log — and therefore in getJSON()/undo — the instant the
  // gesture fires, and can never be silently lost if nothing follows it.
  function jtBreakWord(id) {
    return { id: id, isBreak: true, rawStrokes: [], anchor: [0, 0], rotate: 0, scale: 1, width: 0, height: JOT_WORD_HEIGHT };
  }
  function wordFromAction(a) {
    return { id: a.id, rawStrokes: a.rawStrokes, anchor: a.anchor, rotate: a.rotate, scale: a.scale, width: a.width, height: a.height, dot: !!a.dot };
  }

  // Rebuilds the words/ink from the action log (undo).
  function rebuildFromActions() {
    drawStrokes = {}; box.words = [];
    for (var i = 0; i < actions.length; i++) {
      var a = actions[i];
      if (a.type === "add-stroke") drawStrokes[a.id] = { points: a.points, bbox: jtBBox(a.points) };
      else if (a.type === "erase-stroke") delete drawStrokes[a.targetId];
      else if (a.type === "add-word") box.words.push(wordFromAction(a));
      else if (a.type === "add-break") box.words.push(jtBreakWord(a.id));
      else if (a.type === "erase-word") { for (var j = 0; j < box.words.length; j++) if (box.words[j].id === a.targetId) { box.words.splice(j, 1); break; } }
    }
    relayoutBox();
  }

  function toLogical(clientX, clientY) {
    var r = canvas.getBoundingClientRect();
    var sx = (clientX - r.left) / r.width * viewportW;
    var sy = (clientY - r.top) / r.height * viewportH;
    return [sx / camera.scale + camera.x, sy / camera.scale + camera.y];
  }

  // The rotation/scale to hand a short (1-2 stroke) word that's about to be
  // finalized — the last real (non-break, non-period) word's own, so a single
  // letter follows the size and slant of the line it's sitting on instead of
  // leveling/sizing itself off too little ink to do that reliably.
  function jtLastWordRef() {
    for (var i = box.words.length - 1; i >= 0; i--) if (!box.words[i].isBreak && !box.words[i].dot) return box.words[i];
    return null;
  }

  // The stroke ends in the right-hand PV.jotEdgeZonePct of the visible
  // writing area (where the screen is now panned and zoomed to).
  function jtAtRightEdge(bbox) {
    if (!(PV.jotEdgeZonePct > 0)) return false;
    return (bbox.maxX - camera.x) * camera.scale >= viewportW * (1 - PV.jotEdgeZonePct / 100);
  }
  // The word ran up to the edge: lay it out and read the line now, instead
  // of after the settle and auto-convert delays.
  function settleAtEdge() {
    finalizeWord();
    if (convertTimer) { clearTimeout(convertTimer); convertTimer = null; }
    if (notesText) autoConvert();
  }
  function finalizeWord() {
    if (wordPauseTimer) { clearTimeout(wordPauseTimer); wordPauseTimer = null; }
    var added = commitWritingWord();
    writingWord = null;
    redraw();
    if (added) notifyChange();
  }
  // Adds writingWord to the box as a laid-out word (without clearing
  // writingWord); returns true if there was something to add.
  function commitWritingWord() {
    if (!writingWord || !writingWord.strokes.length) return false;
    var lastWord = jtLastWordRef();
    var t = jtMakeWord(writingWord.strokes, lastWord ? lastWord.rotate : null, lastWord ? lastWord.scale : null);
    var action = { type: "add-word", id: nextId++, rawStrokes: t.rawStrokes, anchor: t.anchor, rotate: t.rotate, scale: t.scale, width: t.width, height: t.height };
    if (t.dot) action.dot = true;
    actions.push(action);
    box.words.push(wordFromAction(action));
    relayoutBox();
    return true;
  }
  // Runs fn with the in-progress word temporarily laid out, so a save
  // captures it — then takes it back out. Autosave must never end a word:
  // it runs ~1s after every stroke, so finalizing here split words at any
  // pause between strokes (e.g. a T's stem committed before its crossbar).
  function withPendingWord(fn) {
    var added = commitWritingWord();
    try { return fn(); }
    finally { if (added) { actions.pop(); box.words.pop(); relayoutBox(); } }
  }

  // Takes back the last committed action. Callers deal with an in-progress word first (see jtGestureBackspace).
  function doUndo() {
    if (!actions.length) return;
    actions.pop();
    rebuildFromActions();
    writingWord = null;
    redraw();
    notifyChange();
  }

  // Backspace (path set in Parameters): an in-progress (not yet settled)
  // word is discarded first — same as backspacing mid-word in a text editor.
  // Otherwise it's a real Undo of the last committed action.
  function jtGestureBackspace() {
    if (wordPauseTimer) { clearTimeout(wordPauseTimer); wordPauseTimer = null; }
    if (writingWord) { writingWord = null; redraw(); notifyChange(); return; }
    doUndo();
  }
  // Return (path set in Parameters): commits whatever preceded the gesture,
  // then inserts a hidden marker (see jtBreakWord) that starts a new box. The
  // finished box is read straight away in the background while writing
  // carries on in the new one.
  function jtGestureReturn() {
    if (pad) { commitPad(); return; }
    finalizeWord();
    var id = nextId++;
    actions.push({ type: "add-break", id: id });
    box.words.push(jtBreakWord(id));
    relayoutBox();
    // Keep the new box on screen.
    var last = box.segs[box.segs.length - 1];
    var bottom = last.top + last.h + JOT_BOX_GAP;
    if ((bottom - camera.y) * camera.scale > viewportH) camera.y = bottom - viewportH / camera.scale;
    redraw();
    notifyChange();
    convertText();
  }

  function hitTest(lx, ly) {
    var pad = PV.jotHitPad;
    for (var id in drawStrokes) {
      var bx = drawStrokes[id].bbox;
      if (lx >= bx.minX - pad && lx <= bx.maxX + pad && ly >= bx.minY - pad && ly <= bx.maxY + pad) return { kind: "stroke", id: id };
    }
    for (var wi = box.words.length - 1; wi >= 0; wi--) {
      var w = box.words[wi];
      if (w.isBreak) continue;
      if (lx >= w.x - pad && lx <= w.x + w.width + pad && ly >= w.y - w.height - pad && ly <= w.y + pad) return { kind: "word", id: w.id };
    }
    return null;
  }

  function eraseAt(lx, ly) {
    var hit = hitTest(lx, ly);
    if (!hit) return;
    if (hit.kind === "stroke") { delete drawStrokes[hit.id]; actions.push({ type: "erase-stroke", targetId: hit.id }); }
    else {
      for (var j = 0; j < box.words.length; j++) if (box.words[j].id === hit.id) { box.words.splice(j, 1); break; }
      relayoutBox();
      actions.push({ type: "erase-word", targetId: hit.id });
    }
    redraw();
    notifyChange();
  }

  function onDown(e) {
    activePointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = pointerIds();
    // Two or more simultaneous touches are always a pinch/pan on the camera,
    // no matter which tool is selected — ink is only ever drawn by a single
    // active pointer (two fingers fed in as strokes garbled words and their
    // scale).
    if (ids.length >= 2) {
      if (current) { current = null; redraw(); }
      erasing = false;
      panState = null;
      var downIds = ids.slice(0, 2);
      var mid = pointerMidpoint(downIds);
      pinchState = { dist: pointerDistance(downIds), anchorDoc: toLogical(mid.x, mid.y) };
      return;
    }
    if (!mode) {
      // No tool selected: single-finger panning of the camera.
      panState = { x: e.clientX, y: e.clientY };
      pinchState = null;
      return;
    }
    canvas.setPointerCapture(e.pointerId);
    var p = toLogical(e.clientX, e.clientY);
    var pressure = e.pointerType === "mouse" ? PV.jotDefaultPressure : (e.pressure || PV.jotDefaultPressure);
    if (mode === "erase") { erasing = true; eraseAt(p[0], p[1]); return; }
    if (mode === "jot") {
      // Starting a new stroke always cancels any pending "finalize the word
      // on pause" timer — otherwise a slightly-longer-than-usual pause
      // before the next letter can fire mid-stroke and split the word.
      if (wordPauseTimer) { clearTimeout(wordPauseTimer); wordPauseTimer = null; }
      if (convertTimer) { clearTimeout(convertTimer); convertTimer = null; }
    }
    strokeDownAt = performance.now();
    current = { points: [[p[0], p[1], pressure]] };
    redraw();
  }
  function onMove(e) {
    if (activePointers[e.pointerId]) activePointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = pointerIds();
    if (ids.length >= 2 && pinchState) {
      var downIds = ids.slice(0, 2);
      var mid = pointerMidpoint(downIds);
      var d = pointerDistance(downIds);
      if (d) {
        var newScale = Math.max(PV.jotZoomMin, Math.min(PV.jotZoomMax, camera.scale * (d / pinchState.dist)));
        pinchState.dist = d;
        var r = canvas.getBoundingClientRect();
        var sx = (mid.x - r.left) / r.width * viewportW;
        var sy = (mid.y - r.top) / r.height * viewportH;
        camera.scale = newScale;
        camera.x = pinchState.anchorDoc[0] - sx / newScale;
        camera.y = pinchState.anchorDoc[1] - sy / newScale;
        updateZoomLabel();
        updateDocWidth();
        redraw();
      }
      e.preventDefault();
      return;
    }
    if (!mode) {
      if (ids.length === 1 && panState) {
        var dx = e.clientX - panState.x, dy = e.clientY - panState.y;
        panState = { x: e.clientX, y: e.clientY };
        camera.x -= dx / camera.scale;
        camera.y -= dy / camera.scale;
        redraw();
        e.preventDefault();
      }
      return;
    }
    var p = toLogical(e.clientX, e.clientY);
    if (mode === "erase") { if (erasing) eraseAt(p[0], p[1]); return; }
    if (!current) return; // mid-pinch (this pointer was cancelled when a 2nd finger landed)
    var pressure = e.pointerType === "mouse" ? PV.jotDefaultPressure : (e.pressure || PV.jotDefaultPressure);
    current.points.push([p[0], p[1], pressure]);
    redraw();
  }
  function onUp(e) {
    delete activePointers[e.pointerId];
    var ids = pointerIds();
    if (ids.length < 2) pinchState = null;
    panState = (!mode && ids.length === 1) ? { x: activePointers[ids[0]].x, y: activePointers[ids[0]].y } : null;
    if (!mode) return;
    if (pinchState) return; // still mid-pinch (a 3rd+ finger lifted) — not the end of a stroke
    if (mode === "erase") { erasing = false; return; }
    if (!current) return;
    var stroke = current;
    current = null;
    if (stroke.points.length < 2) stroke.points.push([stroke.points[0][0] + 0.1, stroke.points[0][1] + 0.1, stroke.points[0][2]]);
    if (mode === "jot") {
      // A single-stroke L-shaped command (see jtClassifyGesture) is checked
      // before treating the stroke as ink — a real command never gets added
      // to the word as a stray mark.
      var gestureCmd = jtClassifyGesture(stroke.points, camera.scale);
      if (gestureCmd === "backspace") { jtGestureBackspace(); redraw(); return; }
      if (gestureCmd === "return") { jtGestureReturn(); redraw(); return; }

      var bbox = jtBBox(stroke.points);
      var pauseMs = lastStrokeUpAt ? Math.max(0, strokeDownAt - lastStrokeUpAt) : Infinity;
      lastStrokeUpAt = performance.now();
      var gapMm = writingWord ? jtWordGap(writingWord.bbox, bbox) * camera.scale / JOT_PX_PER_MM : Infinity;
      var newLine = !!writingWord && jtOnNewLine(writingWord.bbox, bbox, camera.scale);
      var joins = !!writingWord && !newLine && !jtStartsNewWord(pauseMs, gapMm);
      toolbar.querySelector(".jt-wordinfo").textContent = writingWord
        ? (pauseMs / 1000).toFixed(2) + "s · " + gapMm.toFixed(1) + "mm · " + (joins ? "same word" : newLine ? "NEW line" : "NEW word")
        : "new word";
      if (joins) {
        writingWord.strokes.push(stroke.points);
        writingWord.bbox = jtBBoxUnion(writingWord.bbox, bbox);
      } else {
        finalizeWord();
        writingWord = { strokes: [stroke.points], bbox: bbox };
      }
      if (wordPauseTimer) clearTimeout(wordPauseTimer);
      // No room left on the line for more writing: don't wait for the pauses.
      var atEdge = jtAtRightEdge(bbox);
      if (atEdge) toolbar.querySelector(".jt-wordinfo").textContent += " · end of line";
      wordPauseTimer = atEdge ? setTimeout(settleAtEdge, PV.jotEdgeSettleMs) : setTimeout(finalizeWord, PV.jotWordSettleMs);
      redraw();
      if (onChange) onChange();
    } else {
      var id = nextId++;
      drawStrokes[id] = { points: stroke.points, bbox: jtBBox(stroke.points) };
      actions.push({ type: "add-stroke", id: id, points: stroke.points });
      redraw();
      notifyChange();
    }
  }

  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);

  // Zooms while keeping the document point under (pivotClientX, pivotClientY)
  // — the viewport center by default — fixed on screen.
  function setZoom(scale, pivotClientX, pivotClientY) {
    var newScale = Math.max(PV.jotZoomMin, Math.min(PV.jotZoomMax, scale));
    var r = canvas.getBoundingClientRect();
    var px = (pivotClientX != null) ? pivotClientX : (r.left + r.width / 2);
    var py = (pivotClientY != null) ? pivotClientY : (r.top + r.height / 2);
    var anchorDoc = toLogical(px, py);
    camera.scale = newScale;
    var sx = (px - r.left) / r.width * viewportW;
    var sy = (py - r.top) / r.height * viewportH;
    camera.x = anchorDoc[0] - sx / newScale;
    camera.y = anchorDoc[1] - sy / newScale;
    updateZoomLabel();
    updateDocWidth();
    redraw();
  }

  function syncToolbar() {
    var btns = toolbar.querySelectorAll(".jt-mode");
    for (var i = 0; i < btns.length; i++) btns[i].classList.toggle("active", btns[i].getAttribute("data-mode") === mode);
  }

  // ── automatic handwriting → text (Workers AI), saved into the notes ──
  function setConvInfo(msg) { convInfo.textContent = msg; }
  function scheduleAutoConvert() {
    if (!notesText) return;
    if (convertTimer) clearTimeout(convertTimer);
    convertTimer = setTimeout(autoConvert, PV.jotAutoConvertMs);
  }
  function autoConvert() {
    convertTimer = null;
    // Mid-word: wait for it to settle (finalizeWord schedules us again).
    if (writingWord || current) return;
    if (textSig() !== convertedSig) convertText();
  }
  function segSig(seg) {
    var ids = [];
    for (var i = 0; i < seg.words.length; i++) ids.push(seg.words[i].id);
    return ids.join(",");
  }
  // One box's words (not the freehand drawing), on their own.
  function segSVG(seg) {
    var wSvg = Math.ceil(Math.max(DOC_WIDTH, box.wrapWidth)), h = Math.ceil(seg.h + 10);
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + wSvg + ' ' + h + '" width="' + wSvg + '" height="' + h + '"><rect width="100%" height="100%" fill="#1e1e1e"/>';
    for (var wi = 0; wi < seg.words.length; wi++) {
      var w = seg.words[wi];
      var deg = (-w.rotate * 180 / Math.PI).toFixed(2);
      svg += '<g transform="translate(' + w.x.toFixed(2) + ',' + (w.y - seg.top).toFixed(2) + ') rotate(' + deg + ') scale(' + w.scale.toFixed(4) + ') translate(' + (-w.anchor[0]).toFixed(2) + ',' + (-w.anchor[1]).toFixed(2) + ')">';
      for (var s = 0; s < w.rawStrokes.length; s++) svg += jtOutlineToPath(jtOutline(w.rawStrokes[s]));
      svg += '</g>';
    }
    return svg + '</svg>';
  }
  // The recogniser breaks lines where the box wrapped them: those go, so a
  // box is one line of text, and only the Return that closed it is kept.
  function jtOneLine(text) {
    return String(text || "").split(String.fromCharCode(10)).map(function(l) { return l.trim(); }).filter(Boolean).join(" ");
  }
  // Sends every box not read yet (in the background — writing carries on);
  // once all are in, joins them into the notes' text.
  function convertText() {
    if (convertTimer) { clearTimeout(convertTimer); convertTimer = null; }
    var gen = convertSeq, missing = false;
    box.segs.forEach(function(seg) {
      if (!seg.words.length) return;
      var sig = segSig(seg);
      if (sig in segTexts) return;
      missing = true;
      if (segReading[sig]) return;
      segReading[sig] = true;
      jotToImage(segSVG(seg)).then(function(image) {
        return fetch(API + "/jot-to-text", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image: image }) });
      }).then(function(r) { return r.json(); }).then(function(d) {
        if (gen !== convertSeq) return;
        delete segReading[sig];
        if (d.error) throw new Error(d.error);
        segTexts[sig] = jtOneLine(d.text);
        convertText();
      }).catch(function(err) {
        if (gen !== convertSeq) return;
        delete segReading[sig];
        setConvInfo("Read failed");
        if (jotTextMode) textView.innerHTML = '<span class="jt-text-note">Conversion failed: ' + esc(err.message) + '</span>';
      });
    });
    if (missing) { setConvInfo("Reading…"); return; }
    var text = "";
    box.segs.forEach(function(seg) {
      if (seg.words.length) text += segTexts[segSig(seg)] + (seg.closed ? String.fromCharCode(10) : "");
    });
    var sig = textSig();
    if (sig === convertedSig && text === jotTextCache) return;
    convertedSig = sig;
    jotTextCache = text;
    if (notesText) notesText.save(jotTextCache);
    setConvInfo(jotTextCache ? "In Notes ✓" : "");
    if (jotTextMode) renderJotTextEditor(jotTextCache ? "Saved to Notes ✓" : "");
  }
  // Seeds segTexts from text already in the notes, when it still splits
  // into exactly one line per box (it won't after an Aa edit added lines).
  function seedSegTexts(text) {
    var lines = String(text || "").split(String.fromCharCode(10)), withWords = [];
    box.segs.forEach(function(seg) { if (seg.words.length) withWords.push(seg); });
    var lastClosed = withWords.length && withWords[withWords.length - 1].closed;
    if (lastClosed) { if (lines[lines.length - 1] !== "") return; lines.pop(); }
    if (lines.length !== withWords.length) return;
    withWords.forEach(function(seg, i) { segTexts[segSig(seg)] = lines[i]; });
  }

  // Pad mode Return: read the ink on the pad (not already being read) into
  // the notes, then take it off the pad. Writing carries on meanwhile.
  function commitPad() {
    finalizeWord();
    var words = box.words.filter(function(w) { return !w.isBreak && !readingIds[w.id]; });
    if (!words.length) return;
    var ids = {};
    words.forEach(function(w) { ids[w.id] = 1; readingIds[w.id] = 1; });
    var gen = convertSeq;
    var image = jotToImage(segSVG({ top: 0, h: box.h, words: words }));
    setConvInfo("Reading…");
    redraw();
    padChain = padChain.then(function() { return image; }).then(function(img) {
      return fetch(API + "/jot-to-text", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image: img }) });
    }).then(function(r) { return r.json(); }).then(function(d) {
      if (gen !== convertSeq) return;
      if (d.error) throw new Error(d.error);
      var text = jtOneLine(d.text);
      if (text) pad.onLine(text);
      for (var id in ids) delete readingIds[id];
      actions = actions.filter(function(a) { return !((a.type === "add-word" && ids[a.id]) || (a.type === "erase-word" && ids[a.targetId])); });
      rebuildFromActions();
      if (!box.words.length) camera.y = 0;
      redraw();
      setConvInfo(text ? "" : "Couldn't read that line");
      if (onChange) onChange();
    }).catch(function(err) {
      if (gen !== convertSeq) return;
      for (var id in ids) delete readingIds[id];
      redraw();
      setConvInfo("Couldn't read it: ↵ to try again");
    });
  }

  // Aa: swap the ink for the text that's in the notes, editable.
  function setTextMode(on) {
    if (!on) flushJotTextSave();
    jotTextMode = on;
    canvasWrap.classList.toggle("hidden", on);
    textView.classList.toggle("hidden", !on);
    toolbar.querySelector('[data-act="totext"]').classList.toggle("armed", on);
    if (on) showJotText();
  }
  function showJotText() {
    finalizeWord();
    if (!hasText()) { textView.innerHTML = '<span class="jt-text-note">Nothing written yet</span>'; return; }
    if (textSig() === convertedSig && jotTextCache !== null) { renderJotTextEditor(""); return; }
    textView.innerHTML = '<span class="jt-text-note">Converting handwriting…</span>';
    convertText();
  }
  // Editable text; changes autosave into the notes (debounced). The next
  // handwriting change re-reads the page and replaces the text.
  function renderJotTextEditor(status) {
    textView.innerHTML = '<textarea class="jt-text-edit" placeholder="(no text recognised)"></textarea><div class="jt-text-note jt-text-saved"></div>';
    var ta = textView.querySelector("textarea"), st = textView.querySelector(".jt-text-saved");
    ta.value = jotTextCache || "";
    st.textContent = status;
    ta.addEventListener("input", function() {
      jotTextCache = ta.value;
      if (!notesText) return;
      st.textContent = "Saving…";
      clearTimeout(jotTextSaveTimer);
      jotTextSaveTimer = setTimeout(function() {
        jotTextSaveTimer = null;
        notesText.save(jotTextCache);
        st.textContent = "Saved to Notes ✓";
      }, PV.jotTextAutosaveMs);
    });
  }
  function flushJotTextSave() {
    if (!jotTextSaveTimer) return;
    clearTimeout(jotTextSaveTimer);
    jotTextSaveTimer = null;
    if (notesText) notesText.save(jotTextCache || "");
  }

  function resetAll() {
    if (wordPauseTimer) { clearTimeout(wordPauseTimer); wordPauseTimer = null; }
    writingWord = null; current = null;
    actions = []; drawStrokes = {}; box.words = [];
    segTexts = {}; segReading = {}; readingIds = {};
    relayoutBox();
    camera.x = 0; camera.y = 0;
  }

  toolbar.addEventListener("click", function(e) {
    var btn = e.target.closest(".jt-btn");
    if (!btn) return;
    if (btn.getAttribute("data-act") === "totext") { setTextMode(!jotTextMode); return; }
    if (btn.getAttribute("data-act") === "commit") { commitPad(); return; }
    // Any other tool goes back to the ink first.
    if (jotTextMode) setTextMode(false);
    var m = btn.getAttribute("data-mode");
    if (m) {
      finalizeWord();
      mode = (mode === m) ? null : m;
      syncToolbar();
      redraw();
      return;
    }
    var act = btn.getAttribute("data-act");
    // Same rule as the Backspace gesture: a word still being written goes first;
    // only when there is none does Undo take back the last committed action.
    if (act === "undo") jtGestureBackspace();
    else if (act === "zoomin") setZoom(camera.scale * PV.jotZoomStep);
    else if (act === "zoomout") setZoom(camera.scale / PV.jotZoomStep);
    else if (act === "zoomreset") setZoom(1);
    else if (act === "clear") { resetAll(); setZoom(1); notifyChange(); }
  });

  relayoutBox();
  redraw();

  var api = {
    // Reset for a new call: nothing is written back to the notes.
    clear: function() {
      convertSeq++;
      if (convertTimer) { clearTimeout(convertTimer); convertTimer = null; }
      resetAll();
      convertedSig = ""; jotTextCache = null; setConvInfo("");
      camera.scale = 1; updateZoomLabel(); updateDocWidth(); redraw();
    },
    isEmpty: function() { return actions.length === 0 && !writingWord; },
    // Pad: read whatever ink is waiting (e.g. on switching to typing).
    commit: function() { if (pad) commitPad(); },
    getJSON: function() { return withPendingWord(function() {
      var ds = [], id;
      for (id in drawStrokes) ds.push({ id: id, points: drawStrokes[id].points });
      var words = box.words.map(function(w) { return w.isBreak ? { id: w.id, isBreak: true } : { id: w.id, rawStrokes: w.rawStrokes, anchor: w.anchor, rotate: w.rotate, scale: w.scale, width: w.width, height: w.height, dot: !!w.dot }; });
      // textSig: which words the notes' text was read from, so a reload
      // knows whether it's stale (e.g. the page closed mid-conversion).
      return { v: 3, canvasWidth: DOC_WIDTH, textSig: convertedSig, drawStrokes: ds, boxes: [{ id: 0, x: 0, y: 0, wrapWidth: box.wrapWidth, words: words }] };
    }); },
    // textOnly: just the box's words, for reading the handwriting.
    getSVG: function(textOnly) { return withPendingWord(function() {
      var maxY = box.h + 10, maxX = Math.max(DOC_WIDTH, box.wrapWidth);
      var id;
      if (!textOnly) for (id in drawStrokes) { maxY = Math.max(maxY, drawStrokes[id].bbox.maxY); maxX = Math.max(maxX, drawStrokes[id].bbox.maxX); }
      var h = Math.ceil(maxY + 20);
      var wSvg = Math.ceil(maxX);
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + wSvg + ' ' + h + '" width="' + wSvg + '" height="' + h + '"><rect width="100%" height="100%" fill="#1e1e1e"/>';
      if (!textOnly) for (id in drawStrokes) svg += jtOutlineToPath(jtOutline(drawStrokes[id].points));
      for (var wi = 0; wi < box.words.length; wi++) {
        var w = box.words[wi];
        if (w.isBreak) continue;
        var deg = (-w.rotate * 180 / Math.PI).toFixed(2);
        svg += '<g transform="translate(' + w.x.toFixed(2) + ',' + w.y.toFixed(2) + ') rotate(' + deg + ') scale(' + w.scale.toFixed(4) + ') translate(' + (-w.anchor[0]).toFixed(2) + ',' + (-w.anchor[1]).toFixed(2) + ')">';
        for (var s = 0; s < w.rawStrokes.length; s++) svg += jtOutlineToPath(jtOutline(w.rawStrokes[s]));
        svg += '</g>';
      }
      svg += '</svg>';
      return svg;
    }); },
    loadJSON: function(data) {
      // Loaded content becomes seed entries in the action log (not just
      // direct state) so it replays correctly through rebuildFromActions()
      // — otherwise the first Undo after loading would rebuild from an
      // empty log and wipe the loaded content instead of the last edit.
      convertSeq++;
      if (convertTimer) { clearTimeout(convertTimer); convertTimer = null; }
      resetAll();
      function seedId(id) { if (nextId <= Number(id)) nextId = Number(id) + 1; }
      function seedWord(w) {
        if (w.isBreak) { actions.push({ type: "add-break", id: w.id }); return; }
        actions.push({ type: "add-word", id: w.id, rawStrokes: w.rawStrokes, anchor: w.anchor, rotate: w.rotate, scale: w.scale, width: w.width, height: w.height, dot: !!w.dot });
      }
      // nextId first goes past every saved id, so the breaks minted below
      // to join old boxes can't collide with one.
      var oldWords = [], bi, wi;
      if (data && data.boxes) for (bi = 0; bi < data.boxes.length; bi++) oldWords = oldWords.concat(data.boxes[bi].words || []);
      else if (data && data.words) oldWords = data.words;
      for (wi = 0; wi < oldWords.length; wi++) seedId(oldWords[wi].id);
      if (data && data.drawStrokes) for (var i = 0; i < data.drawStrokes.length; i++) {
        var d = data.drawStrokes[i];
        actions.push({ type: "add-stroke", id: d.id, points: d.points });
        seedId(d.id);
      }
      if (data && data.boxes) {
        // Older saves could hold several boxes: they become one page, each
        // old box starting on a new line.
        for (var j = 0; j < data.boxes.length; j++) {
          var bws = data.boxes[j].words || [];
          if (j > 0 && bws.length) { var bid = nextId++; actions.push({ type: "add-break", id: bid }); }
          for (var k = 0; k < bws.length; k++) seedWord(bws[k]);
        }
      } else if (data && data.words) {
        // Legacy (v1): a single flat page of words.
        for (var m = 0; m < data.words.length; m++) seedWord(data.words[m]);
      }
      // Pad: ink the old Jot tab already read into the notes stays there as
      // text; only unread ink (and drawings) comes back onto the pad.
      if (pad) {
        var sig0 = (function() { rebuildFromActions(); return textSig(); })();
        var read = hasText() && (data && typeof data.textSig === "string" ? data.textSig === sig0 : pad.alreadyInNotes());
        if (read) actions = actions.filter(function(a) { return a.type === "add-stroke" || a.type === "erase-stroke"; });
        rebuildFromActions();
        redraw();
        return;
      }
      rebuildFromActions();
      redraw();
      // Text already in the notes is current if it was read from exactly
      // these words (or, for saves from before textSig, if there is any).
      var prev = notesText ? notesText.saved() : "";
      var sig = textSig();
      var upToDate = data && typeof data.textSig === "string" ? data.textSig === sig : !!prev;
      if (upToDate || !hasText()) { convertedSig = sig; jotTextCache = prev || ""; if (upToDate) seedSegTexts(prev); }
      else { convertedSig = null; jotTextCache = null; scheduleAutoConvert(); }
    },
    destroy: function() {
      flushJotTextSave();
      finalizeWord();
      // A conversion still pending or in flight is dropped (this page's
      // notes may belong to another call by the time it lands); the stale
      // textSig in the saved JSON makes the next open re-read it.
      convertSeq++;
      if (convertTimer) { clearTimeout(convertTimer); convertTimer = null; }
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
    }
  };
  return api;
}
// Jot SVG (light ink on dark) → dark-on-white JPEG data URL for the vision
// model, at most JOT_OCR_MAX_W wide.
var JOT_OCR_MAX_W = 1000, JOT_OCR_MAX_H = 4000;
// ── Notes handwriting strip (Gboard-style) ──────────────────────
// A strip at the bottom of Notes with two white lines and a dotted one
// between them. Write a word or a few; after a short pause
// (PV.hwPauseMs) the ink slides off to the left and is read
// (POST /jot-to-text), and the words go into the notes: at the end, or
// where you tapped in the text. Writing carries on while it reads; the
// strip also slides left as you near its right edge. The keys beside the
// strip (same box) act on the text, after any ink still being read: ⌫,
// word ⌫, undo, tab, return, and ✓ reads the ink now. With ink still on
// the strip, ⌫ takes back a stroke and word ⌫ clears it. opts: onText(text), status(msg), key(op).
function createHwPad(host, opts) {
  host.innerHTML = "";
  host.classList.add("hw-wrap");
  // One box: the strip, with its keys in a small grid on the right.
  var box = document.createElement("div");
  box.className = "hw-box";
  var wrap = document.createElement("div");
  wrap.className = "hw-pad";
  var cv = document.createElement("canvas");
  wrap.appendChild(cv);
  box.style.height = Math.max(96, Math.round(PV.hwLineGap * 1.85)) + "px";
  box.appendChild(wrap);
  var keys = document.createElement("div");
  keys.className = "hw-keys";
  keys.innerHTML = '<button data-key="bs" title="Backspace (with ink on the strip: take back a stroke)">⌫</button>'
    + '<button data-key="wbs" title="Delete the last word (with ink on the strip: clear it)">⌫w</button>'
    + '<button data-key="undo" title="Undo the last change to the text">↶</button>'
    + '<button data-key="tab" title="Tab">⇥</button>'
    + '<button data-key="read" title="Read the ink now">✓</button>'
    + '<button data-key="ret" title="New line">↵</button>';
  box.appendChild(keys);
  host.appendChild(box);
  var g = cv.getContext("2d");
  var W = 0, H = 0, dpr = 1, strokes = [], cur = null, curId = null, timer = null, reading = 0, dead = false, anim = null;
  var chain = Promise.resolve();
  function size() {
    var r = wrap.getBoundingClientRect();
    if (!r.width || !r.height) return;
    dpr = window.devicePixelRatio || 1; W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cv.style.width = W + "px"; cv.style.height = H + "px";
    draw();
  }
  var ro = window.ResizeObserver ? new ResizeObserver(size) : null;
  if (ro) ro.observe(wrap); else window.addEventListener("resize", size);
  function guides() {
    var gap = Math.min(PV.hwLineGap, H * 0.8), top = (H - gap) * 0.4, base = top + gap, mid = top + gap * PV.hwMidline;
    g.lineWidth = 1.5; g.strokeStyle = "rgba(255,255,255,.85)"; g.setLineDash([]);
    g.beginPath(); g.moveTo(10, top); g.lineTo(W - 10, top); g.moveTo(10, base); g.lineTo(W - 10, base); g.stroke();
    g.lineWidth = 1.2; g.strokeStyle = "rgba(255,255,255,.55)"; g.setLineDash([3, 6]);
    g.beginPath(); g.moveTo(10, mid); g.lineTo(W - 10, mid); g.stroke();
    g.setLineDash([]);
  }
  function path(ctx, pts, dx, k, ox, oy) {
    ctx.beginPath();
    var X = function(p) { return (p[0] + dx - ox) * k; }, Y = function(p) { return (p[1] - oy) * k; };
    if (pts.length === 1) { ctx.arc(X(pts[0]), Y(pts[0]), ctx.lineWidth / 2, 0, Math.PI * 2); ctx.fill(); return; }
    ctx.moveTo(X(pts[0]), Y(pts[0]));
    for (var i = 1; i < pts.length - 1; i++) {
      ctx.quadraticCurveTo(X(pts[i]), Y(pts[i]), (X(pts[i]) + X(pts[i + 1])) / 2, (Y(pts[i]) + Y(pts[i + 1])) / 2);
    }
    ctx.lineTo(X(pts[pts.length - 1]), Y(pts[pts.length - 1]));
    ctx.stroke();
  }
  function draw() {
    if (!W) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    guides();
    g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = 3;
    for (var i = 0; i < strokes.length; i++) {
      var st = strokes[i];
      g.globalAlpha = st.alpha;
      g.strokeStyle = g.fillStyle = "#e9ecef";
      path(g, st.pts, st.dx, 1, 0, 0);
    }
    g.globalAlpha = 1;
  }
  function bbox(list) {
    var b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
    list.forEach(function(st) { st.pts.forEach(function(p) {
      var x = p[0] + st.dx;
      if (x < b.x0) b.x0 = x; if (x > b.x1) b.x1 = x;
      if (p[1] < b.y0) b.y0 = p[1]; if (p[1] > b.y1) b.y1 = p[1];
    }); });
    return b;
  }
  // Slide strokes left by "by" px over a moment; done() after.
  function slide(list, by, fade, done) {
    var from = list.map(function(st) { return st.dx; }), t0 = performance.now(), ms = 260;
    function step(t) {
      if (dead) return;
      var f = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - f, 3);
      list.forEach(function(st, i) { st.dx = from[i] - by * e; if (fade) st.alpha = 1 - e; });
      draw();
      if (f < 1) anim = requestAnimationFrame(step); else { anim = null; if (done) done(); }
    }
    anim = requestAnimationFrame(step);
  }
  function toImage(list) {
    var b = bbox(list), padPx = 16;
    var w = b.x1 - b.x0 + padPx * 2, h = Math.max(b.y1 - b.y0, H * 0.4) + padPx * 2;
    var k = Math.min(2, JOT_OCR_MAX_W / w, JOT_OCR_MAX_H / h);
    var c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
    var x = c.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
    x.strokeStyle = x.fillStyle = "#000"; x.lineCap = "round"; x.lineJoin = "round"; x.lineWidth = Math.max(2, 3 * k);
    var oy = b.y0 - padPx - Math.max(0, (H * 0.4 - (b.y1 - b.y0)) / 2);
    list.forEach(function(st) { x.fillStyle = "#000"; path(x, st.pts, st.dx, k, b.x0 - padPx, oy); });
    return c.toDataURL("image/jpeg", 0.9);
  }
  function setStatus() { if (opts.status) opts.status(reading ? "Reading…" : ""); }
  // Read every stroke on the strip: slide it away, then insert the words.
  function read() {
    clearTimeout(timer); timer = null;
    if (cur) return;
    var batch = strokes.slice();
    if (!batch.length) return;
    var image = toImage(batch);
    var b = bbox(batch);
    reading++; setStatus();
    slide(batch, b.x1 + 20, true, function() {
      strokes = strokes.filter(function(st) { return batch.indexOf(st) < 0; });
      draw();
    });
    chain = chain.then(function() {
      return fetch(API + "/jot-to-text", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image: image }) })
        .then(function(r) { return r.json(); });
    }).then(function(d) {
      if (dead) return;
      if (d.error) throw new Error(d.error);
      var text = String(d.text || "").split(NL).map(function(l) { return l.trim(); }).filter(Boolean).join(" ").split("[?]").join("").trim();
      if (text) opts.onText(text);
      reading--; setStatus();
      if (!text && opts.status) opts.status("Couldn't read that");
    }).catch(function(err) {
      if (dead) return;
      reading--;
      // Put the ink back so ↵ can try again.
      batch.forEach(function(st) { st.dx = 0; st.alpha = 1; });
      strokes = batch.concat(strokes.filter(function(st) { return batch.indexOf(st) < 0; }));
      draw();
      if (opts.status) opts.status("Couldn't read it (" + err.message + "): ↵ to try again");
    });
  }
  function pt(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  cv.addEventListener("pointerdown", function(e) {
    if (cur || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.preventDefault();
    clearTimeout(timer); timer = null;
    try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    curId = e.pointerId;
    cur = { pts: [pt(e)], dx: 0, alpha: 1 };
    strokes.push(cur);
    draw();
  });
  cv.addEventListener("pointermove", function(e) {
    if (!cur || e.pointerId !== curId) return;
    var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    if (!evs.length) evs = [e];
    for (var i = 0; i < evs.length; i++) cur.pts.push(pt(evs[i]));
    draw();
  });
  function up(e) {
    if (!cur || e.pointerId !== curId) return;
    cur = null; curId = null;
    // Near the right edge: slide what's there left to make room.
    var b = bbox(strokes);
    if (b.x1 > W * 0.85) slide(strokes.slice(), b.x1 - W * 0.55, false);
    timer = setTimeout(read, PV.hwPauseMs);
  }
  cv.addEventListener("pointerup", up);
  cv.addEventListener("pointercancel", up);
  // Keep the text box's caret: a tap on a key mustn't take the focus.
  keys.addEventListener("pointerdown", function(e) { if (e.target.closest("[data-key]")) e.preventDefault(); });
  keys.addEventListener("click", function(e) {
    var b = e.target.closest("[data-key]");
    if (!b) return;
    var k = b.getAttribute("data-key"), inked = strokes.length && !cur;
    if (k === "read") { read(); return; }
    if (k === "bs" && inked) { strokes.pop(); clearTimeout(timer); timer = strokes.length ? setTimeout(read, PV.hwPauseMs) : null; draw(); return; }
    if (k === "wbs" && inked) { strokes = []; clearTimeout(timer); timer = null; draw(); return; }
    if (!opts.key) return;
    if (k !== "undo") read();
    // After the words still being read, so they land in order.
    chain = chain.then(function() { if (!dead) opts.key(k); });
  });
  size();
  return {
    commit: read,
    isEmpty: function() { return !strokes.length; },
    clear: function() { strokes = []; clearTimeout(timer); timer = null; draw(); },
    destroy: function() { dead = true; clearTimeout(timer); if (anim) cancelAnimationFrame(anim); if (ro) ro.disconnect(); host.innerHTML = ""; },
    getSVG: function() { return ""; }, getJSON: function() { return null; }, loadJSON: function() {}
  };
}
// Where handwriting / speech goes in a notes box: where you last tapped in
// the text, else onto the end. noteCaret[id] is set by a tap in the box.
var noteCaret = {};
function isWs(ch) { return ch === " " || ch === NL || ch === String.fromCharCode(160) || ch === String.fromCharCode(9); }
// Each piece of handwriting or speech starts with a space, unless the
// text before it already ends with one. At the start of a line it's a
// no-break space, which html doesn't swallow.
var NBSP = String.fromCharCode(160);
function isSp(ch) { return ch === " " || ch === NBSP || ch === String.fromCharCode(9); }
function leadSpace(before) { return isSp(before.slice(-1)) ? "" : (before && before.slice(-1) !== NL ? " " : NBSP); }
function insertAtCaret(editorId, text) {
  var ed = (typeof tinymce !== "undefined") ? tinymce.get(editorId) : null;
  if (ed && !ed.initialized) ed = null;
  if (ed) {
    var rng = ed.selection.getRng();
    if (!rng || !ed.getBody().contains(rng.startContainer)) return false;
    var doc = ed.getDoc();
    var blk = ed.dom.getParent(rng.startContainer, ed.dom.isBlock) || ed.getBody();
    var pre = doc.createRange(); pre.setStart(blk, 0); pre.setEnd(rng.startContainer, rng.startOffset);
    var post = doc.createRange(); post.setStart(rng.endContainer, rng.endOffset); post.setEnd(blk, blk.childNodes.length);
    var before = pre.toString(), after = post.toString();
    var t = leadSpace(before) + text + (after && !isWs(after.charAt(0)) ? " " : "");
    rng.deleteContents();
    var node = doc.createTextNode(t);
    rng.insertNode(node);
    rng.setStartAfter(node); rng.collapse(true);
    ed.selection.setRng(rng);
    ed.nodeChanged();
    ed.undoManager.add();
    return true;
  }
  var ta = document.getElementById(editorId);
  if (!ta || ta.selectionStart == null) return false;
  var a = ta.selectionStart, z = ta.selectionEnd, v = ta.value;
  var t2 = (isSp(v.charAt(a - 1)) ? "" : " ") + text + (z < v.length && !isWs(v.charAt(z)) ? " " : "");
  ta.setRangeText(t2, a, z, "end");
  return true;
}
function insertNoteText(editorId, text, getHtml, setHtml) {
  if (noteCaret[editorId] && insertAtCaret(editorId, text)) return;
  appendNoteLine(editorId, text, getHtml, setHtml);
}
// Keys beside the handwriting strip (⌫, word ⌫, undo, tab, return) on a
// notes box: where you tapped in the text, else at the end. In the editor
// undo is its own; on a plain textarea noteSnap() keeps the text as it was
// before each change from the strip or the keys, and undo goes back one.
var noteHist = {};
function noteEd(editorId) {
  var ed = (typeof tinymce !== "undefined") ? tinymce.get(editorId) : null;
  return ed && ed.initialized ? ed : null;
}
function noteSnap(editorId) {
  if (noteEd(editorId)) return;
  var ta = document.getElementById(editorId);
  if (!ta) return;
  var h = noteHist[editorId] || (noteHist[editorId] = []);
  if (h.length && h[h.length - 1].v === ta.value) return;
  h.push({ v: ta.value, a: ta.selectionStart, z: ta.selectionEnd });
  if (h.length > 100) h.shift();
}
function wordStart(s, i) {
  while (i > 0 && isWs(s.charAt(i - 1))) i--;
  while (i > 0 && !isWs(s.charAt(i - 1))) i--;
  return i;
}
function noteKey(which, k) {
  var cfg = NB[which], id = cfg.editor, ed = noteEd(id);
  var TAB = String.fromCharCode(9), NB4 = String.fromCharCode(160, 160, 160, 160);
  if (ed) {
    if (k === "undo") { ed.undoManager.undo(); cfg.save(); return; }
    var rng = ed.selection.getRng();
    if (!noteCaret[id] || !rng || !ed.getBody().contains(rng.startContainer)) {
      ed.selection.select(ed.getBody(), true); ed.selection.collapse(false);
    }
    if (k === "wbs") {
      rng = ed.selection.getRng();
      var n = rng.startContainer, off = rng.startOffset;
      if (n.nodeType === 1 && off > 0 && n.childNodes[off - 1] && n.childNodes[off - 1].nodeType === 3) { n = n.childNodes[off - 1]; off = n.data.length; }
      if (rng.collapsed && n.nodeType === 3 && off > 0) {
        var st = wordStart(n.data, off);
        var r2 = ed.getDoc().createRange(); r2.setStart(n, st); r2.setEnd(n, off);
        ed.selection.setRng(r2);
      }
      ed.execCommand("Delete");
    } else if (k === "bs") ed.execCommand("Delete");
    else if (k === "tab") ed.insertContent(NB4);
    else if (k === "ret") { try { ed.execCommand("mceInsertNewLine"); } catch (e) { ed.execCommand("InsertParagraph"); } }
    ed.undoManager.add();
    noteCaret[id] = true;
    cfg.save();
    return;
  }
  var ta = document.getElementById(id);
  if (!ta) return;
  if (k === "undo") {
    var h = noteHist[id];
    if (!h || !h.length) return;
    var last = h.pop();
    ta.value = last.v;
    ta.setSelectionRange(Math.min(last.a, ta.value.length), Math.min(last.z, ta.value.length));
    noteCaret[id] = true;
    ta.dispatchEvent(new Event("input"));
    return;
  }
  if (!noteCaret[id]) ta.setSelectionRange(ta.value.length, ta.value.length);
  noteSnap(id);
  var a = ta.selectionStart, z = ta.selectionEnd, v = ta.value;
  if (k === "bs" || k === "wbs") {
    if (a === z) a = k === "bs" ? Math.max(0, a - 1) : wordStart(v, a);
    ta.setRangeText("", a, z, "end");
  } else ta.setRangeText(k === "tab" ? TAB : NL, a, z, "end");
  noteCaret[id] = true;
  if (ta.selectionEnd === ta.value.length) ta.scrollTop = ta.scrollHeight;
  ta.dispatchEvent(new Event("input"));
}
// A tap in a notes box picks where the next words go. While writing by
// hand the tap mustn't bring up the keyboard (inputmode none).
document.addEventListener("pointerdown", function(e) {
  var t = e.target.closest && e.target.closest("#call-notes, #cd-notes, #fu-notes");
  if (t) noteCaret[t.id] = true;
}, true);
function watchNoteEditor(editor) {
  editor.on("click touchend", function() { noteCaret[editor.id] = true; });
  editor.on("init", function() { setNotesInputMode(editor.id); });
}
function setNotesInputMode(editorId) {
  var write = noteMode() === "write";
  var ed = (typeof tinymce !== "undefined") ? tinymce.get(editorId) : null;
  var el = ed && ed.initialized ? ed.getBody() : document.getElementById(editorId);
  if (!el) return;
  if (write) el.setAttribute("inputmode", "none"); else el.removeAttribute("inputmode");
}
function jotToImage(svg) {
  svg = svg.split("#1e1e1e").join("#ffffff").split("#e9ecef").join("#000000");
  return new Promise(function(resolve, reject) {
    var img = new Image();
    var url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    img.onload = function() {
      URL.revokeObjectURL(url);
      var k = Math.min(1, JOT_OCR_MAX_W / img.width, JOT_OCR_MAX_H / img.height);
      var c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(img.width * k));
      c.height = Math.max(1, Math.round(img.height * k));
      var g = c.getContext("2d");
      g.fillStyle = "#fff";
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = function() { URL.revokeObjectURL(url); reject(new Error("couldn't render the jot")); };
    img.src = url;
  });
}
function jtOutlineToPath(outline) {
  if (!outline || outline.length < 3) return "";
  var d = "M " + outline[0][0].toFixed(2) + " " + outline[0][1].toFixed(2);
  for (var i = 1; i < outline.length; i++) d += " L " + outline[i][0].toFixed(2) + " " + outline[i][1].toFixed(2);
  d += " Z";
  return '<path d="' + d + '" fill="#e9ecef"/>';
}

function initJotEditor() {
  var host = document.getElementById("jot-canvas");
  if (liveJot) { resetJotIfNewCall(); return; }
  liveJot = createHwPad(host, {
    onText: function(text) { NB.call.add(text); },
    status: function(m) { setNbStatus("call", m); },
    key: function(k) { noteKey("call", k); }
  });
  mountJotToolbar("call", host);
  jotCallId = currentCall ? currentCall.id : null;
}

var liveJot = null, jotCallId = null;

function resetJotIfNewCall() {
  var id = currentCall ? currentCall.id : null;
  if (liveJot && id !== jotCallId) {
    liveJot.clear();
    noteHist["call-notes"] = [];
    jotCallId = id;
    setJotStatus("");
  }
}

function clearJot() {
  if (!liveJot) return;
  liveJot.clear();
  setJotStatus("Cleared");
}

function setJotStatus(msg) {
  var el = document.getElementById("jot-status");
  if (el) el.textContent = msg;
}

// Persist the live in-call Notes editor + Jot sketch (SVG + re-editable JSON)
// to the call_log row created by logCallEvent("ring").
function setCallSaveStatus(msg) {
  var el = document.getElementById("cp-save-status");
  if (el) el.textContent = msg;
}
// Autosave: any edit to notes or the jot sketch schedules a debounced save,
// so there's no separate save action for the user to remember to press.
var callSaveTimer = null;
function scheduleCallSave() {
  if (!currentCall) return;
  setCallSaveStatus("Saving\u2026");
  clearTimeout(callSaveTimer);
  callSaveTimer = setTimeout(saveCallRecord, PV.notesAutosaveMs);
}
function flushCallSave() {
  if (!callSaveTimer) return;
  clearTimeout(callSaveTimer);
  callSaveTimer = null;
  saveCallRecord();
}
function saveCallRecord() {
  clearTimeout(callSaveTimer);
  callSaveTimer = null;
  if (!currentCall) { setCallSaveStatus(""); return; }
  var callId = currentCall.id;
  var ed = (typeof tinymce !== "undefined") ? tinymce.get("call-notes") : null;
  var ta = document.getElementById("call-notes");
  var notesHtml = ed ? ed.getContent() : (ta ? ta.value : "");
  setCallSaveStatus("Saving\u2026");
  var jotSvg = "", jotJson = "";
  postCallSave(callId, notesHtml, jotSvg, jotJson);
}
function postCallSave(callId, notesHtml, jotSvg, jotJson) {
  fetch(API + "/call-notes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ call_id: callId, notes_html: notesHtml, jot_svg: jotSvg, jot_json: jotJson })
  }).then(function(r) { return r.json(); }).then(function(d) {
    setCallSaveStatus(d.ok ? "Saved \u2713" : "Save failed");
    if (d.ok) markCallNotes(callId, !!(notesHtml || jotSvg));
  }).catch(function() { setCallSaveStatus("Save failed"); });
}

function loadCallHistoryTab() {
  var el = document.getElementById("cp-pane-history");
  var num = currentCall && currentCall.remote;
  if (!num) { el.innerHTML = '<div class="empty">No number</div>'; return; }
  el.innerHTML = '<div class="empty">Loading…</div>';
  fetch(API + "/call-history?limit=" + PV.callPanelHistoryLimit + "&q=" + encodeURIComponent(num) + "&ext=" + encodeURIComponent(myExtension())).then(function(r){return r.json();}).then(function(d){
    var calls = (d.calls || []).filter(function(c) { return !currentCall || c.call_id !== currentCall.id; });
    if (!calls.length) { el.innerHTML = '<div class="empty">No previous calls with this number</div>'; return; }
    el.innerHTML = calls.map(function(c) {
      var when = c.start_date ? new Date(c.start_date).toLocaleString() : "";
      var dur = c.duration > 0 ? fmtDur(c.duration) : "—";
      var dir = c.direction === "outgoing" ? "⬆" : "⬇";
      return '<div class="cp-hist-row"><span>' + dir + ' ' + esc(when) + '</span><span>' + esc(dur) + '</span></div>';
    }).join("");
  }).catch(function(){ el.innerHTML = '<div class="empty">Error loading history</div>'; });
}

function loadQuotationsTab() {
  var el = document.getElementById("cp-pane-sales");
  if (!currentCallPartner) { el.innerHTML = '<div class="empty">No matching contact yet</div>'; return; }
  el.innerHTML = '<div class="empty">Loading…</div>';
  fetch(API + "/quotations?contact=" + encodeURIComponent(currentCallPartner.id)).then(function(r){return r.json();}).then(function(d){
    var list = d.quotations || [];
    if (!list.length) { el.innerHTML = '<div class="empty">No quotations found</div>'; return; }
    el.innerHTML = list.map(function(o) {
      var when = o.date_order ? new Date(o.date_order.replace(" ", "T") + "Z").toLocaleDateString() : "";
      return '<div class="cp-quote-row">'
        + '<div>'
        + '<div class="n">' + esc(o.name) + (when ? ' <span class="dt">' + esc(when) + '</span>' : '') + '</div>'
        + (o.items_summary ? '<div class="items">' + esc(o.items_summary) + '</div>' : '')
        + (o.state ? '<div class="st">' + esc(o.state) + '</div>' : '')
        + '</div>'
        + (o.amount_total != null ? '<span class="amt">' + esc(fmtMoney(o.amount_total)) + '</span>' : '')
        + '</div>';
    }).join("");
  }).catch(function(){ el.innerHTML = '<div class="empty">Error loading quotations</div>'; });
}

// Last 100 emails for the identified caller — reuses the same /messages
// endpoint, row renderer, and cache as the full-screen Messages view
// (loadMessages/renderMessageRow below), filtered to emails (isEmailMsg):
// that endpoint also returns Odoo's internal mail.message notes, which
// aren't "emails". Tapping a row opens it straight away —
// no select-then-tap-again dance, since this is a quick glance mid-call
// rather than the full Messages screen's reply/compose workflow.
function loadEmailsTab() {
  var el = document.getElementById("cp-pane-emails");
  if (!currentCallPartner) { el.innerHTML = '<div class="empty">No matching contact yet</div>'; return; }
  el.innerHTML = '<div class="empty">Loading…</div>';
  fetch(API + "/messages?contact=" + encodeURIComponent(currentCallPartner.id) + "&limit=" + PV.callPanelMessagesLimit).then(function(r){return r.json();}).then(function(d){
    var msgs = (d.messages || []).filter(isEmailMsg);
    if (!msgs.length) { el.innerHTML = '<div class="empty">No emails found</div>'; return; }
    el.innerHTML = msgs.map(function(m) { return renderMessageRow(m); }).join("");
  }).catch(function(){ el.innerHTML = '<div class="empty">Error loading emails</div>'; });
}
document.getElementById("cp-pane-emails").addEventListener("click", function(e) {
  var row = e.target.closest(".msg-row");
  if (!row) return;
  var m = messagesCache[row.getAttribute("data-key")];
  if (m) openMessageFull(m);
});
function fmtMoney(n) { try { return "£" + Number(n).toFixed(2); } catch (e) { return String(n); } }

// Keyboard: digits/* send DTMF during a call; # opens quick text.
document.addEventListener("keydown", function(e) {
  if (!inCall()) return;
  if (e.target && e.target.tagName === "INPUT") return;
  var k = e.key;
  var onKeypadTab = activeCpTab === "keypad";
  if (k === "#") { e.preventDefault(); if (onKeypadTab) sendDtmfFromPad("#"); else padTone("#"); return; }
  if (k === "*") { e.preventDefault(); if (onKeypadTab) sendDtmfFromPad("*"); else sendDtmf("*"); return; }
  if (onKeypadTab && /^[0-9]$/.test(k)) { e.preventDefault(); sendDtmfFromPad(k); return; }
  if (/^[0-9]$/.test(k)) {
    e.preventDefault();
    var panel = document.getElementById("qt-panel");
    if (!panel.classList.contains("hidden")) { qtBuffer += k; tryQuickText(); }
    else sendDtmf(k);
  }
});
pad.addEventListener("pointerleave", function(e) {
  var k = e.target.closest(".key"); if (!k) return; if (k.getAttribute("data-d") === "0") { clearTimeout(pressTimer); }
});

// ── dial box: smart T9 search ──────────────────────────────────
// Keypad digits match contact/caller names the way phone dialers do: "564"
// finds JOHn, "7648" SMITh, "5647648" JOHN SMITh, "57" initials J S — plus
// any number containing the digits (a leading 0 also matches +44 numbers).
// Letters typed on a keyboard match names directly. The corpus is every
// contact with a phone (D1 cache) plus names/numbers from loaded history.
var T9_KEYS = { a:2,b:2,c:2,d:3,e:3,f:3,g:4,h:4,i:4,j:5,k:5,l:5,m:6,n:6,o:6,p:7,q:7,r:7,s:7,t:8,u:8,v:8,w:9,x:9,y:9,z:9 };
var t9Corpus = [], t9LoadedAt = 0, suggestTimer = null;
function t9Char(ch) {
  ch = ch.toLowerCase();
  if (ch >= "0" && ch <= "9") return ch;
  var d = T9_KEYS[ch.normalize ? ch.normalize("NFD").charAt(0) : ch];
  return d ? String(d) : "";
}
function digitsOnly(s) { return String(s || "").replace(/[^0-9]/g, ""); }
// Name -> words with their T9 digits and where each starts in the name.
function t9Words(name) {
  var words = [], cur = null;
  for (var i = 0; i < name.length; i++) {
    var d = t9Char(name.charAt(i));
    if (!d) { cur = null; continue; }
    if (!cur) { cur = { at: i, t9: "", txt: "" }; words.push(cur); }
    cur.t9 += d; cur.txt += name.charAt(i).toLowerCase();
  }
  return words;
}
function t9Entry(name, num) {
  name = String(name || "").trim();
  var digits = digitsOnly(num);
  var nums = digits ? [digits] : [];
  if (digits.indexOf("44") === 0) nums.push("0" + digits.slice(2));
  return { name: name, num: String(num || ""), digits: digits, nums: nums, words: t9Words(name) };
}
function loadT9Corpus(force) {
  if (!force && t9LoadedAt && Date.now() - t9LoadedAt < 10 * 60 * 1000) return;
  t9LoadedAt = Date.now();
  fetch(API + "/contacts/t9").then(function(r){return r.json();}).then(function(d){
    var list = d.contacts || [], out = [];
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      var e1 = null, e2 = null;
      if (c.mobile) { e1 = t9Entry(c.name, c.mobile); e1.c = c; out.push(e1); }
      if (c.phone && digitsOnly(c.phone) !== digitsOnly(c.mobile)) { e2 = t9Entry(c.name, c.phone); e2.c = c; out.push(e2); }
    }
    t9Corpus = out;
  }).catch(function(){ t9LoadedAt = 0; });
}
// Best match of q against one entry: { score, hl: [start,end] ranges in name, numHl }.
function t9Match(e, q, letters) {
  var best = null, w = e.words;
  function take(score, hl, numHl) { if (!best || score > best.score) best = { score: score, hl: hl || [], numHl: numHl || null }; }
  for (var i = 0; i < w.length; i++) {
    // q runs from the start of word i, possibly across the following words.
    var rest = q, hl = [];
    for (var k = i; k < w.length && rest; k++) {
      var part = letters ? w[k].txt : w[k].t9;
      var n = Math.min(part.length, rest.length);
      if (part.slice(0, n) !== rest.slice(0, n)) break;
      hl.push([w[k].at, n]);
      rest = rest.slice(n);
      if (n < part.length) break;
    }
    if (!rest) take((i === 0 ? 60 : 50) + Math.min(q.length, 20), hl);
  }
  if (!letters && q.length >= 2 && w.length >= q.length) {
    for (var s = 0; s + q.length <= w.length; s++) {
      var ok = true, ih = [];
      for (var m = 0; m < q.length; m++) { if (w[s + m].t9.charAt(0) !== q.charAt(m)) { ok = false; break; } ih.push([w[s + m].at, 1]); }
      if (ok) { take(40 + q.length, ih); break; }
    }
  }
  if (letters) {
    var at = e.name.toLowerCase().indexOf(q);
    if (at >= 0) take(30, [[at, q.length]]);
  } else {
    for (var j = 0; j < e.nums.length; j++) {
      var pos = e.nums[j].indexOf(q);
      if (pos < 0) continue;
      // Highlight on the stored number's own digits (the 0 form maps back to 44).
      var dpos = j === 0 ? pos : (pos === 0 ? 0 : pos + 1), dlen = j === 0 || pos > 0 ? q.length : q.length + 1;
      take((pos === 0 ? 35 : 20) + Math.min(q.length, 20), null, [dpos, dlen]);
    }
  }
  return best;
}
function hlName(name, ranges) {
  var marks = {};
  for (var r = 0; r < ranges.length; r++) {
    var at = ranges[r][0], left = ranges[r][1];
    for (var i = at; i < name.length && left > 0; i++) { if (t9Char(name.charAt(i))) { marks[i] = 1; left--; } }
  }
  var out = "";
  for (var j = 0; j < name.length; j++) out += marks[j] ? "<b>" + esc(name.charAt(j)) + "</b>" : esc(name.charAt(j));
  return out.replace(/<[/]b><b>/g, "");
}
function hlNum(num, range) {
  if (!range) return esc(num);
  var out = "", di = -1;
  for (var i = 0; i < num.length; i++) {
    var ch = num.charAt(i);
    if (ch >= "0" && ch <= "9") di++;
    var on = ch >= "0" && ch <= "9" && di >= range[0] && di < range[0] + range[1];
    out += on ? "<b>" + esc(ch) + "</b>" : esc(ch);
  }
  return out.replace(/<[/]b><b>/g, "");
}
// A number picked from History, a contact or a T9 match sits in the box
// ready to call, and History narrows to calls with that person. Typing or
// deleting drops back to plain dialling with T9 matches.
var histFilter = null;
function setPickedNumber(num, name) {
  document.getElementById("dial-input").value = num || "";
  document.getElementById("dial-suggestions").innerHTML = "";
  histFilter = num ? { num: num, q: pickedQuery(num, name) } : null;
  if (!histFilter && selected && selected.type === "call") deselect();
  updateDialBottomVisibility();
  loadHistory();
}
// By name when there is one (all their numbers), else the number's last 9
// digits, which match it with or without +44 / 0.
function pickedQuery(num, name) {
  name = String(name || "").trim();
  if (name) return name;
  var d = digitsOnly(num);
  return d.length > 9 ? d.slice(-9) : (d || num);
}
function onDialInput() {
  if (histFilter && document.getElementById("dial-input").value !== histFilter.num) {
    histFilter = null;
    if (selected && selected.type === "call") deselect();
    loadHistory();
  }
  updateDialBottomVisibility();
  if (histTab === "emails") return;
  if (historyTxSearch) {
    // Typing leaves one person's transcripts for a search of them all.
    if (histTxPerson && document.getElementById("dial-input").value.trim()) { histTxPerson = null; document.getElementById("dial-input").placeholder = txPlaceholder(); }
    if (historyTimer) clearTimeout(historyTimer);
    historyTimer = setTimeout(loadHistory, PV.historyDebounceMs);
    return;
  }
  if (suggestTimer) clearTimeout(suggestTimer);
  suggestTimer = setTimeout(renderT9, PV.suggestDebounceMs);
}
function renderT9() {
  var el = document.getElementById("dial-suggestions");
  var raw = document.getElementById("dial-input").value.trim();
  if (!raw || historyTxSearch) { el.innerHTML = ""; return; }
  var letters = /[a-zA-Z]/.test(raw);
  var q = letters ? raw.toLowerCase() : digitsOnly(raw);
  if (!q) { el.innerHTML = ""; return; }
  // History callers first (recently in touch), then the contact book.
  // One entry per number; a named one replaces a nameless history caller.
  var pool = [], byNum = {};
  function add(e) {
    if (!e.digits) return;
    var at = byNum[e.digits];
    if (at === undefined) { byNum[e.digits] = pool.length; pool.push(e); }
    else if (!pool[at].name && e.name) pool[at] = e;
  }
  for (var k in callsCache) {
    var c = callsCache[k], num = histNumber(c);
    if (num && num !== "unknown") add(t9Entry(c.partner_name, num));
  }
  for (var t = 0; t < t9Corpus.length; t++) add(t9Corpus[t]);
  var hits = [];
  for (var i = 0; i < pool.length; i++) {
    var m = t9Match(pool[i], q, letters);
    if (m) hits.push({ e: pool[i], m: m, order: i });
  }
  hits.sort(function(a, b) { return (b.m.score - a.m.score) || (a.order - b.order); });
  hits = hits.slice(0, PV.suggestionsLimit);
  if (!hits.length) { el.innerHTML = '<div class="empty">' + (letters ? "No matching contacts" : "No matches — press 📞 to dial " + esc(raw)) + '</div>'; return; }
  el.innerHTML = hits.map(function(h) {
    var e = h.e, name = e.name || e.num;
    return '<div class="sugg-row" data-num="' + esc(e.num) + '"><div><div class="n">' + (e.name ? hlName(e.name, h.m.hl) : hlNum(e.num, h.m.numHl)) + '</div>'
      + (e.name ? '<div class="s">' + hlNum(e.num, h.m.numHl) + '</div>' : '') + '</div><button class="call" title="Call ' + esc(name) + '">📞</button></div>';
  }).join("");
}
// Tap a match to put its number in the box; its 📞 calls straight away.
document.getElementById("dial-suggestions").addEventListener("click", function(e) {
  var row = e.target.closest(".sugg-row");
  if (!row) return;
  var num = row.getAttribute("data-num");
  if (e.target.closest(".call")) { dialOut(num); return; }
  var n = row.querySelector(".s") ? row.querySelector(".n").textContent : "";
  setPickedNumber(num, n);
});
document.getElementById("dial-input").addEventListener("input", onDialInput);
document.getElementById("dial-input").addEventListener("keydown", function(e) {
  if (e.key !== "Enter") return;
  e.preventDefault();
  if (histTab === "calls") dialAction(); else histSearch();
});
function esc(s) { return String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/'/g,"&#39;").replace(/"/g,"&quot;"); }
// Combined color+direction indicator: ▲ outgoing / ▼ incoming, colored green
// (completed in), blue (completed out), or red (missed/rejected/aborted).
function dirIcon(dir, missed) {
  var shape = dir === "out" ? "▲" : "▼";
  var cls = missed ? "missed" : dir;
  return '<span class="dir-ic ' + cls + '">' + shape + '</span>';
}

// ── call actions ───────────────────────────────────────────────
// ── call logging (D1 call_log) ──────────────────────────────────
// The browser softphone talks straight to Asterisk over WSS — no server-side
// AGI hook sees these calls — so the client logs ring/answer/hangup itself
// via the same /call-event endpoint the Asterisk-side integration uses.
function logCallEvent(event, extra) {
  if (!currentCall) return;
  var body = new URLSearchParams();
  body.set("event", event);
  body.set("callId", currentCall.id);
  body.set("caller", currentCall.remote || "unknown");
  body.set("did", "");
  body.set("direction", currentCall.dir === "out" ? "outgoing" : "incoming");
  body.set("ext", myExtension());
  if (extra) { for (var k in extra) body.set(k, String(extra[k])); }
  return fetch(API + "/call-event", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body.toString() }).catch(function() {});
}
function logHangup() {
  if (!currentCall) return;
  var dur = currentCall.answeredAt ? Math.round((Date.now() - currentCall.answeredAt) / 1000) : 0;
  // The hangup reply comes back once the number has a contact (an existing
  // one, or a new "dd/mm/yy number" one) — refresh so the name shows.
  var p = logCallEvent("hangup", { duration: dur });
  if (p) p.then(refreshCallLists);
}
function refreshCallLists() {
  if (onDialView()) loadHistory();
}

function dialAction() {
  var num = document.getElementById("dial-input").value.trim();
  if (currentCall) { hangup(); return; }
  if (!num) return;
  dialOut(num);
}
function dialOut(num) {
  if (!num) return;
  claimOnDial(num);
  var mc = meetingCode(num);
  if (mc) {
    routeOverride = null;
    var di = document.getElementById("dial-input");
    if (di.value) { di.value = ""; onDialInput(); }
    startMeeting(mc === "append" || mc === "tab-append", mc.indexOf("tab") === 0);
    return;
  }
  var pick = routeOverride;
  routeOverride = null;
  // 999 / 112: in the app, always the phone's own network (it gives the
  // operator your real location); otherwise the PBX sends it out with the
  // emergency address registered for your number.
  if (isEmergencyNumber(num)) {
    if (simPlugin()) { simCallOut(num, pick && pick.sim); return; }
    showToast("🚨 Emergency call over the internet: the operator gets the address registered for this office's number, not where you are. Tell them your location.", null, 12000);
  }
  if ((pick ? pick.route : autoRoute(num)) === "sim") { simCallOut(num, pick && pick.sim); return; }
  num = normalizeDial(num);
  if (!sipUA) { setStatus("❌ Not registered", true); return; }
  var acc = activeAccount();
  var domain = (acc && acc.domain) || PV.defaultDomain;
  var target = SIP.UserAgent.makeURI("sip:" + num + "@" + domain);
  // earlyMedia: apply the SDP from a 183 Session Progress so the carrier's
  // in-band ringback tone is actually heard (SIP.js ignores it by default).
  var inviter = new SIP.Inviter(sipUA, target, { earlyMedia: true, sessionDescriptionHandlerOptions: { constraints: { audio: true, video: false } } });
  sipSession = inviter;
  currentCall = { id: inviter.request.callId, dir: "out", remote: num, state: "calling" };
  renderCallUI();
  logCallEvent("ring");
  inviter.stateChange.on(function(state) {
    if (state === SIP.SessionState.Established) { stopRingback(); ensureRemoteAudio(inviter); currentCall.state = "active"; currentCall.answeredAt = Date.now(); renderCallUI(); logCallEvent("answer"); }
    // A merge swaps sipSession for the conference leg; this leg's hangup then isn't the call ending.
    if (state === SIP.SessionState.Terminated && sipSession === inviter) { logHangup(); resetCall(); }
  });
  attachRemoteAudio(inviter);
  inviter.invite({ requestDelegate: { onProgress: function(response) {
    // 183 with SDP = carrier is sending ringback as audio; 180 without = we
    // have to make the ringing tone ourselves.
    var hasMedia = !!(response && response.message && response.message.body);
    if (hasMedia) stopRingback(); else if (currentCall && currentCall.state === "calling") startRingback();
  } } });
}
function normalizeDial(num) {
  num = String(num).replace(/[^+0-9*#]/g, "");
  if (num.startsWith("0")) num = "+44" + num.slice(1);
  // Asterisk strips the leading "+" from caller ID (see caller-lookup /
  // history), so a redialled/history number often arrives here as bare
  // digits with the country code already included (e.g. "441283246490")
  // instead of "+441283246490". Left alone, that reaches the trunk
  // unnormalized and gets rejected outright (voip.ms: 403, Twilio: 400
  // Invalid phone number) instead of ringing. Only real international
  // numbers are this long — short internal extensions (200/201/202) and
  // feature codes are never mistaken for one.
  else if (!num.startsWith("+") && num.length > 6) num = "+" + num;
  return num;
}
// ── SIM / VoIP (Android app) ───────────────────────────────────
// The app can also call over the phone's own SIM (SimCall plugin). Numbers
// in the phone's contacts go over the SIM, everything else (and every
// extension) over VoIP. Long-press any 📞 to choose: VoIP, or the SIM (each
// SIM on a dual-SIM phone). Settings → "Phone contacts call from the SIM"
// turns the automatic part off. The phone's dialer has a SIM call from then
// on, so it's logged in History (did "SIM") without a recording or notes;
// its duration comes from the phone's call log afterwards (syncSimDurations).
var routeOverride = null, simList = null;
function simPlugin() {
  var Cap = window.Capacitor;
  if (!Cap || !Cap.isNativePlatform || !Cap.isNativePlatform()) return null;
  return (Cap.Plugins && Cap.Plugins.SimCall) || null;
}
function simAuto() { return localStorage.getItem("vb_simAuto") !== "0"; }
function setSimAuto(on) { localStorage.setItem("vb_simAuto", on ? "1" : "0"); }
// The last 9 digits, so +44 7700 900123, 07700900123 and 447700900123 match.
function numKey(n) { var d = String(n || "").replace(/[^0-9]/g, ""); return d.length >= 7 ? d.slice(-9) : ""; }
function deviceContactFor(num) {
  var k = numKey(num);
  if (!k || !deviceContacts) return null;
  for (var i = 0; i < deviceContacts.length; i++) {
    var ns = deviceContacts[i].numbers || [];
    for (var j = 0; j < ns.length; j++) if (numKey(ns[j]) === k) return deviceContacts[i];
  }
  return null;
}
function isEmergencyNumber(num) { var d = String(num).replace(/[^0-9]/g, ""); return d === "999" || d === "112" || d === "911"; }
function isExtensionNumber(num) { var d = String(num).replace(/[^+0-9*#]/g, ""); return d.charAt(0) !== "+" && d.length <= 6; }
function autoRoute(num) {
  if (!simPlugin() || isExtensionNumber(num)) return "voip";
  return simAuto() && deviceContactFor(num) ? "sim" : "voip";
}
// The SIM dials the number as written in the contact (a local 0… number is
// local to the SIM's own country, unlike VoIP's 0 = UK). Only Asterisk's
// bare-digit international numbers get their + back.
function simNumber(num) {
  var raw = String(num).replace(/[^+0-9*#]/g, "");
  if (raw.charAt(0) !== "+" && raw.charAt(0) !== "0" && raw.length > 10) raw = "+" + raw;
  return raw;
}
function simCallOut(num, simId) {
  var SC = simPlugin(), raw = simNumber(num);
  if (!SC || !raw) return;
  SC.call({ number: raw, sim: simId || "" }).then(function(r) {
    setStatus(r && r.method === "dialer" ? "📱 Press call in the phone's dialer" : "📱 Calling from the SIM", false);
    setTimeout(function() { if (sipRegistered) setStatus("✅ Registered", false); }, 5000);
    var id = "sim-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
    addSimPending({ id: id, num: raw, at: Date.now() });
    var body = new URLSearchParams();
    body.set("event", "sim");
    body.set("callId", id);
    body.set("caller", raw);
    body.set("direction", "outgoing");
    body.set("ext", myExtension());
    fetch(API + "/call-event", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body.toString() })
      .then(refreshCallLists).catch(function() {});
  }).catch(function(e) { setStatus("❌ SIM call failed" + (e && e.message ? ": " + e.message : ""), true); });
}
// SIM call durations: each SIM call the app places waits in vb_simPending
// until the phone's call log has it (Android writes the entry when the call
// ends). Whenever the app comes back to the front, the outgoing calls since
// the oldest pending one are read (SimCall.outgoing, READ_CALL_LOG) and each
// pending call is matched to one entry by number, starting within 2 minutes
// of when we placed it. Only those entries are used; the worker gets their
// start and talk time (event=sim_done). Unmatched calls are dropped after a day.
var SIM_PENDING_KEY = "vb_simPending", simSyncBusy = false;
function simPending() { try { return JSON.parse(localStorage.getItem(SIM_PENDING_KEY) || "[]") || []; } catch (e) { return []; } }
function setSimPending(list) { localStorage.setItem(SIM_PENDING_KEY, JSON.stringify(list)); }
function addSimPending(p) { var l = simPending(); l.push(p); setSimPending(l); }
function simNumMatch(a, b) {
  var ka = numKey(a), kb = numKey(b);
  if (ka || kb) return ka === kb;
  return String(a).replace(/[^0-9]/g, "") === String(b).replace(/[^0-9]/g, "");
}
function syncSimDurations() {
  var SC = simPlugin();
  if (!SC || simSyncBusy) return;
  var now = Date.now();
  var pend = simPending().filter(function(p) { return p && p.id && now - p.at < 86400000; });
  setSimPending(pend);
  if (!pend.length) return;
  simSyncBusy = true;
  var since = Math.min.apply(null, pend.map(function(p) { return p.at; })) - 10000;
  SC.outgoing({ since: since }).then(function(r) {
    var log = (r && r.calls) || [], used = {}, done = {}, posts = [];
    pend.forEach(function(p) {
      for (var i = 0; i < log.length; i++) {
        var e = log[i];
        if (used[i] || e.date < p.at - 10000 || e.date > p.at + 120000 || !simNumMatch(e.number, p.num)) continue;
        used[i] = true;
        var body = new URLSearchParams();
        body.set("event", "sim_done");
        body.set("callId", p.id);
        body.set("start", String(e.date));
        body.set("duration", String(e.duration || 0));
        posts.push(fetch(API + "/call-event", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body.toString() })
          .then(function(res) { if (res.ok) done[p.id] = true; }).catch(function() {}));
        return;
      }
    });
    return Promise.all(posts).then(function() {
      // Re-read: a call placed meanwhile must stay pending.
      setSimPending(simPending().filter(function(p) { return !done[p.id]; }));
      if (Object.keys(done).length) refreshCallLists();
    });
  }).catch(function() {}).then(function() { simSyncBusy = false; });
}
document.addEventListener("visibilitychange", function() { if (!document.hidden) setTimeout(syncSimDurations, 1500); });
document.addEventListener("DOMContentLoaded", function() { setTimeout(syncSimDurations, 3000); });
// ── PBX health warning ─────────────────────────────────────────
// Asks the worker every minute (GET /pbx/health) whether Asterisk on the VPS
// answers and whether its voip.ms line is registered, and shows a red strip
// when not. Amber when the VPS hasn't checked in for 10 minutes but Asterisk
// still answers. Nothing is shown if the worker itself can't be reached
// (that's this device's connection, not the PBX).
function checkPbxHealth() {
  fetch(API + "/pbx/health").then(function(r) { return r.ok ? r.json() : null; }).then(function(h) {
    var strip = document.getElementById("pbx-strip"), txt = document.getElementById("pbx-text");
    if (!strip || !h) return;
    var msg = "", amber = false;
    if (h.pbx === "down") msg = "⚠️ Phone system offline: the PBX isn't answering. Calls to our numbers go to your mobile; calls from here won't connect.";
    else if (h.trunk === "down") msg = "⚠️ voip.ms line not registered (" + (h.trunk_state || "down") + "): outside calls go to your mobile and calls out won't connect.";
    else if (!h.seen_at || Date.now() - h.seen_at > 600000) { msg = "⚠️ The PBX hasn't checked in" + (h.seen_at ? " for " + Math.round((Date.now() - h.seen_at) / 60000) + " min" : "") + ": the voip.ms line can't be checked."; amber = true; }
    txt.textContent = msg;
    strip.className = "route-strip " + (amber ? "amber" : "vm") + (msg ? "" : " hidden");
  }).catch(function() {});
}
setInterval(checkPbxHealth, 60000);
document.addEventListener("visibilitychange", function() { if (!document.hidden) checkPbxHealth(); });
document.addEventListener("DOMContentLoaded", function() { setTimeout(checkPbxHealth, 2000); });

// ── Meeting recorder (*91 new meeting, *92 add to the last one) ─
// Dialling *91 records the room through this device's microphone instead of
// making a call; *92 records another part of your last meeting. Audio is
// kept as 16 kHz 16-bit mono in 30 s blocks in IndexedDB (vb_meetings) and
// uploaded as it goes, so a closed tab loses at most the block in progress;
// what's left uploads the next time the dashboard opens. When you stop, the
// worker transcribes and summarises the meeting and emails you the notes
// (src/meetings.ts). Meetings show in History with 🎙.
// *93 / *94 do the same for an online call in another browser tab (Google
// Meet, LINE Meeting, WhatsApp Web): Chrome shares that tab's sound, which is
// mixed with your microphone, so both sides are recorded. Audio only; the
// tab's picture is asked for (Chrome insists) but never used.
var MEET_RATE = 16000, MEET_BLOCK = MEET_RATE * 30;
var meet = null, meetUploading = false, meetRetry = 0, meetRetryTimer = null, meetWaiting = 0, meetSaving = "";
// Meeting messages share the status line with the SIP registration, so each
// one shows for a few seconds and the registration state comes back after it
// (left there, the dot stayed amber/red and the phone looked unregistered).
var meetNoticeTimer = null;
function meetNotice(msg, isErr) {
  setStatus(msg, isErr);
  clearTimeout(meetNoticeTimer);
  meetNoticeTimer = setTimeout(function() {
    if (document.getElementById("phone-status").textContent !== msg) return;
    if (sipRegistered && sipUA && sipUA.isConnected()) setStatus("✅ Registered", false);
    else { setStatus("❌ Not registered", true); ensureRegistered(); }
  }, isErr ? 10000 : 6000);
}
function meetingCode(num) {
  var n = String(num || "").split(" ").join("");
  return n === "*91" ? "new" : n === "*92" ? "append" : n === "*93" ? "tab-new" : n === "*94" ? "tab-append" : "";
}
var meetDbP = null;
function meetDb() {
  if (!meetDbP) meetDbP = new Promise(function(res, rej) {
    var r = indexedDB.open("vb_meetings", 1);
    r.onupgradeneeded = function() { r.result.createObjectStore("blocks"); r.result.createObjectStore("finish"); };
    r.onsuccess = function() { res(r.result); };
    r.onerror = function() { meetDbP = null; rej(r.error); };
  });
  return meetDbP;
}
// One IndexedDB request; resolves with its result once the transaction commits.
function meetIdb(store, mode, fn) {
  return meetDb().then(function(db) {
    return new Promise(function(res, rej) {
      var tx = db.transaction(store, mode), req = fn(tx.objectStore(store));
      tx.oncomplete = function() { res(req ? req.result : undefined); };
      tx.onerror = tx.onabort = function() { rej(tx.error || new Error("IndexedDB failed")); };
    });
  });
}
function pad2(n) { return ("0" + n).slice(-2); }
function meetLabel(d) {
  return d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" }) + ", " + pad2(d.getHours()) + ":" + pad2(d.getMinutes());
}
function startMeeting(append, tab) {
  if (meet) { meetNotice("🎙 A meeting is already recording", true); return; }
  if (currentCall) { meetNotice("❌ End the call before recording a meeting", true); return; }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.AudioContext || !window.AudioWorkletNode || !window.indexedDB) {
    meetNotice("❌ This browser can't record meetings", true); return;
  }
  if (tab && !navigator.mediaDevices.getDisplayMedia) {
    meetNotice("❌ Recording a tab needs Chrome or Edge on a computer", true); return;
  }
  var st = { seq: 0, buf: new Int16Array(MEET_BLOCK), fill: 0, samples: 0, paused: false, acc: 0, n: 0, pos: 0, streams: [], tab: !!tab };
  meetNotice(tab ? "🖥 Pick the call's tab and tick “Also share tab audio”…" : append ? "🎙 Adding to your last meeting…" : "🎙 Starting a meeting…", false);
  (tab ? meetTabStreams(st) : navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: true, autoGainControl: true } }).then(function(stream) {
    st.streams.push(stream);
  })).then(function() {
    return fetch(API + "/meeting/start", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ append: !!append, label: meetLabel(new Date()) }) });
  }).then(function(r) { return r.json(); }).then(function(d) {
    if (!d || !d.id) throw new Error((d && d.error) || "the server didn't start it");
    st.id = d.id; st.part = d.part; st.title = d.title || "Meeting"; st.appended = d.appended;
    return meetAudio(st);
  }).then(function() {
    meet = st;
    st.timer = setInterval(meetShowState, 1000);
    meetWake();
    meetShowState();
    if (st.tab) meetNotice((st.noMic ? "🖥 Recording the tab only (no microphone)" : "🖥 Recording the tab and your microphone") + (st.appended ? ": part " + st.part + " of " + st.title : ""), !!st.noMic);
    else meetNotice(st.appended ? "🎙 Recording part " + st.part + " of " + st.title : (append ? "🎙 No earlier meeting, so this is a new one" : "🎙 Recording the meeting"), false);
  }).catch(function(e) {
    meetRelease(st);
    meetNotice("❌ Meeting recording: " + (e && e.message ? e.message : e), true);
  });
}
// The other tab's sound first (getDisplayMedia must run straight from the
// tap), then the microphone. With no microphone it records the tab alone.
// Echo cancellation is on here (unlike *91): the call plays through the
// speakers, and without it the mic would record the far side a second time.
function meetTabStreams(st) {
  return navigator.mediaDevices.getDisplayMedia({
    video: { displaySurface: "browser", frameRate: 1, width: 320, height: 240 },
    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, suppressLocalAudioPlayback: false },
    preferCurrentTab: false, selfBrowserSurface: "exclude", surfaceSwitching: "include", systemAudio: "include"
  }).then(function(ds) {
    st.streams.push(ds);
    var at = ds.getAudioTracks()[0];
    if (!at) throw new Error("no sound shared. Pick a Chrome tab and tick “Also share tab audio”");
    // Chrome's "Stop sharing" ends the recording like ⏹ Stop.
    at.addEventListener("ended", function() { if (meet === st) meetStop(); });
    return navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
      .then(function(mic) { st.streams.push(mic); }, function() { st.noMic = true; });
  });
}
// Microphone (and for *93 the tab's sound, mixed in) → AudioWorklet → 16 kHz Int16. The context runs at 16 kHz where
// the browser allows it (it resamples the mic properly); otherwise samples
// are averaged down here.
function meetAudio(st) {
  var ctx, srcs;
  // Only streams with sound: the tab's (unused) picture has none.
  var audio = st.streams.filter(function(s) { return s.getAudioTracks().length; });
  function sources() { return audio.map(function(s) { return ctx.createMediaStreamSource(s); }); }
  try { ctx = new AudioContext({ sampleRate: MEET_RATE }); srcs = sources(); }
  catch (e) { if (ctx) ctx.close(); ctx = new AudioContext(); srcs = sources(); }
  st.ctx = ctx; st.ratio = ctx.sampleRate / MEET_RATE;
  var code = "class P extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(4096);this.n=0}" +
    "process(i){var c=i[0]&&i[0][0];if(!c)return true;for(var k=0;k<c.length;k++){this.b[this.n++]=c[k];" +
    "if(this.n===4096){this.port.postMessage(this.b.slice(0));this.n=0}}return true}}registerProcessor('vb-meet',P)";
  var url = URL.createObjectURL(new Blob([code], { type: "application/javascript" }));
  return ctx.audioWorklet.addModule(url).then(function() {
    // One mono input: the sources are summed into it, stereo tab sound downmixed.
    var node = new AudioWorkletNode(ctx, "vb-meet", { channelCount: 1, channelCountMode: "explicit", channelInterpretation: "speakers" });
    node.port.onmessage = function(e) { meetSamples(st, e.data); };
    var mute = ctx.createGain();
    mute.gain.value = 0;
    srcs.forEach(function(src) { src.connect(node); });
    node.connect(mute); mute.connect(ctx.destination);
    st.node = node;
    if (ctx.state === "suspended") return ctx.resume();
  });
}
function meetSamples(st, f) {
  if (st.paused || st.stopped) return;
  for (var i = 0; i < f.length; i++) {
    st.acc += f[i]; st.n++; st.pos += 1;
    if (st.pos < st.ratio) continue;
    st.pos -= st.ratio;
    var v = st.acc / st.n;
    st.acc = 0; st.n = 0;
    st.buf[st.fill++] = Math.max(-32768, Math.min(32767, Math.round(v * 32767)));
    st.samples++;
    if (st.fill === MEET_BLOCK) meetSaveBlock(st);
  }
}
function meetKey(id, part, seq) { return id + "|" + ("00" + part).slice(-3) + "|" + ("0000" + seq).slice(-5); }
function meetSaveBlock(st) {
  var data = st.buf.slice(0, st.fill).buffer, key = meetKey(st.id, st.part, st.seq);
  st.seq++; st.fill = 0;
  return meetIdb("blocks", "readwrite", function(s) { return s.put(data, key); }).then(function() { meetUpload(); })
    .catch(function(e) { meetNotice("❌ Couldn't save meeting audio: " + e.message, true); });
}
function meetPause() {
  if (!meet) return;
  meet.paused = !meet.paused;
  meetShowState();
}
function meetStop() {
  var st = meet;
  if (!st) return;
  st.stopped = true;
  meet = null;
  var last = st.fill ? meetSaveBlock(st) : Promise.resolve();
  meetRelease(st);
  last.then(function() {
    return meetIdb("finish", "readwrite", function(s) { return s.put({ id: st.id, part: st.part, blocks: st.seq }, st.id + "|" + st.part); });
  }).then(function() {
    meetSaving = "Uploading the meeting…";
    meetShowState();
    meetUpload();
  });
  meetNotice("🎙 Meeting stopped: " + fmtDur(st.samples / MEET_RATE) + " recorded", false);
}
function meetRelease(st) {
  if (st.timer) clearInterval(st.timer);
  (st.streams || []).forEach(function(s) { s.getTracks().forEach(function(t) { t.stop(); }); });
  if (st.ctx) st.ctx.close().catch(function() {});
  if (st.wake) { st.wake.release().catch(function() {}); st.wake = null; }
}
// Keeps the screen (and so the recording) awake.
function meetWake() {
  if (!meet || meet.wake || !navigator.wakeLock) return;
  navigator.wakeLock.request("screen").then(function(l) { if (meet) { meet.wake = l; l.addEventListener("release", function() { if (meet) meet.wake = null; }); } else l.release(); }).catch(function() {});
}
// Uploads the stored blocks oldest first, one at a time; once none are
// left, sends the pending finishes. Failures retry with a growing delay.
function meetUpload() {
  if (meetUploading || !window.indexedDB) return;
  meetUploading = true;
  if (meetRetryTimer) { clearTimeout(meetRetryTimer); meetRetryTimer = null; }
  meetIdb("blocks", "readonly", function(s) { return s.getAllKeys(); }).then(function(keys) {
    keys.sort();
    meetWaiting = keys.length;
    meetShowState();
    if (!keys.length) return meetFinishPending().then(function() { meetUploading = false; meetRetry = 0; meetShowState(); });
    var k = keys[0], p = k.split("|");
    return meetIdb("blocks", "readonly", function(s) { return s.get(k); }).then(function(data) {
      return fetch(API + "/meeting/block?id=" + encodeURIComponent(p[0]) + "&part=" + parseInt(p[1], 10) + "&seq=" + parseInt(p[2], 10),
        { method: "POST", headers: { "Content-Type": "application/octet-stream" }, body: data });
    }).then(function(r) {
      // 404/400: the meeting is gone or the block is unusable, so drop it.
      if (!r.ok && r.status !== 404 && r.status !== 400) throw new Error("HTTP " + r.status);
      return meetIdb("blocks", "readwrite", function(s) { return s.delete(k); });
    }).then(function() { meetUploading = false; meetRetry = 0; meetUpload(); });
  }).catch(function() {
    meetUploading = false;
    meetRetryTimer = setTimeout(meetUpload, Math.min(60000, 3000 * Math.pow(2, meetRetry++)));
    meetShowState();
  });
}
function meetFinishPending() {
  return meetIdb("finish", "readonly", function(s) { return s.getAll(); }).then(function(list) {
    var chain = Promise.resolve();
    (list || []).forEach(function(f) {
      chain = chain.then(function() {
        meetSaving = "Transcribing and summarising the meeting…";
        meetShowState();
        return fetch(API + "/meeting/finish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) })
          .then(function(r) { return r.json().then(function(d) { return { r: r, d: d }; }); })
          .then(function(x) {
            if (!x.r.ok && x.r.status !== 404) throw new Error(x.d.error || "HTTP " + x.r.status);
            var d = x.d;
            meetNotice(d.empty ? "🎙 Meeting saved (no speech heard)" : d.emailed ? "📧 Meeting notes emailed: " + d.title
              : "🎙 Meeting notes ready" + (d.email_error ? " (not emailed: " + d.email_error + ")" : ""), !!d.email_error);
            return meetIdb("finish", "readwrite", function(s) { return s.delete(f.id + "|" + f.part); });
          });
      });
    });
    return chain.then(function() { meetSaving = ""; if (onDialView()) loadHistory(); });
  });
}
function meetShowState() {
  var bar = document.getElementById("meet-bar");
  if (!bar) return;
  var txt = document.getElementById("meet-text"), btns = bar.querySelectorAll("button");
  if (meet) {
    var t = fmtDur(meet.samples / MEET_RATE);
    txt.textContent = (meet.paused ? "Paused · " : "Recording · ") + t + " · " + meet.title + (meet.part > 1 ? " (part " + meet.part + ")" : "") +
      (meetWaiting > 2 ? " · " + meetWaiting + " blocks waiting to upload" : "");
    document.getElementById("meet-pause").textContent = meet.paused ? "▶ Resume" : "⏸ Pause";
  } else if (meetSaving || meetWaiting) {
    txt.textContent = meetWaiting ? "Uploading the meeting · " + Math.ceil(meetWaiting / 2) + " min left" + (meetRetryTimer ? " (retrying)" : "") : meetSaving;
  }
  bar.className = "meet-bar" + (meet ? (meet.paused ? " paused" : "") : (meetSaving || meetWaiting) ? " saving" : " hidden");
  for (var i = 0; i < btns.length; i++) btns[i].classList.toggle("hidden", !meet);
}
window.addEventListener("beforeunload", function(e) { if (meet) { e.preventDefault(); e.returnValue = ""; } });
document.addEventListener("visibilitychange", function() { if (!document.hidden) { meetWake(); meetUpload(); } });
document.addEventListener("DOMContentLoaded", function() { setTimeout(meetUpload, 4000); });
// History rows for meetings: tap to open the notes, recording and transcript.
function renderMeetingRow(c) {
  var m = c.meeting, d = new Date(m.started_at);
  var key = "m-" + m.id;
  callsCache[key] = c;
  var state = m.status === "recording" ? '<span class="h-meet-state">recording</span>' : m.error && !m.has_transcript ? '<span class="h-meet-state err" title="' + esc(m.error) + '">failed</span>' : "";
  return '<div class="hist-row meet-row" data-key="' + esc(key) + '">'
    + '<div class="hist-main"><span class="dir-ic meet">🎙</span><span class="h-time">' + pad2(d.getHours()) + ":" + pad2(d.getMinutes()) + '</span>'
    + '<span class="who">' + esc(m.title || "Meeting") + ' <span class="h-meet-len">' + fmtDur(m.seconds) + '</span>' + state + '</span>'
    + (m.has_summary ? '<button class="h-ic" title="Notes">📝</button>' : '<span class="h-ic"></span>')
    + (m.has_transcript ? '<button class="h-ic" title="Transcript">💬</button>' : '<span class="h-ic"></span>')
    + '<button class="h-ic hist-play" title="Play recording">▶</button></div></div>';
}
function toggleMeeting(row, c) {
  var open = row.querySelector(".hist-player");
  if (open) { closeRecording(open); return; }
  var prev = document.querySelectorAll(".hist-player");
  for (var i = 0; i < prev.length; i++) closeRecording(prev[i]);
  var box = document.createElement("div");
  box.className = "hist-player";
  row.appendChild(box);
  row.querySelector(".hist-play").textContent = "■";
  box.innerHTML = '<div class="meet-notes">Loading notes…</div><div class="hist-audio">Loading recording…</div><div class="hist-transcript"></div>';
  var notes = box.querySelector(".meet-notes"), audioBox = box.querySelector(".hist-audio"), tBox = box.querySelector(".hist-transcript");
  fetch(API + "/meeting?id=" + encodeURIComponent(c.meeting.id)).then(function(r) { return r.json(); }).then(function(d) {
    var m = d.meeting;
    if (!m) throw new Error(d.error || "not found");
    // summary_html is built by the worker from escaped text.
    notes.innerHTML = (m.summary_html || (m.status === "recording" ? "<p>Notes come when the recording stops and has uploaded.</p>" : "<p>No notes.</p>"))
      + (m.email_error ? '<p class="meet-err">Not emailed: ' + esc(m.email_error) + '</p>' : "")
      + (m.error && !m.transcript ? '<p class="meet-err">' + esc(m.error) + '</p>' : "");
    if (m.transcript) renderTranscript(tBox, {}, m.transcript);
    else tBox.textContent = m.status === "recording" ? "" : "(no speech detected)";
  }).catch(function(e) { notes.textContent = "Couldn't load the meeting (" + e.message + ")"; });
  fetch(API + "/meeting/audio?id=" + encodeURIComponent(c.meeting.id)).then(function(r) {
    if (!r.ok) throw new Error(r.status === 404 ? "no audio uploaded yet" : "HTTP " + r.status);
    return r.blob();
  }).then(function(blob) {
    if (!box.parentNode) return;
    var a = document.createElement("audio");
    a.controls = true;
    a.src = URL.createObjectURL(blob);
    audioBox.textContent = "";
    audioBox.appendChild(a);
  }).catch(function(e) { audioBox.textContent = "Recording: " + e.message; });
}
function loadSims() {
  var SC = simPlugin();
  if (!SC || simList) return Promise.resolve(simList || []);
  return SC.sims().then(function(r) { simList = (r && r.sims) || []; return simList; }).catch(function() { return []; });
}
// Long-press on a call button: VoIP or the SIM(s), the automatic choice
// outlined. Picking one sets routeOverride and clicks the button again, so
// whatever number that button calls goes the chosen way.
var CALL_BTNS = "#nav-dial, .mini-call, #dial-suggestions .call, #cd-callback-btn, #ct-dial-btn, .green[onclick^=dial]";
var lpTimer = null, lpFired = false, lpX = 0, lpY = 0;
function callButtonNumber(btn) {
  if (btn.id === "nav-dial") return document.getElementById("dial-input").value.trim();
  if (btn.getAttribute("data-num")) return btn.getAttribute("data-num");
  var row = btn.closest(".sugg-row");
  if (row) return row.getAttribute("data-num");
  var oc = btn.getAttribute("onclick") || "";
  if (oc.indexOf("dialContactView") === 0) return ctContact ? (ctContact.phone || ctContact.mobile || "") : "";
  if (oc.indexOf("dialBackSelected") === 0) return selected && selected.data ? selected.data.phone_number || "" : "";
  if (oc.indexOf("dialSelected") === 0) return selected && selected.data ? selected.data.phone || selected.data.mobile || "" : "";
  return "";
}
document.addEventListener("pointerdown", function(e) {
  var btn = e.target.closest && e.target.closest(CALL_BTNS);
  if (!btn || currentCall || !(simPlugin() || settings.mobileNumber)) return;
  var num = callButtonNumber(btn);
  if (btn.id === "nav-dial" && (histTab !== "calls" || onContactsView())) return;
  if (!num ? !(btn.id === "nav-dial" && settings.mobileNumber) : isExtensionNumber(num)) return;
  lpFired = false; lpX = e.clientX; lpY = e.clientY;
  clearTimeout(lpTimer);
  lpTimer = setTimeout(function() {
    lpTimer = null; lpFired = true;
    if (navigator.vibrate) navigator.vibrate(30);
    openRouteSheet(btn, num);
  }, PV.longPressCallMs);
}, true);
function lpCancel() { clearTimeout(lpTimer); lpTimer = null; }
document.addEventListener("pointerup", lpCancel, true);
document.addEventListener("pointercancel", lpCancel, true);
document.addEventListener("pointermove", function(e) { if (lpTimer && (Math.abs(e.clientX - lpX) > 10 || Math.abs(e.clientY - lpY) > 10)) lpCancel(); }, true);
// The click that ends a long press mustn't also dial.
document.addEventListener("click", function(e) {
  if (!lpFired) return;
  if (e.target.closest && e.target.closest(CALL_BTNS)) { e.preventDefault(); e.stopPropagation(); }
  lpFired = false;
}, true);
document.addEventListener("contextmenu", function(e) { if (e.target.closest && e.target.closest(CALL_BTNS) && (simPlugin() || settings.mobileNumber)) e.preventDefault(); }, true);
var routeSheetBtn = null, routeSheetNum = "";
function openRouteSheet(btn, num) {
  routeSheetBtn = btn; routeSheetNum = num;
  var dc = num ? deviceContactFor(num) : null;
  var auto = num ? autoRoute(num) : "";
  var mob = settings.mobileNumber ? '<button onclick="pickRoute(' + "'mobile'" + ')">📲 Call via my mobile' + (num ? "" : " · the last number") + '</button>' : "";
  if (!num || !simPlugin()) {
    document.getElementById("route-sheet-card").innerHTML = '<div class="rs-title">Call ' + esc(num ? (dc ? dc.name + " · " + num : num) : "") + '</div>'
      + (num ? '<button class="auto" onclick="pickRoute(' + "'voip'" + ')">🌐 VoIP · ext ' + esc(myExtension() || "?") + '</button>' : "") + mob
      + '<button class="cancel" onclick="closeRouteSheet()">Cancel</button>';
    document.getElementById("route-sheet").classList.remove("hidden");
    return;
  }
  loadSims().then(function(sims) {
    var h = '<div class="rs-title">Call ' + esc(dc ? dc.name + " · " + num : num) + '</div>';
    h += '<button class="' + (auto === "voip" ? "auto" : "") + '" onclick="pickRoute(' + "'voip'" + ')">🌐 VoIP · ext ' + esc(myExtension() || "?") + '</button>';
    if (sims.length > 1) {
      sims.forEach(function(sm, i) {
        h += '<button class="' + (auto === "sim" && i === 0 ? "auto" : "") + '" onclick="pickRoute(' + "'sim'," + i + ')">📱 ' + esc(sm.label) + '</button>';
      });
    } else {
      h += '<button class="' + (auto === "sim" ? "auto" : "") + '" onclick="pickRoute(' + "'sim'" + ')">📱 SIM' + (sims[0] ? " · " + esc(sims[0].label) : "") + '</button>';
    }
    h += mob + '<button class="cancel" onclick="closeRouteSheet()">Cancel</button>';
    document.getElementById("route-sheet-card").innerHTML = h;
    document.getElementById("route-sheet").classList.remove("hidden");
  });
}
function closeRouteSheet() { document.getElementById("route-sheet").classList.add("hidden"); routeSheetBtn = null; }
function pickRoute(route, simIndex) {
  var btn = routeSheetBtn;
  var sim = route === "sim" && simList && simIndex != null && simList[simIndex] ? simList[simIndex].id : "";
  var num = routeSheetNum;
  closeRouteSheet();
  if (!btn) return;
  if (route === "mobile") { lpFired = false; callViaMobile(num); return; }
  routeOverride = { route: route, sim: sim };
  lpFired = false;
  btn.click();
  routeOverride = null;
}
function hangup() {
  stopRingtone();
  if (sipSession) {
    // dispose() is only a real hangup (sends BYE) once a call is actually
    // established — before that (Initial/Establishing, i.e. our "ringing"
    // or "calling" state) it's a silent local no-op that never reaches the
    // far end, so a still-ringing call would just keep ringing there.
    // Incoming needs a proper decline (reject, a SIP rejection response);
    // outgoing needs a proper cancel (a SIP CANCEL of the pending INVITE).
    // The dialplan rings 200/201/202 in parallel (Dial(PJSIP/200&PJSIP/201&
    // PJSIP/202,30)) — a default reject() sends 480 (Temporarily
    // Unavailable), which SIP treats as a per-branch failure only, so
    // Asterisk correctly keeps ringing the other extensions. 603 (Decline)
    // is the standard "the person explicitly doesn't want this call"
    // response, which a forking Dial() should treat as cancelling the
    // whole attempt, not just this branch.
    var stillRinging = currentCall && (currentCall.state === "ringing" || currentCall.state === "calling");
    if (stillRinging && currentCall.dir === "in" && typeof sipSession.reject === "function") sipSession.reject({ statusCode: 603 }).catch(function() {});
    else if (stillRinging && currentCall.dir === "out" && typeof sipSession.cancel === "function") sipSession.cancel().catch(function() {});
    else sipSession.dispose();
  }
  resetCall();
}
// ── voice note for a call (＋ on hang-up and on History rows) ──
// Say the note; the worker transcribes it and spots a follow-up date
// (POST /call-notes/voice). Check or edit both, then "Add to call" appends
// it to the call's Notes, time-stamped, and a date makes an Odoo To-Do on
// the contact (POST /call-notes/add).
var NOTE_MAX_SECONDS = 180;
var NOTE_ADD_ICON = '<svg class="ico-note-add" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21H12"/><path d="M14 3l5 5v3"/><path d="M14 3v5h5"/><path d="M8 12h6M8 15.5h3"/><circle class="pl" cx="17.5" cy="17.5" r="4.5"/><path class="plx" d="M17.5 15.3v4.4M15.3 17.5h4.4"/></svg>';
var noteSheet = null;   // { callId, rec, stream, timer, busy, summary }
function hangupAndNote() {
  if (!currentCall) return;
  var id = currentCall.id, label = callerLabel();
  hangup();
  openNoteSheet(id, label, true);
}
function openNoteSheet(callId, label, autoStart) {
  if (!callId) return;
  closeNoteSheet();
  noteSheet = { callId: callId, rec: null, stream: null, timer: null, busy: false, summary: "" };
  document.getElementById("ns-title").textContent = "Add to call" + (label ? " — " + label : "");
  document.getElementById("ns-text").value = "";
  setNoteFollowUp("");
  noteStatus("", false);
  document.getElementById("ns-save").disabled = false;
  document.getElementById("note-sheet").classList.remove("hidden");
  if (autoStart) startNoteRecording(); else resetNoteMic();
}
function closeNoteSheet() {
  if (noteSheet) stopNoteRecording(true);
  noteSheet = null;
  document.getElementById("note-sheet").classList.add("hidden");
}
function noteStatus(msg, err) {
  var el = document.getElementById("ns-status");
  el.textContent = msg; el.classList.toggle("err", !!err);
}
function resetNoteMic() {
  var b = document.getElementById("ns-mic");
  b.textContent = "🎙 Tap to speak"; b.classList.remove("rec"); b.disabled = false;
}
function toggleNoteRecording() {
  if (!noteSheet || noteSheet.busy) return;
  if (noteSheet.rec) stopNoteRecording(false); else startNoteRecording();
}
function startNoteRecording() {
  if (!navigator.mediaDevices || !window.MediaRecorder) { noteStatus("This device can't record: type the note instead", true); return; }
  var sheet = noteSheet;
  navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, noiseSuppression: true, autoGainControl: true } }).then(function(stream) {
    if (noteSheet !== sheet) { stream.getTracks().forEach(function(t) { t.stop(); }); return; }
    var rec = new MediaRecorder(stream), chunks = [], started = Date.now(), btn = document.getElementById("ns-mic");
    sheet.rec = rec; sheet.stream = stream; sheet.discard = false;
    rec.ondataavailable = function(e) { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = function() {
      clearInterval(sheet.timer);
      stream.getTracks().forEach(function(t) { t.stop(); });
      sheet.rec = null; sheet.stream = null;
      if (sheet.discard || noteSheet !== sheet) return;
      resetNoteMic();
      if (!chunks.length) { noteStatus("Nothing was recorded", true); return; }
      transcribeNote(sheet, new Blob(chunks, { type: rec.mimeType }));
    };
    var tick = function() {
      var secs = Math.floor((Date.now() - started) / 1000);
      btn.textContent = "■ Stop  " + fmtDur(secs);
      if (secs >= NOTE_MAX_SECONDS) stopNoteRecording(false);
    };
    btn.classList.add("rec");
    noteStatus("Listening… tap Stop when you've finished", false);
    tick();
    sheet.timer = setInterval(tick, 500);
    rec.start();
  }).catch(function(err) { noteStatus("No microphone (" + err.message + "): type the note instead", true); });
}
function stopNoteRecording(discard) {
  if (!noteSheet || !noteSheet.rec) return;
  noteSheet.discard = discard;
  if (noteSheet.rec.state !== "inactive") noteSheet.rec.stop();
}
function transcribeNote(sheet, blob) {
  sheet.busy = true;
  document.getElementById("ns-mic").disabled = true;
  noteStatus("Writing it down…", false);
  blob.arrayBuffer().then(function(buf) {
    return audioToWav(buf, 16000, NOTE_MAX_SECONDS, "notes can be at most 3 minutes");
  }).then(function(wav) {
    return fetch(API + "/call-notes/voice?call_id=" + encodeURIComponent(sheet.callId), { method: "POST", headers: { "Content-Type": "audio/wav" }, body: wav });
  }).then(function(r) { return r.json(); }).then(function(d) {
    if (noteSheet !== sheet) return;
    if (d.error) throw new Error(d.error);
    if (!d.text) { noteStatus("Didn't catch that: try again, or type it", true); return; }
    var ta = document.getElementById("ns-text");
    ta.value = (ta.value.trim() ? ta.value.trim() + " " : "") + d.text;
    if (d.follow_up) { setNoteFollowUp(d.follow_up); sheet.summary = d.summary || ""; }
    noteStatus(d.follow_up ? "Follow-up spotted: " + fmtNoteDate(d.follow_up) + ". Check, then Add." : "Check the text, then Add.", false);
  }).catch(function(err) {
    if (noteSheet === sheet) noteStatus("Couldn't transcribe: " + err.message, true);
  }).then(function() {
    sheet.busy = false;
    if (noteSheet === sheet) document.getElementById("ns-mic").disabled = false;
  });
}
function fmtNoteDate(ymd) { return new Date(ymd + "T12:00:00").toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" }); }
function setNoteFollowUp(day) {
  document.getElementById("ns-date").value = day || "";
  var today = new Date(), btns = document.querySelectorAll("#ns-fu button");
  for (var i = 0; i < btns.length; i++) {
    var days = btns[i].getAttribute("data-days"), d = new Date(today);
    if (days) d.setDate(today.getDate() + Number(days));
    btns[i].classList.toggle("on", days ? ymd(d) === day : !day);
  }
}
document.getElementById("ns-fu").addEventListener("click", function(e) {
  var b = e.target.closest("button");
  if (!b) return;
  var days = b.getAttribute("data-days"), d = new Date();
  d.setDate(d.getDate() + Number(days || 0));
  setNoteFollowUp(days ? ymd(d) : "");
});
document.getElementById("ns-date").addEventListener("change", function(e) { setNoteFollowUp(e.target.value); });
function saveNoteSheet() {
  var sheet = noteSheet;
  if (!sheet || sheet.busy) return;
  if (sheet.rec) { noteStatus("Tap Stop first", true); return; }
  var text = document.getElementById("ns-text").value.trim();
  var followUp = document.getElementById("ns-date").value || null;
  if (!text && !followUp) { noteStatus("Say or type a note first", true); return; }
  sheet.busy = true;
  document.getElementById("ns-save").disabled = true;
  noteStatus("Adding…", false);
  fetch(API + "/call-notes/add", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ call_id: sheet.callId, text: text, follow_up: followUp, summary: sheet.summary })
  }).then(function(r) { return r.json(); }).then(function(d) {
    if (d.error) throw new Error(d.error);
    markCallNotes(sheet.callId, true);
    if (cdOpenCallId === sheet.callId) loadCallDetailNotes(sheet.callId);
    if (onDialView()) loadHistory();
    if (followUp && d.activity) loadActivities();
    if (followUp && !d.activity) { noteStatus("Note added, but the follow-up wasn't: " + (d.activity_error || "unknown error"), true); sheet.busy = false; return; }
    closeNoteSheet();
    setStatus(followUp ? "✅ Note added · follow-up " + fmtNoteDate(followUp) : "✅ Note added", false);
  }).catch(function(err) {
    if (noteSheet !== sheet) return;
    sheet.busy = false;
    document.getElementById("ns-save").disabled = false;
    noteStatus("Not added: " + err.message, true);
  });
}

// ── 📅 Follow-up (after 🎙 Speak in a call's Notes) ──────────────
// Like adding a note, but written the Notes way (Write / Type / Speak) on
// a screen of its own. It starts with who, when and the call's title (from
// its AI summary, GET /call-title), and "Add follow-up" puts it on the
// call's notes and gives you an Odoo To-Do due that day (POST
// /call-notes/add). During a call the line goes into the live notes
// instead, so their autosave doesn't write over it.
var fu = null;     // { which, callId, head, title, busy }
var fuJot = null;
function openFollowUp(which) {
  var callId, name, when;
  if (which === "call") {
    if (!currentCall) return;
    flushCallSave();
    callId = currentCall.id; name = callerLabel(); when = new Date();
  } else {
    if (!cdCall || !cdOpenCallId) return;
    flushCallDetailSave();
    callId = cdOpenCallId;
    name = (cdCall.partner_name || "").trim() || cdCall.phone_number || cdCall.did || "Unknown";
    when = cdCall.start_date ? new Date(cdCall.start_date) : new Date();
  }
  if (dictation) stopDictation(true);
  var day = when.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" }) + " " + hhmm(when);
  fu = { which: which, callId: callId, head: name + " · " + day, title: "", busy: false };
  noteCaret["fu-notes"] = false; noteHist["fu-notes"] = [];
  var ta = document.getElementById("fu-notes");
  ta.value = fu.head + NL;
  document.getElementById("fu-sub").textContent = name;
  setNbStatus("fu", "");
  var t = new Date(); t.setDate(t.getDate() + 1);
  fuSetDay(ymd(t));
  document.getElementById("fu-save").disabled = false;
  document.getElementById("fu-view").classList.remove("hidden");
  applyNoteMode("fu");
  if (which === "call" && !(currentCall && currentCall.state === "active")) return;
  var mine = fu;
  setNbStatus("fu", "Getting the call's title…");
  fetch(API + "/call-title?call_id=" + encodeURIComponent(callId)).then(function(r) { return r.json(); }).then(function(d) {
    if (fu !== mine) return;
    setNbStatus("fu", "");
    if (!d.title) return;
    mine.title = d.title;
    // Into the first line, unless it's been changed meanwhile.
    var v = ta.value;
    if (v.indexOf(mine.head) === 0) ta.value = mine.head + " · " + d.title + v.slice(mine.head.length);
  }).catch(function() { if (fu === mine) setNbStatus("fu", ""); });
}
function closeFollowUp() {
  if (dictation && dictation.which === "fu") stopDictation(true);
  fu = null;
  try { if (fuJot) fuJot.destroy(); } catch (e) {}
  fuJot = null;
  var tb = document.querySelector('.nb-bar[data-nb="fu"] .jt-toolbar');
  if (tb) tb.remove();
  document.getElementById("fu-view").classList.add("hidden");
}
function initFollowUpJot() {
  if (fuJot || !fu) return;
  var host = document.getElementById("fu-jot-canvas");
  fuJot = createHwPad(host, {
    onText: function(text) { NB.fu.add(text); },
    status: function(m) { setNbStatus("fu", m); },
    key: function(k) { noteKey("fu", k); }
  });
  mountJotToolbar("fu", host);
}
// Written / spoken words carry on the last line (a new line after the heading).
function fuAppend(text) {
  if (noteCaret["fu-notes"] && insertAtCaret("fu-notes", text)) return;
  var ta = document.getElementById("fu-notes"), v = ta.value;
  ta.value = !v.trim() ? text : v.slice(-1) === NL ? v + text : v.trimEnd() + " " + text;
  ta.scrollTop = ta.scrollHeight;
}
function fuSetDay(day) {
  document.getElementById("fu-date").value = day || "";
  var today = new Date(), btns = document.querySelectorAll("#fu-when button");
  for (var i = 0; i < btns.length; i++) {
    var d = new Date(today); d.setDate(today.getDate() + Number(btns[i].getAttribute("data-days")));
    btns[i].classList.toggle("on", ymd(d) === day);
  }
}
document.getElementById("fu-when").addEventListener("click", function(e) {
  var b = e.target.closest("button");
  if (!b) return;
  var d = new Date(); d.setDate(d.getDate() + Number(b.getAttribute("data-days")));
  fuSetDay(ymd(d));
});
document.getElementById("fu-date").addEventListener("change", function(e) { fuSetDay(e.target.value); });
function saveFollowUp() {
  var f = fu;
  if (!f || f.busy) return;
  // Ink still on the pad is read in first; check it, then Add again.
  if (fuJot && !fuJot.isEmpty() && !f.inkRead) { f.inkRead = true; fuJot.commit(); setNbStatus("fu", "Reading your writing: check it, then Add"); return; }
  if (dictation && dictation.which === "fu") { setNbStatus("fu", "Tap Stop first"); return; }
  var text = document.getElementById("fu-notes").value.trim();
  var day = document.getElementById("fu-date").value;
  if (!day) { setNbStatus("fu", "Pick a day"); return; }
  f.busy = true;
  document.getElementById("fu-save").disabled = true;
  setNbStatus("fu", "Adding…");
  var live = f.which === "call" && currentCall && currentCall.id === f.callId;
  fetch(API + "/call-notes/add", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ call_id: f.callId, text: text, follow_up: day, summary: f.title || "Follow up", append: !live })
  }).then(function(r) { return r.json(); }).then(function(d) {
    if (d.error) throw new Error(d.error);
    if (live && d.note_html) {
      var ed = (typeof tinymce !== "undefined") ? tinymce.get("call-notes") : null;
      if (ed && ed.initialized) { ed.setContent(ed.getContent() + d.note_html); ed.undoManager.add(); }
      else { var cta = document.getElementById("call-notes"); cta.value = (cta.value.trim() ? cta.value.trimEnd() + NL : "") + stripHtml(d.note_html); }
      scheduleCallSave();
    }
    markCallNotes(f.callId, true);
    if (!live && cdOpenCallId === f.callId) loadCallDetailNotes(f.callId);
    if (d.activity) loadActivities();
    if (!d.activity) { setNbStatus("fu", "Added to the notes, but no To-Do: " + (d.activity_error || "unknown error")); f.busy = false; return; }
    closeFollowUp();
    setStatus("✅ Follow-up " + fmtNoteDate(day), false);
  }).catch(function(err) {
    if (fu !== f) return;
    f.busy = false;
    document.getElementById("fu-save").disabled = false;
    setNbStatus("fu", "Not added: " + err.message);
  });
}

// ── swipe right to go back ───────────────────────────────────
// On a screen with a back arrow (a call, a contact, Settings,
// Follow-up), dragging it to the right goes back, as the arrow does. Not
// from the handwriting pad, text boxes or rows with swipes of their own.
function backTarget() {
  var fv = document.getElementById("fu-view");
  if (!fv.classList.contains("hidden")) return { el: fv, back: closeFollowUp };
  if (!document.getElementById("note-sheet").classList.contains("hidden")) return null;
  var v = document.querySelector(".view:not(.hidden)");
  var btn = v && v.querySelector(".cd-back");
  return btn ? { el: v, back: function() { btn.click(); } } : null;
}
(function() {
  var sw = null;
  var NO_SWIPE = "canvas, textarea, input, select, iframe, audio, .nb-pad, .tox, .jt-toolbar, .cp-tabs, .ct-filter, .hist-row, .hist-player, .ptable, .rp-plot, .rp-tablewrap, .rp-filters";
  document.addEventListener("touchstart", function(e) {
    sw = null;
    if (e.touches.length !== 1 || e.target.closest(NO_SWIPE)) return;
    var t = backTarget();
    if (!t) return;
    sw = { t: t, x: e.touches[0].clientX, y: e.touches[0].clientY, dx: 0, on: false };
  }, { passive: true });
  document.addEventListener("touchmove", function(e) {
    if (!sw) return;
    var dx = e.touches[0].clientX - sw.x, dy = e.touches[0].clientY - sw.y;
    if (!sw.on) {
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { sw = null; return; }
      if (dx > 14 && dx > Math.abs(dy) * 1.5) { sw.on = true; sw.t.el.style.transition = "none"; }
      else return;
    }
    sw.dx = Math.max(0, dx);
    sw.t.el.style.transform = "translateX(" + sw.dx + "px)";
  }, { passive: true });
  function end() {
    if (!sw || !sw.on) { sw = null; return; }
    var s = sw, el = s.t.el;
    sw = null;
    el.style.transition = "transform .18s ease-out";
    if (s.dx > Math.min(110, window.innerWidth * 0.3)) {
      el.style.transform = "translateX(100%)";
      setTimeout(function() { s.t.back(); el.style.transition = ""; el.style.transform = ""; }, 170);
    } else {
      el.style.transform = "";
      setTimeout(function() { el.style.transition = ""; }, 200);
    }
  }
  document.addEventListener("touchend", end);
  document.addEventListener("touchcancel", end);
})();

function answerCall() {
  if (!sipSession || !currentCall || currentCall.dir !== "in" || currentCall.state !== "ringing") return;
  stopRingtone();
  attachRemoteAudio(sipSession);
  var ac = new (window.AudioContext || window.webkitAudioContext)();
  ac.resume().catch(function() {});
  sipSession.accept({ sessionDescriptionHandlerOptions: { constraints: { audio: true, video: false } } }).catch(function() {});
}
function resetCall() {
  stopRingtone();
  stopRingback();
  clearRemoteAudio();
  flushCallSave();
  if (heldSession) { try { heldSession.dispose(); } catch(e) {} heldSession = null; }
  if (consultSession) { endSession(consultSession); consultSession = null; }
  sipSession = null; currentCall = null; onHold = false; muted = false; callMenuOpen = false; ringXferTo = "";
  if (speakerOn) setSpeaker(false);
  closeTransfer();
  // The number just called shouldn't sit in the box after the call.
  var dialInp = document.getElementById("dial-input");
  if (dialInp.value) { dialInp.value = ""; onDialInput(); }
  renderCallUI();
  if (onDialView()) loadHistory();
}
// ── hold / transfer / park ─────────────────────────────────────
// Hold is a re-INVITE with the SDP turned sendonly (Asterisk plays the
// caller its music on hold). "Transfer now" REFERs the caller to the target
// (blind); "Talk first" holds the caller and calls the target, then
// ✓ Transfer REFERs the caller onto that call (attended, Replaces). Park is
// a blind transfer to Asterisk's parking extension; the parked strip lists
// what's waiting (worker /parked, from ARI) and tapping a slot dials it.
var consultSession = null, consultTarget = "";
// Used until /presence answers (or when it can't).
var XFER_EXTS = ["200", "201", "202", "203"];

// Presence (src/presence.ts): who is free, ringing or on a call, polled
// while the transfer panel is open and shown on its Extensions tab.
var presenceList = null, presenceTimer = null;
var PRESENCE_TEXT = { free: "Free", app: "App (rings by push)", ringing: "Ringing", busy: "On a call", offline: "Offline" };
function loadPresence() {
  fetch(API + "/presence").then(function(r) { return r.json(); }).then(function(d) {
    if (!d.presence || !d.presence.length) return;
    presenceList = d.presence;
    var inp = document.getElementById("xfer-input");
    if (presenceTimer && xferSource === "ext" && (!inp.value.trim() || /^[0-9]{2,4}$/.test(inp.value.trim()))) renderTransferList();
  }).catch(function() {});
}
function startPresence() {
  stopPresence();
  loadPresence();
  presenceTimer = setInterval(loadPresence, PV.presencePollMs);
}
function stopPresence() { if (presenceTimer) { clearInterval(presenceTimer); presenceTimer = null; } }
function presenceLabel(p) {
  var t = PRESENCE_TEXT[p.state] || p.state;
  if (p.state === "busy" && p.since) {
    var m = Math.floor((Date.now() - p.since) / 60000);
    t += m >= 1 ? " · " + m + " min" : " · just now";
  }
  return t;
}

function sipTarget(num) {
  var acc = activeAccount();
  return SIP.UserAgent.makeURI("sip:" + normalizeDial(num) + "@" + ((acc && acc.domain) || PV.defaultDomain));
}
function endSession(session) {
  try {
    if (session.state === SIP.SessionState.Established) session.bye().catch(function() {});
    else if (typeof session.cancel === "function") session.cancel().catch(function() {});
    else session.dispose();
  } catch (e) {}
}
function setHold(session, hold) {
  var sdh = session.sessionDescriptionHandler;
  var opts = {};
  if (hold && sdh) opts.sessionDescriptionHandlerModifiers = [function(d) { return sdh.holdModifier(d); }];
  return session.invite(opts).then(function() {
    try {
      session.sessionDescriptionHandler.peerConnection.getSenders().forEach(function(sn) {
        if (sn.track && sn.track.kind === "audio") sn.track.enabled = !hold && !muted;
      });
    } catch (e) {}
  });
}
// Holding a conference leg would only silence us in the room, and a re-INVITE
// there gains nothing: just stop sending the mic (the room's audio isn't
// played while we talk to someone else, see consultTransfer).
function holdLeg(hold) {
  if (!currentCall || !currentCall.conf) return setHold(sipSession, hold);
  try {
    sipSession.sessionDescriptionHandler.peerConnection.getSenders().forEach(function(sn) {
      if (sn.track && sn.track.kind === "audio") sn.track.enabled = !hold && !muted;
    });
  } catch (e) {}
  return Promise.resolve();
}
// ── in-call bottom bar: Hold, Mute, hang up, Speaker, Menu ─────
// Mute stops sending the mic on every leg (the call, and a consult call when
// there is one). Speaker needs the app (Ringer.speaker routes the call to
// the loudspeaker); a browser plays through whatever output it has, so
// there it is greyed out. Menu shows the Transfer / Add / Park / Mobile row.
var speakerOn = false, callMenuOpen = false;
function applyMicState() {
  [sipSession, consultSession].forEach(function(s) {
    if (!s) return;
    var held = s === sipSession && onHold && !consultSession;
    try {
      s.sessionDescriptionHandler.peerConnection.getSenders().forEach(function(sn) {
        if (sn.track && sn.track.kind === "audio") sn.track.enabled = !held && !muted;
      });
    } catch (e) {}
  });
}
function toggleMute() {
  if (!currentCall) return;
  muted = !muted;
  applyMicState();
  renderCallBar();
}
function setSpeaker(on) {
  speakerOn = on;
  var R = ringerPlugin();
  if (R && R.speaker) R.speaker({ on: on }).catch(function() { speakerOn = false; renderCallBar(); setStatus("❌ Speaker needs app 1.7", true); });
  renderCallBar();
}
function toggleSpeaker() {
  if (!currentCall || !ringerPlugin()) return;
  setSpeaker(!speakerOn);
}
function toggleCallMenu() {
  if (!currentCall) return;
  callMenuOpen = !callMenuOpen;
  renderCallUI();
}
function renderCallBar() {
  var active = !!(currentCall && currentCall.state === "active");
  var hold = document.getElementById("nav-hold");
  hold.classList.toggle("on", onHold);
  hold.disabled = !active || !!consultSession;
  var mute = document.getElementById("nav-mute");
  mute.classList.toggle("on", muted);
  mute.disabled = !active;
  var spk = document.getElementById("nav-speaker");
  spk.classList.toggle("on", speakerOn);
  spk.disabled = !currentCall || !ringerPlugin();
  spk.title = ringerPlugin() ? "" : "Speaker works in the phone app";
  var menu = document.getElementById("nav-callmenu");
  menu.classList.toggle("active", callMenuOpen);
  menu.disabled = !active || !!consultSession;
  // Dialling out: no "hang up and add a note" yet, there's nothing to note.
  document.getElementById("nav-hangplus").classList.toggle("hidden", !!(currentCall && currentCall.state === "calling"));
}
function toggleHold() {
  if (!sipSession || !inCall() || consultSession) return;
  var want = !onHold;
  holdLeg(want).then(function() { onHold = want; renderCallUI(); })
    .catch(function() { setStatus("❌ Hold failed", true); });
}
// mode "add" is ➕ Add: the same panel, but only "Call" (a consult that
// 👥 Merge then joins into a conference).
function openTransfer(mode) {
  if (!inCall()) return;
  var add = mode === "add";
  document.getElementById("xfer-now").classList.toggle("hidden", add);
  document.getElementById("xfer-talk").textContent = add ? "📞 Call" : "Talk first";
  document.getElementById("xfer-panel").classList.remove("hidden");
  var inp = document.getElementById("xfer-input");
  inp.value = "";
  xferPick = null;
  loadT9Corpus();
  loadTransferRecent();
  startPresence();
  setTransferSource(xferSource);
  inp.focus();
}
// Where the transfer target comes from: a tab (extensions, favourites,
// recent callers, contacts), or a name/number typed in the box, which
// searches favourites, recent callers and contacts together. Picking a row
// puts its number in the box; xferPick keeps the name for the call notes.
var xferSource = "ext", xferPick = null, xferRecent = [], xferRows = [];
function loadTransferRecent() {
  fetch(API + "/call-history?limit=60&q=&ext=" + encodeURIComponent(myExtension())).then(function(r) { return r.json(); }).then(function(d) {
    var seen = {}, out = [];
    (d.calls || []).forEach(function(c) {
      var num = histNumber(c), key = digitsOnly(num);
      if (!key || num === "unknown" || seen[key]) return;
      seen[key] = 1;
      out.push({ name: (c.partner_name || "").trim(), num: String(num) });
    });
    xferRecent = out;
    if (xferSource === "recent" && !document.getElementById("xfer-input").value.trim()) renderTransferList();
  }).catch(function() {});
}
function setTransferSource(src) {
  xferSource = src;
  var tabs = document.querySelectorAll("#xfer-tabs button");
  for (var i = 0; i < tabs.length; i++) tabs[i].classList.toggle("active", tabs[i].getAttribute("data-src") === src);
  renderTransferList();
}
function transferPool(src) {
  if (src === "fav") return favourites.filter(function(f) { return f.num; }).map(function(f) { return { name: f.name || "", num: String(f.num) }; });
  if (src === "recent") return xferRecent;
  if (src === "contacts") return t9Corpus.map(function(e) { return { name: e.name, num: e.num }; })
    .sort(function(a, b) { return a.name.localeCompare(b.name); });
  return [];
}
function renderTransferList() {
  var el = document.getElementById("xfer-list");
  var raw = document.getElementById("xfer-input").value.trim();
  var q = raw && !(xferPick && raw === xferPick.num) ? raw : "";
  // An extension typed in the box (or picked) keeps the extension buttons.
  if (q && xferSource === "ext" && presenceList && /^[0-9]{2,4}$/.test(q)) q = "";
  el.classList.toggle("exts", !q && xferSource === "ext");
  if (!q && xferSource === "ext") {
    var mine = myExtension(), picked = raw;
    if (!presenceList) {
      el.innerHTML = XFER_EXTS.filter(function(x) { return x !== mine; })
        .map(function(x) { return '<button onclick="pickTransferExt(' + "'" + x + "'" + ')">' + x + '</button>'; }).join("");
      return;
    }
    el.innerHTML = presenceList.filter(function(p) { return p.ext !== mine; }).map(function(p) {
      var ext = esc(p.ext);
      return '<button class="pr pr-' + esc(p.state) + (picked === p.ext ? ' on' : '') + '" onclick="pickTransferExt(' + "'" + ext + "'" + ')" title="' + esc(presenceLabel(p)) + '">'
        + '<span class="pr-dot"></span><span class="pr-txt">' + ext + (p.name ? ' ' + esc(p.name) : '') + '<small>' + esc(presenceLabel(p)) + '</small></span></button>';
    }).join("");
    return;
  }
  var rows;
  if (q) {
    // Typed: one list from every source, favourites first, one row per number.
    var letters = /[a-zA-Z]/.test(q), tq = letters ? q.toLowerCase() : digitsOnly(q), seen = {}, hits = [];
    if (!tq) { el.innerHTML = ""; xferRows = []; return; }
    ["fav", "recent", "contacts"].forEach(function(src, si) {
      transferPool(src).forEach(function(r, ri) {
        var key = digitsOnly(r.num);
        if (!key || seen[key]) return;
        var m = t9Match(t9Entry(r.name, r.num), tq, letters);
        if (!m) return;
        seen[key] = 1;
        hits.push({ r: r, score: m.score, order: si * 100000 + ri });
      });
    });
    hits.sort(function(a, b) { return (b.score - a.score) || (a.order - b.order); });
    rows = hits.slice(0, 40).map(function(h) { return h.r; });
  } else {
    rows = transferPool(xferSource).slice(0, 200);
  }
  xferRows = rows;
  if (!rows.length) {
    el.innerHTML = '<div class="empty">' + (q ? "No matches" : xferSource === "fav" ? "No favourites with a number" : xferSource === "recent" ? "Loading…" : "Loading contacts…") + '</div>';
    if (!q && xferSource === "contacts" && !t9Corpus.length) setTimeout(function() { if (xferSource === "contacts") renderTransferList(); }, 800);
    return;
  }
  el.innerHTML = rows.map(function(r, i) {
    var on = xferPick && digitsOnly(xferPick.num) === digitsOnly(r.num);
    return '<div class="xfer-row' + (on ? ' on' : '') + '" data-i="' + i + '"><span class="n">' + esc(r.name || r.num) + '</span>'
      + (r.name ? '<span class="s">' + esc(r.num) + '</span>' : '') + '</div>';
  }).join("");
}
document.getElementById("xfer-list").addEventListener("click", function(e) {
  var row = e.target.closest(".xfer-row");
  if (!row) return;
  var r = xferRows[+row.getAttribute("data-i")];
  if (!r) return;
  xferPick = r;
  document.getElementById("xfer-input").value = r.num;
  renderTransferList();
});
document.getElementById("xfer-input").addEventListener("input", function() {
  if (xferPick && this.value.trim() !== xferPick.num) xferPick = null;
  renderTransferList();
});
function pickTransferExt(x) { xferPick = null; document.getElementById("xfer-input").value = x; renderTransferList(); }
function closeTransfer() { stopPresence(); document.getElementById("xfer-panel").classList.add("hidden"); }
// The number to transfer to. A typed name isn't one: the top match is used
// if there's exactly one, otherwise ask to pick from the list.
function transferInput() {
  var inp = document.getElementById("xfer-input"), v = inp.value.trim();
  if (v && /[a-zA-Z]/.test(v)) {
    if (xferRows.length === 1) { xferPick = xferRows[0]; v = xferPick.num; }
    else { setStatus("Pick who to transfer to from the list", true); inp.focus(); return ""; }
  }
  if (!v) inp.focus();
  return v;
}
// "Name (number)" for the call notes when picked from a list.
function transferLabel(to) { return xferPick && xferPick.name && xferPick.num === to ? xferPick.name + " (" + to + ")" : to; }
function referTo(session, target, done) {
  session.refer(target, { requestDelegate: {
    onAccept: function() { if (done) done(); },
    onReject: function() { setStatus("❌ Transfer refused", true); }
  } }).catch(function() { setStatus("❌ Transfer failed", true); });
}
function blindTransfer() {
  var to = transferInput();
  if (!to || !sipSession) return;
  closeTransfer();
  noteTransfer("Transferred to " + transferLabel(to));
  // Asterisk hangs our leg up once the caller is on their way.
  referTo(sipSession, sipTarget(to));
}
function consultTransfer() {
  var to = transferInput();
  if (!to || !sipSession) return;
  closeTransfer();
  var start = onHold ? Promise.resolve() : holdLeg(true).then(function() { onHold = true; });
  start.then(function() {
    consultTarget = transferLabel(to);
    var inv = new SIP.Inviter(sipUA, sipTarget(to), { sessionDescriptionHandlerOptions: { constraints: { audio: true, video: false } } });
    consultSession = inv;
    inv.stateChange.on(function(state) {
      if (state === SIP.SessionState.Established) { clearRemoteAudio(); ensureRemoteAudio(inv); }
      if (state === SIP.SessionState.Terminated && consultSession === inv) backToCaller();
      renderCallUI();
    });
    attachRemoteAudio(inv);
    inv.invite().catch(function() { backToCaller(); });
    renderCallUI();
  }).catch(function() { setStatus("❌ Hold failed", true); });
}
function completeTransfer() {
  if (!consultSession || !sipSession) return;
  if (consultSession.state !== SIP.SessionState.Established) return;
  noteTransfer("Transferred to " + consultTarget + " (after talking)");
  referTo(sipSession, consultSession);
}
function cancelConsult() {
  if (!consultSession) return;
  var c = consultSession;
  consultSession = null;
  endSession(c);
  backToCaller();
}
// The consult call ended (or was cancelled): take the caller off hold.
function backToCaller() {
  consultSession = null; consultTarget = "";
  if (!sipSession || sipSession.state !== SIP.SessionState.Established) { renderCallUI(); return; }
  clearRemoteAudio();
  ensureRemoteAudio(sipSession);
  holdLeg(false).then(function() { onHold = false; renderCallUI(); }).catch(function() { renderCallUI(); });
}
// ── incoming-call card ─────────────────────────────────────────
// At the top of the main page while a call rings in (not a popup): the caller, their last call and last quote,
// then Answer, Hang up (603 Decline; the dialplan sends them to voicemail)
// or Transfer to extension (answer, then REFER straight on).
var ringPopCall = null, ringXferTo = "";
function renderRingPop() {
  var pop = document.getElementById("ring-pop");
  var show = !!(currentCall && currentCall.dir === "in" && currentCall.state === "ringing");
  pop.classList.toggle("hidden", !show);
  if (!show) { ringPopCall = null; return; }
  if (ringPopCall !== currentCall) {
    ringPopCall = currentCall;
    document.getElementById("rg-exts").classList.add("hidden");
    document.getElementById("rg-xfer-btn").classList.remove("on");
    document.getElementById("rg-last").textContent = "…";
    document.getElementById("rg-quote").textContent = "…";
    loadRingInfo(currentCall);
  }
  ringPopName();
}
function ringPopName() {
  if (!currentCall) return;
  var n = callerName(), num = currentCall.remote || "";
  document.getElementById("rg-name").textContent = n || num || "Unknown caller";
  document.getElementById("rg-num").textContent = n && num && n !== num ? num : "";
}
function loadRingInfo(call) {
  var num = call.remote || "";
  var lastEl = document.getElementById("rg-last"), quoteEl = document.getElementById("rg-quote");
  if (!num) { lastEl.textContent = "No number"; quoteEl.textContent = "—"; return; }
  fetch(API + "/call-history?limit=5&q=" + encodeURIComponent(num) + "&ext=" + encodeURIComponent(myExtension())).then(function(r) { return r.json(); }).then(function(d) {
    if (ringPopCall !== call) return;
    var c = (d.calls || []).filter(function(x) { return x.call_id !== call.id; })[0];
    if (!c) { lastEl.textContent = "First call from this number"; return; }
    var when = c.start_date ? new Date(c.start_date).toLocaleString([], { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "";
    var what = c.duration > 0 ? "talked " + fmtDur(c.duration) : c.voicemail ? "left a voicemail" : c.direction === "outgoing" ? "no answer" : "missed";
    lastEl.innerHTML = esc(when) + '<div class="sub">' + esc((c.direction === "outgoing" ? "We called · " : "They called · ") + what + (c.extension ? " · ext " + c.extension : "")) + '</div>';
  }).catch(function() { if (ringPopCall === call) lastEl.textContent = "Couldn't load"; });
  fetch(API + "/caller-lookup?number=" + encodeURIComponent(num)).then(function(r) { return r.json(); }).then(function(d) {
    if (ringPopCall !== call) return;
    if (d.found && !call.name && !d.spam) { call.name = d.name; ringPopName(); }
    if (d.spam && !d.found) { call.name = "⚠️ Likely spam"; ringPopName(); }
    if (!d.found) { quoteEl.textContent = "Not a known contact"; return null; }
    return fetch(API + "/quotations?contact=" + encodeURIComponent(d.id)).then(function(r) { return r.json(); });
  }).then(function(q) {
    if (!q || ringPopCall !== call) return;
    var list = (q.quotations || []).slice().sort(function(a, b) { return String(b.date_order || "").localeCompare(String(a.date_order || "")); });
    var o = list[0];
    if (!o) { quoteEl.textContent = "No quotations"; return; }
    var when = o.date_order ? new Date(o.date_order.replace(" ", "T") + "Z").toLocaleDateString() : "";
    quoteEl.innerHTML = esc(o.name) + (o.amount_total != null ? " · " + esc(fmtMoney(o.amount_total)) : "")
      + '<div class="sub">' + esc([when, o.state].filter(Boolean).join(" · ")) + '</div>'
      + (o.items_summary ? '<div class="sub">' + esc(o.items_summary) + '</div>' : '');
  }).catch(function() { if (ringPopCall === call) quoteEl.textContent = "Couldn't load"; });
}
function toggleRingExts() {
  var el = document.getElementById("rg-exts"), btn = document.getElementById("rg-xfer-btn");
  var open = el.classList.contains("hidden");
  el.classList.toggle("hidden", !open);
  btn.classList.toggle("on", open);
  if (!open) return;
  renderRingExts();
  fetch(API + "/presence").then(function(r) { return r.json(); }).then(function(d) {
    if (d.presence && d.presence.length) { presenceList = d.presence; renderRingExts(); }
  }).catch(function() {});
}
function renderRingExts() {
  var mine = myExtension(), el = document.getElementById("rg-exts");
  var list = presenceList ? presenceList.filter(function(p) { return p.ext !== mine; })
    : XFER_EXTS.filter(function(x) { return x !== mine; }).map(function(x) { return { ext: x }; });
  el.innerHTML = list.map(function(p) {
    var ext = esc(p.ext);
    return '<button class="pr-' + esc(p.state || "") + '" onclick="ringTransfer(' + "'" + ext + "'" + ')">' + ext + (p.name ? ' ' + esc(p.name) : '')
      + (p.state ? '<small>' + esc(presenceLabel(p)) + '</small>' : '') + '</button>';
  }).join("");
}
function ringTransfer(ext) {
  if (!currentCall || currentCall.state !== "ringing") return;
  ringXferTo = ext;
  answerCall();
}

// ── conference ─────────────────────────────────────────────────
// ➕ Add calls someone while the caller waits (as "Talk first" does). Then
// 👥 Merge REFERs both far ends into a ConfBridge room on Asterisk, 8 + our
// extension (8201 for 201; docs/asterisk-conference.md), and we dial into
// it as the host. Once we're in the room, adding someone REFERs just their
// leg in. The room ends for everyone when the host hangs up.
function confRoom() { return "8" + myExtension(); }
function openAddCall() { openTransfer("add"); }
function referP(session, target) {
  return new Promise(function(resolve, reject) {
    session.refer(target, { requestDelegate: { onAccept: function() { resolve(); }, onReject: function() { reject(); } } }).catch(reject);
  });
}
function mergeCall() {
  if (!consultSession || !sipSession || !currentCall) return;
  if (consultSession.state !== SIP.SessionState.Established) return;
  var c = consultSession, who = consultTarget, room = confRoom();
  consultSession = null; consultTarget = "";
  noteTransfer("Added " + who + " to a conference");
  if (currentCall.conf) {
    currentCall.confWith.push(who);
    // Asterisk hangs their leg to us up once they're in the room.
    referP(c, sipTarget(room)).catch(function() { setStatus("❌ Couldn't add " + who, true); endSession(c); });
    backToCaller();
    return;
  }
  var old = sipSession;
  // Out of sipSession, so the old legs hanging up doesn't end the call.
  sipSession = null;
  currentCall.conf = room;
  currentCall.confWith = [currentCall.remote, who];
  renderCallUI();
  Promise.all([referP(c, sipTarget(room)), referP(old, sipTarget(room))]).then(function() {
    joinConference(room);
  }).catch(function() {
    setStatus("❌ Merge failed", true);
    if (!currentCall) return;
    currentCall.conf = null;
    if (old.state === SIP.SessionState.Established) {
      sipSession = old;
      if (c.state === SIP.SessionState.Established) { consultSession = c; consultTarget = who; renderCallUI(); }
      else backToCaller();
    } else {
      // The caller's already gone; whoever made it into the room is there.
      joinConference(room);
    }
  });
}
function joinConference(room) {
  if (!currentCall) return; // hung up while merging
  var inv = new SIP.Inviter(sipUA, sipTarget(room), { sessionDescriptionHandlerOptions: { constraints: { audio: true, video: false } } });
  sipSession = inv; onHold = false;
  clearRemoteAudio();
  inv.stateChange.on(function(state) {
    if (state === SIP.SessionState.Established) { ensureRemoteAudio(inv); renderCallUI(); }
    if (state === SIP.SessionState.Terminated && sipSession === inv) { logHangup(); resetCall(); }
  });
  attachRemoteAudio(inv);
  inv.invite().catch(function() {
    if (sipSession !== inv) return;
    setStatus("❌ Couldn't join the conference", true);
    resetCall();
  });
  renderCallUI();
}
function parkCall() {
  if (!sipSession || !inCall()) return;
  noteTransfer("Parked");
  referTo(sipSession, sipTarget(String(PV.parkExtension)), function() { setTimeout(loadParked, 1500); });
}
// Blind transfer to the mobile in Settings: for a call breaking up on bad
// wifi. The caller goes out over voip.ms to the mobile and our leg hangs up.
function moveToMobile() {
  var num = settings.mobileNumber;
  if (!num || !sipSession || !inCall() || consultSession) return;
  noteTransfer("Moved to mobile " + num);
  referTo(sipSession, sipTarget(num));
}
// Not on a call: ring my mobile, then the number in the box (typed, or
// picked from History) — or, with the box empty, the last number I called —
// and join us. One small request; Asterisk carries the call (see
// src/mobilecall.ts), so it works when the internet is too poor for VoIP.
function updateMobileBtn() {}
var mobileCallBusy = false;
function callViaMobile(number) {
  if (currentCall) { moveToMobile(); return; }
  if (mobileCallBusy) return;
  if (!settings.mobileNumber) { showToast("Set “My mobile” in Settings first"); return; }
  var num = number != null ? number : histTab === "calls" ? document.getElementById("dial-input").value.trim() : "";
  var btn = document.getElementById("nav-dial");
  mobileCallBusy = true; btn.classList.add("busy");
  showToast("📱 Ringing your mobile…");
  fetch(API + "/mobile-call", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ number: num }) })
    .then(function(r) { return r.json(); })
    .then(function(d) {
      if (!d || d.error) { showToast("❌ " + ((d && d.error) || "Couldn't start the call")); return; }
      showToast("📱 Answer your mobile — then it calls " + d.target, null, 9000);
      var di = document.getElementById("dial-input");
      if (di.value) { di.value = ""; onDialInput(); }
      setTimeout(loadHistory, 1500);
    })
    .catch(function() { showToast("❌ No connection — couldn't start the call"); })
    .then(function() { mobileCallBusy = false; btn.classList.remove("busy"); });
}
// A message above the bottom bar, with an optional action (Undo).
var toastTimer = null;
function showToast(text, action, ms) {
  var t = document.getElementById("vb-toast");
  if (!t) { t = document.createElement("div"); t.id = "vb-toast"; t.className = "vb-toast hidden"; document.body.appendChild(t); }
  clearTimeout(toastTimer);
  t.innerHTML = "<span></span>";
  t.firstChild.textContent = text;
  // One action, or a list of them.
  (!action ? [] : action.length ? action : [action]).forEach(function(a) {
    var b = document.createElement("button");
    b.textContent = a.label;
    b.onclick = function() { t.classList.add("hidden"); a.run(); };
    t.appendChild(b);
  });
  t.classList.remove("hidden");
  toastTimer = setTimeout(function() { t.classList.add("hidden"); }, ms || 5000);
}

// History swipes: a row dragged left or right (finger, mouse or pen) is
// archived: gone from History, still found by a search, for this user only.
// Deleting is done in Odoo. Archiving a missed call also marks it done for
// everyone (src/missed.ts). Undo puts it back.
(function() {
  var list = document.getElementById("history-list");
  var row = null, pid = null, x0 = 0, y0 = 0, dx = 0, mode = "", bg = null;
  var THRESH = 90;
  list.addEventListener("pointerdown", function(e) {
    if (row || (e.pointerType === "mouse" && e.button !== 0) || histBulk) return;
    var r = e.target.closest(".hist-row");
    if (!r || r.classList.contains("meet-row") || r.querySelector(".hist-player") || e.target.closest("button, audio, input")) return;
    row = r; pid = e.pointerId; x0 = e.clientX; y0 = e.clientY; dx = 0; mode = "";
  });
  list.addEventListener("pointermove", function(e) {
    if (!row || e.pointerId !== pid) return;
    var mx = e.clientX - x0, my = e.clientY - y0;
    if (!mode) {
      if (Math.abs(mx) < 12 && Math.abs(my) < 12) return;
      mode = Math.abs(mx) > Math.abs(my) * 1.5 ? "swipe" : "scroll";
      if (mode === "scroll") { row = null; return; }
      cancelHistLongPress();
      try { row.setPointerCapture(pid); } catch (err) {}
      row.classList.add("swiping");
      bg = document.createElement("div");
      bg.className = "hist-swipe-bg";
      row.parentNode.insertBefore(bg, row);
    }
    e.preventDefault();
    dx = mx;
    row.style.transform = "translateX(" + dx + "px)";
    bg.style.top = row.offsetTop + "px"; bg.style.height = row.offsetHeight + "px"; bg.style.bottom = "auto";
    bg.style.left = "0"; bg.style.right = "0";
    bg.style.justifyContent = dx > 0 ? "flex-start" : "flex-end";
    bg.style.background = Math.abs(dx) > THRESH ? "#1d4ed8" : "#1e2a4a";
    bg.style.color = "#fff";
    var c = callsCache[row.getAttribute("data-key")], ms = missedState(c);
    var label = ms && ms.s !== "done" ? "Archive + done ✓" : "Archive 🗄";
    bg.textContent = dx > 0 ? "🗄 " + label.replace(" 🗄", "") : label;
  });
  function end(e) {
    if (!row || (e && e.pointerId !== pid)) return;
    if (mode !== "swipe") { row = null; return; }
    var r = row, b = bg, d = dx;
    row = null; bg = null;
    r.classList.remove("swiping");
    // A tap mustn't also fire once the finger lifts.
    r.dataset.swiped = "1";
    setTimeout(function() { delete r.dataset.swiped; }, 400);
    if (Math.abs(d) <= THRESH) {
      r.classList.add("swipe-back"); r.style.transform = "";
      setTimeout(function() { r.classList.remove("swipe-back"); if (b) b.remove(); }, 160);
      return;
    }
    r.classList.add("swipe-go");
    r.style.transform = "translateX(" + (d > 0 ? "110%" : "-110%") + ")";
    setTimeout(function() { if (b) b.remove(); archiveHistoryRows([r]); }, 180);
  }
  list.addEventListener("pointerup", end);
  list.addEventListener("pointercancel", end);
})();
// Archive rows (one swiped, or a selection): they go at once, the worker is
// told, and missed calls among them are marked done for everyone.
function archiveHistoryRows(rows) {
  var ids = [], doneIds = [], n = 0;
  rows.forEach(function(row) {
    var c = callsCache[row.getAttribute("data-key")];
    if (!c || c.meeting) return;
    n++;
    var legs = c.leg_ids || [c.id];
    ids = ids.concat(legs);
    var ms = missedState(c);
    if (ms && ms.s !== "done") doneIds = doneIds.concat(legs);
    if (selected && selected.type === "call" && selected.data === c) { deselect(); setPickedNumber(""); }
    var prev = row.previousElementSibling, next = row.nextElementSibling;
    row.remove();
    // Drop a day heading left with no calls under it.
    if (prev && prev.classList.contains("day-head") && (!next || next.classList.contains("day-head"))) prev.remove();
  });
  if (!n) return;
  function post(path, body) {
    return fetch(API + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function(r) { if (!r.ok) throw new Error("HTTP " + r.status); });
  }
  var what = n === 1 ? "Call" : n + " calls";
  Promise.all([
    post("/call-history/hide", { ids: ids, kind: "archived" }),
    doneIds.length ? post("/call-history/missed", { ids: doneIds, action: "done" }) : null
  ]).then(function() { if (onDialView()) loadHistory(); })
    .catch(function() { showToast("❌ Couldn't archive " + what.toLowerCase()); loadHistory(); });
  showToast(what + " archived" + (doneIds.length ? ", missed marked done" : "") + " — search still finds " + (n === 1 ? "it" : "them"), {
    label: "Undo",
    run: function() {
      Promise.all([
        post("/call-history/hide", { ids: ids, kind: "restore" }),
        doneIds.length ? post("/call-history/missed", { ids: doneIds, action: "reopen" }) : null
      ]).catch(function() { showToast("❌ Couldn't undo"); }).then(loadHistory);
    }
  }, 6000);
}

// ── Selecting several calls in History ────────────────────────
// Long-press a row (or Ctrl/⌘-click it) to start; then taps tick rows, and
// the bar at the bottom archives them (or selects them all).
var histBulk = null, histLongTimer = null, histLongFired = false;
function cancelHistLongPress() { clearTimeout(histLongTimer); histLongTimer = null; }
(function() {
  var list = document.getElementById("history-list"), x0 = 0, y0 = 0;
  list.addEventListener("pointerdown", function(e) {
    histLongFired = false;
    // Mice use Ctrl/⌘-click instead: a slow click isn't a long-press.
    if (histBulk || e.pointerType === "mouse") return;
    var r = e.target.closest(".hist-row");
    if (!r || r.classList.contains("meet-row") || e.target.closest("button, audio, input, .hist-player")) return;
    x0 = e.clientX; y0 = e.clientY;
    cancelHistLongPress();
    histLongTimer = setTimeout(function() {
      histLongTimer = null;
      histLongFired = true;
      if (navigator.vibrate) { try { navigator.vibrate(15); } catch (err) {} }
      startHistBulk(r.getAttribute("data-key"));
    }, 550);
  });
  list.addEventListener("pointermove", function(e) {
    if (histLongTimer && (Math.abs(e.clientX - x0) > 10 || Math.abs(e.clientY - y0) > 10)) cancelHistLongPress();
  });
  list.addEventListener("pointerup", cancelHistLongPress);
  list.addEventListener("pointercancel", cancelHistLongPress);
  list.addEventListener("contextmenu", function(e) { if (e.target.closest(".hist-row")) e.preventDefault(); });
})();
function startHistBulk(key) {
  if (selected) deselect();
  histBulk = {};
  document.getElementById("history-list").classList.add("bulk");
  if (key) toggleHistBulk(key);
  else renderBulkBar();
}
function endHistBulk() {
  histBulk = null;
  var list = document.getElementById("history-list");
  list.classList.remove("bulk");
  list.querySelectorAll(".hist-row.bulk-on").forEach(function(r) { r.classList.remove("bulk-on"); });
  var bar = document.getElementById("action-bar");
  bar.classList.add("hidden"); bar.innerHTML = "";
}
function toggleHistBulk(key) {
  var c = callsCache[key];
  if (!histBulk || !c || c.meeting) return;
  if (histBulk[key]) delete histBulk[key]; else histBulk[key] = true;
  var row = document.querySelector('#history-list [data-key="' + key + '"]');
  if (row) row.classList.toggle("bulk-on", !!histBulk[key]);
  renderBulkBar();
}
function histBulkRows() {
  return Array.prototype.filter.call(document.querySelectorAll("#history-list .hist-row"), function(r) { return histBulk && histBulk[r.getAttribute("data-key")]; });
}
function renderBulkBar() {
  var bar = document.getElementById("action-bar");
  var n = histBulkRows().length;
  bar.innerHTML = '<button onclick="selectAllHist()">Select all</button>'
    + '<button class="primary" onclick="archiveHistBulk()"' + (n ? "" : " disabled") + '>🗄 Archive' + (n ? " " + n : "") + '</button>'
    + '<button class="x" onclick="endHistBulk()" aria-label="Stop selecting">✕</button>';
  bar.classList.remove("hidden");
}
function selectAllHist() {
  if (!histBulk) return;
  document.querySelectorAll("#history-list .hist-row").forEach(function(r) {
    var k = r.getAttribute("data-key"), c = callsCache[k];
    if (c && !c.meeting) { histBulk[k] = true; r.classList.add("bulk-on"); }
  });
  renderBulkBar();
}
function archiveHistBulk() {
  var rows = histBulkRows();
  endHistBulk();
  if (rows.length) archiveHistoryRows(rows);
}
// After History redraws, keep the ticks on rows that are still there.
function reapplyHistBulk() {
  if (!histBulk) return;
  document.getElementById("history-list").classList.add("bulk");
  document.querySelectorAll("#history-list .hist-row").forEach(function(r) { if (histBulk[r.getAttribute("data-key")]) r.classList.add("bulk-on"); });
  renderBulkBar();
}
// A line in the call notes saying where the call went.
function noteTransfer(text) {
  var line = "<p><i>" + esc(text) + " at " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + "</i></p>";
  var ed = (typeof tinymce !== "undefined") ? tinymce.get("call-notes") : null;
  if (ed) ed.setContent(ed.getContent() + line);
  else { var ta = document.getElementById("call-notes"); if (ta) ta.value += (ta.value ? String.fromCharCode(10) : "") + text; }
  scheduleCallSave();
  flushCallSave();
}
var parkedTimer = null;
function loadParked() {
  clearTimeout(parkedTimer);
  parkedTimer = setTimeout(loadParked, PV.parkedPollMs);
  if (document.hidden) return;
  fetch(API + "/parked").then(function(r) { return r.json(); }).then(function(d) {
    var el = document.getElementById("parked-strip"), list = (d && d.parked) || [];
    el.classList.toggle("hidden", !list.length);
    el.innerHTML = list.length ? "🅿 Parked:" + list.map(function(p) {
      return '<button onclick="pickUpParked(' + "'" + esc(p.slot) + "'" + ')">' + esc(p.slot) + " · " + esc(p.name || p.number || "caller") + "</button>";
    }).join("") : "";
  }).catch(function() {});
}
function pickUpParked(slot) {
  if (currentCall) return;
  dialOut(slot);
  setTimeout(loadParked, 3000);
}

// The dialpad is only useful before a call connects — during one, DTMF
// lives in the in-call panel's Keypad tab. The banner ⌨️ button jumps to
// that tab and back to whichever tab was open before.
var tabBeforeKeypad = "notes";
function toggleInCallKeypad() {
  if (!inCall()) return;
  if (activeCpTab === "keypad") switchCallTab(tabBeforeKeypad || "notes");
  else { tabBeforeKeypad = activeCpTab; switchCallTab("keypad"); }
}
function updateDialBottomVisibility() {
  // Keypad (+ the history list, + the plain call button) hides for the whole
  // life of a call — ringing/dialling included, not just once connected —
  // so the in-call tabs showing who it is take over the screen right away.
  // The Keypad tab (and banner-keypad shortcut) only appear once the call
  // is actually connected — DTMF is meaningless before that.
  var inAnyCall = !!currentCall;
  var connected = !!(currentCall && currentCall.state === "active");
  // Typing shows T9 matches in place of the list — unless 💬 is on, when the
  // box searches transcripts and the list itself shows the hits.
  var hasNum = !!document.getElementById("dial-input").value.trim() && histTab === "calls" && !onContactsView();
  var typed = hasNum && !histFilter;
  // Green handset when there's a number to call (or red to hang up);
  // otherwise a keypad, which opens and closes the dialpad.
  var fab = document.getElementById("nav-dial");
  var pad = !inAnyCall && !hasNum;
  fab.classList.toggle("in-call", inAnyCall);
  fab.classList.toggle("pad", pad);
  fab.setAttribute("aria-label", inAnyCall ? "Hang up" : pad ? "Keypad" : "Dial");
  fab.querySelector(".fab").innerHTML = pad ? DIALPAD_ICON : PHONE_ICON;
  document.getElementById("bottom-menu").classList.toggle("in-call", inAnyCall);
  updateBottomMenuHide();
  renderCallBar();
  document.getElementById("dialpad").classList.toggle("hidden", inAnyCall || !dialKeypadOpen || histTab !== "calls");
  if (typeof updateCtKeypad === "function") updateCtKeypad();
  document.getElementById("dial-entry").classList.toggle("hidden", inAnyCall);
  document.getElementById("dial-callbar").classList.toggle("hidden", inAnyCall);
  document.getElementById("hist-toolbar").classList.toggle("hidden", inAnyCall);
  updateHistToolbar(); // the selected call's buttons row hides during a call too
  document.getElementById("history-list").classList.toggle("hidden", inAnyCall || typed || histTab === "emails");
  document.getElementById("missed-banner").classList.toggle("hidden", inAnyCall || typed || !missedBannerWanted());
  document.getElementById("dial-suggestions").classList.toggle("hidden", inAnyCall || !typed);
  document.getElementById("hist-emails").classList.toggle("hidden", inAnyCall || histTab !== "emails");
  document.getElementById("banner-keypad").classList.toggle("hidden", !connected);
  document.getElementById("banner-keypad").classList.toggle("active", connected && activeCpTab === "keypad");
  document.getElementById("cp-tab-keypad").classList.toggle("hidden", !connected);
}
function renderCallUI() {
  renderRingPop();
  var banner = document.getElementById("call-banner");
  var btnCall = document.getElementById("btn-call");
  var btnEnd = document.getElementById("btn-end");
  if (!currentCall) {
    document.getElementById("call-ctl").classList.add("hidden");
    document.getElementById("consult-bar").classList.add("hidden");
    banner.classList.add("hidden");
    btnCall.classList.remove("hidden"); btnCall.classList.remove("hangup");
    btnEnd.classList.add("hidden");
    showCallPanel(false);
    updateDialBottomVisibility();
    return;
  }
  // A call ringing in shows as the incoming card (renderRingPop) instead.
  var ringingIn = currentCall.state === "ringing" && currentCall.dir === "in";
  banner.classList.toggle("hidden", ringingIn);
  var conf = !!currentCall.conf;
  document.getElementById("banner-remote").textContent = conf ? "👥 " + currentCall.confWith.join(", ") : callerLabel();
  var si = { ringing: "🔔 Incoming…", calling: "📞 Calling…", active: "🔊 Connected" }[currentCall.state] || currentCall.state;
  document.getElementById("banner-state").textContent = (currentCall.dir === "in" ? "⬇ " : "⬆ ") + si;
  document.getElementById("banner-answer").classList.toggle("hidden", !(currentCall.state === "ringing" && currentCall.dir === "in"));
  btnCall.classList.add("hidden");
  btnEnd.classList.remove("hidden");
  // The red button in the bottom bar hangs up; the banner's own 📴 is only
  // for turning down an incoming call, next to 📞 answer.
  banner.querySelector(".end").classList.toggle("hidden", !(currentCall.state === "ringing" && currentCall.dir === "in"));
  var active = currentCall.state === "active";
  if (conf) document.getElementById("banner-state").textContent = !sipSession ? "👥 Merging…" : onHold ? "👥 Conference · you're muted" : "👥 Conference";
  else if (onHold && !consultSession) document.getElementById("banner-state").textContent = "⏸ On hold";
  document.getElementById("call-ctl").classList.toggle("hidden", !active || !!consultSession || !callMenuOpen);
  // A conference leg can't be transferred, parked or moved, only added to.
  document.getElementById("ctl-mobile").classList.toggle("hidden", !settings.mobileNumber || conf);
  updateMobileBtn();
  document.getElementById("ctl-xfer").classList.toggle("hidden", conf);
  document.getElementById("ctl-park").classList.toggle("hidden", conf);
  renderCallBar();
  document.getElementById("consult-bar").classList.toggle("hidden", !consultSession);
  if (consultSession) {
    var up = consultSession.state === SIP.SessionState.Established;
    document.getElementById("consult-state").textContent = (up ? "Talking to " : "Calling ") + consultTarget + (conf ? " · conference waiting" : " · caller on hold");
    document.getElementById("consult-merge").disabled = !up;
    document.getElementById("consult-xfer").classList.toggle("hidden", conf);
  }
  showCallPanel(!ringingIn);
  updateDialBottomVisibility();
}

function setStatus(msg, isErr) {
  var el = document.getElementById("phone-status");
  el.textContent = msg;
  el.className = "reg-status" + (isErr ? " err" : " ok");
  var dot = document.getElementById("status-dot");
  if (dot) {
    var state = isErr ? "err" : (/registered/i.test(msg) && !/unregistered/i.test(msg)) ? "ok" : "warn";
    dot.className = "status-dot " + state;
    dot.title = msg;
  }
}

// ── history ────────────────────────────────────────────────────
var historyTimer = null;
var historyTxSearch = false;
// History's top row: Calls, Transcripts or Emails. The box at the bottom
// searches whichever is picked: 🔍 (or Enter) runs it, ✕ clears it. On
// Calls it's also the dial box, with T9 matches as you type.
var histTab = "calls";
var HIST_PLACEHOLDER = { calls: "Number or name (T9)", transcripts: "Search transcripts", emails: "Search emails" };
// With a call selected, 💬 Transcripts opens that call's transcript. With a
// contact picked (or a call that has none), it lists that person's calls
// that have transcripts; typing in the box searches all transcripts again.
var histTxPerson = null;   // { q, label }
function setHistTab(tab) {
  var inp = document.getElementById("dial-input");
  if (tab === "transcripts") {
    var sc = histSelectedCall();
    if (sc && !sc.meeting && (sc.has_transcript || sc.has_recording)) { openCallDetailView(sc, { tab: "transcript" }); return; }
    var sn = sc ? histNumber(sc) : "", sname = sc ? (sc.partner_name || "").trim() : "";
    var sel = selected && selected.type === "contact" ? selected.data : null;
    histTxPerson = sc && !sc.meeting && (sname || sn) ? { q: pickedQuery(sn, sname), label: sname || sn }
      : histFilter ? { q: histFilter.q, label: histFilter.q === histFilter.num || /^[0-9]+$/.test(histFilter.q) ? histFilter.num : histFilter.q }
      : sel && sel.name ? { q: sel.name, label: sel.name } : null;
    if (tab === histTab) { inp.value = ""; inp.placeholder = txPlaceholder(); loadHistory(); return; }
  } else histTxPerson = null;
  if (tab === histTab) { if (tab === "emails") loadHistEmails(); return; }
  histTab = tab;
  if (histBulk) endHistBulk();
  historyTxSearch = tab === "transcripts";
  var b = document.querySelectorAll("#hist-toolbar [data-src]");
  for (var i = 0; i < b.length; i++) b[i].classList.toggle("on", b[i].getAttribute("data-src") === tab);
  inp.placeholder = tab === "transcripts" ? txPlaceholder() : HIST_PLACEHOLDER[tab];
  inp.value = "";
  histFilter = null;
  if (selected && selected.type === "call") deselect();
  document.getElementById("dial-suggestions").innerHTML = "";
  if (tab !== "calls") dialKeypadOpen = false;
  updateDialBottomVisibility();
  if (tab === "emails") loadHistEmails(); else loadHistory();
}
function histSearch() {
  var q = document.getElementById("dial-input").value.trim();
  if (histTab === "emails") { loadHistEmails(); return; }
  if (histTab === "transcripts") { loadHistory(); return; }
  if (q) setPickedNumber(q, /[a-zA-Z]/.test(q) ? q : ""); else setPickedNumber("");
}
// Emails tab: the last days' emails from contacts or labelled Mail Vault, or a
// Gmail search of all mail for what's in the box.
var histEmailsSeq = 0;
function loadHistEmails() {
  var el = document.getElementById("hist-emails");
  var q = document.getElementById("dial-input").value.trim();
  var seq = ++histEmailsSeq;
  el.innerHTML = '<div class="empty">' + (q ? "Searching emails…" : "Downloading recent emails…") + '</div>';
  fetch(API + "/messages/recent?days=" + PV.recentMessagesDays + "&limit=" + PV.recentMessagesLimit + (q ? "&q=" + encodeURIComponent(q) : "")).then(function(r) { return r.json(); }).then(function(d) {
    if (seq !== histEmailsSeq) return;
    var msgs = d.messages || [];
    if (!msgs.length) { el.innerHTML = '<div class="empty">' + (q ? "No emails match" : d.gmailOk === false ? "Gmail isn't connected (Settings)" : "No emails from contacts or Mail Vault in the last " + PV.recentMessagesDays + " days") + '</div>'; return; }
    el.innerHTML = msgs.map(function(m) { return renderMessageRow(m); }).join("");
  }).catch(function() { if (seq === histEmailsSeq) el.innerHTML = '<div class="empty">Error loading emails</div>'; });
}
document.getElementById("hist-emails").addEventListener("click", function(e) {
  var row = e.target.closest(".msg-row");
  if (!row) return;
  var m = messagesCache[row.getAttribute("data-key")];
  if (m) rowClick(row.getAttribute("data-key"), "message", m, function() { openMessageFull(m); });
});
function txPlaceholder() { return histTxPerson ? "💬 " + histTxPerson.label + " · type to search all" : HIST_PLACEHOLDER.transcripts; }
// Words typed on the Transcripts tab (searched in the transcripts).
function txWords() { return historyTxSearch ? document.getElementById("dial-input").value.trim() : ""; }
function historyQuery() {
  if (historyTxSearch) return txWords() || (histTxPerson ? histTxPerson.q : "");
  return histFilter ? histFilter.q : "";
}
function loadHistory() {
  var q = historyQuery();
  var el = document.getElementById("history-list");
  // One person's transcripts: their calls, keeping those with a transcript.
  var personTx = historyTxSearch && !txWords() && !!histTxPerson;
  if (historyTxSearch && !q) { el.innerHTML = '<div class="empty">Type words to find in call transcripts</div>'; return; }
  if (!el.querySelector(".hist-row")) el.innerHTML = '<div class="empty">Loading…</div>';
  // Meetings (🎙) go in among the calls, but not into searches.
  var meetsP = q ? Promise.resolve([]) : fetch(API + "/meetings?limit=50").then(function(r) { return r.json(); }).then(function(d) { return d.meetings || []; }).catch(function() { return []; });
  fetch(API + "/call-history?limit=" + PV.historyLimit + "&q=" + encodeURIComponent(q) + (historyTxSearch && !personTx ? "&in=transcript" : "") + "&ext=" + encodeURIComponent(myExtension())).then(function(r){return r.json();}).then(function(d){
    return meetsP.then(function(meets) { return { calls: mergeMeetings(d.calls || [], meets) }; });
  }).then(function(d){
    if (q !== historyQuery()) return;
    var calls = d.calls || [];
    if (personTx) calls = calls.filter(function(c) { return !c.meeting && c.has_transcript; });
    var plain = !q && !historyTxSearch;
    if (plain) countMissed(calls);
    var onlyMissed = plain && missedOnly;
    if (onlyMissed) calls = calls.filter(function(c) { var ms = missedState(c); return ms && ms.s !== "done"; });
    renderMissedBanner();
    if (!calls.length) { el.innerHTML = '<div class="empty">' + (onlyMissed ? "No missed calls to call back" : personTx ? "No transcripts of calls with " + esc(histTxPerson.label) : historyTxSearch ? "No transcripts mention that" : q ? "No matching calls" : "No calls yet") + '</div>'; return; }
    // A picked caller stays selected while History narrows to them.
    var keep = histFilter && selected && selected.type === "call" ? "h-" + selected.data.id : "";
    if (selected && selected.type === "call" && !keep) deselect();
    el.innerHTML = renderHistory(calls);
    reapplyHistBulk();
    var row = keep && el.querySelector('[data-key="' + keep + '"]');
    if (row) { row.classList.add("selected"); selected.data = callsCache[keep]; }
    updateHistToolbar();
  }).catch(function(){ el.innerHTML = '<div class="empty">Error loading history</div>'; });
}
// Meetings slotted into the call list by start time. With a full page of
// calls, meetings older than the last call are left out (they'd be out of order).
function mergeMeetings(calls, meets) {
  if (!meets.length) return calls;
  var t = function(c) { return c.start_date || c.create_date || 0; };
  var oldest = calls.length >= PV.historyLimit && calls.length ? t(calls[calls.length - 1]) : 0;
  var all = calls.slice();
  meets.forEach(function(m) { if (m.started_at >= oldest) all.push({ id: "m" + m.id, meeting: m, start_date: m.started_at }); });
  all.sort(function(a, b) { return t(b) - t(a); });
  return all;
}
function renderHistory(calls) {
  callsCache = {};
  var html = "", day = "";
  for (var i = 0; i < calls.length; i++) {
    var c = calls[i];
    var dayKey = c.start_date ? fmtDay(c.start_date) : "";
    if (dayKey && dayKey !== day) { day = dayKey; html += '<div class="day-head">' + day + '</div>'; }
    html += renderHistoryRow(c);
  }
  return html;
}
// One line per call: direction, time, caller name, and the 💬 transcript
// icon at the far right. The other actions (voice note, notes, play) are
// buttons under the toolbar once the call is selected. The number only
// stands in when there's no name.
function renderHistoryRow(c) {
  if (c.meeting) return renderMeetingRow(c);
  var dir = c.direction === "outgoing" ? "out" : "in";
  var missed = c.state === "missed" || c.state === "rejected" || c.state === "aborted";
  var name = (c.partner_name || "").trim();
  var num = (c.phone_number && c.phone_number !== "unknown") ? String(c.phone_number) : (c.did || "unknown");
  if (!name && c.did === "SIM") { var dcn = deviceContactFor(num); if (dcn) name = dcn.name; }
  var d = c.start_date ? new Date(c.start_date) : null;
  var when = d ? ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2) : "";
  var key = "h-" + c.id;
  callsCache[key] = c;
  var tx = c.has_transcript ? '<button class="h-ic h-tx" title="Transcript">💬</button>'
    : c.has_recording ? '<button class="h-ic h-tx dim" title="Transcribe">💬</button>' : '<span class="h-ic"></span>';
  return '<div class="hist-row" data-key="' + esc(key) + '">'
    + '<div class="hist-main">' + dirIcon(dir, missed) + '<span class="h-time">' + when + '</span>'
    + '<span class="who">' + esc(name || num) + (c.did === "SIM" ? ' <span class="h-sim" title="Called from the SIM">📱</span>' : '') + (c.voicemail ? ' <span title="Voicemail">📼</span>' : '') + (c.callback ? ' <span title="Asked to be called back (pressed 2 in the queue)">↩️</span>' : '') + (c.important ? ' <span title="Important">⭐</span>' : '') + '</span>'
    + missedChip(c) + tx + '</div>'
    + (c.match ? '<div class="hist-match">' + markMatch(c.match, historyQuery()) + '</div>' : '')
    + '</div>';
}
// Row icon taps shared by History and a contact's Calls tab: ▶ plays under
// the row, 📝 / 💬 open the call on its Notes / Transcript tab.
function histIconTap(e, row, c) {
  var key = row.getAttribute("data-key");
  if (e.target.closest(".hist-play")) { toggleRecording(row, c); return true; }
  if (e.target.closest(".h-own")) { missedButton(c); return true; }
  if (e.target.closest(".h-add")) { openNoteSheet(c.call_id, (c.partner_name || "").trim() || c.phone_number || "", false); return true; }
  if (e.target.closest(".h-note")) { selectItem("call", c, key); openCallDetailView(c, { tab: "notes" }); return true; }
  if (e.target.closest(".h-tx")) { selectItem("call", c, key); openCallDetailView(c, { tab: "transcript" }); return true; }
  return false;
}
// Escaped text with the (case-insensitive) search term highlighted.
function markMatch(text, term) {
  var i = term ? text.toLowerCase().indexOf(term.toLowerCase()) : -1;
  if (i < 0) return esc(text);
  // Keep the hit on screen when it's deep into a long line.
  if (i > 40) { text = "…" + text.slice(i - 30); i = 31; }
  return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + term.length)) + '</mark>' + esc(text.slice(i + term.length));
}
function fmtDur(sec) {
  sec = Math.round(sec || 0);
  if (sec < 60) return sec + "s";
  var m = Math.floor(sec / 60), s = sec % 60;
  return m + ":" + ("0" + s).slice(-2);
}
function fmtDay(ts) {
  var d = new Date(ts), now = new Date();
  if (d.toDateString() === now.toDateString()) return "Today";
  var y = new Date(now); y.setDate(now.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return "Yesterday";
  return d.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });
}

document.getElementById("history-list").addEventListener("click", function(e) {
  var row = e.target.closest(".hist-row");
  if (!row || row.dataset.swiped) return;
  var key = row.getAttribute("data-key");
  var c = callsCache[key];
  if (!c) return;
  // The long-press that started selecting mustn't also tick/untick the row.
  if (histLongFired) { histLongFired = false; return; }
  if (histBulk) { toggleHistBulk(key); return; }
  if ((e.ctrlKey || e.metaKey) && !c.meeting) { startHistBulk(key); return; }
  if (e.target.closest(".hist-player")) return;
  if (c.meeting) { toggleMeeting(row, c); return; }
  if (histIconTap(e, row, c)) return;
  // A transcript search hit opens straight into the call's details.
  if (c.match) { selectItem("call", c, key); openCallDetailView(c, { tab: "transcript", highlight: historyQuery() }); return; }
  // Otherwise a tap selects the call for the toolbar above the list, puts
  // its number in the box for the green button, and narrows History to them.
  if (row.classList.contains("selected")) { deselect(); setPickedNumber(""); return; }
  selectItem("call", c, key);
  var n = histNumber(c);
  if (/^[+0-9*#]/.test(n)) setPickedNumber(n, c.partner_name);
});
// Recording player, opened under the row. The audio is fetched as a blob so
// seeking works even though Asterisk serves it without range support.
function toggleRecording(row, c) {
  var open = row.querySelector(".hist-player");
  if (open) { closeRecording(open); return; }
  var prev = document.querySelectorAll(".hist-player");
  for (var i = 0; i < prev.length; i++) closeRecording(prev[i]);
  var box = document.createElement("div");
  box.className = "hist-player";
  row.appendChild(box);
  var pb = row.querySelector(".hist-play");
  if (pb) pb.textContent = "■";
  fillRecordingPlayer(box, c, true);
}
// Audio player + transcript into box (shared by History rows and the call
// detail Transcript tab). Tapping a transcript line seeks the audio there.
// highlight: optional search term whose first matching line is marked and
// scrolled into view.
function fillRecordingPlayer(box, c, autoplay, highlight) {
  box.innerHTML = '<div class="hist-audio">' + (c.has_recording ? "Loading recording…" : "No recording for this call") + '</div><div class="hist-transcript"></div>';
  var audioBox = box.querySelector(".hist-audio"), tBox = box.querySelector(".hist-transcript");
  if (c.has_recording) {
    fetch(API + "/recording?call_id=" + encodeURIComponent(c.rec_call_id || c.call_id)).then(function(r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.blob();
    }).then(function(blob) {
      if (!box.parentNode || !box.contains(audioBox)) return;
      var a = document.createElement("audio");
      a.controls = true;
      a.src = URL.createObjectURL(blob);
      audioBox.textContent = "";
      audioBox.appendChild(a);
      if (autoplay) a.play().catch(function() {});
    }).catch(function(err) {
      audioBox.textContent = "Couldn't load recording (" + err.message + ")";
    });
  }
  if (!c.call_id || (!c.has_recording && !c.has_transcript)) return;
  tBox.textContent = "Loading transcript…";
  fetch(API + "/transcript?call_id=" + encodeURIComponent(c.rec_call_id || c.call_id)).then(function(r) { return r.json(); }).then(function(d) {
    if (!box.contains(tBox)) return;
    renderTranscript(tBox, c, d.transcript);
    if (highlight) highlightTranscriptLine(tBox, highlight);
  }).catch(function() { tBox.textContent = "Couldn't load transcript"; });
}
function highlightTranscriptLine(tBox, term) {
  var lines = tBox.querySelectorAll(".tl"), t = term.toLowerCase();
  for (var i = 0; i < lines.length; i++) {
    if (lines[i].textContent.toLowerCase().indexOf(t) < 0) continue;
    lines[i].classList.add("hit");
    lines[i].scrollIntoView({ block: "center" });
    return;
  }
}
function stopRecordingPlayer(box) {
  var a = box && box.querySelector("audio");
  if (a) { a.pause(); URL.revokeObjectURL(a.src); }
}
// transcript: null = never transcribed (offer the button), "" = nothing said.
function renderTranscript(tBox, c, transcript) {
  if (transcript === null || transcript === undefined) {
    tBox.innerHTML = '<button>Transcribe</button>';
    tBox.querySelector("button").onclick = function() {
      tBox.textContent = "Transcribing… (about 10s per minute of call)";
      fetch(API + "/transcribe?call_id=" + encodeURIComponent(c.rec_call_id || c.call_id), { method: "POST" }).then(function(r) { return r.json(); }).then(function(d) {
        if (d.error) { tBox.textContent = "Transcription failed: " + d.error; return; }
        c.has_transcript = 1;
        renderTranscript(tBox, c, d.transcript);
      }).catch(function(err) { tBox.textContent = "Transcription failed: " + err.message; });
    };
    return;
  }
  if (!transcript) { tBox.textContent = "(no speech detected)"; return; }
  var lines = transcript.split(String.fromCharCode(10)), html = "", lastSec = 0;
  for (var i = 0; i < lines.length; i++) {
    var line = lines[i], close = line.indexOf("] ");
    var ts = (line.charAt(0) === "[" && close > 0) ? line.slice(1, close) : "";
    var parts = ts.split(":");
    var sec = parts.length === 2 ? parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10) : 0;
    // "   → ..." is the English translation of the line above.
    if (!ts && line.trim().indexOf("→ ") === 0) { html += '<div class="tl tr" data-t="' + lastSec + '">' + esc(line.trim()) + '</div>'; continue; }
    lastSec = sec;
    var text = ts ? line.slice(close + 2) : line, who = "", cls = "tl";
    if (text.indexOf("Us: ") === 0) { who = "Us"; cls = "tl us"; text = text.slice(4); }
    else if (text.indexOf("Them: ") === 0) { who = (c.partner_name || "").trim().split(" ")[0] || "Them"; text = text.slice(6); }
    html += '<div class="' + cls + '" data-t="' + sec + '">' + (ts ? '<span class="ts">' + esc(ts) + '</span>' : '') + (who ? '<span class="who">' + esc(who) + ':</span>' : '') + esc(text) + '</div>';
  }
  tBox.innerHTML = html;
  tBox.onclick = function(e) {
    var tl = e.target.closest(".tl"), a = tBox.parentNode.querySelector("audio");
    if (!tl || !a) return;
    a.currentTime = parseInt(tl.getAttribute("data-t"), 10) || 0;
    a.play().catch(function() {});
  };
}
function closeRecording(box) {
  stopRecordingPlayer(box);
  var btn = box.parentNode.querySelector(".hist-play");
  if (btn) btn.textContent = "▶";
  box.parentNode.removeChild(box);
  updateHistToolbar();
}
// A call's notes were saved (or added to): the History rows holding it, and
// the open call, know straight away so the Notes button isn't left greyed
// out until History next reloads.
function markCallNotes(callId, has) {
  if (!callId) return;
  for (var k in callsCache) { var c = callsCache[k]; if (c && (c.call_id === callId || c.rec_call_id === callId)) c.has_notes = has ? 1 : 0; }
  if (cdCall && cdCall.call_id === callId) cdCall.has_notes = has ? 1 : 0;
  updateHistToolbar();
}
function histSelectedCall() { return (selected && selected.type === "call") ? selected.data : null; }
function histNumber(c) { return (c.phone_number && c.phone_number !== "unknown") ? c.phone_number : (c.did || ""); }
function updateHistToolbar() {
  var c = histSelectedCall();
  var row = histSelectedRow();
  var bar = document.getElementById("hist-call-actions");
  bar.classList.toggle("hidden", !row || !!currentCall);
  if (!row) return;
  var tx = bar.querySelector('[data-action="transcript"]');
  tx.innerHTML = c.has_transcript || !c.has_recording ? "💬 Transcript" : "💬 Transcribe";
  var ok = { email: !!c.partner_email, details: true, contact: !!c.partner_id, notes: !!c.has_notes, transcript: !!(c.has_transcript || c.has_recording), block: c.direction !== "outgoing" && blockableNumber(c.phone_number) };
  var cb = bar.querySelectorAll("button");
  for (var j = 0; j < cb.length; j++) cb[j].disabled = !ok[cb[j].getAttribute("data-action")];
}
// The selected call's row in History (not a contact's Calls tab).
function histSelectedRow() {
  if (!histSelectedCall()) return null;
  return document.querySelector("#history-list .hist-row.selected");
}
function histCallAction(action) {
  var c = histSelectedCall(), row = histSelectedRow();
  if (!c || !row) return;
  if (action === "notes") openCallDetailView(c, { tab: "notes" });
  else if (action === "transcript") openCallDetailView(c, { tab: "transcript" });
}
function histAction(action) {
  var c = histSelectedCall();
  if (!c) return;
  if (action === "email") openCompose(c.partner_email, "", "");
  else if (action === "details") openCallDetailView(c);
  else if (action === "contact") openContactById(c.partner_id);
  else if (action === "block") confirmBlock(c);
}

// ── Missed-call ownership (src/missed.ts) ──────────────────────
// Everyone sees unanswered calls, so each says who is calling back: open
// (nobody yet), claimed (🙋 name) or done (✓ name), shown as a tappable
// chip on the row. A later answered call with the same number marks it done
// by itself; calling back from a selected missed call claims it. History's banner lists the ones still to
// do, and the History button counts those nobody has claimed.
var missedOnly = false, missedTodo = 0, missedUnclaimed = 0, missedSpam = 0;
function missedState(c) {
  if (!c || c.meeting || c.direction !== "incoming" || !(c.state === "missed" || c.state === "rejected" || c.state === "aborted")) return null;
  if (c.done_at) return { s: "done", who: c.done_name || "", at: c.done_at };
  if (c.returned_at && (!c.reopened_at || c.returned_at > c.reopened_at)) return { s: "done", who: c.returned_name || "", at: c.returned_at, auto: true };
  if (c.spam) return { s: "spam", why: c.spam };
  if (c.own_id) return { s: c.own_mine ? "mine" : "theirs", who: c.own_name || "", at: c.own_at };
  return { s: "open" };
}
function firstName(n) { return String(n || "").trim().split(" ")[0]; }
function missedChip(c) {
  var ms = missedState(c);
  if (!ms) return "";
  if (ms.s === "spam") return '<button class="h-own spam" title="Likely spam: ' + esc(ms.why) + '">⚠️ Spam?</button>';
  if (ms.s === "open") return '<button class="h-own open" title="Nobody is calling back yet: tap to take it">Call back</button>';
  if (ms.s === "mine") return '<button class="h-own mine" title="You are calling back: tap when done">🙋 Me</button>';
  if (ms.s === "theirs") return '<button class="h-own theirs" title="' + esc(ms.who) + ' is calling back">🙋 ' + esc(firstName(ms.who)) + '</button>';
  return '<button class="h-own done" title="' + esc(missedDoneText(ms)) + '">✓' + (ms.who ? " " + esc(firstName(ms.who)) : "") + '</button>';
}
function missedDoneText(ms) {
  var when = ms.at ? ", " + fmtDay(ms.at) + " " + new Date(ms.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
  return (ms.auto ? "Called back" : "Dealt with") + (ms.who ? " by " + ms.who : "") + when;
}
function missedAction(c, action, force, quiet) {
  return fetch(API + "/call-history/missed", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids: c.leg_ids || [c.id], action: action, force: !!force }) })
    .then(function(r) { return r.json().then(function(d) {
      if (r.status === 409) {
        if (!quiet) showToast("🙋 " + (d.own_name || "Someone") + " is already calling back", { label: "Take over", run: function() { missedAction(c, "claim", true); } }, 8000);
        return null;
      }
      if (!r.ok) throw new Error(d.error || ("HTTP " + r.status));
      return d;
    }); })
    .then(function(d) {
      if (!d) return null;
      if (action === "claim") { c.own_id = d.user_id; c.own_name = d.name; c.own_at = d.at; c.own_mine = 1; c.done_at = null; c.done_name = null; }
      else if (action === "release") { c.own_id = null; c.own_name = null; c.own_at = null; c.own_mine = 0; }
      else if (action === "done") { c.done_at = d.at; c.done_name = d.name; }
      else if (action === "reopen") { c.done_at = null; c.done_name = null; c.reopened_at = d.at; }
      if (onDialView()) loadHistory();
      return d;
    })
    .catch(function(e) { if (!quiet) showToast("❌ Couldn't update the missed call: " + e.message); return null; });
}
// Tapping the chip: Call back → yours, 🙋 Me → done (both with Undo);
// someone else's offers Take over, and ✓ offers Reopen.
function missedButton(c) {
  var ms = missedState(c);
  if (!ms) return;
  var who = (c.partner_name || "").trim() || c.phone_number;
  if (ms.s === "open") missedAction(c, "claim").then(function(d) {
    if (d) showToast("🙋 You're calling back " + who, { label: "Undo", run: function() { missedAction(c, "release"); } });
  });
  else if (ms.s === "mine") missedAction(c, "done").then(function(d) {
    if (d) showToast("✓ " + who + " dealt with", { label: "Undo", run: function() { missedAction(c, "reopen"); } });
  });
  else if (ms.s === "spam") showToast("⚠️ Likely spam: " + ms.why, [
    { label: "Block", run: function() { blockNumber(c.phone_number, ""); } },
    { label: "Not spam", run: function() { notSpam(c); } }
  ], 9000);
  else if (ms.s === "theirs") showToast("🙋 " + ms.who + " is calling back " + who, { label: "Take over", run: function() { missedAction(c, "claim", true); } }, 8000);
  else showToast("✓ " + missedDoneText(ms), { label: "Reopen", run: function() { missedAction(c, "reopen"); } }, 8000);
}
// "Not spam": the number is never flagged again, and its calls get their
// contact and go to Odoo after all (src/spam.ts).
function notSpam(c) {
  fetch(API + "/spam/ok", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ number: c.phone_number }) })
    .then(function(r) { if (!r.ok) throw new Error("HTTP " + r.status); })
    .then(function() { showToast("✓ " + c.phone_number + " isn't spam: its calls go to Odoo now"); if (onDialView()) loadHistory(); })
    .catch(function(e) { showToast("❌ Couldn't update: " + e.message); });
}
// Calling back from a selected missed call nobody has claimed claims it.
function claimOnDial(num) {
  var c = selected && selected.type === "call" ? selected.data : null;
  var ms = missedState(c);
  var k = function(n) { return String(n || "").replace(/[^0-9]/g, "").slice(-9); };
  if (ms && ms.s === "open" && k(num).length >= 7 && k(num) === k(c.phone_number)) missedAction(c, "claim", false, true);
}
function countMissed(calls) {
  missedTodo = 0; missedUnclaimed = 0; missedSpam = 0;
  for (var i = 0; i < calls.length; i++) {
    var ms = missedState(calls[i]);
    if (!ms || ms.s === "done") continue;
    if (ms.s === "spam") { missedSpam++; continue; }
    missedTodo++;
    if (ms.s === "open") missedUnclaimed++;
  }
  var b = document.getElementById("hist-badge");
  b.textContent = missedUnclaimed > 99 ? "99+" : String(missedUnclaimed);
  b.classList.toggle("hidden", !missedUnclaimed);
}
function missedBannerWanted() { return histTab === "calls" && !historyQuery() && (missedOnly || missedTodo > 0 || missedSpam > 0); }
function renderMissedBanner() {
  var el = document.getElementById("missed-banner");
  el.classList.toggle("on", missedOnly);
  var parts = [];
  if (missedTodo) parts.push(missedTodo + " missed call" + (missedTodo === 1 ? "" : "s") + " to call back"
    + (missedUnclaimed && missedUnclaimed !== missedTodo ? " (" + missedUnclaimed + " unclaimed)" : missedUnclaimed ? ", nobody on " + (missedTodo === 1 ? "it" : "them") : ""));
  if (missedSpam) parts.push(missedSpam + " likely spam");
  el.innerHTML = missedOnly ? "📵 Missed calls to call back · <b>Show all calls</b>" : "📵 " + parts.join(" · ") + " · <b>Show</b>";
  updateDialBottomVisibility();
}
function toggleMissedOnly() {
  missedOnly = !missedOnly;
  if (selected && selected.type === "call") deselect();
  renderMissedBanner();
  loadHistory();
}

// ── Outgoing call limits (src/limits.ts) ──────────────────────
var LIMIT_FIELDS = ["atOnce", "perExt", "extHour", "allHour"];
var LIMIT_REASONS = { at_once: "calls at once", ext_at_once: "calls at once from one extension", ext_hour: "calls per hour from one extension", all_hour: "calls per hour" };
function loadCallLimits() {
  var st = document.getElementById("lim-status");
  st.textContent = "";
  fetch(API + "/call-limits").then(function(r) { return r.json(); }).then(function(d) {
    if (!d.limits) throw new Error(d.error || "no limits");
    LIMIT_FIELDS.forEach(function(k) {
      var el = document.getElementById("lim-" + k);
      el.value = d.limits[k];
      el.max = d.max[k];
      el.title = "Default " + d.defaults[k] + ", at most " + d.max[k];
    });
    var h = d.hits;
    document.getElementById("lim-hits").textContent = h && h.count
      ? "Calls refused so far: " + h.count + ". Last: " + new Date(h.at).toLocaleString() + ", " + (LIMIT_REASONS[h.reason] || h.reason) + (h.ext ? " (ext " + h.ext + ")" : "") + "."
      : "No calls refused so far.";
    document.getElementById("desk-nets").value = (d.deskNetworks || []).join(NL);
  }).catch(function(e) { st.textContent = "Couldn't load: " + e.message; });
}
function saveCallLimits() {
  var body = {}, st = document.getElementById("lim-status");
  LIMIT_FIELDS.forEach(function(k) { body[k] = Number(document.getElementById("lim-" + k).value); });
  body.deskNetworks = document.getElementById("desk-nets").value.split(NL).map(function(x) { return x.trim(); }).filter(function(x) { return x; });
  var ds = document.getElementById("desk-status");
  st.textContent = "Saving…"; ds.textContent = "";
  fetch(API + "/call-limits", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
    .then(function(r) { return r.json().then(function(d) { if (!r.ok) throw new Error(d.error || ("HTTP " + r.status)); return d; }); })
    .then(function(d) {
      st.textContent = ds.textContent = "Saved. The PBX picks it up within a minute.";
      document.getElementById("desk-nets").value = (d.deskNetworks || []).join(NL);
    })
    .catch(function(e) { st.textContent = ds.textContent = "❌ " + e.message; });
}

// ── Retention (src/retention.ts) ──────────────────────────────
// Save first asks the worker what the new settings would delete straight
// away (dry run) and shows it; Confirm saves.
var RET_FIELDS = ["recordingsDays", "transcriptsDays", "callsDays"];
function retentionBody() {
  var b = {};
  RET_FIELDS.forEach(function(k) { b[k] = Number(document.getElementById("ret-" + k).value || 0); });
  return b;
}
function loadRetention() {
  var st = document.getElementById("ret-status");
  st.textContent = "";
  document.getElementById("ret-confirm").classList.add("hidden");
  fetch(API + "/retention").then(function(r) { return r.json(); }).then(function(d) {
    if (!d.retention) throw new Error(d.error || "no settings");
    RET_FIELDS.forEach(function(k) {
      var el = document.getElementById("ret-" + k);
      el.value = d.retention[k];
      el.max = d.max;
      el.title = "0 = keep for ever, otherwise " + d.min + " to " + d.max + " days";
    });
    var l = d.last, t = l && l.total;
    document.getElementById("ret-last").textContent = (d.kept ? "⭐ " + d.kept + " call(s) marked Important. " : "")
      + (l ? "Last run " + new Date(l.at).toLocaleString() + ". Removed so far: " + t.recordings + " recording(s), " + t.transcripts + " transcript(s), " + t.calls + " call(s)." : "");
  }).catch(function(e) { st.textContent = "Couldn't load: " + e.message; });
}
function saveRetention(confirmed) {
  var body = retentionBody(), st = document.getElementById("ret-status"), cf = document.getElementById("ret-confirm");
  if (!confirmed) body.dry = true;
  st.textContent = confirmed ? "Saving…" : "Checking…";
  fetch(API + "/retention", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
    .then(function(r) { return r.json().then(function(d) { if (!r.ok) throw new Error(d.error || ("HTTP " + r.status)); return d; }); })
    .then(function(d) {
      var w = d.would, n = w.recordings + w.transcripts + w.calls;
      if (confirmed) { cf.classList.add("hidden"); st.textContent = "Saved." + (n ? " The next hourly run starts deleting." : ""); loadRetention(); return; }
      if (!n) { saveRetention(true); return; }
      st.textContent = "⚠️ This will delete " + w.recordings + " recording(s), " + w.transcripts + " transcript(s) and " + w.calls + " call(s) that are already older than that. Confirm to save.";
      cf.classList.remove("hidden");
    })
    .catch(function(e) { st.textContent = "❌ " + e.message; });
}
["recordingsDays", "transcriptsDays", "callsDays"].forEach(function(k) {
  document.getElementById("ret-" + k).addEventListener("input", function() { document.getElementById("ret-confirm").classList.add("hidden"); });
});

// ── Admins (Odoo Settings administrators): Privacy and Audit tabs, and
// only they can change Retention (the worker checks too).
var isAdminUser = false;
function loadAdmin() {
  fetch(API + "/admin").then(function(r) { return r.json(); }).then(function(d) {
    isAdminUser = !!(d && d.admin);
    document.querySelectorAll(".admin-only").forEach(function(el) { el.classList.toggle("hidden", !isAdminUser); });
    document.getElementById("ret-save").disabled = !isAdminUser;
    RET_FIELDS.forEach(function(k) { document.getElementById("ret-" + k).disabled = !isAdminUser; });
    document.getElementById("ret-admin-note").classList.toggle("hidden", isAdminUser);
  }).catch(function() {});
}
document.addEventListener("DOMContentLoaded", function() { setTimeout(loadAdmin, 1500); });

// ── Privacy: a caller's data, exported or erased (admins) ──────
function pvNumber() { return document.getElementById("pv-number").value.trim(); }
function pvStatus(t) { document.getElementById("pv-status").textContent = t; }
function privacyExport() {
  var n = pvNumber();
  if (!n) { pvStatus("Enter a phone number."); return; }
  pvStatus("Collecting…");
  fetch(API + "/privacy/export?number=" + encodeURIComponent(n)).then(function(r) {
    if (!r.ok) return r.json().then(function(d) { throw new Error(d.error || ("HTTP " + r.status)); });
    var name = ((r.headers.get("Content-Disposition") || "").match(/filename="([^"]+)"/) || [])[1] || "data.json";
    return r.blob().then(function(b) {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(b); a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function() { URL.revokeObjectURL(a.href); }, 5000);
      pvStatus("⬇ Saved " + name + ". Recordings are listed in it: play or download them from History.");
    });
  }).catch(function(e) { pvStatus("❌ " + e.message); });
}
function pvPost(body) {
  return fetch(API + "/privacy/erase", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
    .then(function(r) { return r.json().then(function(d) { if (!r.ok) throw new Error(d.error || ("HTTP " + r.status)); return d; }); });
}
function pvLeft(left) {
  var out = [];
  if (left.important_kept) out.push(left.important_kept + " call(s) marked ⭐ Important are kept");
  if (left.odoo_contacts && left.odoo_contacts.length) out.push("Odoo contact(s) not touched: " + left.odoo_contacts.map(function(c) { return c.name + " (#" + c.id + ")"; }).join(", "));
  if (left.blocked) out.push("the number stays blocked");
  return out.length ? " " + out.join("; ") + "." : "";
}
function privacyCheck() {
  var n = pvNumber();
  if (!n) { pvStatus("Enter a phone number."); return; }
  pvStatus("Checking…");
  pvPost({ number: n, dry: true, include_important: document.getElementById("pv-important").checked }).then(function(d) {
    pvStatus("");
    document.getElementById("pv-summary").textContent = "This erases " + d.calls + " call(s) and " + d.recordings + " recording(s)." + pvLeft(d.left);
    document.getElementById("pv-confirm").value = "";
    document.getElementById("pv-erase").classList.remove("hidden");
  }).catch(function(e) { pvStatus("❌ " + e.message); });
}
function privacyCancel() { document.getElementById("pv-erase").classList.add("hidden"); pvStatus(""); }
function privacyErase() {
  var n = pvNumber();
  pvStatus("Erasing…");
  pvPost({ number: n, confirm: document.getElementById("pv-confirm").value, include_important: document.getElementById("pv-important").checked }).then(function(d) {
    document.getElementById("pv-erase").classList.add("hidden");
    var x = d.done;
    pvStatus("✅ Erased " + x.calls + " call(s), " + x.odoo_calls + " Odoo call copy(ies) and " + x.website_callbacks + " callback request(s). " + x.recordings_queued + " recording(s) are being deleted on the phone system." + pvLeft(d.left));
    if (onDialView()) loadHistory();
  }).catch(function(e) { pvStatus("❌ " + e.message); });
}

// ── Audit log (admins) ─────────────────────────────────────────
var AUDIT_LABEL = { "recording.play": "▶ Played recording", "recording.delete": "🗑 Recordings deleted", "auth.login": "🔑 Signed in", "auth.fail": "⛔ Wrong password", "auth.setup": "🔑 Set up by link",
  "privacy.export": "⬇ Exported data", "privacy.erase": "🗑 Erased data", "retention.set": "⚙ Retention changed", "retention.run": "🗑 Retention clean-up",
  "limits.set": "⚙ Call limits changed", "block.add": "🚫 Blocked", "block.remove": "✅ Unblocked", "block.withheld": "🚫 Withheld setting", "call.emergency": "🚨 Emergency call",
  "call.international": "🌍 International call", "call.premium": "💷 Premium-rate call", "alert.sent": "⚠ Alert sent to admins" };
var auditLast = 0, auditTimer = null;
function auditDetail(d) {
  if (!d) return "";
  try { var o = JSON.parse(d); if (o && typeof o === "object") return Object.keys(o).map(function(k) { return k.replace(/_/g, " ") + ": " + o[k]; }).join(", "); } catch (e) {}
  return d;
}
function loadAudit(more) {
  var list = document.getElementById("au-list");
  if (!more) { auditLast = 0; list.innerHTML = '<div class="empty">Loading…</div>'; }
  var q = "?limit=100&action=" + encodeURIComponent(document.getElementById("au-action").value) + "&q=" + encodeURIComponent(document.getElementById("au-q").value.trim()) + (more && auditLast ? "&before=" + auditLast : "");
  fetch(API + "/audit" + q).then(function(r) { return r.json(); }).then(function(d) {
    if (d.error) throw new Error(d.error);
    if (d.days) document.getElementById("au-days").textContent = Math.round(d.days / 365) + " years";
    var rows = d.entries || [];
    var html = rows.map(function(e) {
      var who = e.user_name || (e.ext ? "ext " + e.ext : "");
      return '<div class="au-row"><div class="au-top"><span class="au-act">' + esc(AUDIT_LABEL[e.action] || e.action) + '</span>' + (e.target ? ' <span class="au-tgt">' + esc(e.target) + '</span>' : '') + '<span class="au-at">' + esc(new Date(e.at).toLocaleString()) + '</span></div>'
        + '<div class="au-sub">' + esc(who) + (e.ext && e.user_name ? " · ext " + esc(e.ext) : "") + (e.ip ? " · " + esc(e.ip) : "") + (e.detail ? " · " + esc(auditDetail(e.detail)) : "") + '</div></div>';
    }).join("");
    if (more) list.insertAdjacentHTML("beforeend", html); else list.innerHTML = html || '<div class="empty">Nothing yet</div>';
    if (rows.length) auditLast = rows[rows.length - 1].id;
    document.getElementById("au-more").classList.toggle("hidden", rows.length < 100);
  }).catch(function(e) { list.innerHTML = '<div class="empty">❌ ' + esc(e.message) + '</div>'; });
}
document.getElementById("au-q").addEventListener("input", function() { clearTimeout(auditTimer); auditTimer = setTimeout(function() { loadAudit(false); }, 400); });

// Important on a call (call details → Details tab): retention never
// removes it, and the flag goes to Odoo with the call.
function setCallImportant(c, on, input) {
  if (!c || !c.call_id) return;
  fetch(API + "/call-important", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ call_id: c.call_id, important: on }) })
    .then(function(r) { return r.json().then(function(d) { if (!r.ok) throw new Error(d.error || ("HTTP " + r.status)); return d; }); })
    .then(function() {
      c.important = on ? 1 : 0;
      showToast(on ? "⭐ Marked Important (also in Odoo)" : "No longer Important");
      if (onDialView()) loadHistory();
    })
    .catch(function(e) { if (input) input.checked = !on; showToast("❌ Couldn't save: " + e.message); });
}

// ── Blocked numbers (src/blocked.ts) ─────────────────────────
// A call's 🚫 asks once (a toast with a Block button, no dialog), then the
// worker adds the number and the PBX rejects its calls within a minute.
// Settings lists them with how many calls were rejected since.
function blockableNumber(n) { return String(n || "").replace(/[^0-9]/g, "").length >= 7; }
function confirmBlock(c) {
  var who = (c.partner_name || "").trim() || c.phone_number;
  showToast("Block " + who + "? Their calls will be rejected.", { label: "Block", run: function() { blockNumber(c.phone_number, (c.partner_name || "").trim()); } }, 8000);
}
function blockNumber(number, label, done) {
  fetch(API + "/blocked", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ number: number, label: label || "" }) })
    .then(function(r) { return r.json().then(function(d) { if (!r.ok) throw new Error(d.error || ("HTTP " + r.status)); return d; }); })
    .then(function(d) {
      showToast("🚫 Blocked " + number, { label: "Undo", run: function() { unblockNumber(d.key); } });
      if (done) done();
    })
    .catch(function(e) { showToast("❌ Couldn't block: " + e.message); });
}
function unblockNumber(key, done) {
  fetch(API + "/blocked/" + encodeURIComponent(key), { method: "DELETE" })
    .then(function(r) { if (!r.ok) throw new Error("HTTP " + r.status); showToast("Unblocked"); if (done) done(); })
    .catch(function(e) { showToast("❌ Couldn't unblock: " + e.message); });
}
function loadBlocked() {
  var list = document.getElementById("blk-list");
  fetch(API + "/blocked").then(function(r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }).then(function(d) {
    var h = "";
    for (var i = 0; i < d.numbers.length; i++) {
      var b = d.numbers[i];
      var sub = (b.label ? b.label + " · " : "") + (b.user_name ? "by " + b.user_name + " · " : "") + new Date(b.created_at).toLocaleDateString()
        + (b.hits ? " · " + b.hits + " rejected, last " + fmtTime(b.last_at) : "");
      h += '<div class="blk-row"><span class="blk-who">' + esc(b.number) + '<span class="blk-sub">' + esc(sub) + '</span></span>'
        + '<button class="acc-mini del" onclick="unblockNumber(' + "'" + esc(b.key) + "'" + ', loadBlocked)" title="Unblock">✕</button></div>';
    }
    list.innerHTML = h || '<div class="set-note">None yet. Select a call in History and tap 🚫 to block its number.</div>';
    document.getElementById("blk-withheld").checked = !!d.withheld;
    document.getElementById("blk-withheld-hits").textContent = d.withheld_hits ? "(" + d.withheld_hits + " rejected)" : "";
  }).catch(function() { list.innerHTML = '<div class="set-note err">Could not load the list.</div>'; });
}
function addBlockedFromSettings() {
  var n = document.getElementById("blk-number"), l = document.getElementById("blk-label");
  if (!blockableNumber(n.value)) { showToast("Enter a number with at least 7 digits"); return; }
  blockNumber(n.value.trim(), l.value.trim(), function() { n.value = ""; l.value = ""; loadBlocked(); });
}
function setBlockWithheld(on) {
  fetch(API + "/blocked/withheld", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ on: on }) })
    .then(function(r) { if (!r.ok) throw new Error("HTTP " + r.status); showToast(on ? "🚫 Withheld numbers blocked" : "Withheld numbers allowed"); })
    .catch(function(e) { showToast("❌ Couldn't save: " + e.message); document.getElementById("blk-withheld").checked = !on; });
}
function openContactById(id) {
  if (!id) return;
  var c = selected && selected.data;
  openContactFull({ id: id, name: (c && c.partner_name) || "" });
}
function fmtTime(ts) {
  var d = new Date(ts);
  var now = new Date();
  var sameDay = d.toDateString() === now.toDateString();
  var hh = ("0" + d.getHours()).slice(-2), mm = ("0" + d.getMinutes()).slice(-2);
  return sameDay ? hh + ":" + mm : d.toLocaleDateString(undefined, { day: "numeric", month: "short" }) + " " + hh + ":" + mm;
}

// ── activities: the user's Odoo activities (every type) and Google
// Calendar appointments, in one list grouped by day ──
var activities = [];   // Odoo activities
var calEvents = [];    // Google Calendar events
var actItems = [];     // both, as rendered (rows point into this by index)
var actNotes = [];     // why a source is missing (not connected, Odoo down …)
function loadActivities() {
  var el = document.getElementById("activities-list");
  if (!actItems.length) el.innerHTML = '<div class="empty">Loading…</div>';
  fetch(API + "/activities").then(function(r) { return r.json(); }).then(function(d) {
    if (d.error) { el.innerHTML = '<div class="empty">' + esc(d.error) + '</div>'; return; }
    activities = d.activities || [];
    calEvents = d.events || [];
    actNotes = [d.activitiesError, d.calendarError].filter(Boolean);
    renderActivities();
  }).catch(function() { el.innerHTML = '<div class="empty">Error</div>'; });
}
function ymd(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
function hhmm(d) { return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); }
function actDayLabel(day, today) {
  if (day < today) return "Overdue";
  if (day === today) return "Today";
  var d = new Date(day + "T00:00:00");
  var t = new Date(today + "T00:00:00"); t.setDate(t.getDate() + 1);
  if (ymd(d) === ymd(t)) return "Tomorrow";
  return d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
}
var ACT_ICONS = { phonecall: "📞", meeting: "👥", upload_file: "📎", email: "✉️" };
function renderActivities() {
  var el = document.getElementById("activities-list");
  var today = ymd(new Date());
  var urgent = activities.filter(function(a) { return a.state !== "planned"; }).length;
  var badge = document.getElementById("act-badge");
  badge.textContent = urgent;
  badge.classList.toggle("hidden", !urgent);
  actItems = activities.map(function(a) {
    return { src: "odoo", a: a, day: a.deadline < today ? "0000" : a.deadline, at: a.deadline + "T00:00" };
  }).concat(calEvents.map(function(e) {
    var d = e.allDay ? null : new Date(e.start);
    var day = e.allDay ? e.start : ymd(d);
    if (day < today) day = today;  // started earlier and still running
    return { src: "cal", e: e, day: day, at: e.allDay ? day + "T00:01" : day + "T" + hhmm(d) };
  }));
  actItems.sort(function(x, y) { return x.day < y.day ? -1 : x.day > y.day ? 1 : x.at < y.at ? -1 : x.at > y.at ? 1 : 0; });
  var notes = actNotes.map(function(n) { return '<div class="act-note">' + esc(n) + '</div>'; }).join("");
  if (!actItems.length) { el.innerHTML = notes + '<div class="empty">Nothing planned: no open Odoo activities or upcoming appointments</div>'; return; }
  var html = notes, lastDay = null;
  actItems.forEach(function(it, i) {
    if (it.day !== lastDay) { html += '<div class="day-head">' + esc(it.day === "0000" ? "Overdue" : actDayLabel(it.day, today)) + '</div>'; lastDay = it.day; }
    if (it.src === "odoo") {
      var a = it.a;
      html += '<div class="act-row ' + esc(a.state) + '" data-i="' + i + '"><div class="info">'
        + '<div class="t">' + (ACT_ICONS[a.kind] || "✅") + ' ' + esc(a.summary) + '</div>'
        + '<div class="sub">' + esc(a.record_name) + (a.phone ? ' · ' + esc(a.phone) : '') + '</div>'
        + (a.note ? '<div class="sub">' + esc(a.note) + '</div>' : '')
        + '<div class="due">' + esc(a.type ? a.type + " · " + activityDue(a) : activityDue(a)) + '</div></div>'
        + '<button class="act-done" title="Mark done">✓</button>'
        + '<button class="mini-call"' + (a.phone ? '' : ' disabled') + '>📞</button></div>';
    } else {
      var e = it.e;
      var when = e.allDay ? "All day" : hhmm(new Date(e.start)) + (e.end ? "–" + hhmm(new Date(e.end)) : "");
      html += '<div class="act-row event" data-i="' + i + '"><div class="info">'
        + '<div class="t">📅 ' + esc(e.summary) + '</div>'
        + (e.location ? '<div class="sub">' + esc(e.location) + '</div>' : '')
        + (e.note ? '<div class="sub">' + esc(e.note) + '</div>' : '')
        + '<div class="due">' + esc(when) + ' · Google Calendar</div></div>'
        + (e.meet ? '<a class="act-meet" href="' + esc(e.meet) + '" target="_blank" rel="noopener" title="Join video call">🎥</a>' : '')
        + (e.phone ? '<button class="mini-call">📞</button>' : '') + '</div>';
    }
  });
  el.innerHTML = html;
}
function activityDue(a) {
  if (a.state === "today") return "Today";
  var d = new Date(a.deadline + "T00:00:00");
  var days = Math.round((d - new Date(new Date().toDateString())) / 86400000);
  if (days < 0) return (-days) + "d overdue";
  if (days === 1) return "Tomorrow";
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
}
document.getElementById("activities-list").addEventListener("click", function(e) {
  var row = e.target.closest(".act-row");
  if (!row) return;
  var it = actItems[+row.getAttribute("data-i")];
  if (!it) return;
  if (it.src === "cal") {
    var ev = it.e;
    if (e.target.closest(".act-meet")) return;  // the link opens the call
    if (e.target.closest(".mini-call")) { prepareDial(ev.phone, ev.summary); return; }
    if (ev.link) window.open(ev.link, "_blank", "noopener");
    return;
  }
  var a = it.a;
  if (e.target.closest(".mini-call")) { if (a.phone) prepareDial(a.phone, a.partner ? a.partner.name : a.record_name); return; }
  if (e.target.closest(".act-done")) {
    activities = activities.filter(function(x) { return x.id !== a.id; });
    renderActivities();
    fetch(API + "/activities/" + a.id + "/done", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" })
      .then(function(r) { if (!r.ok) throw new Error(); })
      .catch(function() { loadActivities(); });
    return;
  }
  if (a.partner) openContactFull({ id: a.partner.id, name: a.partner.name });
});
document.addEventListener("DOMContentLoaded", loadActivities);

// ── contacts: All / ★ Favourites / Phone / Odoo / Gmail filters ──
// Odoo comes from the D1 cache (debounced type-ahead); Phone is the Android
// address book (DeviceContacts plugin, app only); Gmail is Google Contacts
// through the worker. Phone and Gmail load once and filter here.
// Favourites keep each source's key: Odoo ids are plain, the others are
// "dev:<id>" / "g:<id>".
var contactsTab = "fav";
var contactTimer = null;
var contactsCache = {};
var deviceContacts = null, deviceContactsError = "";
var googleContacts = null, googleContactsError = "";
function setContactsTab(tab) {
  contactsTab = tab;
  var btns = document.querySelectorAll("#ct-filter button");
  for (var i = 0; i < btns.length; i++) btns[i].classList.toggle("active", btns[i].getAttribute("data-src") === tab);
  loadContacts(document.getElementById("contact-search").value.trim());
}
function contactSource(id) {
  id = String(id);
  return id.indexOf("dev:") === 0 ? "phone" : id.indexOf("g:") === 0 ? "gmail" : "odoo";
}
function nativeContacts() {
  var Cap = window.Capacitor;
  if (!Cap || !Cap.isNativePlatform || !Cap.isNativePlatform()) return null;
  return (Cap.Plugins && Cap.Plugins.DeviceContacts) || null;
}
function loadDeviceContacts() {
  if (deviceContacts) return Promise.resolve(deviceContacts);
  var DC = nativeContacts();
  if (!DC) { deviceContactsError = "Phone contacts are only in the Android app"; return Promise.resolve([]); }
  return DC.list().then(function(r) {
    deviceContacts = ((r && r.contacts) || []).map(function(c) {
      return { id: "dev:" + c.id, name: c.name || c.numbers[0], phone: c.numbers[0] || "", numbers: c.numbers, email: "" };
    });
    deviceContactsError = "";
    return deviceContacts;
  }).catch(function(e) {
    deviceContactsError = e && e.code === "DENIED" ? "Allow Contacts for Call Vault in Android Settings to see phone contacts" : "Couldn't read phone contacts";
    return [];
  });
}
function loadGoogleContacts() {
  if (googleContacts) return Promise.resolve(googleContacts);
  return fetch(API + "/contacts/google").then(function(r) { return r.json(); }).then(function(d) {
    if (d.error) { googleContactsError = d.error; return []; }
    googleContacts = (d.contacts || []).map(function(c) {
      return { id: "g:" + c.id, name: c.name, phone: c.numbers[0] || "", numbers: c.numbers, email: c.email || "" };
    });
    googleContactsError = "";
    return googleContacts;
  }).catch(function() { googleContactsError = "Couldn't load Gmail contacts"; return []; });
}
function loadOdooContacts(q) {
  return fetch(API + "/contacts/cache?q=" + encodeURIComponent(q) + "&limit=" + PV.contactsLimit).then(function(r){return r.json();}).then(function(d){
    var list = d.contacts || [];
    // Keypad digits: add initials matches ("57" → John Smith) from the T9
    // corpus History uses — the server matches word starts and numbers only.
    if (/^[0-9]{2,}$/.test(q) && t9Corpus.length) {
      var seen = {};
      for (var i = 0; i < list.length; i++) seen[list[i].id] = 1;
      for (var j = 0; j < t9Corpus.length && list.length < PV.contactsLimit; j++) {
        var e = t9Corpus[j];
        if (!e.c || seen[e.c.id] || !t9Match(e, q, false)) continue;
        seen[e.c.id] = 1;
        list.push(e.c);
      }
      list.sort(byName);
    }
    return list;
  });
}
function contactMatches(c, q) {
  if (!q) return true;
  var lq = q.toLowerCase();
  if ((c.name || "").toLowerCase().indexOf(lq) >= 0 || (c.email || "").toLowerCase().indexOf(lq) >= 0) return true;
  var dq = q.replace(/[^0-9]/g, "");
  if (!dq) return false;
  // Keypad digits also match names the T9 way (564 → JOHn).
  if (/^[0-9]+$/.test(q) && t9Match(t9Entry(c.name, ""), q, false)) return true;
  var nums = c.numbers || [c.phone, c.mobile];
  for (var i = 0; i < nums.length; i++) if (nums[i] && nums[i].replace(/[^0-9]/g, "").indexOf(dq) >= 0) return true;
  return false;
}
function byName(a, b) { return (a.name || "").localeCompare(b.name || "", undefined, { sensitivity: "base" }); }
var SRC_TAG = { phone: '<span class="src-tag">📱</span>', gmail: '<span class="src-tag">✉️</span>', odoo: '<img class="src-ico src-tag" src="/icons/icon-192.png" alt="">' };
function contactRowHtml(c, showSrc) {
  var src = contactSource(c.id);
  var num = c.mobile || c.phone || "";
  var sel = (activeContact && String(activeContact.id) === String(c.id)) ? " selected" : "";
  var star = '<button class="fav-star' + (isFav(c.id) ? ' on' : '') + '" data-id="' + esc(c.id) + '">★</button>';
  var name = src === "odoo" ? '<span class="cname-text" title="Click to rename">' + esc(c.name) + '</span>' : esc(c.name);
  var more = c.numbers && c.numbers.length > 1 ? ' +' + (c.numbers.length - 1) : '';
  return '<div class="contact-row' + sel + '" data-id="' + esc(c.id) + '" data-key="c-' + esc(c.id) + '">' + star + '<div style="flex:1;min-width:0"><div class="cname">' + name + (c.is_company ? " 🏢" : "") + (showSrc ? SRC_TAG[src] : "") + '<span class="cname-status"></span></div>' + (num ? '<div class="sub">' + esc(num) + more + '</div>' : '') + (c.email ? '<div class="sub">' + esc(c.email) + '</div>' : '') + '</div>' + (num ? '<button class="mini-call" data-num="' + esc(num) + '">📞</button>' : '') + '</div>';
}
var contactsSeq = 0;
function loadContacts(q) {
  var el = document.getElementById("contacts-list");
  var tab = contactsTab, seq = ++contactsSeq;
  var job;
  if (tab === "fav") {
    job = Promise.resolve(favourites.map(function(f) { return { id: f.id, name: f.name || f.num || String(f.id), phone: f.num || "", email: f.email || "" }; }));
  } else if (tab === "phone") {
    el.innerHTML = '<div class="empty">Loading…</div>';
    job = loadDeviceContacts();
  } else if (tab === "gmail") {
    el.innerHTML = '<div class="empty">Loading…</div>';
    job = loadGoogleContacts();
  } else if (tab === "odoo") {
    el.innerHTML = '<div class="empty">Loading…</div>';
    job = loadOdooContacts(q);
  } else {
    el.innerHTML = '<div class="empty">Loading…</div>';
    job = Promise.all([loadOdooContacts(q), deviceContacts ? Promise.resolve(deviceContacts) : (nativeContacts() ? loadDeviceContacts() : Promise.resolve([])), loadGoogleContacts()])
      .then(function(r) { return r[0].concat(r[1], r[2]); });
  }
  job.then(function(list) {
    if (seq !== contactsSeq) return;
    if (tab !== "odoo") list = list.filter(function(c) { return contactMatches(c, q); });
    if (tab === "fav" || tab === "all") list = list.slice().sort(byName);
    contactsCache = {};
    for (var i = 0; i < list.length; i++) contactsCache[list[i].id] = list[i];
    if (!list.length) {
      var msg = tab === "fav" ? (q ? "No matching favourites" : "No favourites yet — tap ★ on a contact")
        : tab === "phone" && deviceContactsError ? deviceContactsError
        : tab === "gmail" && googleContactsError ? googleContactsError
        : "No contacts found";
      el.innerHTML = '<div class="empty">' + esc(msg) + '</div>';
      return;
    }
    el.innerHTML = list.map(function(c) { return contactRowHtml(c, tab === "all" || tab === "fav"); }).join("");
  }).catch(function(){ if (seq === contactsSeq) el.innerHTML = '<div class="empty">Error</div>'; });
}
function onContactSearch() {
  var q = document.getElementById("contact-search").value.trim();
  document.getElementById("ct-clear").classList.toggle("hidden", !document.getElementById("contact-search").value);
  if (contactTimer) clearTimeout(contactTimer);
  contactTimer = setTimeout(function() { loadContacts(q); }, PV.contactsDebounceMs);
}
document.getElementById("contact-search").addEventListener("input", onContactSearch);
// Contacts keypad: closed by default (the list gets the room); the green
// button opens and closes it while Contacts is showing.
var ctKeypadOpen = false;
function updateCtKeypad() {
  document.getElementById("ct-dialpad").classList.toggle("hidden", !ctKeypadOpen || !!currentCall);
}
function ctInsert(c) { var inp = document.getElementById("contact-search"); inp.value += c; onContactSearch(); }
document.getElementById("ct-back").addEventListener("click", function() {
  var inp = document.getElementById("contact-search");
  if (!inp.value) return;
  inp.value = inp.value.slice(0, -1); onContactSearch();
});
document.getElementById("ct-clear").addEventListener("click", function() {
  var inp = document.getElementById("contact-search");
  inp.value = ""; onContactSearch();
});
var ctPressTimer = null, ctLongFired = false;
document.getElementById("ct-dialpad").addEventListener("pointerdown", function(e) {
  var k = e.target.closest(".key"); if (!k) return;
  var d = k.getAttribute("data-d");
  if (d === "0") { ctLongFired = false; ctPressTimer = setTimeout(function() { ctLongFired = true; ctInsert("+"); }, PV.longPressPlusMs); return; }
  ctInsert(d);
});
document.getElementById("ct-dialpad").addEventListener("pointerup", function(e) {
  var k = e.target.closest(".key"); if (!k) return;
  if (k.getAttribute("data-d") === "0") { clearTimeout(ctPressTimer); if (!ctLongFired) ctInsert("0"); }
});
document.getElementById("contacts-list").addEventListener("click", function(e) {
  var fav = e.target.closest(".fav-star");
  if (fav) {
    e.stopPropagation();
    var c = contactsCache[fav.getAttribute("data-id")];
    if (c) {
      toggleFav(c);
      fav.classList.toggle("on", isFav(c.id));
    }
    return;
  }
  var mini = e.target.closest(".mini-call");
  if (mini) { dialOut(mini.getAttribute("data-num")); return; }
  if (e.target.closest(".cname-edit")) return;
  var nameEl = e.target.closest(".cname-text");
  if (nameEl) { startContactRename(nameEl); return; }
  var row = e.target.closest(".contact-row");
  if (!row) return;
  var c = contactsCache[row.getAttribute("data-id")];
  if (!c) return;
  // Only Odoo contacts have a detail screen; the others dial on double-tap.
  if (contactSource(c.id) !== "odoo") {
    rowClick(row.getAttribute("data-key"), "extcontact", c, function() { deselect(); prepareDial(c.phone || "", c.name); });
    return;
  }
  rowClick(row.getAttribute("data-key"), "contact", c, function() { openContactFull(c); });
});

// ── contact rename (click the name; autosaves to Odoo) ─────────
function startContactRename(nameEl) {
  var row = nameEl.closest(".contact-row");
  var c = contactsCache[row.getAttribute("data-id")];
  if (!c) return;
  var status = row.querySelector(".cname-status");
  var inp = document.createElement("input");
  inp.className = "cname-edit";
  inp.value = c.name;
  nameEl.replaceWith(inp);
  inp.focus();
  inp.select();
  var saved = c.name, timer = null, done = false;
  function setStatus(t, err) { status.textContent = t; status.classList.toggle("err", !!err); }
  function save() {
    clearTimeout(timer); timer = null;
    var name = inp.value.trim();
    if (!name || name === saved) return;
    setStatus("Saving…");
    fetch(API + "/contacts/" + c.id, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: name }) })
      .then(function(r) { return r.json().then(function(d) { if (!r.ok) throw new Error(d.error || "failed"); return d; }); })
      .then(function() {
        saved = name;
        c.name = name;
        for (var i = 0; i < favourites.length; i++) if (String(favourites[i].id) === String(c.id)) { favourites[i].name = name; persistFavourites(); }
        if (activeContact && activeContact.id === c.id) activeContact.name = name;
        setStatus("Saved");
        setTimeout(function() { if (status.textContent === "Saved") setStatus(""); }, 2000);
      })
      .catch(function() { setStatus("Not saved", true); });
  }
  function finish(revert) {
    if (done) return;
    done = true;
    if (revert) { clearTimeout(timer); inp.value = saved; } else save();
    var span = document.createElement("span");
    span.className = "cname-text";
    span.title = "Click to rename";
    span.textContent = inp.value.trim() || saved;
    inp.replaceWith(span);
  }
  inp.addEventListener("input", function() {
    setStatus("");
    clearTimeout(timer);
    timer = setTimeout(save, PV.contactRenameAutosaveMs);
  });
  inp.addEventListener("keydown", function(e) {
    if (e.key === "Enter") { e.preventDefault(); finish(false); }
    else if (e.key === "Escape") { e.preventDefault(); finish(true); }
  });
  inp.addEventListener("blur", function() { finish(false); });
}

// ── contact selection + messages ───────────────────────────────
var activeContact = null;
function prepareDial(num, name) {
  dialKeypadOpen = true;
  switchView("dial");
  setPickedNumber(num, name);
}
function openMessages() { switchView("messages"); }

// ── selection (click = select, double-click = open) ─────────────
var selected = null;
var clickTimer = null, pendingKey = null;
var callsCache = {};
var messagesCache = {};
var NL = String.fromCharCode(10);

function rowClick(key, type, data, openFn) {
  if (clickTimer && pendingKey === key) {
    clearTimeout(clickTimer); clickTimer = null; pendingKey = null;
    openFn();
    return;
  }
  selectItem(type, data, key);
  pendingKey = key;
  if (clickTimer) clearTimeout(clickTimer);
  clickTimer = setTimeout(function() { clickTimer = null; pendingKey = null; }, PV.doubleTapMs);
}
function selectItem(type, data, key) {
  if (histBulk) endHistBulk();
  selected = { type: type, data: data };
  var rows = document.querySelectorAll(".hist-row.selected,.contact-row.selected,.msg-row.selected");
  for (var i = 0; i < rows.length; i++) rows[i].classList.remove("selected");
  var el = document.querySelector('[data-key="' + key + '"]');
  if (el) el.classList.add("selected");
  if (type === "contact") activeContact = { id: data.id, name: data.name, email: data.email || "", phone: data.phone || data.mobile || "" };
  if (type === "call") activeContact = data.partner_id ? { id: data.partner_id, name: data.partner_name || "", email: data.partner_email || "", phone: data.phone_number || "" } : null;
  renderActionBar();
}
function deselect() {
  selected = null;
  var rows = document.querySelectorAll(".hist-row.selected,.contact-row.selected,.msg-row.selected");
  for (var i = 0; i < rows.length; i++) rows[i].classList.remove("selected");
  document.getElementById("action-bar").classList.add("hidden");
  updateHistToolbar();
}
function renderActionBar() {
  var bar = document.getElementById("action-bar");
  updateHistToolbar();
  if (selected && selected.type === "call") { bar.classList.add("hidden"); bar.innerHTML = ""; return; }
  if (!selected) { bar.classList.add("hidden"); bar.innerHTML = ""; return; }
  var h = "";
  if (selected.type === "contact") {
    var c = selected.data;
    var num = c.phone || c.mobile || "";
    h = (num ? '<button class="green" onclick="dialSelected()">📞 Call</button>' : '') + '<button onclick="openMessages()">✉️ Emails</button>' + '<button class="primary" onclick="openContactFull()">👤 Open</button>';
  } else if (selected.type === "extcontact") {
    h = selected.data.phone ? '<button class="green" onclick="dialSelected()">📞 Call</button>' : '';
  } else if (selected.type === "message") {
    h = '<button onclick="replyMessage()">↩ Reply</button>' + '<button class="primary" onclick="openMessageFull()">📖 Open</button>';
  } else if (selected.type === "call") {
    var n = selected.data.phone_number;
    h = (n && /^[+0-9*#]/.test(n) ? '<button class="green" onclick="dialBackSelected()">📞 Call back</button>' : '') + '<button class="primary" onclick="openCallDetailView()">📖 Open</button>';
  }
  h += '<button class="x" onclick="deselect()">✕</button>';
  bar.innerHTML = h;
  bar.classList.remove("hidden");
}
function dialSelected() { var c = selected && selected.data; if (c) dialOut(c.phone || c.mobile || ""); }
function dialBackSelected() { var c = selected && selected.data; if (c && c.phone_number) dialOut(c.phone_number); }

// ── detail views (full-screen) ─────────────────────────────────
function openDetail() { document.getElementById("detail-modal").classList.remove("hidden"); }
function closeDetail() { document.getElementById("detail-modal").classList.add("hidden"); }
function setDetail(title, bodyHtml, footHtml) {
  document.getElementById("detail-title").textContent = title;
  document.getElementById("detail-body").innerHTML = bodyHtml;
  document.getElementById("detail-foot").innerHTML = footHtml || "";
  openDetail();
}
// ── contact detail: in-screen view (Details / Sales / Emails / Calls) ──
var ctContact = null, ctReturnView = "contacts", ctData = null, ctLoaded = {};
var ctNameTimer = null;
function currentViewName() {
  var v = document.querySelector(".view:not(.hidden)");
  return v ? v.id.replace("view-", "") : "contacts";
}
function openContactFull(c) {
  c = c || (selected && selected.data);
  if (!c) return;
  var id = c.id || c.partner_id;
  if (!id) return;
  var from = currentViewName();
  if (from !== "contact-detail") ctReturnView = from;
  ctContact = { id: id, name: c.name || c.partner_name || "", phone: c.phone || "", mobile: c.mobile || "", email: c.email || "" };
  ctData = null; ctLoaded = {};
  deselect();
  renderContactHead();
  document.getElementById("ct-pane-details").innerHTML = '<div class="empty">Loading…</div>';
  switchView("contact-detail");
  switchContactTab("details");
  // Cached details first (instant), then Odoo's address + totals on top.
  fetch(API + "/contacts/" + id + "?cached=1").then(function(r) { return r.json(); }).then(function(d) {
    if (!ctContact || ctContact.id !== id || ctData || !d || !d.contact) return;
    applyContactData(d);
  }).catch(function() {});
  fetch(API + "/contacts/" + id).then(function(r) { return r.json(); }).then(function(d) {
    if (!ctContact || ctContact.id !== id) return;
    if (!d || !d.contact) { if (!ctData) document.getElementById("ct-pane-details").innerHTML = '<div class="empty">Contact not found</div>'; else { ctData.totals = {}; renderContactTotals(); renderContactInfo(); } return; }
    applyContactData(d);
  }).catch(function() {
    if (!ctData) document.getElementById("ct-pane-details").innerHTML = '<div class="empty">Error loading contact</div>';
    else { ctData.totals = {}; renderContactTotals(); renderContactInfo(); }
  });
}
function applyContactData(d) {
  var first = !ctData;
  ctData = d;
  var k = d.contact;
  ctContact.phone = k.phone || ""; ctContact.mobile = k.mobile || ""; ctContact.email = k.email || "";
  // Leave the name alone once the box is showing — the user may be typing.
  if (first) ctContact.name = k.name || ctContact.name;
  renderContactHead();
  if (first) renderContactDetails();
  renderContactTotals();
  renderContactInfo();
  if (ctLoaded.calls) renderContactCalls();
}
function closeContactView() {
  flushContactName();
  ctContact = null;
  switchView(ctReturnView || "contacts");
}
function dialContactView() { if (ctContact) dialOut(ctContact.phone || ctContact.mobile || ""); }
function renderContactHead() {
  var num = ctContact.phone || ctContact.mobile || "";
  document.getElementById("ct-name").textContent = ctContact.name || "Contact";
  document.getElementById("ct-sub").textContent = [num, ctContact.email].filter(Boolean).join(" · ");
  document.getElementById("ct-dial-btn").classList.toggle("hidden", !num);
}
function switchContactTab(tab) {
  var tabs = document.querySelectorAll("#view-contact-detail .cp-tab");
  for (var i = 0; i < tabs.length; i++) tabs[i].classList.toggle("active", tabs[i].getAttribute("data-tab") === tab);
  var panes = document.querySelectorAll("#view-contact-detail .cp-pane");
  for (var j = 0; j < panes.length; j++) panes[j].classList.toggle("hidden", panes[j].id !== "ct-pane-" + tab);
  if (!ctContact || ctLoaded[tab]) return;
  ctLoaded[tab] = true;
  if (tab === "sales") loadContactSales();
  if (tab === "messages") loadContactMessages();
  if (tab === "calls") renderContactCalls();
}
function renderContactDetails() {
  document.getElementById("ct-pane-details").innerHTML = '<div class="ct-label"><span>Name</span><span class="jot-status" id="ct-name-status"></span></div>'
    + '<input class="ct-name-edit" id="ct-name-input" type="text" autocomplete="off" value="' + esc(ctContact.name) + '">'
    + '<div class="ct-totals" id="ct-totals"></div><div id="ct-info"></div>';
  document.getElementById("ct-name-input").addEventListener("input", function() {
    setContactNameStatus("", false);
    if (ctNameTimer) clearTimeout(ctNameTimer);
    ctNameTimer = setTimeout(saveContactName, PV.contactRenameAutosaveMs);
  });
  document.getElementById("ct-name-input").addEventListener("blur", flushContactName);
}
// totals === null means the Odoo lookup is still on its way.
function renderContactTotals() {
  var el = document.getElementById("ct-totals");
  if (!el || !ctData) return;
  var t = ctData.totals, wait = t === null;
  t = t || {};
  function money(v) { return wait ? "…" : (v == null ? "—" : esc(fmtMoney(v))); }
  el.innerHTML = '<div class="ct-total"><div class="k">Total Sales Orders</div><div class="v">' + money(t.sales_total) + '</div>'
    + (t.sales_count != null ? '<div class="n">' + t.sales_count + ' order' + (t.sales_count === 1 ? "" : "s") + '</div>' : '') + '</div>'
    + '<div class="ct-total"><div class="k">Invoiced</div><div class="v">' + money(t.invoiced_total) + '</div></div>';
}
function renderContactInfo() {
  var el = document.getElementById("ct-info");
  if (!el || !ctData) return;
  var k = ctData.contact;
  var cityLine = [k.city, k.state, k.zip].filter(Boolean).join(", ");
  var addr = [k.street, k.street2, cityLine, k.country].filter(Boolean).join(NL);
  var rows = '<div class="detail-row"><span class="k">Address</span><span class="v ct-addr">' + (addr ? esc(addr) : (ctData.totals === null ? "…" : "—")) + '</span></div>';
  var fields = [["Phone", k.phone], ["Mobile", k.mobile], ["Email", k.email], ["Website", k.website], ["VAT", k.vat], ["Role", k["function"]]];
  for (var i = 0; i < fields.length; i++) {
    if (fields[i][1]) rows += '<div class="detail-row"><span class="k">' + fields[i][0] + '</span><span class="v">' + esc(fields[i][1]) + '</span></div>';
  }
  el.innerHTML = rows;
}
function flushContactName() {
  if (!ctNameTimer) return;
  clearTimeout(ctNameTimer);
  saveContactName();
}
function setContactNameStatus(text, err) {
  var st = document.getElementById("ct-name-status");
  if (!st) return;
  st.textContent = text;
  st.style.color = err ? "#f87171" : "";
}
function saveContactName() {
  ctNameTimer = null;
  var inp = document.getElementById("ct-name-input");
  if (!inp || !ctContact) return;
  var id = ctContact.id, name = inp.value.trim();
  if (!name || name === ctContact.name) return;
  setContactNameStatus("Saving…", false);
  fetch(API + "/contacts/" + id, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: name }) })
    .then(function(r) { return r.json(); }).then(function(d) {
      if (!d.ok) { setContactNameStatus("Save failed", true); return; }
      if (contactsCache[id]) contactsCache[id].name = name;
      if (activeContact && activeContact.id === id) activeContact.name = name;
      if (ctContact && ctContact.id === id) { ctContact.name = name; renderContactHead(); setContactNameStatus("Saved ✓", false); }
    }).catch(function() { setContactNameStatus("Save failed", true); });
}
function loadContactSales() {
  var el = document.getElementById("ct-pane-sales"), id = ctContact.id;
  el.innerHTML = '<div class="empty">Loading…</div>';
  fetch(API + "/quotations?contact=" + encodeURIComponent(id) + "&limit=" + PV.contactOrdersLimit).then(function(r) { return r.json(); }).then(function(d) {
    if (!ctContact || ctContact.id !== id) return;
    if (d.error) { el.innerHTML = '<div class="empty">' + esc(d.error) + '</div>'; return; }
    var list = d.quotations || [];
    if (!list.length) { el.innerHTML = '<div class="empty">No sales orders found</div>'; return; }
    el.innerHTML = list.map(function(o) {
      var when = o.date_order ? new Date(o.date_order.replace(" ", "T") + "Z").toLocaleDateString() : "";
      return '<div class="cp-quote-row"><div>'
        + '<div class="n">' + esc(o.name) + (when ? ' <span class="dt">' + esc(when) + '</span>' : '') + '</div>'
        + (o.state ? '<div class="st">' + esc(orderStateLabel(o.state)) + '</div>' : '')
        + '</div><span class="amt">' + esc(fmtMoney(o.amount_total || 0)) + '</span></div>';
    }).join("");
  }).catch(function() { el.innerHTML = '<div class="empty">Error loading sales orders</div>'; });
}
function orderStateLabel(st) {
  return { draft: "Quotation", sent: "Quotation sent", sale: "Sales order", done: "Locked", cancel: "Cancelled" }[st] || st;
}
// Gmail mail, plus Odoo mail that is an email (sent or received). Odoo's chatter
// notes and stage notifications are not emails and stay out.
function isEmailMsg(m) {
  return m.source === "gmail" || m.message_type === "email" || m.message_type === "email_outgoing";
}
function loadContactMessages() {
  var el = document.getElementById("ct-pane-messages"), id = ctContact.id;
  el.innerHTML = '<div class="empty">Loading…</div>';
  fetch(API + "/messages?contact=" + encodeURIComponent(id) + "&limit=" + PV.contactMessagesLimit).then(function(r) { return r.json(); }).then(function(d) {
    if (!ctContact || ctContact.id !== id) return;
    var msgs = (d.messages || []).filter(isEmailMsg);
    if (!msgs.length) { el.innerHTML = '<div class="empty">No emails found</div>'; return; }
    el.innerHTML = msgs.map(function(m) { return renderMessageRow(m); }).join("");
  }).catch(function() { el.innerHTML = '<div class="empty">Error loading emails</div>'; });
}
document.getElementById("ct-pane-messages").addEventListener("click", function(e) {
  var row = e.target.closest(".msg-row");
  if (!row) return;
  var m = messagesCache[row.getAttribute("data-key")];
  if (m) openMessageFull(m);
});
function renderContactCalls() {
  var el = document.getElementById("ct-pane-calls");
  if (!ctData) { el.innerHTML = '<div class="empty">Loading…</div>'; return; }
  var calls = ctData.calls || [];
  el.innerHTML = calls.length ? renderHistory(calls) : '<div class="empty">No calls yet</div>';
}
document.getElementById("ct-pane-calls").addEventListener("click", function(e) {
  var row = e.target.closest(".hist-row");
  if (!row) return;
  var c = callsCache[row.getAttribute("data-key")];
  if (!c || e.target.closest(".hist-player")) return;
  if (histIconTap(e, row, c)) return;
  selectItem("call", c, row.getAttribute("data-key"));
  openCallDetailView(c);
});
// ── call detail: in-screen view (Details / Notes / Jot) ────────
// A drill-down from History, not a dialog — replaces the whole screen like
// any other view (see switchView), with a back arrow to return.
var cdReturnView = "dial";
var cdCall = null, cdTranscriptLoaded = false, cdHighlight = "";
var cdOpenCallId = null, cdLoadedNotes = {}, cdJotData = null, activeCdTab = "details";
// Whether the open call's notes came with an AI summary. The server puts a
// summary back on any save that lacks it (it may have landed after the
// editor loaded), unless the editor had it, i.e. the user deleted it.
var cdSeenSummary = false;
var cdJot = null;


// opts.tab picks the starting tab; opts.highlight marks a transcript line.
function openCallDetailView(c, opts) {
  c = c || (selected && selected.data);
  if (!c) return;
  opts = opts || {};
  destroyCallDetailEditors();
  cdCall = c; cdTranscriptLoaded = false; cdHighlight = opts.highlight || "";
  cdReturnView = currentViewName() === "contact-detail" ? "contact-detail" : "dial";
  var name = (c.partner_name || "").trim();
  var num = c.phone_number || c.did || "";
  document.getElementById("cd-caller-name").textContent = name || num || "Unknown";
  document.getElementById("cd-caller-sub").textContent = name ? num : "";
  document.getElementById("cd-callback-btn").classList.toggle("hidden", !(num && /^[+0-9*#]/.test(num)));
  renderCallDetailsPane(c);
  switchView("call-detail");
  switchCallDetailTab(opts.tab || "notes");
  loadCallDetailNotes(c.call_id || null);
}

function renderCallDetailsPane(c) {
  var dur = c.duration > 0 ? fmtDur(c.duration) : "—";
  var when = c.start_date ? new Date(c.start_date).toLocaleString() : "—";
  var rows = '<div class="detail-row"><span class="k">Number</span><span class="v">' + esc(c.phone_number || c.did || "unknown") + '</span></div>'
    + '<div class="detail-row"><span class="k">Direction</span><span class="v">' + esc(c.direction || "incoming") + '</span></div>'
    + '<div class="detail-row"><span class="k">State</span><span class="v">' + esc(c.state || "") + '</span></div>'
    + '<div class="detail-row"><span class="k">When</span><span class="v">' + esc(when) + '</span></div>'
    + '<div class="detail-row"><span class="k">Duration</span><span class="v">' + esc(dur) + '</span></div>'
    + (c.partner_name ? '<div class="detail-row"><span class="k">Contact</span><span class="v">' + esc(c.partner_name) + '</span></div>' : '')
    + (c.call_id ? '<div class="switch-row" style="margin-top:10px"><span style="font-size:14px">⭐ Important<span class="set-note" style="display:block">Never deleted by retention, here or in Odoo. Shows in Odoo with the call.</span></span>'
      + '<label class="switch"><input type="checkbox" id="cd-important"' + (c.important ? ' checked' : '') + '><span class="track"></span></label></div>' : '');
  document.getElementById("cd-pane-details").innerHTML = rows;
  var impEl = document.getElementById("cd-important");
  if (impEl) impEl.addEventListener("change", function() { setCallImportant(c, this.checked, this); });
}

function closeCallDetailView() {
  destroyCallDetailEditors();
  switchView(cdReturnView);
}

function switchCallDetailTab(tab) {
  activeCdTab = tab;
  var tabs = document.querySelectorAll("#view-call-detail .cp-tab");
  for (var i = 0; i < tabs.length; i++) tabs[i].classList.toggle("active", tabs[i].getAttribute("data-tab") === tab);
  var panes = document.querySelectorAll("#view-call-detail .cp-pane");
  for (var j = 0; j < panes.length; j++) panes[j].classList.toggle("hidden", panes[j].id !== "cd-pane-" + tab);
  if (tab === "notes") applyNoteMode("cd");
  updateBottomMenuHide();
  if (tab === "transcript" && !cdTranscriptLoaded && cdCall) {
    cdTranscriptLoaded = true;
    fillRecordingPlayer(document.getElementById("cd-pane-transcript"), cdCall, false, cdHighlight);
  }
}

function loadCallDetailNotes(callId) {
  cdOpenCallId = callId;
  cdLoadedNotes = {}; cdJotData = null; cdSeenSummary = false;
  document.getElementById("cd-notes-host").innerHTML = '<div class="empty">Loading…</div>';
  if (!callId) { renderCallDetailNotesPane(); return; }
  fetch(API + "/call-notes?call_id=" + encodeURIComponent(callId)).then(function(r) { return r.json(); }).then(function(d) {
    cdLoadedNotes = (d && d.notes) || {};
    cdSeenSummary = String(cdLoadedNotes.notes_html || "").indexOf("Call summary (AI)") >= 0;
    cdJotData = safeParseJson(cdLoadedNotes.jot_json);
    renderCallDetailNotesPane();
    // If the Jot tab was already opened/mounted before this fetch resolved
    // (fast tap right after opening the call), backfill it now instead of
    // leaving — or letting a later Save persist — a blank scene.
    noteCaret["cd-notes"] = false; noteHist["cd-notes"] = [];
  }).catch(function() { renderCallDetailNotesPane(); });
}

function renderCallDetailNotesPane() {
  var pane = document.getElementById("cd-notes-host");
  if (!pane) return; // navigated away before the fetch resolved
  pane.innerHTML = '<textarea id="cd-notes"></textarea>';
  document.getElementById("cd-notes").addEventListener("input", function() { scheduleCallDetailSave(); });
  loadTinyMce().then(function() { initCallDetailNotesEditor(cdLoadedNotes.notes_html || ""); })
    .catch(function() {
      var ta = document.getElementById("cd-notes");
      if (ta) { ta.value = stripHtml(cdLoadedNotes.notes_html || ""); ta.setAttribute("data-plain", "1"); }
    });
}

function initCallDetailNotesEditor(html) {
  var target = document.getElementById("cd-notes");
  if (!target) return;
  tinymce.init({
    target: target,
    menubar: false,
    statusbar: false,
    plugins: "lists link table code fullscreen autolink",
    toolbar: "undo redo | blocks | bold italic underline | forecolor backcolor | bullist numlist | link table | blockquote | removeformat | code fullscreen",
    height: 320,
    branding: false,
    skin: "oxide-dark",
    content_css: "dark",
    setup: function(editor) {
      editor.on("init", function() { editor.setContent(cdLoadedNotes.notes_html || html || ""); });
      editor.on("input change undo redo", scheduleCallDetailSave);
      watchNoteEditor(editor);
    }
  });
}

function initCallDetailJot() {
  var host = document.getElementById("cd-jot-canvas");
  if (!host) return;
  cdJot = createHwPad(host, {
    onText: function(text) { NB.cd.add(text); },
    status: function(m) { setNbStatus("cd", m); },
    key: function(k) { noteKey("cd", k); }
  });
  mountJotToolbar("cd", host);
}

function destroyCallDetailEditors() {
  flushCallDetailSave();
  var tp = document.getElementById("cd-pane-transcript");
  stopRecordingPlayer(tp);
  tp.innerHTML = "";
  try { if (typeof tinymce !== "undefined" && tinymce.get("cd-notes")) tinymce.get("cd-notes").remove(); } catch (e) {}
  try { if (cdJot) cdJot.destroy(); } catch (e) {}
  cdJot = null;
  var tb = document.querySelector('.nb-bar[data-nb="cd"] .jt-toolbar');
  if (tb) tb.remove();
}

function stripHtml(h) { return String(h || "").replace(/<[^>]*>/g, " ").replace(/ +/g, " ").trim(); }
function safeParseJson(s) { if (!s) return null; try { return JSON.parse(s); } catch (e) { return null; } }

function setCallDetailSaveStatus(msg) {
  var el = document.getElementById("cd-save-status");
  if (el) el.textContent = msg;
}
// Autosave: same debounced pattern as the live in-call panel (see
// scheduleCallSave) — no separate save action for the user to press.
var cdSaveTimer = null;
function scheduleCallDetailSave() {
  if (!cdOpenCallId) return;
  setCallDetailSaveStatus("Saving…");
  clearTimeout(cdSaveTimer);
  cdSaveTimer = setTimeout(saveCallDetailEdits, PV.notesAutosaveMs);
}
function flushCallDetailSave() {
  if (!cdSaveTimer) return;
  clearTimeout(cdSaveTimer);
  cdSaveTimer = null;
  saveCallDetailEdits();
}
function saveCallDetailEdits() {
  clearTimeout(cdSaveTimer);
  cdSaveTimer = null;
  if (!cdOpenCallId) return;
  var ed = (typeof tinymce !== "undefined" && tinymce.get("cd-notes")) ? tinymce.get("cd-notes") : null;
  var ta = document.getElementById("cd-notes");
  // Until the editor is up, the stored html is the truth (the bare textarea
  // only holds notes when TinyMCE failed to load).
  var notesHtml = (ed && ed.initialized) ? ed.getContent() : (ta && ta.getAttribute("data-plain") ? ta.value : (cdLoadedNotes.notes_html || ""));

  // Drawings saved by the old Jot page stay as they were.
  postCallDetailSave(notesHtml, cdLoadedNotes.jot_svg || "", cdLoadedNotes.jot_json || "");
}

function postCallDetailSave(notesHtml, jotSvg, jotJson) {
  var callId = cdOpenCallId;
  fetch(API + "/call-notes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ call_id: callId, notes_html: notesHtml, jot_svg: jotSvg, jot_json: jotJson, seen_summary: cdSeenSummary })
  }).then(function(r) { return r.json(); }).then(function(d) {
    if (d.ok) {
      if (cdOpenCallId === callId) cdLoadedNotes = { notes_html: notesHtml, jot_svg: jotSvg, jot_json: jotJson };
      markCallNotes(callId, !!(notesHtml || jotSvg));
      setCallDetailSaveStatus("Saved ✓");
    } else {
      setCallDetailSaveStatus("Save failed");
    }
  }).catch(function() { setCallDetailSaveStatus("Save failed"); });
}
function openMessageFull(m) {
  m = m || (selected && selected.data);
  if (!m) return;
  if (m.source === "gmail" && !m._full) { fetchMessageFull(m); return; }
  renderMessageFull(m);
}
function fetchMessageFull(m) {
  var key = (m.id != null) ? ("id=" + encodeURIComponent(m.id)) : ("gmail_id=" + encodeURIComponent(m.gmail_id));
  fetch(API + "/message?" + key).then(function(r){ return r.json(); }).then(function(d){
    if (d.message) { m.body = d.message.body; m.body_html = d.message.body_html || ""; m.email_from = m.email_from || d.message.email_from; m.subject = m.subject || d.message.subject; m._full = true; }
    renderMessageFull(m);
  }).catch(function(){ renderMessageFull(m); });
}
// HTML emails render in a sandboxed iframe (no scripts, no access to this
// page), so their own styles and markup can't leak out; others as text.
function renderMessageFull(m) {
  var body = m.body_html ? "" : String(m.body || "").replace(/<[^>]*>/g, " ");
  var rows = '<div class="detail-row"><span class="k">From</span><span class="v">' + esc(m.email_from || "—") + '</span></div>'
    + '<div class="detail-row"><span class="k">Subject</span><span class="v">' + esc(m.subject || "(no subject)") + '</span></div>'
    + '<div class="detail-row"><span class="k">When</span><span class="v">' + esc(m.date ? new Date(m.date).toLocaleString() : "—") + '</span></div>'
    + (m.body_html ? '<iframe class="msg-html" sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox" referrerpolicy="no-referrer"></iframe>' : '<div class="msg-body">' + esc(body) + '</div>');
  var foot = '<button onclick="replyMessage()">↩ Reply</button><button onclick="forwardMessage()">↪ Forward</button><button class="primary" onclick="newMessage()">✉️ New</button>';
  setDetail("✉️ " + (m.subject || "Message"), rows, foot);
  var frame = document.querySelector("#detail-body .msg-html");
  if (frame) {
    // Links open in a new tab; light background since most emails assume one.
    frame.srcdoc = '<base target="_blank"><style>body{margin:12px;font-family:sans-serif;background:#fff;color:#111;word-break:break-word}img{max-width:100%;height:auto}</style>' + m.body_html;
    frame.onload = function() { try { frame.style.height = (frame.contentDocument.documentElement.scrollHeight + 4) + "px"; } catch (e) {} };
  }
}
function extractEmail(s) {
  var m = String(s || "").match(/[A-Za-z0-9_.+-]+@[A-Za-z0-9_.-]+[.][A-Za-z]+/);
  return m ? m[0] : "";
}
function replyMessage() {
  var m = selected && selected.data;
  if (!m) return;
  var to = extractEmail(m.email_from) || (activeContact && activeContact.email) || "";
  var subject = (m.subject || "").replace(/^Re:[ ]*/i, "");
  var intro = (m.date ? "On " + new Date(m.date).toLocaleString() + ", " : "") + (m.email_from || "") + " wrote:";
  openCompose(to, "Re: " + subject, quotedOriginal(m, intro));
  composeOriginal = quoteText(m);
  closeDetail();
}
function forwardMessage() {
  var m = selected && selected.data;
  if (!m) return;
  var subject = (m.subject || "").replace(/^Fwd:[ ]*/i, "");
  var intro = "Forwarded message from " + (m.email_from || "") + (m.date ? ", " + new Date(m.date).toLocaleString() : "") + ":";
  openCompose("", "Fwd: " + subject, quotedOriginal(m, intro));
  composeOriginal = quoteText(m);
  closeDetail();
}
// The composer is a rich editor (and the worker sends HTML as HTML), so the
// original goes in as a blockquote with its line breaks kept, inside a
// div.vb-quote under the draft, which the AI help leaves alone.
var composeOriginal = "";
function quoteText(m) {
  return String(m.body || "").replace(/<[^>]*>/g, " ").replace(/[ ]+/g, " ").trim();
}
function quotedOriginal(m, intro) {
  return '<p></p><p></p><div class="vb-quote"><p>' + esc(intro) + '</p><blockquote>' + esc(quoteText(m)).split(NL).join("<br>") + '</blockquote></div>';
}
function newMessage() {
  var to = (activeContact && activeContact.email) || "";
  if (!to && selected && selected.type === "message") to = extractEmail(selected.data.email_from);
  openCompose(to, "", "");
  closeDetail();
}
function openCompose(to, subject, body) {
  composeOriginal = "";
  aiStatus(AI_HINT);
  document.getElementById("comp-to").value = to || "";
  document.getElementById("comp-subject").value = subject || "";
  document.getElementById("comp-body").value = body || "";
  document.getElementById("compose-title").textContent = "✉️ " + (subject && subject.indexOf("Re:") === 0 ? "Reply" : subject && subject.indexOf("Fwd:") === 0 ? "Forward" : "New Message");
  document.getElementById("compose-modal").classList.remove("hidden");
  loadTinyMce().then(initComposeEditor).catch(function() {});
}
function closeCompose() { document.getElementById("compose-modal").classList.add("hidden"); }

// ── AI writing help in compose (src/aiemail.ts) ───────────────
// Ctrl+1 or ✨ AI sends the draft (without the quoted original) to the
// worker; lines starting with !! are instructions to the AI and are left out
// of what comes back. The answer replaces the draft above the quote as one
// undo step, so Ctrl+Z brings the draft back; more !! lines refine it.
var AI_HINT = "Start a line with <b>!!</b> to tell the AI what you want, then press <b>Ctrl+1</b> (or ✨ AI). Repeat to refine.";
var aiBusy = false;
function aiStatus(html, cls) {
  var el = document.getElementById("comp-ai-status");
  el.innerHTML = html;
  el.className = "comp-ai-bar" + (cls ? " " + cls : "");
}
// HTML → text with a line break after each block.
var TEXT_BLOCKS = ["P", "DIV", "LI", "H1", "H2", "H3", "H4", "H5", "H6", "BLOCKQUOTE", "TR", "TABLE", "UL", "OL"];
function nodeText(root) {
  var out = [];
  (function walk(n) {
    for (var c = n.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 3) out.push(c.nodeValue);
      else if (c.nodeType === 1) {
        if (c.tagName === "BR") { out.push(NL); continue; }
        if (c.tagName === "STYLE" || c.tagName === "SCRIPT" || c.tagName === "HEAD") continue;
        walk(c);
        if (TEXT_BLOCKS.indexOf(c.tagName) >= 0) out.push(NL);
        else if (c.tagName === "TD" || c.tagName === "TH") out.push("  ");
      }
    }
  })(root);
  var lines = out.join("").split(NL).map(function(l) { return l.trim(); });
  var kept = [];
  for (var i = 0; i < lines.length; i++) if (lines[i] || (kept.length && kept[kept.length - 1])) kept.push(lines[i]);
  return kept.join(NL).trim();
}
function aiAssist() {
  if (aiBusy || document.getElementById("compose-modal").classList.contains("hidden")) return;
  var ed = (typeof tinymce !== "undefined") ? tinymce.get("comp-body") : null;
  var holder = document.createElement("div");
  holder.innerHTML = ed ? ed.getContent() : esc(document.getElementById("comp-body").value).split(NL).join("<br>");
  var quote = holder.querySelector(".vb-quote");
  var quoteHtml = quote ? quote.outerHTML : "";
  if (quote) quote.remove();
  var draft = nodeText(holder);
  if (!draft) { aiStatus("Write a draft, or a line starting with <b>!!</b> saying what you want, first.", "err"); return; }
  aiBusy = true;
  document.getElementById("comp-ai").disabled = true;
  aiStatus("✨ Writing with the AI… (about 20 seconds)", "busy");
  fetch(API + "/ai/email", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ draft: draft, subject: document.getElementById("comp-subject").value, to: document.getElementById("comp-to").value, original: composeOriginal })
  }).then(function(r) { return r.json(); }).then(function(d) {
    if (!d.html) { aiStatus(esc(d.error || "The AI didn't answer."), "err"); return; }
    if (ed) {
      ed.undoManager.transact(function() { ed.setContent(d.html + quoteHtml); });
      ed.focus();
    } else {
      document.getElementById("comp-body").value = d.text;
    }
    aiStatus("✨ Done. Ctrl+Z undoes it; add more <b>!!</b> lines and press <b>Ctrl+1</b> again to refine.");
  }).catch(function(e) {
    aiStatus("AI request failed: " + esc(e.message || String(e)), "err");
  }).then(function() {
    aiBusy = false;
    document.getElementById("comp-ai").disabled = false;
  });
}
// Ctrl+1 anywhere in the compose window (To and Subject too).
document.addEventListener("keydown", function(e) {
  if (e.ctrlKey && e.key === "1" && !document.getElementById("compose-modal").classList.contains("hidden")) { e.preventDefault(); aiAssist(); }
});
function sendCompose() {
  var to = document.getElementById("comp-to").value.trim();
  var subject = document.getElementById("comp-subject").value.trim();
  var body = (typeof tinymce !== "undefined" && tinymce.get("comp-body")) ? tinymce.get("comp-body").getContent() : document.getElementById("comp-body").value;
  if (!to) { alert("Recipient (To) is required"); return; }
  var m = (selected && selected.type === "message") ? selected.data : null;
  var payload = { to: to, subject: subject, body: body };
  if (m && m.source === "gmail" && m.gmail_id) payload.replyToGmailId = m.gmail_id;
  var btn = document.getElementById("comp-send");
  if (btn) { btn.textContent = "Sending…"; btn.disabled = true; }
  fetch(API + "/send-message", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
    .then(function(r){ return r.json(); }).then(function(d){
      if (btn) { btn.textContent = "Send"; btn.disabled = false; }
      if (d.ok) { closeCompose(); if (activeContact) loadMessages(); }
      else alert("Send failed: " + (d.error || "unknown"));
    }).catch(function(e){ if (btn) { btn.textContent = "Send"; btn.disabled = false; } alert("Send failed: " + e.message); });
}
function loadMessages() {
  var el = document.getElementById("messages-list");
  if (!activeContact && selected && selected.type === "call") {
    document.getElementById("msg-title").textContent = "✉️ Emails";
    el.innerHTML = '<div class="empty">This call isn’t linked to a contact</div>';
    return;
  }
  if (!activeContact) {
    document.getElementById("msg-title").textContent = "📥 Contacts & Mail Vault (" + PV.recentMessagesDays + " days)";
    el.innerHTML = '<div class="empty">Downloading recent emails…</div>';
    messagesCache = {};
    fetch(API + "/messages/recent?days=" + PV.recentMessagesDays + "&limit=" + PV.recentMessagesLimit).then(function(r){return r.json();}).then(function(d){
      var msgs = d.messages || [];
      if (!msgs.length) { el.innerHTML = '<div class="empty">No emails from contacts or Mail Vault in the last ' + PV.recentMessagesDays + ' days</div>'; return; }
      el.innerHTML = msgs.map(function(m) { return renderMessageRow(m); }).join("");
    }).catch(function(){ el.innerHTML = '<div class="empty">Error loading emails</div>'; });
    return;
  }
  document.getElementById("msg-title").textContent = "✉️ " + activeContact.name;
  el.innerHTML = '<div class="empty">Downloading emails…</div>';
  messagesCache = {};
  fetch(API + "/messages?contact=" + encodeURIComponent(activeContact.id) + "&limit=" + PV.contactMessagesLimit).then(function(r){return r.json();}).then(function(d){
    var msgs = (d.messages || []).filter(isEmailMsg);
    if (!msgs.length) { el.innerHTML = '<div class="empty">No emails found</div>'; return; }
    el.innerHTML = msgs.map(function(m) { return renderMessageRow(m); }).join("");
  }).catch(function(){ el.innerHTML = '<div class="empty">Error loading emails</div>'; });
}
function renderMessageRow(m) {
  var dir = m.direction === "outgoing" ? "⬆" : "⬇";
  var isGmail = m.source === "gmail";
  var who = m.email_from || (m.direction === "outgoing" ? "Us" : "Contact");
  var title = m.subject || (isGmail ? "Gmail" : "Message");
  var when = m.date ? fmtTime(m.date) : "";
  var body = String(m.body || "").replace(/<[^>]*>/g, " ").replace(/ +/g, " ").trim();
  var key = "m-" + (m.id != null ? m.id : "g" + m.gmail_id);
  messagesCache[key] = m;
  return '<div class="msg-row" data-key="' + esc(key) + '"><span class="ic">' + (isGmail ? "✉️" : "💬") + '</span><div><div class="who">' + dir + ' ' + esc(who) + '</div><div class="subj">' + esc(title) + '</div>' + (body ? '<div class="sub">' + esc(body.slice(0, 120)) + '</div>' : '') + '</div><div class="meta">' + when + '</div></div>';
}
document.getElementById("messages-list").addEventListener("click", function(e) {
  var row = e.target.closest(".msg-row");
  if (!row) return;
  var m = messagesCache[row.getAttribute("data-key")];
  if (!m) return;
  rowClick(row.getAttribute("data-key"), "message", m, function() { openMessageFull(m); });
});

// ── PWA install ──────────────────────────────────────────────
if ("serviceWorker" in navigator) {
  window.addEventListener("load", function() { navigator.serviceWorker.register("/sw.js").catch(function() {}); });
}
var deferredInstallPrompt = null;
function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}
window.addEventListener("beforeinstallprompt", function(e) {
  e.preventDefault();
  deferredInstallPrompt = e;
  if (!isStandalone()) showInstallButtons();
});
window.addEventListener("appinstalled", function() {
  deferredInstallPrompt = null;
  hideInstallButtons();
  document.getElementById("install-tip").classList.add("hidden");
});
function showInstallButtons() {
  document.getElementById("install-btn").classList.remove("hidden");
  document.getElementById("menu-install-btn").classList.remove("hidden");
}
function hideInstallButtons() {
  document.getElementById("install-btn").classList.add("hidden");
  document.getElementById("menu-install-btn").classList.add("hidden");
}
function installApp() {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    deferredInstallPrompt.userChoice.finally(function() { deferredInstallPrompt = null; });
    return;
  }
  // No beforeinstallprompt support (iOS Safari) — show manual instructions.
  document.getElementById("install-tip").classList.remove("hidden");
}
function menuInstallApp() {
  installApp();
}
function dismissInstallTip() {
  document.getElementById("install-tip").classList.add("hidden");
}

// ── Android app update prompt ──────────────────────────────────
// The native shell rarely changes (the UI is this page), but when a new APK
// is published to /app/ (scripts/android-release.sh), tell the app's users.
// Builds 2+ hand the download to the browser (MainActivity's download
// listener); build 1 was a debug build that can't, and needs a reinstall.
var appUpdateCode = 0;
function checkAppUpdate() {
  var Cap = window.Capacitor;
  if (!Cap || !Cap.isNativePlatform || !Cap.isNativePlatform()) return;
  var AppPlugin = Cap.Plugins && Cap.Plugins.App;
  if (!AppPlugin || !AppPlugin.getInfo) return;
  Promise.all([
    AppPlugin.getInfo(),
    fetch(API + "/app/version.json", { cache: "no-store" }).then(function(r) { return r.ok ? r.json() : null; })
  ]).then(function(res) {
    var installed = parseInt(res[0].build, 10) || 0;
    var latest = res[1];
    if (!latest || !(latest.versionCode > installed)) return;
    if (localStorage.getItem("vb_update_dismissed") === String(latest.versionCode)) return;
    appUpdateCode = latest.versionCode;
    var text = document.getElementById("update-text");
    text.textContent = "";
    if (installed >= 2) {
      text.append("Call Vault " + latest.versionName + " is available. ");
      var a = document.createElement("a");
      a.href = API + "/app/";
      a.textContent = "Update";
      a.style.color = "#60a5fa";
      a.style.fontWeight = "700";
      text.append(a);
    } else {
      text.append("A new version of the app is out. Open " + API.replace("https://", "") + "/app/ in Chrome to install it.");
    }
    document.getElementById("update-tip").classList.remove("hidden");
  }).catch(function() {});
}
function dismissAppUpdate() {
  if (appUpdateCode) localStorage.setItem("vb_update_dismissed", String(appUpdateCode));
  document.getElementById("update-tip").classList.add("hidden");
}
document.addEventListener("visibilitychange", function() { if (!document.hidden) checkAppUpdate(); });
(function() {
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (isIOS && !isStandalone()) showInstallButtons();
})();

// ── voicemail ──────────────────────────────────────────────────
// Greetings are stored on the worker, and Asterisk keeps its own copy of the
// active one (greetings-sync.sh), so "synced" says whether the phone system
// has caught up with the latest change. Everything saves as it's changed.
var vmState = null, vmStatusTimer = null, vmPollTimer = null;
var vmRenameTimers = {}, vmDeleteArmed = {}, vmRec = null, vmPreview = null;
var VM_MAX_SECONDS = 120; // the worker stores greetings in D1, which caps a row at 2 MB
function openVoicemail() { openSettings("voicemail"); }
// Leaving the Voicemail tab (or Settings): stop any recording or preview.
function leaveVoicemail() {
  stopVmRecording(true);
  stopVmPreview();
  clearTimeout(vmPollTimer);
}
function vmStatus(msg, bad) {
  var el = document.getElementById("vm-status");
  el.textContent = msg;
  el.style.color = bad ? "#f87171" : "";
  clearTimeout(vmStatusTimer);
  if (!bad) vmStatusTimer = setTimeout(function() { el.textContent = ""; }, 2500);
}
function vmRequest(method, path, body, contentType) {
  var opts = { method: method };
  if (body !== undefined) {
    opts.body = contentType ? body : JSON.stringify(body);
    opts.headers = { "Content-Type": contentType || "application/json" };
  }
  return fetch(API + path, opts).then(function(r) {
    return r.json().catch(function() { return {}; }).then(function(d) {
      if (!r.ok) throw new Error(d.error || ("HTTP " + r.status));
      return d;
    });
  });
}
function loadVoicemail() {
  vmRequest("GET", "/voicemail").then(setVmState).catch(function(err) { vmStatus("Couldn't load: " + err.message, true); });
}
function setVmState(d) {
  vmState = d;
  renderVoicemail();
  // Asterisk applies a change a moment after it's saved; check back until it has.
  clearTimeout(vmPollTimer);
  if (!d.synced && settingsTab === "voicemail" && currentViewName() === "settings") vmPollTimer = setTimeout(loadVoicemail, 3000);
}
function renderVoicemail() {
  var d = vmState;
  document.getElementById("vm-direct").checked = !!d.direct;
  document.getElementById("vm-mobile-first").checked = !!d.mobileFirst;
  renderRouteQuick();
  var sync = document.getElementById("vm-sync");
  sync.textContent = d.synced ? "✓ Phone system is up to date" : "⏳ Updating the phone system…";
  sync.className = "vm-sync" + (d.synced ? "" : " pending");
  // Don't rebuild the list under someone typing a name.
  var list = document.getElementById("vm-list"), focused = document.activeElement;
  if (focused && list.contains(focused) && focused.classList.contains("vm-name")) return;
  stopVmPreview();
  var html = '<label class="vm-row' + (d.greeting == null ? " active" : "") + '"><input type="radio" name="vm-greeting" value=""' + (d.greeting == null ? " checked" : "") + '>'
    + '<span class="vm-name vm-stock">Standard prompt</span><span class="vm-dur">“Please leave your message after the tone”</span></label>';
  for (var i = 0; i < d.greetings.length; i++) {
    var g = d.greetings[i], on = d.greeting === g.id;
    html += '<div class="vm-row' + (on ? " active" : "") + '" data-id="' + g.id + '">'
      + '<input type="radio" name="vm-greeting" value="' + g.id + '"' + (on ? " checked" : "") + '>'
      + '<input class="vm-name" type="text" value="' + esc(g.name) + '" autocomplete="off">'
      + '<span class="vm-dur">' + fmtDur(g.duration_ms / 1000) + '</span>'
      + '<button class="hist-play vm-play" title="Play">▶</button>'
      + '<button class="vm-del" title="Delete">🗑</button></div>';
  }
  list.innerHTML = html;
}
// The topbar's voicemail/mobile buttons and the strip under it mirror the two routing
// switches, so a forgotten "straight to voicemail" is hard to miss.
function renderRouteQuick() {
  var d = vmState || {};
  document.getElementById("qb-vm").classList.toggle("on", !!d.direct);
  document.getElementById("qb-mob").classList.toggle("on", !!d.mobileFirst);
  var strip = document.getElementById("route-strip"), off = document.getElementById("route-off");
  var wait = d.synced === false ? " (updating…)" : "";
  strip.classList.toggle("hidden", !d.direct && !d.mobileFirst);
  if (d.direct) {
    strip.className = "route-strip vm";
    document.getElementById("route-text").textContent = "📼 Your calls go straight to voicemail" + wait;
    off.onclick = function() { quickToggle("direct"); };
  } else if (d.mobileFirst) {
    strip.className = "route-strip mob";
    document.getElementById("route-text").textContent = "📱 Your mobile rings straight away" + wait;
    off.onclick = function() { quickToggle("mobileFirst"); };
  }
}
var routePollTimer = null;
function loadRouteState() {
  clearTimeout(routePollTimer);
  vmRequest("GET", "/voicemail").then(function(d) {
    setVmState(d);
    // Until Asterisk has applied a change, check back sooner.
    routePollTimer = setTimeout(loadRouteState, d.synced ? 60000 : 3000);
  }).catch(function() { routePollTimer = setTimeout(loadRouteState, 60000); });
}
function quickToggle(key) {
  if (!vmState) { loadRouteState(); return; }
  var body = {};
  body[key] = !vmState[key];
  vmState[key] = body[key];
  renderRouteQuick();
  vmRequest("POST", "/voicemail", body).then(function(d) { setVmState(d); loadRouteState(); })
    .catch(function(err) { vmState[key] = !body[key]; renderRouteQuick(); setStatus("❌ Not saved: " + err.message, true); });
}
function setMobileFirst(on) {
  vmRequest("POST", "/voicemail", { mobileFirst: on }).then(function(d) {
    setVmState(d);
    vmStatus(on ? "Mobile rings straight away ✓" : "Mobile waits its delay again ✓", false);
  }).catch(function(err) {
    document.getElementById("vm-mobile-first").checked = !on;
    vmStatus("Not saved: " + err.message, true);
  });
}
function setVmDirect(on) {
  vmRequest("POST", "/voicemail", { direct: on }).then(function(d) {
    setVmState(d);
    vmStatus(on ? "Your calls go straight to voicemail ✓" : "Your phones ring again ✓", false);
  }).catch(function(err) {
    document.getElementById("vm-direct").checked = !on;
    vmStatus("Not saved: " + err.message, true);
  });
}
function setVmGreeting(id) {
  vmRequest("POST", "/voicemail", { greeting: id }).then(function(d) {
    setVmState(d);
    vmStatus("Saved ✓", false);
  }).catch(function(err) { vmStatus("Not saved: " + err.message, true); if (vmState) renderVoicemail(); });
}
function saveVmName(id, inp) {
  clearTimeout(vmRenameTimers[id]);
  delete vmRenameTimers[id];
  var name = inp.value.trim();
  if (!name) return;
  vmRequest("POST", "/greetings/" + id, { name: name }).then(function(d) {
    vmState = d;
    vmStatus("Saved ✓", false);
  }).catch(function(err) { vmStatus("Name not saved: " + err.message, true); });
}
function deleteVmGreeting(id, btn) {
  if (!vmDeleteArmed[id]) {
    btn.textContent = "Delete?";
    btn.classList.add("armed");
    vmDeleteArmed[id] = setTimeout(function() { delete vmDeleteArmed[id]; btn.textContent = "🗑"; btn.classList.remove("armed"); }, 3000);
    return;
  }
  clearTimeout(vmDeleteArmed[id]);
  delete vmDeleteArmed[id];
  vmRequest("DELETE", "/greetings/" + id).then(function(d) {
    setVmState(d);
    vmStatus("Deleted ✓", false);
  }).catch(function(err) { vmStatus("Not deleted: " + err.message, true); });
}
function stopVmPreview() {
  if (!vmPreview) return;
  vmPreview.audio.pause();
  vmPreview.btn.textContent = "▶";
  vmPreview = null;
}
function toggleVmPreview(id, btn) {
  var same = vmPreview && vmPreview.btn === btn;
  stopVmPreview();
  if (same) return;
  var a = new Audio(API + "/greetings/" + id + "/audio");
  vmPreview = { audio: a, btn: btn };
  btn.textContent = "■";
  a.onended = function() { if (vmPreview && vmPreview.audio === a) stopVmPreview(); };
  a.play().catch(function(err) { stopVmPreview(); vmStatus("Can't play: " + err.message, true); });
}
var vmList = document.getElementById("vm-list");
vmList.addEventListener("change", function(e) {
  if (e.target.name !== "vm-greeting") return;
  setVmGreeting(e.target.value === "" ? null : Number(e.target.value));
});
vmList.addEventListener("input", function(e) {
  if (!e.target.classList.contains("vm-name")) return;
  var id = e.target.closest(".vm-row").getAttribute("data-id"), inp = e.target;
  clearTimeout(vmRenameTimers[id]);
  vmRenameTimers[id] = setTimeout(function() { saveVmName(id, inp); }, 900);
});
vmList.addEventListener("focusout", function(e) {
  if (!e.target.classList.contains("vm-name")) return;
  var id = e.target.closest(".vm-row").getAttribute("data-id");
  if (vmRenameTimers[id]) saveVmName(id, e.target);
});
vmList.addEventListener("keydown", function(e) {
  if (e.key === "Enter" && e.target.classList.contains("vm-name")) e.target.blur();
});
vmList.addEventListener("click", function(e) {
  var row = e.target.closest(".vm-row[data-id]");
  if (!row) return;
  var id = row.getAttribute("data-id");
  if (e.target.closest(".vm-play")) toggleVmPreview(id, e.target.closest(".vm-play"));
  else if (e.target.closest(".vm-del")) deleteVmGreeting(id, e.target.closest(".vm-del"));
});
// Any audio the browser can decode becomes the 8 kHz mono 16-bit WAV that
// Asterisk plays as is. Decoding through an 8 kHz context does the
// resampling; channels are averaged; the level is raised so a quiet mic
// recording isn't faint on the phone.
function vmToWav(buf) { return audioToWav(buf, 8000, VM_MAX_SECONDS, "greetings can be at most 2 minutes"); }
function audioToWav(buf, rate, maxSecs, tooLong) {
  var off = new OfflineAudioContext(1, 1, rate);
  return new Promise(function(res, rej) { off.decodeAudioData(buf, res, rej); }).then(function(dec) {
    if (dec.duration > maxSecs + 0.5) throw new Error(tooLong);
    var n = dec.length, mono = new Float32Array(n), ch, c, i;
    for (c = 0; c < dec.numberOfChannels; c++) {
      ch = dec.getChannelData(c);
      for (i = 0; i < n; i++) mono[i] += ch[i] / dec.numberOfChannels;
    }
    var peak = 0;
    for (i = 0; i < n; i++) peak = Math.max(peak, Math.abs(mono[i]));
    var gain = peak > 0.01 ? Math.min(8, 0.9 / peak) : 1;
    var out = new ArrayBuffer(44 + n * 2), v = new DataView(out);
    var str = function(at, t) { for (var k = 0; k < t.length; k++) v.setUint8(at + k, t.charCodeAt(k)); };
    str(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); str(8, "WAVEfmt ");
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    str(36, "data"); v.setUint32(40, n * 2, true);
    for (i = 0; i < n; i++) {
      var s = Math.max(-1, Math.min(1, mono[i] * gain));
      v.setInt16(44 + i * 2, s < 0 ? s * 32768 : s * 32767, true);
    }
    return out;
  });
}
function uploadVmGreeting(buf, name) {
  vmStatus("Saving greeting…", false);
  return vmToWav(buf).then(function(wav) {
    return vmRequest("POST", "/greetings?name=" + encodeURIComponent(name), wav, "audio/wav");
  }).then(function(d) {
    setVmState(d);
    vmStatus("Greeting saved ✓", false);
  }).catch(function(err) { vmStatus("Not saved: " + err.message, true); });
}
document.getElementById("vm-file").addEventListener("change", function(e) {
  var f = e.target.files && e.target.files[0];
  e.target.value = "";
  if (!f) return;
  var dot = f.name.lastIndexOf(".");
  f.arrayBuffer().then(function(buf) { uploadVmGreeting(buf, dot > 0 ? f.name.slice(0, dot) : f.name); });
});
function toggleVmRecording() { if (vmRec) stopVmRecording(false); else startVmRecording(); }
function startVmRecording() {
  if (!navigator.mediaDevices || !window.MediaRecorder) { vmStatus("This browser can't record audio", true); return; }
  stopVmPreview();
  navigator.mediaDevices.getUserMedia({ audio: true }).then(function(stream) {
    var rec = new MediaRecorder(stream), chunks = [], btn = document.getElementById("vm-rec-btn"), started = Date.now();
    vmRec = { rec: rec, stream: stream, discard: false, timer: null };
    rec.ondataavailable = function(e) { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = function() {
      var r = vmRec;
      vmRec = null;
      clearInterval(r.timer);
      stream.getTracks().forEach(function(t) { t.stop(); });
      btn.textContent = "🎙 Record";
      btn.classList.remove("rec");
      if (r.discard || !chunks.length) return;
      new Blob(chunks, { type: rec.mimeType }).arrayBuffer().then(function(buf) {
        uploadVmGreeting(buf, "Recorded " + new Date().toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }));
      });
    };
    var tick = function() {
      var secs = Math.floor((Date.now() - started) / 1000);
      btn.textContent = "■ Stop  " + fmtDur(secs);
      if (secs >= VM_MAX_SECONDS) stopVmRecording(false);
    };
    btn.classList.add("rec");
    tick();
    vmRec.timer = setInterval(tick, 500);
    rec.start();
  }).catch(function(err) { vmStatus("No microphone: " + err.message, true); });
}
function stopVmRecording(discard) {
  if (!vmRec) return;
  vmRec.discard = discard;
  if (vmRec.rec.state !== "inactive") vmRec.rec.stop();
}

// ── Reports (src/reports.ts) ───────────────────────────────────
// One screen from the 📊 button: a date range row, then tabs. Overview
// (figures with the change on the period before), Graphs (calls per day,
// time on calls, calls by hour, busy times), People, Numbers, Missed calls.
// Charts are plain SVG; hover or focus a column or cell for its numbers, and
// every chart has a Table view. Days are UK days. Internal calls (between
// extensions) aren't counted. Colours: answered / missed / outgoing are the
// validated dark categorical slots 1-3; busy times is a one-hue blue ramp.
var rpData = null, rpTab = "overview", rpRange = "30", rpReturnView = "dial", rpSeq = 0, rpResizeTimer = null;
var RP_C = { answered: "#3987e5", missed: "#d95926", outgoing: "#199e70" };
var RP_HEAT = ["#104281", "#184f95", "#1c5cab", "#256abf", "#2a78d6", "#3987e5", "#5598e7", "#86b6ef"];
var RP_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
var RP_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function ukToday() { return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()); }
function rpAddDays(day, n) { var p = day.split("-"); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n)).toISOString().slice(0, 10); }
function rpRangeDays(key) {
  var t = ukToday(), p = t.split("-");
  if (key === "today") return [t, t];
  if (key === "month") return [p[0] + "-" + p[1] + "-01", t];
  if (key === "lastmonth") {
    var first = new Date(Date.UTC(+p[0], +p[1] - 2, 1)).toISOString().slice(0, 10);
    var last = new Date(Date.UTC(+p[0], +p[1] - 1, 0)).toISOString().slice(0, 10);
    return [first, last];
  }
  if (key === "custom") {
    var f = document.getElementById("rp-from").value, to = document.getElementById("rp-to").value;
    if (f && to) return f <= to ? [f, to] : [to, f];
    return rpRangeDays("30");
  }
  return [rpAddDays(t, -(parseInt(key, 10) - 1)), t];
}
function openReports() {
  var from = currentViewName();
  if (from !== "reports") rpReturnView = from;
  switchView("reports");
  document.querySelectorAll("#rp-tabs .cp-tab").forEach(function(b) { b.classList.toggle("active", b.getAttribute("data-tab") === rpTab); });
  loadReports();
}
function closeReports() { switchView(rpReturnView || "dial"); }
function setReportRange(key) {
  rpRange = key;
  document.querySelectorAll("#rp-ranges button").forEach(function(b) { b.classList.toggle("on", b.getAttribute("data-r") === key); });
  var custom = document.getElementById("rp-custom");
  if (key === "custom") {
    custom.classList.remove("hidden");
    var r = rpData ? [rpData.range.from, rpData.range.to] : rpRangeDays("30");
    if (!document.getElementById("rp-from").value) document.getElementById("rp-from").value = r[0];
    if (!document.getElementById("rp-to").value) document.getElementById("rp-to").value = r[1];
    return;
  }
  custom.classList.add("hidden");
  loadReports();
}
function setReportTab(tab) {
  rpTab = tab;
  document.querySelectorAll("#rp-tabs .cp-tab").forEach(function(b) { b.classList.toggle("active", b.getAttribute("data-tab") === tab); });
  renderReports();
}
function loadReports() {
  var r = rpRangeDays(rpRange), seq = ++rpSeq;
  var body = document.getElementById("rp-body");
  // Refetching keeps the last figures on screen, dimmed.
  body.classList.add("rp-loading");
  if (!rpData) body.innerHTML = '<div class="empty">Loading…</div>';
  document.getElementById("rp-status").textContent = "";
  fetch(API + "/reports?from=" + r[0] + "&to=" + r[1]).then(function(res) {
    return res.json().then(function(d) { if (!res.ok) throw new Error(d.error || ("HTTP " + res.status)); return d; });
  }).then(function(d) {
    if (seq !== rpSeq) return;
    rpData = d;
    body.classList.remove("rp-loading");
    renderReports();
  }).catch(function(e) {
    if (seq !== rpSeq) return;
    body.classList.remove("rp-loading");
    document.getElementById("rp-status").textContent = "❌ " + e.message;
    if (!rpData) body.innerHTML = '<div class="empty">Couldn’t load the reports</div>';
  });
}
window.addEventListener("resize", function() {
  clearTimeout(rpResizeTimer);
  rpResizeTimer = setTimeout(function() { if (rpData && currentViewName() === "reports" && rpTab === "graphs") renderReports(); }, 200);
});

// ── formatting
function rpNum(n) { return n == null ? "—" : Number(n).toLocaleString("en-GB"); }
function rpPct(x) { return x == null ? "—" : Math.round(x * 100) + "%"; }
function rpDur(s) {
  if (s == null) return "—";
  s = Math.round(s);
  if (s < 60) return s + "s";
  var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return h ? h + "h " + ("0" + m).slice(-2) + "m" : m + "m " + ("0" + sec).slice(-2) + "s";
}
function rpMins(m) { return m == null ? "—" : m < 60 ? m + " min" : rpDur(m * 60); }
function rpDay(day, long) {
  var p = day.split("-"), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
  var s = d.getUTCDate() + " " + RP_MONTHS[d.getUTCMonth()];
  return long ? RP_DAYS[(d.getUTCDay() + 6) % 7] + " " + s + " " + p[0] : s;
}
// 441283246490 → 01283 246490
function rpUkNumber(n) {
  var d = String(n || "").replace(/[^0-9]/g, "");
  if (d.indexOf("44") === 0 && d.length >= 11) d = "0" + d.slice(2);
  return d.length === 11 && d.charAt(0) === "0" ? d.slice(0, 5) + " " + d.slice(5) : (n || "");
}
// Change against the period before: ▲/▼ and the amount; green when that's good.
function rpDelta(cur, prev, upIsGood, asPoints) {
  if (cur == null || prev == null || (!asPoints && !prev)) return '<span class="rp-delta">no earlier figure</span>';
  var diff = asPoints ? Math.round((cur - prev) * 100) : Math.round(((cur - prev) / prev) * 100);
  if (!diff) return '<span class="rp-delta">no change</span>';
  var good = upIsGood == null ? null : (diff > 0) === upIsGood;
  return '<span class="rp-delta ' + (good === null ? "" : good ? "good" : "bad") + '">' + (diff > 0 ? "▲ " : "▼ ") + Math.abs(diff) + (asPoints ? " pts" : "%") + ' <span class="rp-vs">vs ' + (rpData.range.days === 1 ? "day before" : "previous " + rpData.range.days + " days") + '</span></span>';
}
function rpTile(label, value, delta, note) {
  return '<div class="rp-tile"><div class="rp-tl">' + esc(label) + '</div><div class="rp-tv">' + value + '</div>' + (delta || "") + (note ? '<div class="rp-tn">' + note + '</div>' : "") + '</div>';
}
function rpTable(head, rows, numericFrom) {
  var h = '<div class="rp-tablewrap"><table class="rp-table"><thead><tr>';
  head.forEach(function(x, i) { h += '<th' + (i >= numericFrom ? ' class="n"' : "") + '>' + esc(x) + '</th>'; });
  h += '</tr></thead><tbody>';
  rows.forEach(function(r) { h += '<tr>'; r.forEach(function(x, i) { h += '<td' + (i >= numericFrom ? ' class="n"' : "") + '>' + x + '</td>'; }); h += '</tr>'; });
  return h + '</tbody></table></div>';
}

function renderReports() {
  var d = rpData, body = document.getElementById("rp-body");
  if (!d) return;
  var r = d.range;
  var head = '<div class="rp-range">' + esc(r.days === 1 ? rpDay(r.from, true) : rpDay(r.from) + " – " + rpDay(r.to, true)) + '</div>';
  var html = "";
  if (rpTab === "overview") html = rpOverview(d);
  else if (rpTab === "graphs") html = '<div id="rp-graphs"></div>';
  else if (rpTab === "people") html = rpPeople(d);
  else if (rpTab === "numbers") html = rpNumbers(d);
  else html = rpMissed(d);
  body.innerHTML = head + html;
  if (rpTab === "graphs") rpGraphs(d);
}

function rpOverview(d) {
  var s = d.summary, p = d.previous, m = d.missed;
  var open = m.claimedOpen + m.unclaimedOpen;
  var h = '<div class="rp-hero"><div class="rp-hv">' + rpNum(s.calls) + '</div><div class="rp-hl">calls · ' + rpNum(s.incoming) + ' in, ' + rpNum(s.outgoing) + ' out</div>' + rpDelta(s.calls, p.calls, null) + '</div>';
  h += '<div class="rp-tiles">'
    + rpTile("Answer rate", rpPct(s.answerRate), rpDelta(s.answerRate, p.answerRate, true, true), rpNum(s.answered) + " of " + rpNum(s.incoming - s.spam) + " incoming answered")
    + rpTile("Missed calls", rpNum(s.missed), rpDelta(s.missed, p.missed, false), rpNum(open) + " not called back yet")
    + rpTile("Called back within an hour", m.total ? rpPct(m.returnedIn1h / m.total) : "—", "", "Typical wait " + rpMins(m.medianReturnMins))
    + rpTile("Time on calls", rpDur(s.callSecs), rpDelta(s.callSecs, p.callSecs, null), "Average " + rpDur(s.avgCallSecs) + " a call")
    + rpTile("Callers", rpNum(s.callers), rpDelta(s.callers, p.callers, null), rpNum(s.newCallers) + " new this period")
    + rpTile("Outgoing answered", s.outgoing ? rpPct(s.outgoingConnected / s.outgoing) : "—", "", rpNum(s.outgoingConnected) + " of " + rpNum(s.outgoing) + " calls made")
    + rpTile("Voicemails", rpNum(s.voicemail), rpDelta(s.voicemail, p.voicemail, null), rpNum(s.callbacks) + " callbacks asked for in the queue")
    + rpTile("Time to answer", rpDur(s.avgAnswerSecs), "", s.answerTimed ? "Average over " + rpNum(s.answerTimed) + " calls" : "Not recorded for these calls: only calls from now on have it")
    + '</div>';
  if (d.callers.length) {
    h += '<h3 class="rp-h">Who rang most</h3>' + rpTable(["Caller", "Calls", "Missed"], d.callers.map(function(c) {
      return [esc(c.name || rpUkNumber(c.number) || "Withheld") + (c.name ? '<div class="rp-sub rp-nw">' + esc(rpUkNumber(c.number)) + '</div>' : ""), rpNum(c.calls), rpNum(c.missed)];
    }), 1);
  }
  h += '<div class="rp-foot">' + rpNum(s.spam) + ' likely spam · ' + rpNum(d.blocked.hits) + ' rejected from ' + rpNum(d.blocked.numbers) + ' blocked numbers (all time) · ' + rpNum(s.internal) + ' internal calls not counted</div>';
  return h;
}

function rpPeople(d) {
  if (!d.people.length) return '<div class="empty">No calls taken or made</div>';
  var max = Math.max.apply(null, d.people.map(function(p) { return p.answered + p.outgoing; })) || 1;
  return '<p class="rp-note">Calls each person answered or made, and the missed calls they returned. "Not recorded" is calls on an extension with no Odoo user.</p>' + rpTable(["Person", "Answered", "Made", "Time on calls", "Missed returned"], d.people.map(function(p) {
    var w = Math.round(((p.answered + p.outgoing) / max) * 100);
    return [esc(p.name) + '<div class="rp-bar"><i style="width:' + w + '%"></i></div>', rpNum(p.answered),
      rpNum(p.outgoing) + '<div class="rp-sub">' + rpNum(p.outgoingConnected) + ' answered</div>',
      rpDur(p.callSecs) + '<div class="rp-sub">' + rpDur(p.talked ? p.callSecs / p.talked : null) + ' avg</div>',
      rpNum(p.missedDealt) + (p.claimedOpen ? '<div class="rp-sub">' + rpNum(p.claimedOpen) + ' still claimed</div>' : "")];
  }), 1);
}

function rpNumbers(d) {
  if (!d.numbers.length) return '<div class="empty">No incoming calls</div>';
  return '<p class="rp-note">Incoming calls by the number they rang. "Number not recorded" are calls only the phones that rang logged.</p>' + rpTable(["Number", "Calls", "Answered", "Missed", "Voicemail", "Answer rate"], d.numbers.map(function(n) {
    var real = n.incoming - n.spam, rate = real ? n.answered / real : null;
    return ['<span class="rp-nw">' + esc(n.did === "-" ? n.label : rpUkNumber(n.label)) + '</span>' + (n.spam ? '<div class="rp-sub">' + rpNum(n.spam) + ' likely spam</div>' : ""), rpNum(n.incoming), rpNum(n.answered), rpNum(n.missed), rpNum(n.voicemail), rpPct(rate) + (rate == null ? "" : '<div class="rp-meter"><i style="width:' + Math.round(rate * 100) + '%"></i></div>')];
  }), 1);
}

function rpMissed(d) {
  var m = d.missed;
  if (!m.total) return '<div class="empty">No missed calls in this period</div>';
  var h = '<div class="rp-tiles">'
    + rpTile("Missed calls", rpNum(m.total), "", "Not counting likely spam")
    + rpTile("Called back", rpNum(m.returned), "", rpPct(m.returned / m.total) + " · a later answered call with the number")
    + rpTile("Within an hour", rpNum(m.returnedIn1h), "", rpNum(m.returnedSameDay) + " the same day")
    + rpTile("Typical wait for a callback", rpMins(m.medianReturnMins), "", "Middle value, missed call to callback")
    + rpTile("Marked done", rpNum(m.doneByHand), "", "By hand, or archived from History")
    + rpTile("Still open", rpNum(m.claimedOpen + m.unclaimedOpen), "", rpNum(m.claimedOpen) + " claimed · " + rpNum(m.unclaimedOpen) + " nobody yet")
    + '</div>';
  // Thin segmented bar: what became of the missed calls.
  var parts = [["Called back", m.returned, RP_C.answered], ["Marked done", m.doneByHand, RP_C.outgoing], ["Still open", m.claimedOpen + m.unclaimedOpen, RP_C.missed]];
  h += '<div class="rp-seg" role="img" aria-label="' + esc(parts.map(function(p) { return p[0] + " " + p[1]; }).join(", ")) + '">';
  parts.forEach(function(p) { if (p[1]) h += '<i style="flex:' + p[1] + ';background:' + p[2] + '" title="' + esc(p[0] + ": " + p[1]) + '"></i>'; });
  h += '</div><div class="rp-legend">' + parts.map(function(p) { return '<span><b style="background:' + p[2] + '"></b>' + esc(p[0]) + '</span>'; }).join("") + '</div>';
  if (m.claimedOpen + m.unclaimedOpen) h += '<button class="rp-go" onclick="rpShowOpenMissed()">📵 Show the open ones in History</button>';
  return h;
}
function rpShowOpenMissed() {
  switchView("dial");
  if (histTab !== "calls") setHistTab("calls");
  if (histFilter) setPickedNumber("");
  missedOnly = true;
  renderMissedBanner();
  loadHistory();
}

// ── Graphs
function rpGraphs(d) {
  var el = document.getElementById("rp-graphs");
  var days = d.daily, weekly = days.length > 62;
  // Over two months, a column a week keeps the columns readable.
  var buckets = [];
  if (weekly) {
    for (var i = 0; i < days.length; i += 7) {
      var b = { day: days[i].day, end: days[Math.min(i + 6, days.length - 1)].day, answered: 0, missed: 0, outgoing: 0, callSecs: 0 };
      for (var j = i; j < Math.min(i + 7, days.length); j++) { b.answered += days[j].answered; b.missed += days[j].missed; b.outgoing += days[j].outgoing; b.callSecs += days[j].callSecs; }
      buckets.push(b);
    }
  } else buckets = days.map(function(x) { return { day: x.day, end: x.day, answered: x.answered, missed: x.missed, outgoing: x.outgoing, callSecs: x.callSecs }; });
  var label = function(b) { return weekly ? "w/c " + rpDay(b.day) : rpDay(b.day); };
  var longLabel = function(b) { return weekly ? rpDay(b.day) + " – " + rpDay(b.end, true) : rpDay(b.day, true); };
  el.innerHTML = '<div class="rp-card" id="rp-c1"></div><div class="rp-card" id="rp-c2"></div><div class="rp-card" id="rp-c3"></div><div class="rp-card" id="rp-c4"></div>';
  rpColumns(document.getElementById("rp-c1"), {
    title: "Calls per " + (weekly ? "week" : "day"), sub: "Incoming answered and missed, and calls made",
    cats: buckets.map(label), longCats: buckets.map(longLabel),
    series: [{ name: "Answered", color: RP_C.answered, values: buckets.map(function(b) { return b.answered; }) },
             { name: "Missed", color: RP_C.missed, values: buckets.map(function(b) { return b.missed; }) },
             { name: "Outgoing", color: RP_C.outgoing, values: buckets.map(function(b) { return b.outgoing; }) }],
    fmt: rpNum
  });
  rpColumns(document.getElementById("rp-c2"), {
    title: "Time on calls per " + (weekly ? "week" : "day"), sub: "Minutes, incoming and outgoing together",
    cats: buckets.map(label), longCats: buckets.map(longLabel),
    series: [{ name: "Minutes", color: RP_C.answered, values: buckets.map(function(b) { return Math.round(b.callSecs / 60); }) }],
    fmt: function(v) { return rpNum(v) + " min"; }
  });
  rpColumns(document.getElementById("rp-c3"), {
    title: "Incoming calls by time of day", sub: "UK time, the hour the call came in",
    cats: d.hourly.map(function(h) { return ("0" + h.hour).slice(-2); }),
    longCats: d.hourly.map(function(h) { return ("0" + h.hour).slice(-2) + ":00–" + ("0" + ((h.hour + 1) % 24)).slice(-2) + ":00"; }),
    series: [{ name: "Answered", color: RP_C.answered, values: d.hourly.map(function(h) { return h.answered; }) },
             { name: "Missed", color: RP_C.missed, values: d.hourly.map(function(h) { return h.missed; }) }],
    fmt: rpNum, every: 3
  });
  rpHeat(document.getElementById("rp-c4"), d.heat);
}

// Stacked columns, 2px surface gap between segments, 4px rounded top.
function rpColumns(card, o) {
  var W = Math.max(280, card.clientWidth - 24), H = 180, L = 34, R = 6, TOP = 14, B = 22;
  var pw = W - L - R, ph = H - TOP - B, n = o.cats.length;
  var totals = o.cats.map(function(_, i) { return o.series.reduce(function(a, s) { return a + (s.values[i] || 0); }, 0); });
  var max = Math.max.apply(null, totals.concat([0]));
  var step = rpNiceStep(max), top = Math.max(step, Math.ceil(max / step) * step);
  var y = function(v) { return TOP + ph - (v / top) * ph; };
  var band = pw / Math.max(1, n), bw = Math.max(2, Math.min(24, band * 0.66));
  var svg = '<svg class="rp-svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(o.title) + '">';
  for (var t = 0; t <= top; t += step) {
    svg += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(t) + '" y2="' + y(t) + '" stroke="' + (t ? "#2c2c2a" : "#383835") + '" stroke-width="1"/>';
    svg += '<text x="' + (L - 6) + '" y="' + (y(t) + 3.5) + '" text-anchor="end" class="rp-ax">' + rpNum(t) + '</text>';
  }
  var every = o.every || Math.max(1, Math.ceil(n / 7));
  var peak = totals.indexOf(max);
  for (var i = 0; i < n; i++) {
    var cx = L + band * i + band / 2, x = cx - bw / 2, cur = 0, segs = [];
    o.series.forEach(function(s) { var v = s.values[i] || 0; if (v > 0) segs.push({ v: v, c: s.color }); });
    segs.forEach(function(sg, k) {
      var y0 = y(cur), y1 = y(cur + sg.v);
      cur += sg.v;
      if (k > 0) y0 -= 2; // the surface gap
      var h = y0 - y1;
      if (h <= 0.5) return;
      if (k === segs.length - 1) {
        var r = Math.min(4, h, bw / 2);
        svg += '<path fill="' + sg.c + '" d="M' + x + ' ' + y0 + 'V' + (y1 + r) + 'Q' + x + ' ' + y1 + ' ' + (x + r) + ' ' + y1 + 'H' + (x + bw - r) + 'Q' + (x + bw) + ' ' + y1 + ' ' + (x + bw) + ' ' + (y1 + r) + 'V' + y0 + 'Z"/>';
      } else svg += '<rect fill="' + sg.c + '" x="' + x + '" y="' + y1 + '" width="' + bw + '" height="' + h + '"/>';
    });
    if (i % every === 0) svg += '<text x="' + cx + '" y="' + (H - 6) + '" text-anchor="middle" class="rp-ax">' + esc(o.cats[i]) + '</text>';
    // The peak gets its total on the cap; the rest are in the tooltip and table.
    if (i === peak && max > 0) svg += '<text x="' + cx + '" y="' + (y(max) - 4) + '" text-anchor="middle" class="rp-val">' + esc(o.fmt(max)) + '</text>';
    svg += '<rect class="rp-hit" data-i="' + i + '" x="' + (L + band * i) + '" y="' + TOP + '" width="' + band + '" height="' + ph + '" fill="transparent" tabindex="0"/>';
  }
  svg += '<rect class="rp-wash" x="0" y="' + TOP + '" width="' + band + '" height="' + ph + '" fill="#ffffff" opacity="0" pointer-events="none"/></svg>';
  var legend = o.series.length > 1 ? '<div class="rp-legend">' + o.series.map(function(s) { return '<span><b style="background:' + s.color + '"></b>' + esc(s.name) + '</span>'; }).join("") + '</div>' : "";
  var table = rpTable(["When"].concat(o.series.map(function(s) { return s.name; })).concat(o.series.length > 1 ? ["Total"] : []), o.cats.map(function(_, i) {
    var row = [esc((o.longCats || o.cats)[i])].concat(o.series.map(function(s) { return o.fmt(s.values[i] || 0); }));
    return o.series.length > 1 ? row.concat([o.fmt(totals[i])]) : row;
  }), 1);
  card.innerHTML = '<div class="rp-ch"><div><div class="rp-ct">' + esc(o.title) + '</div><div class="rp-cs">' + esc(o.sub) + '</div></div><button class="rp-tbtn" onclick="rpToggleTable(this)">Table</button></div>'
    + legend + '<div class="rp-plot">' + svg + '<div class="rp-tip hidden"></div></div><div class="rp-tview hidden">' + table + '</div>';
  rpHover(card, function(i) {
    var rows = o.series.map(function(s) { return { v: o.fmt(s.values[i] || 0), name: s.name, c: s.color }; });
    if (o.series.length > 1) rows.push({ v: o.fmt(totals[i]), name: "Total", c: "" });
    return { title: (o.longCats || o.cats)[i], rows: rows, x: L + band * i, w: band };
  });
}
function rpNiceStep(max) {
  if (max <= 4) return 1;
  var raw = max / 4, mag = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), f = raw / mag;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * mag;
}
// Tooltip for columns and cells: values lead, names follow, short line keys.
function rpHover(card, info) {
  var svg = card.querySelector("svg"), tip = card.querySelector(".rp-tip"), wash = card.querySelector(".rp-wash");
  function show(t) {
    var i = Number(t.getAttribute("data-i")), d = info(i, t);
    tip.textContent = "";
    var h = document.createElement("div"); h.className = "rp-tiph"; h.textContent = d.title; tip.appendChild(h);
    d.rows.forEach(function(r) {
      var row = document.createElement("div"); row.className = "rp-tipr";
      var key = document.createElement("i"); if (r.c) key.style.background = r.c; else key.className = "none";
      var v = document.createElement("b"); v.textContent = r.v;
      var nm = document.createElement("span"); nm.textContent = r.name;
      row.appendChild(key); row.appendChild(v); row.appendChild(nm); tip.appendChild(row);
    });
    tip.classList.remove("hidden");
    if (wash && d.w) { wash.setAttribute("x", d.x); wash.setAttribute("width", d.w); wash.setAttribute("opacity", "0.06"); }
    var box = svg.getBoundingClientRect(), scale = box.width / Number(svg.getAttribute("width"));
    var left = (d.x + (d.w || 0) / 2) * scale + 10;
    if (left + tip.offsetWidth > box.width) left = Math.max(0, (d.x * scale) - tip.offsetWidth - 10);
    tip.style.left = left + "px";
    tip.style.top = "8px";
  }
  function hide() { tip.classList.add("hidden"); if (wash) wash.setAttribute("opacity", "0"); }
  svg.addEventListener("pointermove", function(e) { var t = e.target.closest(".rp-hit"); if (t) show(t); else hide(); });
  svg.addEventListener("pointerleave", hide);
  svg.addEventListener("focusin", function(e) { var t = e.target.closest(".rp-hit"); if (t) show(t); });
  svg.addEventListener("focusout", hide);
}
function rpToggleTable(btn) {
  var card = btn.closest(".rp-card"), tv = card.querySelector(".rp-tview"), on = tv.classList.toggle("hidden");
  btn.textContent = on ? "Table" : "Chart";
  card.querySelector(".rp-plot").classList.toggle("hidden", !on);
  var lg = card.querySelector(".rp-legend"); if (lg) lg.classList.toggle("hidden", !on);
}
// Busy times: weekday × hour, one blue hue light-for-more on the dark surface.
function rpHeat(card, heat) {
  var W = Math.max(280, card.clientWidth - 24), L = 30, TOP = 4, cell = (W - L) / 24, rh = Math.max(14, Math.min(22, cell * 1.1)), H = TOP + rh * 7 + 18;
  var max = 0;
  heat.forEach(function(r) { r.forEach(function(v) { if (v > max) max = v; }); });
  var col = function(v) { return v ? RP_HEAT[Math.min(RP_HEAT.length - 1, Math.floor((v / max) * (RP_HEAT.length - 1e-9)))] : "#1c1c1b"; };
  var svg = '<svg class="rp-svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="Busy times by weekday and hour">';
  for (var d = 0; d < 7; d++) {
    svg += '<text x="' + (L - 6) + '" y="' + (TOP + rh * d + rh / 2 + 3.5) + '" text-anchor="end" class="rp-ax">' + RP_DAYS[d] + '</text>';
    for (var h = 0; h < 24; h++) {
      var x = L + cell * h, yy = TOP + rh * d;
      svg += '<rect x="' + (x + 1) + '" y="' + (yy + 1) + '" width="' + Math.max(1, cell - 2) + '" height="' + (rh - 2) + '" rx="2" fill="' + col(heat[d][h]) + '"/>';
      svg += '<rect class="rp-hit" data-i="' + (d * 24 + h) + '" x="' + x + '" y="' + yy + '" width="' + cell + '" height="' + rh + '" fill="transparent" tabindex="0"/>';
    }
  }
  [0, 6, 12, 18].forEach(function(h) { svg += '<text x="' + (L + cell * h + 1) + '" y="' + (H - 4) + '" class="rp-ax">' + ("0" + h).slice(-2) + ':00</text>'; });
  svg += '</svg>';
  var scale = '<div class="rp-scale"><span>Fewer</span>' + RP_HEAT.map(function(c) { return '<b style="background:' + c + '"></b>'; }).join("") + '<span>More (busiest hour: ' + rpNum(max) + ')</span></div>';
  var table = rpTable(["Day"].concat(Array.from({ length: 24 }, function(_, i) { return ("0" + i).slice(-2); })), heat.map(function(r, i) { return [RP_DAYS[i]].concat(r.map(rpNum)); }), 1);
  card.innerHTML = '<div class="rp-ch"><div><div class="rp-ct">Busy times</div><div class="rp-cs">Incoming calls by weekday and hour, UK time</div></div><button class="rp-tbtn" onclick="rpToggleTable(this)">Table</button></div>'
    + '<div class="rp-plot">' + svg + '<div class="rp-tip hidden"></div>' + scale + '</div><div class="rp-tview hidden">' + table + '</div>';
  rpHover(card, function(i) {
    var dd = Math.floor(i / 24), hh = i % 24;
    return { title: RP_DAYS[dd] + " " + ("0" + hh).slice(-2) + ":00–" + ("0" + ((hh + 1) % 24)).slice(-2) + ":00", rows: [{ v: rpNum(heat[dd][hh]), name: heat[dd][hh] === 1 ? "call" : "calls", c: col(heat[dd][hh]) }], x: L + cell * hh, w: cell };
  });
}

// ── CSV: every table in one file.
function reportsCsv() {
  var d = rpData;
  if (!d) return;
  var q = function(v) { v = v == null ? "" : String(v); return /[",;]/.test(v) || v.indexOf(NL) >= 0 ? '"' + v.replace(/"/g, '""') + '"' : v; };
  var lines = [], add = function(a) { lines.push(a.map(q).join(",")); };
  add(["Reports", d.range.from, d.range.to]); add([]);
  add(["Day", "Answered", "Missed", "Outgoing", "Voicemail", "Likely spam", "Minutes on calls"]);
  d.daily.forEach(function(x) { add([x.day, x.answered, x.missed, x.outgoing, x.voicemail, x.spam, Math.round(x.callSecs / 60)]); });
  add([]); add(["Person", "Answered", "Made", "Made and answered", "Minutes on calls", "Missed returned", "Still claimed"]);
  d.people.forEach(function(p) { add([p.name, p.answered, p.outgoing, p.outgoingConnected, Math.round(p.callSecs / 60), p.missedDealt, p.claimedOpen]); });
  add([]); add(["Number", "Calls", "Answered", "Missed", "Voicemail", "Likely spam"]);
  d.numbers.forEach(function(n) { add([n.did === "-" ? n.label : rpUkNumber(n.label), n.incoming, n.answered, n.missed, n.voicemail, n.spam]); });
  add([]); add(["Hour", "Answered", "Missed"]);
  d.hourly.forEach(function(h) { add([("0" + h.hour).slice(-2) + ":00", h.answered, h.missed]); });
  var blob = new Blob([lines.join(NL) + NL], { type: "text/csv" });
  var a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "calls-" + d.range.from + "-to-" + d.range.to + ".csv";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function() { URL.revokeObjectURL(a.href); }, 5000);
}

// ── menu + settings ────────────────────────────────────────────
var settingsBackup = null, settingsReturnView = "dial", settingsTab = "";
// tab: open on this tab instead of the last one used.
function openSettings(tab) {
  var from = currentViewName();
  if (from !== "settings") settingsReturnView = from;
  // Picking/adding an account in the form switches activeAccountId right away;
  // remember it so Cancel can put it back.
  settingsBackup = { activeAccountId: activeAccountId };
  // Re-check push each time Settings opens so its line is always current.
  if (inAndroidWebView()) registerPush();
  document.getElementById("set-dev").checked = settings.devMode;
  document.getElementById("set-quicktext").value = settings.quickText || "";
  document.getElementById("set-mobile").value = settings.mobileNumber || "";
  document.getElementById("sim-auto-row").classList.toggle("hidden", !simPlugin());
  document.getElementById("set-sim-auto").checked = simAuto();
  renderSinkSettings();
  renderAccountSelect();
  renderStaffLocation();
  renderSessionState();
  loadGoogleState();
  loadBlocked();
  // Device only has something to show in the Android app (location) or a
  // browser that can pick audio outputs.
  var devTab = document.querySelector('#set-tabs [data-tab="device"]');
  devTab.classList.toggle("hidden", document.getElementById("loc-box").classList.contains("hidden") && document.getElementById("sink-box").classList.contains("hidden"));
  if (!tab) { try { tab = localStorage.getItem("vb_settings_tab") || "account"; } catch (e) { tab = "account"; } }
  settingsTab = "";
  switchView("settings");
  setSettingsTab(tab);
}

// Settings (the ☰ menu) is one screen with tabs: Account, Calls, Voicemail,
// Blocked, Limits, Retention, Device, Quick text. The last one used opens next time.
// Voicemail saves as it changes, so they have no Save button.
function setSettingsTab(tab) {
  var btn = document.querySelector('#set-tabs [data-tab="' + tab + '"]');
  if (!btn || btn.classList.contains("hidden")) tab = "account";
  if (settingsTab === "voicemail" && tab !== "voicemail") leaveVoicemail();
  var was = settingsTab;
  settingsTab = tab;
  document.querySelectorAll("#set-tabs button").forEach(function(b) { b.classList.toggle("active", b.getAttribute("data-tab") === tab); });
  document.querySelectorAll("#view-settings .set-pane").forEach(function(p) { p.classList.toggle("hidden", p.getAttribute("data-pane") !== tab); });
  document.getElementById("set-foot").classList.toggle("hidden", tab === "voicemail" || tab === "limits" || tab === "retention" || tab === "privacy" || tab === "audit");
  if (tab !== was) {
    if (tab === "voicemail") loadVoicemail();
    if (tab === "limits") loadCallLimits();
    if (tab === "retention") loadRetention();
    if (tab === "audit") loadAudit(false);
  }
  btn = document.querySelector('#set-tabs [data-tab="' + tab + '"]');
  if (btn && btn.scrollIntoView) btn.scrollIntoView({ block: "nearest", inline: "nearest" });
  try { localStorage.setItem("vb_settings_tab", tab); } catch (e) {}
}

// ── Staff location tracking (Android app only) ─────────────────
// Signs an employee in with their Odoo Attendances PIN; the native
// StaffLocation plugin then sends a location every 15 minutes in the
// background (see android/.../LocationWorker.java and src/staff.ts).
function staffPlugin() {
  var Cap = window.Capacitor;
  if (!Cap || !Cap.isNativePlatform || !Cap.isNativePlatform()) return null;
  return (Cap.Plugins && Cap.Plugins.StaffLocation) || null;
}
function staffTime(ms) {
  if (!ms) return "never";
  var d = new Date(ms);
  return d.toLocaleDateString([], { day: "numeric", month: "short" }) + " " + d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
function renderStaffLocation() {
  var SL = staffPlugin();
  var box = document.getElementById("loc-box");
  if (!SL) { box.classList.add("hidden"); return; }
  box.classList.remove("hidden");
  SL.status().then(showStaffStatus).catch(function() {});
}
function showStaffStatus(s) {
  document.getElementById("loc-signed-in").classList.toggle("hidden", !s.signedIn);
  document.getElementById("loc-signed-out").classList.toggle("hidden", !!s.signedIn);
  var st = document.getElementById("loc-status");
  if (!s.signedIn) {
    st.textContent = "Not tracking.";
    loadStaffEmployees();
    return;
  }
  document.getElementById("loc-name").textContent = s.name;
  var warn = [];
  if (s.location !== "granted") warn.push("location permission off");
  else if (s.background !== "granted") warn.push("location not set to 'Allow all the time'");
  if (!s.batteryUnrestricted) warn.push("battery saving on");
  st.innerHTML = "";
  var line = document.createElement("div");
  line.textContent = "Last reading " + staffTime(s.lastFixAt) + ", last sent " + staffTime(s.lastSentAt) + (s.lastError ? " (" + s.lastError + ")" : "");
  st.appendChild(line);
  if (warn.length) {
    var w = document.createElement("div");
    w.className = "loc-warn";
    w.textContent = "⚠ " + warn.join(", ") + ". Also allow Autostart.";
    st.appendChild(w);
  }
}
function loadStaffEmployees() {
  var sel = document.getElementById("loc-employee");
  fetch(API + "/staff/employees").then(function(r) { return r.json(); }).then(function(d) {
    sel.innerHTML = "";
    var list = d.employees || [];
    if (!list.length) {
      var o = document.createElement("option");
      o.textContent = "No employees have a PIN";
      sel.appendChild(o);
      return;
    }
    list.forEach(function(e) {
      var o = document.createElement("option");
      o.value = e.id;
      o.textContent = e.name;
      sel.appendChild(o);
    });
  }).catch(function() {});
}
function staffSignIn() {
  var SL = staffPlugin();
  if (!SL) return;
  var st = document.getElementById("loc-status");
  var pinEl = document.getElementById("loc-pin");
  var id = parseInt(document.getElementById("loc-employee").value, 10);
  if (!id || !pinEl.value) { st.textContent = "Pick your name and enter your PIN."; return; }
  st.textContent = "Signing in…";
  fetch(API + "/staff/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ employee_id: id, pin: pinEl.value })
  }).then(function(r) { return r.json(); }).then(function(d) {
    pinEl.value = "";
    if (!d.token) { st.textContent = d.error || "Sign-in failed."; return; }
    return SL.signIn({ token: d.token, name: d.employee.name, url: API }).then(function() {
      return SL.requestLocation();
    }).then(showStaffStatus);
  }).catch(function() { st.textContent = "Sign-in failed (no connection?)."; });
}
function staffSignOut() {
  var SL = staffPlugin();
  if (SL) SL.signOut().then(showStaffStatus).catch(function() {});
}
function staffFixPermissions() {
  var SL = staffPlugin();
  if (SL) SL.requestLocation().then(showStaffStatus).catch(function() {});
}
function staffBattery() {
  var SL = staffPlugin();
  if (SL) SL.openBatterySettings();
}
function staffAutostart() {
  var SL = staffPlugin();
  if (SL) SL.openAutostartSettings();
}
function cancelSettings() {
  if (settingsBackup) activeAccountId = settingsBackup.activeAccountId;
  settingsBackup = null;
  closeSettings();
}
function closeSettings() {
  if (settingsTab === "voicemail") leaveVoicemail();
  settingsTab = "";
  if (currentViewName() === "settings") switchView(settingsReturnView || "dial");
}

// ── SIP account management ─────────────────────────────────────
var editingAccountId = null;
function renderAccountSelect() {
  var sel = document.getElementById("set-account");
  var active = activeAccount();
  editingAccountId = active ? active.id : null;
  var html = "";
  for (var i = 0; i < accounts.length; i++) {
    var a = accounts[i];
    html += '<option value="' + esc(a.id) + '"' + (activeAccountId === a.id ? " selected" : "") + '>' + esc(a.name) + ' — ' + esc(a.username) + '@' + esc(a.domain) + '</option>';
  }
  html += '<option value="__new">＋ New account…</option>';
  sel.innerHTML = html;
  if (active) loadAccountIntoForm(active);
  document.getElementById("account-editor").classList.remove("hidden");
}
function loadAccountIntoForm(a) {
  document.getElementById("acc-name").value = a.name || "";
  document.getElementById("acc-username").value = a.username || "";
  document.getElementById("acc-password").value = a.password || "";
  document.getElementById("acc-server").value = a.server || "";
  document.getElementById("acc-transport").value = a.transport || "wss";
  document.getElementById("acc-domain").value = a.domain || "";
  document.getElementById("acc-callerid").value = a.callerId || "";
}
function onAccountSelect() {
  var id = document.getElementById("set-account").value;
  if (id === "__new") { newAccount(); return; }
  activeAccountId = id;
  var a = activeAccount();
  editingAccountId = id;
  if (a) loadAccountIntoForm(a);
}
function newAccount() {
  activeAccountId = "";
  editingAccountId = "__new";
  var a = { id: "", name: "New account", username: "", password: "", server: DEFAULT_WS, transport: "wss", domain: "", callerId: "" };
  loadAccountIntoForm(a);
  var sel = document.getElementById("set-account");
  sel.value = "__new";
}
function saveAccount() {
  var a = {
    id: editingAccountId === "__new" ? "acc-" + Date.now() : editingAccountId,
    name: document.getElementById("acc-name").value.trim() || "Account",
    username: document.getElementById("acc-username").value.trim(),
    password: document.getElementById("acc-password").value,
    server: document.getElementById("acc-server").value.trim() || DEFAULT_WS,
    transport: document.getElementById("acc-transport").value,
    domain: document.getElementById("acc-domain").value.trim() || PV.defaultDomain,
    callerId: document.getElementById("acc-callerid").value.trim()
  };
  if (!a.username) { alert("Username is required"); return false; }
  var found = -1;
  for (var i = 0; i < accounts.length; i++) if (accounts[i].id === a.id) { found = i; break; }
  if (found >= 0) accounts[found] = a; else accounts.push(a);
  activeAccountId = a.id;
  editingAccountId = a.id;
  persistAccounts();
  renderAccountSelect();
  updateAccountHeader();
  setStatus("💾 Saved — reconnect to apply", false);
  return true;
}
function deleteAccount() {
  if (accounts.length <= 1) { alert("Need at least one account"); return; }
  var id = editingAccountId === "__new" ? null : editingAccountId;
  if (!id) return;
  var next = [];
  for (var i = 0; i < accounts.length; i++) if (accounts[i].id !== id) next.push(accounts[i]);
  accounts = next;
  if (activeAccountId === id) activeAccountId = accounts[0].id;
  persistAccounts();
  renderAccountSelect();
  updateAccountHeader();
}
function updateAccountHeader() {
  var a = activeAccount();
  if (!a) return;
  // Always show the actual registered username alongside the free-text
  // name — editing an account's credentials without also updating its
  // display name (e.g. switching a device from extension 201 to 202)
  // previously left the header showing the old extension, looking like
  // the switch hadn't taken effect even though it had.
  var label = a.name || "";
  var extTag = "Ext " + (a.username || "?");
  document.getElementById("acc-name-display").textContent = label && label.indexOf(a.username) === -1 ? label + " (" + extTag + ")" : (label || extTag);
  document.getElementById("acc-caller-display").textContent = "Caller ID: " + (a.callerId || "—");
}
function applyAndReconnect() {
  // persist any pending form edit before reconnecting
  if (editingAccountId && !saveAccount()) return;
  settings.devMode = document.getElementById("set-dev").checked;
  settings.quickText = document.getElementById("set-quicktext").value;
  settings.mobileNumber = document.getElementById("set-mobile").value.trim();
  saveSettings();
  updateMobileBtn();
  settingsBackup = null;
  closeSettings();
  teardownSoftphone();
  if (settings.devMode) { setStatus("🛠 Dev mode", false); }
  else { initSoftphone(); }
}
function teardownSoftphone() {
  clearTimeout(regTimer);
  try { if (sipSession) sipSession.dispose(); } catch (e) {}
  try { if (sipUA) sipUA.stop(); } catch (e) {}
  sipUA = null; sipSession = null; currentCall = null;
  renderCallUI();
}

// ── softphone init ─────────────────────────────────────────────
// Wire the remote audio track to an <audio> element so we can actually hear
// the other party. sip.js does NOT auto-play remote media — both the inbound
// (Invitation) and outbound (Inviter) paths must do this, or calls are one-way
// (you hear nothing on the outbound leg). Works for both, with a retry loop
// because the peer connection is created asynchronously during invite/answer.
// One shared <audio> element for the remote party. Built from the receiver's
// track rather than only from the "track" event, because on an incoming call
// that event fires the instant the call is answered (often before we hook it)
// and the offer may carry no stream id, leaving evt.streams empty — either way
// the call connected with full RTP both ways but nothing was ever played.
var remoteAudioEl = null;
function playRemoteStream(stream) {
  if (!remoteAudioEl) {
    remoteAudioEl = document.createElement("audio");
    remoteAudioEl.autoplay = true;
    document.body.appendChild(remoteAudioEl);
    applySink(remoteAudioEl, "call");
  }
  remoteAudioEl.srcObject = stream;
  remoteAudioEl.play().catch(function() {});
}
function ensureRemoteAudio(session) {
  try {
    var pc = session && session.sessionDescriptionHandler && session.sessionDescriptionHandler.peerConnection;
    if (!pc) return;
    var tracks = pc.getReceivers().map(function(r) { return r.track; }).filter(function(t) { return t && t.kind === "audio" && t.readyState === "live"; });
    if (!tracks.length) return;
    if (remoteAudioEl && remoteAudioEl.srcObject && remoteAudioEl.srcObject.getAudioTracks().length) return;
    playRemoteStream(new MediaStream(tracks));
  } catch (e) {}
}
function clearRemoteAudio() {
  if (!remoteAudioEl) return;
  try { remoteAudioEl.srcObject = null; remoteAudioEl.remove(); } catch (e) {}
  remoteAudioEl = null;
}
function attachRemoteAudio(session) {
  var tries = 0;
  function wire() {
    var pc = null;
    try { pc = session.sessionDescriptionHandler && session.sessionDescriptionHandler.peerConnection; } catch (e) {}
    if (pc && pc.ontrack !== undefined) {
      pc.ontrack = function(evt) {
        if (evt.track && evt.track.kind === "audio") {
          playRemoteStream((evt.streams && evt.streams[0]) || new MediaStream([evt.track]));
        }
      };
      ensureRemoteAudio(session);
      return;
    }
    if (++tries < 50) setTimeout(wire, 100);
  }
  wire();
}

// ── Android app (Capacitor) push registration ──────────────────
// Only runs inside the native shell. Ties this device's FCM token to the SIP
// extension it registers as, so the worker can wake the app for inbound calls.
var pushListenerAdded = false;
function nativePush() {
  var Cap = window.Capacitor;
  if (!Cap || !Cap.isNativePlatform || !Cap.isNativePlatform()) return null;
  return (Cap.Plugins && Cap.Plugins.PushNotifications) || null;
}
// Each step's outcome goes to the worker (GET /push/status) and to Settings,
// so a phone that never registers says why: permission refused, an FCM error,
// or no account yet.
function reportPush(status, token) {
  var el = document.getElementById("push-state");
  if (el) { el.textContent = "Incoming calls when the app is closed: " + status; el.classList.remove("hidden"); }
  // "000" files a report from a phone with no account yet.
  var a = activeAccount();
  var ext = (a && a.username) || "000";
  var body = token ? { token: token, extension: ext } : { status: status, extension: ext };
  fetch(API + "/push/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  }).catch(function() {});
}
// Android WebViews put "; wv)" in their user agent; Chrome doesn't.
function inAndroidWebView() { return navigator.userAgent.indexOf("; wv)") >= 0; }
function registerPush() {
  var PN = nativePush();
  if (!PN) {
    // Inside the app this means the native bridge didn't load, so the page
    // can't reach push at all; in a browser it's expected.
    if (inAndroidWebView()) {
      var Cap = window.Capacitor;
      reportPush(!Cap ? "app bridge not loaded on " + location.host : "push plugin missing (plugins: " + Object.keys(Cap.Plugins || {}).join(", ") + ")");
    }
    return;
  }
  if (!activeAccount()) { reportPush("no SIP account set up yet"); return; }
  if (!pushListenerAdded) {
    pushListenerAdded = true;
    PN.addListener("registration", function(t) {
      if (t && t.value) reportPush("on", t.value);
      else reportPush("FCM gave no token");
    });
    PN.addListener("registrationError", function(e) {
      reportPush("FCM error: " + ((e && (e.error || e.message)) || "unknown"));
    });
  }
  PN.checkPermissions().then(function(p) {
    if (p && p.receive === "granted") return p;
    return PN.requestPermissions();
  }).then(function(r) {
    if (r && r.receive === "granted") return PN.register();
    reportPush("notifications not allowed (" + (r && r.receive) + "). Allow them for Call Vault in Android Settings, then reopen the app");
  }).catch(function(e) {
    reportPush("setup failed: " + ((e && e.message) || e));
  });
}

// Native app only: MainActivity leaves a short-lived cookie when the person
// tapped the incoming-call notification, meaning "answer as soon as it arrives".
// Timestamp of a fresh tap-to-answer cookie, or 0. Peeking doesn't consume it.
function autoAnswerStamp() {
  // No regex/backslashes here: this file is a template literal, which strips them.
  var parts = String(document.cookie || "").split(";");
  var stamp = 0;
  for (var i = 0; i < parts.length; i++) {
    var kv = parts[i].split("=");
    if (kv[0].trim() === "vb_autoanswer") stamp = Number(kv[1]) || 0;
  }
  return (stamp && Date.now() - stamp < PV.autoAnswerWindowMs) ? stamp : 0;
}
function consumeAutoAnswer() {
  var fresh = autoAnswerStamp() > 0;
  document.cookie = "vb_autoanswer=; Max-Age=0; Path=/";
  return fresh;
}

function initSoftphone() {
  var el = document.getElementById("phone-status");
  if (typeof SIP === "undefined") { setStatus("❌ sip.js missing", true); return; }
  var acc = activeAccount();
  if (!acc) { setStatus("❌ No SIP account configured", true); return; }
  updateAccountHeader();
  if (!acc.username || !acc.password) { setStatus("Add your extension and password in Settings → Account", true); return; }
  setStatus("Connecting…", false);
  try {
    sipUA = new SIP.UserAgent({
      uri: SIP.UserAgent.makeURI("sip:" + acc.username + "@" + (acc.domain || PV.defaultDomain)),
      // CRLF pings keep NAT/proxies from idling the socket out, and make a
      // dead one fail (→ onDisconnect → reconnect) instead of hanging silently.
      transportOptions: { server: acc.server || DEFAULT_WS, keepAliveInterval: PV.wsKeepAliveSec },
      authorizationUsername: acc.username,
      authorizationPassword: acc.password,
      sessionDescriptionHandlerFactoryOptions: { constraints: { audio: true, video: false } }
    });
  } catch(e) { setStatus("❌ Init: " + e.message, true); return; }

  // Events from a UA that has since been torn down (stop() fires its own
  // disconnect/unregister) must not touch the current one.
  var ua = sipUA;
  sipRegistered = false;
  sipStartedAt = Date.now();
  var registerer = new SIP.Registerer(sipUA, { expires: 3600 });
  registerer.stateChange.on(function(state) {
    if (ua !== sipUA) return;
    if (state === SIP.RegistererState.Registered) { clearTimeout(regTimer); sipRegistered = true; reconnectDelay = 0; setStatus("✅ Registered", false); registerPush(); }
    else if (state === SIP.RegistererState.Unregistered) { clearTimeout(regTimer); sipRegistered = false; setStatus("❌ Unregistered", true); scheduleReconnect(); }
    else setStatus("⏳ " + state, false);
  });

  sipUA.delegate = {
    onDisconnect: function(err) {
      if (ua !== sipUA) return;
      sipRegistered = false;
      setStatus("❌ Connection lost" + (err && err.message ? " (" + err.message + ")" : ""), true);
      scheduleReconnect();
    },
    onInvite: function(inv) {
      // Already ringing or on a call — send the same 486 (Busy Here) a
      // hardware desk phone's firmware would send automatically. The
      // dialplan turns that into DIALSTATUS=BUSY and routes to voicemail
      // instead of just failing the call; this session's own active call
      // is left completely untouched.
      if (currentCall) { inv.reject({ statusCode: 486 }).catch(function() {}); return; }
      // Call reached the page — drop the native "incoming call" notification
      // (it would keep ringing over the in-page ringtone otherwise).
      var PN = nativePush();
      if (PN && PN.removeAllDeliveredNotifications) PN.removeAllDeliveredNotifications().catch(function() {});
      sipSession = inv;
      var cidName = String(inv.remoteIdentity.displayName || "").trim();
      currentCall = { id: inv.request.callId, dir: "in", remote: inv.remoteIdentity.uri.user || cidName, state: "ringing" };
      // Caller-ID name only when it's a real name, not the number again.
      if (/[a-z]/i.test(cidName) && cidName !== currentCall.remote) currentCall.cidName = cidName;
      renderCallUI();
      logCallEvent("ring");
      startRingtone();
      showCallNotification(callerLabel());
      if (consumeAutoAnswer()) setTimeout(function() { if (currentCall && currentCall.state === "ringing") answerCall(); }, PV.autoAnswerDelayMs);
      inv.stateChange.on(function(state) {
        if (state === SIP.SessionState.Established) {
          stopRingtone(); ensureRemoteAudio(inv); currentCall.state = "active"; currentCall.answeredAt = Date.now(); renderCallUI(); logCallEvent("answer");
          // "Transfer to extension" on the incoming popup: answered only to pass it on.
          if (ringXferTo && sipSession === inv) { var to = ringXferTo; ringXferTo = ""; noteTransfer("Transferred to " + to + " before answering"); referTo(inv, sipTarget(to)); }
        }
        if (state === SIP.SessionState.Terminated) { stopRingtone(); if (sipSession === inv) { logHangup(); resetCall(); } }
      });
      // Remote audio is attached once actually answered (see answerCall) —
      // wiring it here would arm attachRemoteAudio's retry loop while the
      // call just sits ringing, and it'd give up (after 5s) before the
      // peer connection exists if the person takes longer than that to pick
      // up.
    }
  };

  sipUA.start().then(function() { registerer.register(); });

  // If the server never answers, stop hanging and surface a clear error.
  clearTimeout(regTimer);
  regTimer = setTimeout(function() {
    if (ua !== sipUA) return;
    setStatus("❌ Server unreachable (timeout)", true);
    try { sipUA.stop(); } catch (e) {}
    sipUA = null;
    scheduleReconnect();
  }, REG_TIMEOUT_MS);
}

// ── keep the softphone registered ─────────────────────────────
// The WebSocket drops on network blips, PC sleep, or a server restart, and
// sip.js doesn't reconnect by itself, so rebuild the connection (what Save
// does by hand) with backoff. Never while a call is up: it would end it.
var sipRegistered = false, sipStartedAt = 0, reconnectTimer = null, reconnectDelay = 0;
function scheduleReconnect() {
  if (reconnectTimer) return;
  reconnectDelay = Math.min(Math.max(reconnectDelay * 2, PV.reconnectMinMs), PV.reconnectMaxMs);
  setStatus("⏳ Reconnecting in " + Math.round(reconnectDelay / 1000) + "s…", true);
  reconnectTimer = setTimeout(function() { reconnectTimer = null; ensureRegistered(true); }, reconnectDelay);
}
function ensureRegistered(now) {
  if (settings.devMode || !bootStarted || currentCall) return;
  if (sipUA && sipRegistered && sipUA.isConnected()) return;
  // Still connecting, or a backed-off retry is already queued: leave it,
  // unless asked to retry right now (network just came back).
  if (!now && (reconnectTimer || (sipUA && Date.now() - sipStartedAt < REG_TIMEOUT_MS))) return;
  clearTimeout(reconnectTimer); reconnectTimer = null;
  teardownSoftphone();
  initSoftphone();
}
// Check right away when the network or the PC comes back, and periodically.
window.addEventListener("online", function() { reconnectDelay = 0; ensureRegistered(true); });
document.addEventListener("visibilitychange", function() { if (document.visibilityState === "visible") { ensureRegistered(); if (bootStarted) loadRouteState(); } });
setInterval(ensureRegistered, PV.reconnectCheckMs);

// ── boot ───────────────────────────────────────────────────────
function applyBoot() {
  updateAudioHint();
  updateAccountHeader();
  loadHistory();
  loadT9Corpus();
  loadRouteState();
  // Don't wait for SIP to register: the push token is what lets a closed app
  // take calls, so get it even when the connection is slow or failing.
  registerPush();
  if (settings.devMode) { setStatus("🛠 Dev mode", false); return; }
  loadSipJs().then(initSoftphone).catch(function(e) { setStatus("❌ " + e.message, true); });
}
applyAllParams();
var bootStarted = false;
function applyBootOnce() { if (bootStarted) return; bootStarted = true; applyBoot(); }
// ── Setup link from the onboarding email ──────────────────────
// Odoo emails new users the install steps and a one-time link,
// voip.ihpltd.co.uk/dashboard?setup=<token> (src/users.ts handleSetupLink).
// In the app (opened by the link, or already running when it's tapped) it is
// traded at /auth/setup for the extension and its SIP password, which become
// this phone's account. In a browser it asks first, so tapping the email
// before installing the app doesn't use the link up.
function setupTokenIn(url) { var m = /[?&]setup=([A-Za-z0-9_-]+)/.exec(String(url || "")); return m ? m[1] : ""; }
function inNativeApp() { var Cap = window.Capacitor; return !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform()) || inAndroidWebView(); }
// Resolves once any link has been dealt with, so boot() starts on the new account.
function checkSetupLink() {
  var t = setupTokenIn(location.search);
  if (t) { try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) {} }
  if (!inNativeApp()) { if (t) showSetupModal("browser", t); return Promise.resolve(); }
  var Cap = window.Capacitor, AppPlugin = Cap && Cap.Plugins && Cap.Plugins.App;
  if (AppPlugin && AppPlugin.addListener) AppPlugin.addListener("appUrlOpen", function(e) { var x = setupTokenIn(e && e.url); if (x) redeemSetup(x); });
  var launch = t ? Promise.resolve(t) : AppPlugin && AppPlugin.getLaunchUrl
    ? AppPlugin.getLaunchUrl().then(function(r) { return setupTokenIn(r && r.url); }).catch(function() { return ""; })
    : Promise.resolve("");
  var done = launch.then(function(x) { return x ? redeemSetup(x) : null; });
  // Never hold the app up for long on a slow server.
  return Promise.race([done, new Promise(function(res) { setTimeout(res, 8000); })]).catch(function() {});
}
function redeemSetup(t) {
  // The launch URL stays the same while the app runs: don't redeem it twice.
  try { if (localStorage.getItem("vb_setup_done") === t) return Promise.resolve(); } catch (e) {}
  return rawFetch(API + "/auth/setup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: t }) })
    .then(function(r) { return r.json().then(function(d) { return { ok: r.ok && d.ok, d: d }; }); })
    .then(function(res) {
      var d = res.d || {};
      if (!res.ok) { showSetupModal("error", d.error || "Setup failed. Ask for a new link."); return; }
      try { localStorage.setItem("vb_setup_done", t); } catch (e) {}
      var a = activeAccount();
      if (!a) { a = defaultAccounts()[0]; accounts.push(a); }
      a.username = String(d.ext);
      a.password = d.password;
      a.callerId = defaultCallerId(d.ext);
      if (!a.server) a.server = DEFAULT_WS;
      if (!a.domain) a.domain = PV.defaultDomain;
      activeAccountId = a.id;
      try { localStorage.setItem("vb_accounts", JSON.stringify(accounts)); localStorage.setItem("vb_activeAccount", activeAccountId); } catch (e) {}
      sessionToken = d.token || "";
      sessionInfo = d.user || null;
      sessionError = "";
      try { localStorage.setItem("vb_session", sessionToken); } catch (e) {}
      renderSessionState();
      updateAccountHeader();
      // Already running on another account: reconnect as this one.
      if (bootStarted && !settings.devMode) { teardownSoftphone(); loadSipJs().then(initSoftphone).catch(function() {}); loadHistory(); registerPush(); }
      showSetupModal("done", (d.user && d.user.name ? d.user.name + ", you" : "You") + "'re set up on extension " + d.ext + ".");
    }).catch(function() { showSetupModal("error", "Can't reach the server. Check the phone is online, then tap the link in your email again."); });
}
function showSetupModal(kind, arg) {
  var title = document.getElementById("setup-title"), text = document.getElementById("setup-text"), acts = document.getElementById("setup-actions");
  acts.innerHTML = "";
  function btn(label, cls, fn) { var b = document.createElement("button"); b.textContent = label; if (cls) b.className = cls; b.onclick = fn; acts.appendChild(b); }
  if (kind === "browser") {
    title.textContent = "Install the app first";
    text.textContent = "On an Android phone: install the Call Vault app, then tap the link in your email again and the app sets itself up. The link works once.";
    var a = document.createElement("a"); a.href = "/app/"; a.className = "go"; a.textContent = "Install the app"; acts.appendChild(a);
    btn("Use this browser instead", "", function() { closeSetupModal(); redeemSetup(arg); });
  } else if (kind === "done") {
    title.textContent = "All set";
    text.textContent = arg + " Allow the microphone and notifications when asked, so calls can ring. 999 and 112 dialled in the app go out over your mobile network, so the emergency services get your real location.";
    btn("OK", "go", closeSetupModal);
  } else {
    title.textContent = "Setup link";
    text.textContent = arg;
    btn("Close", "", closeSetupModal);
  }
  document.getElementById("setup-modal").classList.remove("hidden");
}
function closeSetupModal() { document.getElementById("setup-modal").classList.add("hidden"); }

function boot() {
  // Merge server-side settings (D1) over localStorage, then start. SIP
  // accounts/activeAccount are deliberately excluded — those are per-device
  // identity (see persistAccounts), not a shared preference.
  // If the app was opened from a ringing-call notification, the caller is
  // waiting on us to register: start SIP right away instead of after the
  // settings round trip (which can still merge in afterwards).
  if (autoAnswerStamp()) applyBootOnce();
  fetch(API + "/settings").then(function(r){return r.json();}).then(function(d){
    var s = d.settings || {};
    if (s.devMode === "1") settings.devMode = true;
    if (s.quickText) settings.quickText = s.quickText;
    if (s.mobileNumber) settings.mobileNumber = s.mobileNumber;
    updateMobileBtn();
    if (s.favourites) {
      try {
        var f = JSON.parse(s.favourites);
        if (Array.isArray(f)) favourites = f;
      } catch (e) {}
    }
    applyBootOnce();
  }).catch(applyBootOnce);
  // Calls from numbers that only became contacts later have no name yet —
  // link them up, then redraw the lists if anything changed.
  fetch(API + "/call-history/resolve-names", { method: "POST" }).then(function(r) { return r.json(); }).then(function(d) {
    if (d && d.linked > 0) refreshCallLists();
  }).catch(function() {});
}
document.addEventListener("DOMContentLoaded", function() { checkSetupLink().then(boot); });
document.addEventListener("DOMContentLoaded", apiMe);
document.addEventListener("DOMContentLoaded", checkAppUpdate);
document.addEventListener("DOMContentLoaded", loadParked);
// In the app, read the phone's contacts up front: SIM routing and History's
// names for SIM calls need them (asks for Contacts once).
document.addEventListener("DOMContentLoaded", function() {
  if (simPlugin() && nativeContacts()) loadDeviceContacts().then(function(l) { if (l.length && onDialView()) loadHistory(); });
});
</script>
</body>
</html>`;
  return new Response(html, { headers: { "Content-Type": "text/html;charset=utf-8", "Cache-Control": "no-store, no-cache, must-revalidate" } });
}
