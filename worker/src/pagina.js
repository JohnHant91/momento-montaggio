import { ELENCO_STILI } from './stili.js';
import { LUT } from './lut.js';
// Pagina della regia (una sola pagina, funziona da telefono e da PC).
export const PAGINA = `<!DOCTYPE html>
<html lang="it"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="theme-color" content="#F5F7F6" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#0C1414" media="(prefers-color-scheme: dark)"><meta name="color-scheme" content="light dark"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400..700&display=swap" rel="stylesheet">
<title>MOMENTO AGENCY AI</title>
<link rel="icon" type="image/svg+xml" href="/favicon.svg?v=1"><link rel="apple-touch-icon" href="/icona-192.png"><link rel="manifest" href="/manifest.webmanifest"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Momento AI">
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"}}</script>
<style>
@media print{header,.noprint,button{display:none!important}body{background:var(--card);color:#000}.card{border-color:#ccc;background:var(--card)}.mut{color:#555}a{color:#000}}
details.copione summary{cursor:pointer;list-style:none}details.copione[open]{border-color:var(--teal)}
:root{--teal:#0E9F9A;--teal2:#0B8782;--tealbg:#E3F4F3;--bg:#F4F2EE;--card:#FFFFFF;--line:#E6E2DA;--txt:#17171A;--mut:#8A8780;--warn:#E8930C;--err:#E5484D;--ok:#22A55B;--nero:#141416;--legno:#E9D9BC;--legno2:#D9C29A}
*{box-sizing:border-box}body{margin:0;font-family:"Inter",system-ui,-apple-system,Segoe UI,sans-serif;background:var(--bg);color:var(--txt);font-size:15px;-webkit-font-smoothing:antialiased}
header{position:fixed;left:0;top:0;bottom:0;width:236px;display:flex;flex-direction:column;gap:4px;padding:22px 14px 16px;background:var(--card);border-right:1px solid var(--line);z-index:30;overflow-y:auto}
body.dentro{padding-left:236px}body:not(.dentro) header{display:none}
.logo{display:flex;flex-direction:column;line-height:1;text-decoration:none;padding:2px 10px 18px}.logo b{font-family:"Inter",system-ui,sans-serif;font-weight:700;font-size:28px;letter-spacing:-1.3px;color:var(--teal)}.logo small{margin-top:4px;font-size:9.5px;font-weight:600;letter-spacing:1.7px;text-transform:uppercase;color:var(--mut)}
.logo:hover{opacity:.85}.sep,.sez{display:none}
header nav{display:flex;flex-direction:column;gap:2px;flex:1}
.gruppo{font-size:10.5px;font-weight:600;letter-spacing:1.4px;text-transform:uppercase;color:var(--mut);padding:16px 12px 6px}
.vm{display:flex;align-items:center;gap:11px;padding:9px 12px;border-radius:11px;color:#4a4843;font-size:14px;font-weight:500;text-decoration:none;white-space:nowrap;border:0;background:none;cursor:pointer;font-family:inherit;width:100%;text-align:left}
.vm svg{width:18px;height:18px;flex:none;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.vm:hover{background:var(--s2);color:var(--txt)}.vm.att{background:var(--tealbg);color:var(--teal2);font-weight:600}
.vm .num{margin-left:auto;font-size:11.5px;font-weight:600;color:var(--mut);font-variant-numeric:tabular-nums}.vm.att .num{color:var(--teal2)}
.piede{border-top:1px solid var(--line);padding-top:10px;margin-top:10px}
.ham,.barra{display:none}.ham[hidden]{display:none!important}.ham svg{width:22px;height:22px}
@media(max-width:900px){header{transform:translateX(-105%);transition:transform .3s cubic-bezier(.2,.75,.2,1);box-shadow:20px 0 60px rgba(20,20,22,.18);z-index:45;width:260px}header.aperto{transform:none}
 body.dentro{padding-left:0}.barra{display:flex;align-items:center;gap:10px;position:sticky;top:0;z-index:31;height:56px;padding:0 12px;background:rgba(255,255,255,.94);backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}body:not(.dentro) .barra{display:none}
 .barra .logo{flex-direction:row;align-items:baseline;gap:8px;padding:0}.barra .logo b{font-size:23px}.barra .logo small{margin:0}.ham{display:flex;padding:9px;width:auto}.barra .tit{margin-left:auto;font-size:13px;font-weight:600;color:var(--mut)}
 .velo-menu{position:fixed;inset:0;background:rgba(20,20,22,.3);z-index:44;display:none}header.aperto~.velo-menu{display:block}}
@media(min-width:901px){.lato{top:16px}}
main{max-width:1180px;margin:auto;padding:22px}
a{color:var(--teal)}h2{margin:28px 0 10px;font-size:13px;color:var(--mut);text-transform:uppercase;letter-spacing:1.2px;font-weight:600}h1{font-size:24px;margin:6px 0 4px;letter-spacing:-.5px}
button,.btn{background:var(--teal);color:#fff;border:0;border-radius:999px;padding:10px 18px;font-size:14px;font-weight:600;cursor:pointer;text-decoration:none;display:inline-block;transition:transform .15s,box-shadow .15s}
button:hover,.btn:hover{box-shadow:0 6px 18px -8px rgba(43,89,255,.7)}
button.sec,.btn.sec{background:var(--card);border:1px solid var(--line);color:var(--txt);box-shadow:none}button.rosso{background:var(--card);border:1px solid #f3c9ca;color:var(--err)}
button:disabled{opacity:.5}
input,textarea,select{width:100%;background:var(--card);border:1px solid var(--line);color:var(--txt);border-radius:12px;padding:11px 12px;font:inherit}
input:focus,textarea:focus,select:focus{outline:2px solid #c9d5ff;border-color:var(--teal)}
textarea{min-height:110px;resize:vertical}label{display:block;margin:16px 0 6px;font-weight:600;font-size:14px}.aiuto{color:var(--mut);font-size:13px;margin-top:5px}
.card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px 18px;margin:10px 0;box-shadow:0 1px 2px rgba(0,0,0,.03)}
.lav{display:block;color:inherit;text-decoration:none}.lav:hover{border-color:#c9d5ff}
.mut{color:var(--mut);font-size:13px}.riga{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.pill{font-size:12px;padding:3px 10px;border-radius:20px;background:var(--s2);color:#5f5c56;white-space:nowrap;font-weight:500}
.pill.pronto{background:#e3f6ea;color:var(--ok)}.pill.in_corso{background:#e7edff;color:var(--teal)}.pill.errore{background:#fde8e8;color:var(--err)}
.fasi{display:flex;gap:4px;margin:14px 0}.fasi div{flex:1;height:6px;border-radius:4px;background:var(--line)}.fasi .ok{background:var(--teal)}.fasi .ora{background:var(--teal);animation:p 1.2s infinite}
@keyframes p{50%{opacity:.4}}
.fasinomi{display:flex;gap:4px;font-size:11px;color:var(--mut)}.fasinomi span{flex:1;text-align:center}
.log{font-family:ui-monospace,Menlo,monospace;font-size:12.5px;max-height:320px;overflow:auto;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 12px}
.log div{padding:4px 0;border-bottom:1px solid #f1eee8}.log .warn{color:var(--warn)}.log .errore{color:var(--err)}.log b{color:var(--txt);font-weight:600}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px}
.tag{font-size:11px;text-transform:uppercase;padding:2px 8px;border-radius:6px;font-weight:700;color:#fff}
.youtube{background:#c4302b}.tiktok{background:#111}.instagram{background:#c13584}
table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid var(--line);padding:8px 6px;text-align:left;vertical-align:top;font-size:14px}th{color:var(--mut);font-weight:500}
ul{margin:6px 0;padding-left:20px}li{margin:3px 0}
.kv{display:grid;grid-template-columns:130px 1fr;gap:6px 12px;font-size:14px}.kv b{color:var(--mut);font-weight:500}
.vuoto{text-align:center;padding:40px 10px;color:var(--mut)}
.err{color:var(--err);margin-top:10px}
.studio{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px;margin-top:12px}
.stanza{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:12px 12px 6px;position:relative}
.stanza h3{margin:0 0 10px;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:var(--mut);font-weight:600}
.stanza.spenta{grid-column:1/-1}.posti{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:2px}.posti .scrivania{padding:6px;margin:0}.posti .av{width:40px;height:40px;font-size:19px}
.scrivania{display:flex;gap:12px;align-items:flex-start;padding:10px;border-radius:14px;cursor:pointer;margin-bottom:6px;transition:background .2s}
.scrivania:hover{background:var(--s2)}
.av{width:52px;height:52px;flex:none;border-radius:50%;display:grid;place-items:center;font-size:26px;background:var(--s2);border:3px solid var(--c,#345);position:relative}
.av:after{content:'';position:absolute;right:-2px;bottom:-2px;width:14px;height:14px;border-radius:50%;background:#c9c5bd;border:2px solid #fff}
.lavora .av{animation:bob 1.4s ease-in-out infinite,alone 1.8s infinite}
.riposo{opacity:.4}.lavora .av:after{background:var(--ok)}.coda .av:after{background:var(--warn)}.errore .av:after{background:var(--err)}
@keyframes bob{50%{transform:translateY(-3px)}}@keyframes alone{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--c) 60%,transparent)}100%{box-shadow:0 0 0 14px transparent}}
.chi{flex:1;min-width:0}.chi b{font-size:15px}.chi .ruolo{color:var(--mut);font-size:12px}
.schermo{margin-top:7px;background:var(--s2);border:1px solid var(--line);border-radius:10px;padding:7px 9px;font:12.5px/1.35 ui-monospace,Menlo,monospace;color:#3b3a37;min-height:34px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical}
.lavora .schermo{border-color:color-mix(in srgb,var(--c) 50%,var(--line))}
.lavora .schermo:after{content:'▋';animation:cur 1s steps(1) infinite;margin-left:2px}@keyframes cur{50%{opacity:0}}
.stato-ag{font-size:11px;font-weight:600;margin-left:6px;color:var(--mut)}.lavora .stato-ag{color:var(--ok)}.coda .stato-ag{color:var(--warn)}.errore .stato-ag{color:var(--err)}
.attivo{display:block;text-decoration:none;color:inherit}
.pannello{position:fixed;inset:auto 0 0 0;max-height:78vh;background:var(--card);border-top:1px solid var(--line);border-radius:22px 22px 0 0;padding:16px 18px 24px;overflow:auto;z-index:40;box-shadow:0 -20px 60px rgba(0,0,0,.15);max-width:760px;margin:auto}
.velo{position:fixed;inset:0;background:rgba(20,20,22,.25);z-index:39}
/* ---------- la sala: l'agenzia vista dall'alto ---------- */
.et-ag.pillola{background:rgba(20,20,22,.9);color:#fff;border-radius:999px;padding:5px 10px 5px 8px;font:600 12px/1 Inter,system-ui;display:flex;gap:6px;align-items:center;white-space:nowrap;box-shadow:0 6px 16px -6px rgba(0,0,0,.45);cursor:pointer;flex-direction:row}
.et-ag.pillola .pt{width:7px;height:7px;border-radius:50%;background:#9a968f}
.et-ag.carta{background:var(--card);border-radius:14px;padding:9px 11px;min-width:150px;max-width:220px;box-shadow:0 12px 30px -12px rgba(0,0,0,.35),0 0 0 1px rgba(0,0,0,.05);display:grid;grid-template-columns:1fr auto;gap:2px 10px;align-items:center;cursor:pointer;font-family:Inter,system-ui}
.et-ag.carta b{font-size:13px;color:#141416;grid-column:1}.et-ag.carta>span{font-size:11px;color:#77736b;grid-column:1;line-height:1.3}.et-ag.carta i{grid-column:2;grid-row:1/3;font-style:normal;background:#141416;color:#fff;border-radius:999px;padding:5px 9px;font-size:11px;font-weight:600;white-space:nowrap}
.et-ag.nuvola{display:flex;flex-direction:row;align-items:center;gap:6px;background:var(--card);border-radius:999px;padding:6px 11px 6px 8px;font:600 12.5px/1 Inter,system-ui;color:#141416;white-space:nowrap;cursor:pointer;box-shadow:0 0 0 2px #22A55B,0 10px 24px -10px rgba(0,0,0,.45);--c:#22A55B;animation:alone 1.6s ease-out infinite}
.et-ag.nuvola:after{content:'';position:absolute;left:50%;bottom:-6px;width:10px;height:10px;background:var(--card);transform:translateX(-50%) rotate(45deg);box-shadow:2px 2px 0 0 #22A55B}
.et-ag.nuvola.coda{box-shadow:0 0 0 2px #E8930C,0 10px 24px -10px rgba(0,0,0,.45);animation:none}.et-ag.nuvola.coda:after{box-shadow:2px 2px 0 0 #E8930C}
.et-ag.nuvola .ic{font-size:15px;line-height:1}.et-ag.nuvola .dd{display:flex;gap:3px;margin-left:2px}.et-ag.nuvola .dd i{width:5px;height:5px;border-radius:50%;background:#22A55B;animation:salta 1s infinite}
.et-ag.nuvola .dd i:nth-child(2){animation-delay:.15s}.et-ag.nuvola .dd i:nth-child(3){animation-delay:.3s}@keyframes salta{0%,60%,100%{transform:translateY(0);opacity:.5}30%{transform:translateY(-4px);opacity:1}}
.et-ag.carta b{display:flex;align-items:center;gap:6px}.et-ag.carta b .pt{width:8px;height:8px;border-radius:50%;background:#9a968f;flex:0 0 8px}.et-ag.carta.lavora b .pt{background:#22A55B;--c:#22A55B;animation:alone 1.3s ease-out infinite}.et-ag.carta.coda b .pt{background:#E8930C}
.et-ag.carta b .ic{font-size:14px;line-height:1}.et-ag.carta b em{font-style:normal;font-size:10.5px;font-weight:600;color:#22A55B;text-transform:uppercase;letter-spacing:.03em}.et-ag.carta.coda b em{color:#8a6a1f}.et-ag.carta .pp{display:inline-block;animation:p 1.2s infinite}
.et-ag.carta>span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.et-ag.carta.lavora{box-shadow:0 0 0 2px rgba(34,165,91,.45),0 12px 30px -12px rgba(0,0,0,.35)}
.et-ag.carta.coda i{background:#f3efe7;color:#8a6a1f}.et-ag.carta.scelto{box-shadow:0 0 0 2px var(--teal),0 12px 30px -12px rgba(0,0,0,.35)}
.etichette:not(.vicino) .et-ag.pillola{display:none}
.reelc{display:flex;gap:14px;align-items:flex-start}.reelc .reel-cop{flex:0 0 72px;height:128px;border-radius:10px;background:var(--s2);display:grid;place-items:center;font-size:26px;overflow:hidden}.reelc .reel-cop img{width:100%;height:100%;object-fit:cover}.reelc .reel-tit{color:inherit;text-decoration:none}.reelc.pausa{opacity:.75}.reelc.errore{border-color:var(--err)}.reelc .r_az{padding:6px 10px;font-size:13px;width:auto}
.chip{width:auto;padding:6px 12px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:inherit;font-size:13px;font-weight:600;text-decoration:none;cursor:pointer}.chip.att{background:var(--ink,#16302f);color:#fff;border-color:transparent}
.ar-griglia{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin:12px 0}.ar-car,.ar-file{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:4px;text-decoration:none;color:inherit;min-width:0}.ar-car span{font-size:30px}.ar-file b,.ar-car b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px}
.ar-ant{display:flex;align-items:center;justify-content:center;aspect-ratio:1;background:var(--s2);border-radius:10px;overflow:hidden;font-size:34px}.ar-ant img{width:100%;height:100%;object-fit:cover}
.ar-drop{border:2px dashed var(--line);border-radius:14px;padding:22px;text-align:center;color:var(--mut,#777);cursor:pointer}.ar-drop.su{border-color:var(--teal,#12a3a4);background:var(--tealbg)}
.ar-riga{display:grid;grid-template-columns:1fr 120px 70px;gap:8px;align-items:center;font-size:13px;margin-top:6px}.ar-riga span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ar-bar{height:6px;background:#eee;border-radius:4px;overflow:hidden}.ar-bar i{display:block;height:100%;width:0;background:var(--teal,#12a3a4)}
.giro{position:relative;margin-top:8px;border-radius:14px;overflow:hidden;background:#000;max-width:440px}
.giro-p{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain}.giro-p::-webkit-scrollbar{display:none}
.giro-p img{flex:0 0 100%;width:100%;aspect-ratio:4/5;object-fit:cover;scroll-snap-align:center;scroll-snap-stop:always;display:block;cursor:zoom-in}
.giro-n{position:absolute;top:10px;right:10px;background:#000a;color:#fff;font-size:12px;padding:3px 9px;border-radius:12px;pointer-events:none}
.giro-d{display:flex;gap:5px;justify-content:center;padding:7px 0 2px;max-width:440px}.giro-d i{width:6px;height:6px;border-radius:50%;background:#0003}.giro-d i.on{background:var(--teal)}
#vedi{position:fixed;inset:0;background:#000;z-index:9999;display:flex;flex-direction:column}
#vedi .giro-p{flex:1;min-height:0;align-items:center}#vedi .giro-p img{height:100%;aspect-ratio:auto;object-fit:contain;cursor:default}
#vedi .vd-su{display:flex;align-items:center;color:#fff;padding:10px 14px;gap:10px;font-size:14px}#vedi button{width:auto;background:#fff2;color:#fff;border:0;border-radius:20px;padding:6px 14px;font-size:16px}
#vedi .vd-fr{position:absolute;top:50%;transform:translateY(-50%);font-size:22px;padding:10px 14px}@media (hover:none){#vedi .vd-fr{display:none}}
.sl-fila img{cursor:zoom-in}
.sl-fila{display:flex;gap:8px;overflow-x:auto;margin-top:8px;padding-bottom:4px}.sl-fila img{height:190px;aspect-ratio:4/5;object-fit:cover;border-radius:10px;border:1px solid var(--line)}
.nota-chiara{background:color-mix(in srgb,#ff7aa2 12%,var(--card));border:1px solid color-mix(in srgb,#ff7aa2 35%,var(--line));border-radius:12px;padding:8px 12px;font-size:14px;margin:8px 0}
.cal{display:grid;grid-template-columns:300px 1fr;gap:18px;margin-top:14px;align-items:start}.cal-lato{background:var(--card);border:1px solid var(--line);border-radius:var(--r,16px);padding:6px 12px 14px;position:sticky;top:16px;max-height:calc(100vh - 40px);overflow:auto;box-shadow:var(--ombra)}
.cal-h{margin:12px 0 8px;font-size:16px}.cal-gr{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;color:var(--mut);margin:14px 0 6px}
.cal-voce{display:flex;gap:10px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:7px;margin:6px 0;position:relative;cursor:grab}.cal-voce.trascino{opacity:.45}
.cal-img{flex:0 0 40px;height:56px;border-radius:8px;background:var(--s2);display:grid;place-items:center;overflow:hidden;font-size:18px}.cal-img img{width:100%;height:100%;object-fit:cover}
.cal-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.cal-tx b{font-size:13px;line-height:1.25;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.cal-tx small{font-size:11.5px;color:var(--mut)}.cal-tx .pill{align-self:flex-start;font-size:10.5px;padding:2px 8px}
.cal-voce.p{flex-direction:column;align-items:stretch;padding:6px;gap:6px}.cal-voce.p .cal-img{flex:none;width:100%;height:auto;aspect-ratio:9/12}
.cal-x{position:absolute;top:4px;right:4px;width:22px;height:22px;padding:0;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;font-size:14px;line-height:1}
.cal-sett{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px}.cal-g{background:color-mix(in srgb,var(--card) 60%,transparent);border:1px solid var(--line);border-radius:14px;padding:8px;min-height:190px;transition:background .15s,border-color .15s}
.cal-g.oggi{border:2px solid var(--teal);background:var(--card)}.cal-g.passato{opacity:.55}.cal-g.su{background:var(--tealbg);border-color:var(--teal)}
.cal-gt{display:flex;align-items:baseline;gap:6px;margin-bottom:6px}.cal-gt span{font-size:11px;color:var(--mut);text-transform:lowercase}.cal-gt b{font-size:18px}.cal-gt em{font-style:normal;font-size:10.5px;font-weight:700;color:var(--teal2);margin-left:auto}
.cal-vuoto{color:var(--mut);font-size:12px;text-align:center;padding:18px 4px;opacity:.7}.cal-scegli{position:fixed;left:12px;right:12px;bottom:12px;z-index:50;max-width:520px;margin:auto}
.pal{--pr:#FF6B1A;--pb:#0F1B3D;--pp:#4A6FA5;--pc:#FBF6EE;--pl:#E8DFD2;margin-top:10px}
.pal-top{display:flex;align-items:flex-end;gap:18px;flex-wrap:wrap;margin:4px 0 14px}
.pal-mese{font:800 44px/0.95 Inter,system-ui;letter-spacing:-0.04em;color:var(--txt);margin:0}
.pal-mese small{display:block;font:500 14px/1.4 Inter,system-ui;letter-spacing:0;color:var(--mut);margin-top:6px}
.pal-nav{display:flex;gap:6px;margin-left:auto}.pal-nav button{width:auto;padding:7px 12px;border-radius:10px;background:var(--card);color:var(--txt);border:1px solid var(--line);font-weight:600}
.pal-tipi{display:flex;gap:8px;flex-wrap:wrap}
.pal-tipo{display:flex;align-items:center;gap:8px;padding:7px 12px 7px 9px;border-radius:999px;border:1px solid var(--line);background:var(--card);font:600 13px/1 Inter,system-ui;color:var(--txt);cursor:pointer;width:auto}
.pal-tipo b{font-variant-numeric:tabular-nums}.pal-tipo.spento{opacity:.4}
.pal-seg{width:10px;height:10px;border-radius:3px;flex:0 0 10px}
.s-reel{background:var(--pr)}.s-carosello{background:var(--pb)}.s-post{background:var(--pp)}.s-storie{background:none;border:2.5px solid var(--pr);border-radius:50%;width:11px;height:11px}
.pal-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:1px;background:var(--pl);border:1px solid var(--pl);border-radius:16px;overflow:hidden}
.pal-gs{background:var(--pc);padding:8px 10px;font:600 12px/1 Inter,system-ui;color:var(--mut)}
.pal-g{background:var(--card);min-height:132px;padding:8px 8px 10px;display:flex;flex-direction:column;gap:3px;min-width:0}
.pal-g.fuori{background:var(--pc)}.pal-g.fuori .pal-n{opacity:.35}.pal-g.passato{background:var(--pc)}.pal-g.passato .pal-r{opacity:.55}
.pal-g.su{outline:2px solid var(--pr);outline-offset:-2px}
.pal-n{display:flex;align-items:center;gap:6px;font:700 15px/1 Inter,system-ui;font-variant-numeric:tabular-nums;color:var(--txt);margin-bottom:4px}
.pal-g.oggi .pal-n b{background:var(--pr);color:#fff;border-radius:8px;padding:3px 6px;margin-left:-3px}
.pal-r{display:grid;grid-template-columns:auto auto 1fr auto;align-items:center;gap:6px;padding:4px 6px 4px 5px;border-radius:7px;text-decoration:none;color:var(--txt);font:500 12px/1.25 Inter,system-ui;cursor:grab;border-left:3px solid var(--c,var(--pp));background:color-mix(in srgb,var(--c,var(--pp)) 7%,transparent)}
.pal-r:hover{background:color-mix(in srgb,var(--c,var(--pp)) 15%,transparent)}.pal-r.trascino{opacity:.4}
.pal-r u{text-decoration:none;color:var(--c,var(--pp));font-size:10px;line-height:1}.pal-r i{font-style:normal;font-variant-numeric:tabular-nums;color:var(--mut);font-size:11px}
.pal-r span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;min-width:0}
.pal-r em{width:7px;height:7px;border-radius:50%;background:#C9C2B6;font-style:normal}
.pal-r em.ok{background:#22A55B}.pal-r em.att{background:var(--pr)}.pal-r em.er{background:#E5484D}
.pal-r.t-reel{--c:var(--pr)}.pal-r.t-carosello{--c:var(--pb)}.pal-r.t-post{--c:var(--pp)}
.pal-r.t-storie{border-left:0;background:none;padding-left:2px;cursor:default;color:var(--mut)}
.pal-r.t-storie:before{content:"";width:9px;height:9px;border-radius:50%;border:2px solid var(--pr)}
.pal-r.t-storie{grid-template-columns:auto 1fr}
.pal-senza{margin:14px 0 0;background:var(--card);border:1px dashed var(--pl);border-radius:14px;padding:10px 12px}
.pal-senza summary{cursor:pointer;font-weight:600}.pal-senza .pal-lista{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.pal-senza .pal-r{max-width:260px}
.pal-leg{display:flex;gap:14px;flex-wrap:wrap;margin-top:10px;font-size:12px;color:var(--mut)}.pal-leg span{display:flex;align-items:center;gap:6px}.pal-leg em{width:7px;height:7px;border-radius:50%;display:inline-block}
@media(prefers-color-scheme:dark){.pal{--pc:#101a1a;--pl:#22322F}.pal-r.t-carosello{--c:#7D93C9}}
@media(max-width:760px){.pal-mese{font-size:34px}.pal-grid{display:block;background:none;border:0}.pal-gs{display:none}
 .pal-g{min-height:0;border-radius:12px;margin-bottom:8px;border:1px solid var(--pl)}.pal-g.vuoto,.pal-g.fuori{display:none}
 .pal-n b:after{content:attr(data-gg);font-weight:500;color:var(--mut);margin-left:6px;font-size:13px}.pal-r{font-size:13.5px;padding:7px 8px}}
@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto}}
@media(max-width:900px){.cal{grid-template-columns:minmax(0,1fr)}.cal>*{min-width:0}.cal-lato{position:static;max-height:none}.cal-sett{grid-template-columns:repeat(7,minmax(118px,1fr));overflow-x:auto;padding-bottom:6px}}
.ap-h{display:flex;align-items:center;gap:8px;margin-top:26px}.ap{margin-bottom:12px}.ap-voce{border-top:1px solid var(--line);padding:10px 0}.ap-voce:first-of-type{border-top:0}.ap-voce.consigliata{background:var(--card)bea;border-radius:10px;padding:10px}.ap summary{cursor:pointer}
.lavorazioni{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px;margin:12px 0}.lz{display:flex;gap:10px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 12px;color:inherit;text-decoration:none}.lz .ic{font-size:22px}.lz .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.lz b{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lz small{font-size:12px;color:var(--mut)}
.avanz{height:6px;border-radius:9px;background:var(--s2);overflow:hidden}.avanz i{display:block;height:100%;background:linear-gradient(90deg,#12a3a4,#3fd0c9);border-radius:9px;transition:width .6s}
.filtri{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:2px 0 0}.filtri button{background:var(--card);color:#4d4b46;border:1px solid var(--line);padding:6px 12px;font-size:13px;font-weight:500;white-space:nowrap}.filtri button.on{background:var(--nero);color:#fff;border-color:var(--nero)}
.scrivi textarea{min-height:70px;margin-top:6px}.scrivi .riga{margin-top:8px}

.sala-canvas{position:absolute;inset:0;width:100%!important;height:100%!important;display:block;touch-action:none;cursor:grab}.sala-canvas:active{cursor:grabbing}
.etichette{position:absolute;inset:0;pointer-events:none;overflow:hidden}.etichette>div{position:absolute;left:0;top:0;pointer-events:auto;will-change:transform}
.et-ag{display:flex;flex-direction:column;align-items:center;gap:6px;transform-origin:50% 100%}
.et-nome{background:rgba(20,20,22,.92);color:#fff;border-radius:999px;padding:5px 10px 5px 8px;font:600 12px/1 Inter,system-ui;display:flex;gap:6px;align-items:center;white-space:nowrap;box-shadow:0 6px 16px -6px rgba(0,0,0,.45);cursor:pointer}
.et-nome .pt{width:7px;height:7px;border-radius:50%;background:#9a968f}.lavora .et-nome .pt{background:#3ddc84;box-shadow:0 0 0 3px rgba(61,220,132,.25)}.coda .et-nome .pt{background:#ffb020}.errore .et-nome .pt{background:#ff5a5f}
.et-nome .gu{background:var(--card);color:#111;border-radius:999px;padding:3px 7px;font-size:11px}.scelto .et-nome{background:var(--teal)}
.et-msg{background:var(--card);color:#2a2a2a;border-radius:12px;padding:6px 9px;font:500 11px/1.35 Inter,system-ui;width:max-content;max-width:190px;box-shadow:0 8px 20px -10px rgba(0,0,0,.35)}
.et-uff{font:700 12px/1 Inter,system-ui;letter-spacing:1.6px;text-transform:uppercase;color:#8c8578;background:rgba(255,255,255,.75);backdrop-filter:blur(6px);padding:6px 10px;border-radius:999px;cursor:pointer;white-space:nowrap}
.carico{position:absolute;inset:0;display:grid;place-items:center;color:var(--mut);font-size:14px}

.bb>*{position:absolute}.bb>.omino{left:-32px;top:-84px}.etichetta-stanza{cursor:pointer}.bb>.cervello{left:-35px;top:-70px}.bb>.pianta{left:-13px;top:-40px}.bb>.etichetta-stanza{left:0;top:-18px}

.attivi{display:flex;gap:8px;overflow-x:auto;margin-top:12px;padding:2px 2px 6px;scrollbar-width:thin}
.saluto button.att{flex:0 0 auto;display:flex;align-items:flex-start;gap:9px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:9px 12px;max-width:300px;text-align:left;color:var(--txt);font-weight:400;box-shadow:none}
.att .pt{flex:0 0 9px;height:9px;border-radius:50%;margin-top:5px;background:#22A55B;--c:#22A55B;animation:alone 1.3s ease-out infinite}.att.coda .pt{background:#E8930C;animation:none}
.att .fa{font-size:18px;line-height:1}.att .tx{display:flex;flex-direction:column;gap:2px;min-width:0}.att b{font-size:13px}.att em{font-style:normal;font-size:11px;font-weight:600;color:#22A55B;margin-left:4px}.att.coda em{color:#8a6a1f}
.att small{font-size:12px;color:#6b675f;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:240px}.att small.su{color:#141416;font-weight:500}
.saluto h1{font-size:30px;margin:0}.saluto p{margin:6px 0 0;color:#5f5c56;font-size:14px;line-height:1.5}.saluto b.n{font-weight:600}
.chiedi{display:flex;gap:8px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:999px;padding:6px 6px 6px 16px;margin:16px 0 4px;box-shadow:0 8px 30px -18px rgba(0,0,0,.25)}
.chiedi input{border:0;padding:8px 0;outline:none!important;background:transparent}.chiedi select{width:auto;max-width:170px;border:0;background:var(--s2);border-radius:999px;padding:8px 10px;font-size:13px}
.sala{position:relative;z-index:0;isolation:isolate;height:min(70vh,760px);min-height:440px;margin:14px -22px 0;overflow:hidden;touch-action:none;background:radial-gradient(120% 90% at 50% 40%,#fbfaf7 0%,#efebe3 70%,#e7e2d8 100%);border-top:1px solid var(--line);border-bottom:1px solid var(--line);user-select:none;-webkit-user-select:none}
.camera{position:absolute;left:0;top:0;transform-origin:0 0;transition:transform .9s cubic-bezier(.2,.75,.2,1)}
.pavimento{position:relative;width:1440px;height:1000px;transform:rotateX(57deg) rotateZ(-38deg);transform-style:preserve-3d}
.stanza3d{position:absolute;border-radius:22px;background:#f8f5ef;box-shadow:inset 0 0 0 2px #e4dccd,0 30px 40px -30px rgba(80,60,30,.25);transform-style:preserve-3d;cursor:pointer;transition:background .3s}
.stanza3d:hover{background:#fbf9f4}.stanza3d.sel{background:var(--card)df8;box-shadow:inset 0 0 0 3px #c9d5ff}
.stanza3d .tappeto{position:absolute;inset:16px;border-radius:16px;opacity:.55}
.muro{position:absolute;left:0;top:0;height:46px;background:linear-gradient(#efe9df,#e2d9c9);transform-origin:top;transform:rotateX(-90deg);border-radius:6px 6px 0 0}
.muro.sx{width:46px;height:100%;transform-origin:left;transform:rotateY(90deg);background:linear-gradient(90deg,#e6dece,#efe9df)}
.cartello{position:absolute;transform-style:preserve-3d}
.attori{position:absolute;left:0;top:0;width:0;height:0}.bb{position:absolute;width:0;height:0}
.etichetta-stanza{transform-origin:0 0;white-space:nowrap;font:700 15px/1 Inter,system-ui;letter-spacing:1.6px;text-transform:uppercase;color:#a8a194;transform:translate(-50%,0)}
.banco{position:absolute;width:96px;height:46px;border-radius:8px;background:linear-gradient(135deg,var(--legno),var(--legno2));box-shadow:0 10px 0 -4px #cdb68c,0 18px 22px -10px rgba(60,40,10,.35);transform-style:preserve-3d}
.monitor{position:absolute;left:28px;top:4px;width:40px;height:26px;border-radius:4px;background:#1c1c20;transform-origin:bottom;transform:translateZ(1px) rotateX(-80deg);box-shadow:0 0 0 2px #2a2a2e}
.monitor i{position:absolute;inset:3px;border-radius:2px;background:#2a3140}
.lavora .monitor i{background:linear-gradient(120deg,var(--c),#2B59FF);animation:schermo 2.4s ease-in-out infinite}
@keyframes schermo{50%{filter:brightness(1.35)}}
.omino{position:absolute;width:64px;height:84px;cursor:pointer}
.omino svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 6px 4px rgba(60,40,10,.25))}
.lavora .omino svg{animation:digita .5s ease-in-out infinite alternate}
@keyframes digita{to{transform:translateY(-2px)}}
.nome{position:absolute;left:50%;bottom:92px;transform:translateX(-50%) scale(var(--inv,1));transform-origin:50% 100%;width:max-content;white-space:nowrap;background:var(--nero);color:#fff;border-radius:999px;padding:5px 10px 5px 8px;font:600 12px/1 Inter,system-ui;display:flex;gap:6px;align-items:center;box-shadow:0 6px 16px -6px rgba(0,0,0,.5);cursor:pointer}
.nome .pt{width:7px;height:7px;border-radius:50%;background:#8b8780}.lavora .nome .pt{background:#3ddc84;box-shadow:0 0 0 3px rgba(61,220,132,.25)}.coda .nome .pt{background:#ffb020}.errore .nome .pt{background:#ff5a5f}
.nome .gu{background:var(--card);color:#111;border-radius:999px;padding:3px 7px;font-size:11px}
.nome small{color:#bdb8ae;font-weight:500;max-width:150px;overflow:hidden;text-overflow:ellipsis}
.fumetto{position:absolute;left:50%;bottom:calc(92px + 32px * var(--inv,1));transform:translateX(-50%) scale(var(--inv,1));transform-origin:50% 100%;background:var(--card);color:#222;border-radius:12px;padding:6px 9px;font:500 11px/1.3 Inter,system-ui;width:170px;box-shadow:0 8px 20px -8px rgba(0,0,0,.3);text-align:left;display:none}
.lavora .fumetto,.scelto .fumetto{display:block}.sala:not(.vicino) .bb:not(.scelto) .fumetto{display:none}.scelto .omino svg{filter:drop-shadow(0 0 0 #fff) drop-shadow(0 0 10px var(--c))}.scelto .nome{background:var(--teal)}
.cervello{position:absolute;width:70px;height:70px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#dfe6ff,#7f9bff 55%,#2B59FF);box-shadow:0 0 0 8px rgba(43,89,255,.12),0 0 40px rgba(43,89,255,.5);animation:pulsa 3s ease-in-out infinite;cursor:pointer}
@keyframes pulsa{50%{box-shadow:0 0 0 16px rgba(43,89,255,.06),0 0 60px rgba(43,89,255,.6)}}
.pianta{position:absolute;width:26px;height:40px}
.comandi{position:absolute;left:14px;top:14px;display:flex;gap:6px;z-index:5}
.comandi button{padding:7px 12px;font-size:13px}
.legenda{position:absolute;right:14px;bottom:12px;background:rgba(255,255,255,.85);backdrop-filter:blur(8px);border:1px solid var(--line);border-radius:999px;padding:6px 12px;font-size:12px;color:#5f5c56;z-index:5}
.lato{position:fixed;right:16px;top:76px;bottom:16px;width:min(380px,calc(100vw - 32px));background:var(--card);border:1px solid var(--line);border-radius:22px;box-shadow:0 30px 80px -30px rgba(0,0,0,.35);z-index:35;overflow:auto;padding:20px;transform:translateX(120%);transition:transform .45s cubic-bezier(.2,.75,.2,1)}
.lato.aperto{transform:none}
.lato .x{position:absolute;right:14px;top:14px;border-radius:50%;width:34px;height:34px;padding:0}
.lato .faccia{width:64px;height:64px;border-radius:50%;display:grid;place-items:center;font-size:30px;background:color-mix(in srgb,var(--c) 18%,#fff);border:3px solid var(--c)}
.lato .ora{background:var(--s2);border-radius:14px;padding:12px;margin:14px 0;font-size:14px;line-height:1.45}
.lato .ora b{display:block;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:var(--mut);margin-bottom:4px}
.chip{display:inline-block;font-size:12px;background:var(--s2);border-radius:999px;padding:4px 10px;margin:3px 4px 0 0;color:#4d4b46}
.lavori{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px;margin-top:8px}
.lavoro-card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:12px;display:flex;gap:12px;align-items:center;text-decoration:none;color:inherit}
.lavoro-card .min{width:52px;height:70px;border-radius:10px;background:#1c1c20 center/cover;flex:none;display:grid;place-items:center;font-size:22px}
.lavoro-card small{display:block;color:var(--mut);font-size:11px;letter-spacing:1px;text-transform:uppercase}
.lavoro-card b{display:block;font-size:14px;margin:2px 0 6px;line-height:1.25}
@media(max-width:700px){main{padding:14px}.sala{margin:12px -14px 0;height:62vh}.saluto h1{font-size:24px}.lato{top:auto;bottom:0;right:0;left:0;width:auto;max-height:70vh;border-radius:22px 22px 0 0;transform:translateY(110%)}.chiedi select{display:none}}
@media(max-width:600px){.posti{grid-template-columns:1fr 1fr}.kv{grid-template-columns:1fr}.kv b{margin-top:6px}}

/* ================= TEMA 2026: sala di regia, chiaro e scuro automatico ================= */
:root{--bg:#F5F7F6;--card:#FFFFFF;--s2:#EDF1EF;--line:#DCE3E0;--txt:#0F1F1E;--mut:#5F6E6B;--teal:#0E9F9A;--teal2:#0A7F7B;--tealbg:#E1F3F1;--evid:#FFF6DC;
  --rec:#E5484D;--ombra:0 1px 0 rgba(15,31,30,.04),0 8px 24px -18px rgba(15,31,30,.35);--r:16px;--r2:10px;--nero:#0F1F1E;--ink:#0F1F1E}
@media(prefers-color-scheme:dark){:root{--bg:#0C1414;--card:#121D1C;--s2:#182625;--line:#22322F;--txt:#E6EFEC;--mut:#8DA09C;--teal:#2CC4BC;--teal2:#5ED8D1;--tealbg:#123A37;--evid:#2E2A16;
  --ombra:0 1px 0 rgba(255,255,255,.03) inset,0 10px 30px -20px rgba(0,0,0,.8);--nero:#E6EFEC;--ink:#2CC4BC;--ok:#3DD68C;--warn:#F5A524;--err:#FF6B6E}}
html{background:var(--bg)}
/* come un'app su telefono e tablet: niente zoom, niente pagina che si allarga o rimbalza di lato */
html,body{max-width:100%;overflow-x:hidden;-webkit-text-size-adjust:100%;text-size-adjust:100%;overscroll-behavior-x:none}
body{touch-action:pan-x pan-y}
img,video,canvas,iframe,table,pre{max-width:100%}
@media(pointer:coarse){input,textarea,select{font-size:16px!important}*{-webkit-tap-highlight-color:transparent}}
body{font-family:"Instrument Sans",system-ui,-apple-system,"Segoe UI",sans-serif;font-size:15px;line-height:1.5;letter-spacing:-.005em;font-feature-settings:"tnum" 1,"cv11" 1}
h1{font-size:clamp(26px,3vw,34px);font-weight:650;letter-spacing:-.03em;line-height:1.1;margin:4px 0 6px}
h2{text-transform:none;letter-spacing:-.015em;font-size:18px;font-weight:620;color:var(--txt);margin:30px 0 10px}
a{color:var(--teal2)}
/* barra laterale: la voce attiva è la "testina" della timeline */
header{background:color-mix(in srgb,var(--card) 82%,transparent);backdrop-filter:blur(18px) saturate(1.4);-webkit-backdrop-filter:blur(18px) saturate(1.4);border-right:1px solid var(--line)}
.gruppo{text-transform:none;letter-spacing:0;font-size:12px;font-weight:500;color:var(--mut);padding:18px 12px 6px}
.vm{color:var(--mut);border-radius:var(--r2);position:relative;transition:background .15s,color .15s}
.vm:hover{background:var(--s2);color:var(--txt)}
.vm.att{background:var(--tealbg);color:var(--teal2)}
.vm.att:before{content:"";position:absolute;left:-14px;top:7px;bottom:7px;width:3px;border-radius:0 3px 3px 0;background:var(--teal)}
.logo b{letter-spacing:-.06em;font-weight:700}
.barra{background:color-mix(in srgb,var(--card) 85%,transparent)!important;border-bottom:1px solid var(--line)!important}
/* superfici */
.card,.stanza,.lz,.ar-car,.ar-file,.lavoro-card,.chiedi,.log,.lato,.pannello,.saluto button.att{background:var(--card);border-color:var(--line);box-shadow:var(--ombra)}
.card{border-radius:var(--r);padding:18px 20px}
.lav{transition:border-color .15s}.lav:hover,.ar-car:hover,.lz:hover{border-color:color-mix(in srgb,var(--teal) 45%,var(--line))}
.log div{border-bottom-color:var(--line)}
.pill{background:var(--s2);color:var(--mut);font-weight:550}
.pill.pronto{background:color-mix(in srgb,var(--ok) 16%,transparent);color:var(--ok)}
.pill.in_corso{background:var(--tealbg);color:var(--teal2)}
.pill.errore{background:color-mix(in srgb,var(--err) 15%,transparent);color:var(--err)}
/* pulsanti e campi */
button,.btn{background:var(--teal);color:#fff;border-radius:var(--r2);padding:10px 16px;font-weight:600;letter-spacing:-.005em;transition:background .15s,transform .1s}
button:hover,.btn:hover{background:var(--teal2);box-shadow:none}
@media(prefers-color-scheme:dark){button,.btn{color:#03201E}}
button:active,.btn:active{transform:translateY(1px)}
button.sec,.btn.sec,.chip,.filtri button{background:var(--card);color:var(--txt);border:1px solid var(--line)}
button.sec:hover,.btn.sec:hover,.chip:hover,.filtri button:hover{background:var(--s2)}
button.rosso{background:transparent;border:1px solid color-mix(in srgb,var(--err) 40%,var(--line));color:var(--err)}
.chip.att,.filtri button.on{background:var(--txt);color:var(--bg);border-color:transparent}
input,textarea,select{background:var(--card);color:var(--txt);border:1px solid var(--line);border-radius:var(--r2)}
input::placeholder,textarea::placeholder{color:color-mix(in srgb,var(--mut) 75%,transparent)}
input:focus,textarea:focus,select:focus{outline:3px solid color-mix(in srgb,var(--teal) 30%,transparent);outline-offset:0;border-color:var(--teal)}
:focus-visible{outline:3px solid color-mix(in srgb,var(--teal) 55%,transparent);outline-offset:2px}
label{font-weight:600}
/* stato "al lavoro": punto rosso REC come in sala di regia */
.lavora .av:after,.et-ag.carta.lavora b .pt,.att .pt{background:var(--rec)!important;--c:var(--rec)}
.avanz{background:var(--s2)}.avanz i,.ar-bar i{background:var(--teal)}.ar-bar{background:var(--s2)}
.fasi div{background:var(--s2)}
.ar-ant,.reelc .reel-cop{background:var(--s2)}
.ar-drop{border-color:var(--line);background:color-mix(in srgb,var(--s2) 50%,transparent)}
.vuoto{color:var(--mut)}
.saluto h1{font-size:clamp(28px,3.4vw,40px);letter-spacing:-.035em}
.saluto p{color:var(--mut)}
.chiedi select{background:var(--s2);color:var(--txt)}
td,th{border-bottom-color:var(--line)}
.velo,.velo-menu{background:rgba(5,12,12,.45)}
/* la sala 3D resta un "set" chiaro anche col tema scuro; le sue etichette restano bianche */
.et-ag.carta,.et-msg,.fumetto,.et-ag.nuvola,.nome .gu,.et-nome .gu{background:#fff!important;color:#141416}
@media(prefers-color-scheme:dark){.sala{background:radial-gradient(120% 90% at 50% 40%,#1b2a29 0%,#101b1a 75%)!important;border-color:var(--line)!important}
  .legenda{background:rgba(18,29,28,.85)!important;color:var(--mut)!important}.stanza3d{background:#1a2827}.et-uff{background:rgba(18,29,28,.8);color:var(--mut)}
  img{opacity:.96}}
.att small{color:var(--mut)}.att small.su{color:var(--txt)}.att b{color:var(--txt)}
.sala{background:radial-gradient(120% 90% at 50% 40%,#fbfcfc 0%,#eaefed 75%)}
#app>.riga a[href^="#/archivio"],.riga a[href="#/archivio"]{text-decoration:none}
.sala{background:radial-gradient(120% 90% at 50% 40%,#0f1a26 0%,#070b12 75%)!important;border-color:#1b2a36!important}
.et-uff{background:rgba(8,14,22,.78)!important;color:#7fe7ff!important;border:1px solid rgba(34,211,238,.35);box-shadow:0 0 18px -6px rgba(34,211,238,.6)}
.legenda{background:rgba(8,14,22,.8)!important;color:#9fb6c4!important;border-color:#1b2a36!important}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
@media print{:root{--bg:#fff;--card:#fff;--txt:#000;--line:#ccc}}
</style></head><body>
<div class="barra"><button class="vm ham" id="ham" aria-label="Menu" hidden><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button><a class="logo" href="#/" aria-label="MOMENTO AGENCY AI"><b>momento</b><small>agency AI</small></a><span class="tit" id="sez"></span></div><header id="testa"><a class="logo" href="#/" aria-label="MOMENTO AGENCY AI"><b>momento</b><small>agency AI</small></a><nav id="nav"></nav></header><div class="velo-menu" id="velo_menu"></div>
<main id="app"><div class="vuoto">Carico…</div></main>
<script>
// iPhone/iPad ignorano user-scalable=no: blocco il pizzico e il doppio tocco sulla pagina (la sala 3D usa i suoi gesti e non ne risente)
['gesturestart','gesturechange','gestureend'].forEach((t) => document.addEventListener(t, (ev) => ev.preventDefault(), { passive: false }));
document.addEventListener('touchmove', (ev) => { if (ev.touches.length > 1 && !ev.target.closest('canvas')) ev.preventDefault(); }, { passive: false });
let tocco0 = 0; document.addEventListener('touchend', (ev) => { const t = Date.now(); if (t - tocco0 < 300 && !ev.target.closest('input,textarea,select,canvas,video,a,button,label')) ev.preventDefault(); tocco0 = t; }, { passive: false });
const $ = (s) => document.querySelector(s);
const e = (s) => String(s ?? '—').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n = (x) => (Number(x) || 0).toLocaleString('it-IT');
const FASI = [['piano','Piano'],['ricerca','Ricerca'],['riferimenti','Studio reel'],['clip','Clip'],['scheda','Scheda'],['regia','Regia'],['montaggio','Montaggio'],['fatto','Pronto']];
let timer = null;

const AGENTI = {
  idee: { n: 'Nora', r: 'Idee e copioni dei reel', i: '💡', c: '#f0b44c', s: 'video', d: 'Riceve i tuoi argomenti e il numero di reel del contratto, costruisce strategia, calendario e giornate di ripresa, e scrive per ogni reel il copione da girare: scene, inquadrature, camera, durata, testi e caption.' },
  scout: { n: 'Ines', r: 'Scout social', i: '🔭', c: '#d6409f', s: 'scouting', d: 'Cerca i reel che funzionano su Instagram, TikTok e YouTube Shorts (settore e stile), li ordina per visualizzazioni e coinvolgimento e li recupera per Iris.' },
  occhi: { n: 'Iris', r: 'Occhi · reel di riferimento e tue clip', i: '👁️', c: '#8b7cf6', s: 'visione', d: 'Claude: smonta i reel di riferimento (gancio, ritmo, inquadrature) e guarda le tue clip: momenti utili con i tempi, qualità, problemi (mosso, fuori fuoco).' },
  regista: { n: 'Rocco', r: 'Regista · direzione creativa e montaggio', i: '🎥', c: '#e07a5f', s: 'post', d: 'Legge la tua richiesta, capisce settore, obiettivo e stile, decide cosa cercare e scrive la scheda tecnica; poi sceglie i pezzi migliori con i tempi esatti, l’ordine, le transizioni e la musica, e scrive gancio, testi a schermo, chiusura e caption (corretti in italiano, mai inventati).' },
  motore: { n: 'Max', r: 'Montatore (GitHub)', i: '⚙️', c: '#81b29a', s: 'post', d: 'Gira gratis su GitHub: scarica e misura le clip, scarta i tratti mossi, taglia a tempo, verticale 9:16, transizioni ed effetti, colore, titoli animati, sottotitoli, mix audio a −14 LUFS e controllo qualità finale.' },
  regia: { n: 'Regia', r: 'sistema', i: '🛰️', c: '#5d7378' },
};
const VECCHI = { 'Direttore creativo': 'regista', 'Occhi (Gemini)': 'occhi', 'Analista': 'occhi', 'Regia': 'regia', 'Ricerca': 'scout' };
// squadra video dimezzata: i vecchi reparti confluiscono in 5 agenti (i registri storici restano leggibili)
const ACCORPATI_VIDEO = { direttore: 'regista', stella: 'regista', scout_yt: 'scout', scout_tt: 'scout', scout_ig: 'scout', analista: 'occhi', copy: 'regista', editor: 'motore', vfx: 'motore', color: 'motore', audio: 'motore', sottotitoli: 'motore', revisore: 'motore' };
const AGID = (a) => ACCORPATI_VIDEO[a] || (AGENTI[a] ? a : VECCHI[a] || 'regia');
const STANZE = [['direzione', 'Direzione creativa'], ['scouting', 'Scouting · ricerca di settore'], ['visione', 'Sala visione'], ['post', 'Post-produzione']];
const FASE_AGENTI = { piano: ['regista'], ricerca: ['scout'], riferimenti: ['motore', 'occhi'], clip: ['motore', 'occhi'], scheda: ['regista'], regia: ['regista'], montaggio: ['motore', 'caroselli'] };
const fa = (q) => { const s = (Date.now() - new Date(q)) / 1000; return s < 60 ? 'ora' : s < 3600 ? Math.round(s / 60) + ' min fa' : s < 86400 ? Math.round(s / 3600) + ' h fa' : new Date(q).toLocaleDateString('it-IT'); };

// PAGINE ISTANTANEE: ogni risposta letta resta in memoria. Quando cambi pagina dal menù la vedi SUBITO con i dati
// dell'ultima volta, e intanto si scaricano quelli nuovi: se sono cambiati, la pagina si aggiorna da sola.
const MEMO = new Map(); let VELOCE = false;
async function chiamaRete(path, opts = {}) {
  const r = await fetch(path, { ...opts, headers: { 'content-type': 'application/json' }, body: opts.body ? JSON.stringify(opts.body) : undefined });
  const d = await r.json().catch(() => ({}));
  if (r.status === 401 && !['/api/accedi', '/api/recupera', '/api/password'].includes(path)) { accesso(); throw new Error('accesso'); }
  if (!r.ok) throw new Error(d.errore || 'errore ' + r.status);
  return d;
}
async function chiama(path, opts = {}) {
  if (opts.method && opts.method !== 'GET') { const d = await chiamaRete(path, opts); MEMO.clear(); return d; } // dopo una modifica niente dati vecchi
  const c = MEMO.get(path);
  if (c && Date.now() - c.t < 3000) return JSON.parse(c.s);
  if (c && VELOCE) {
    const h0 = location.hash;
    chiamaRete(path).then((d) => {
      const s = JSON.stringify(d), cambiato = s !== c.s;
      MEMO.set(path, { s, t: Date.now() });
      const scrive = document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
      if (cambiato && location.hash === h0 && !scrive) { clearTimeout(MEMO.tr); MEMO.tr = setTimeout(() => rotta(), 60); }
    }).catch(() => {});
    return JSON.parse(c.s);
  }
  const d = await chiamaRete(path);
  MEMO.set(path, { s: JSON.stringify(d), t: Date.now() });
  return d;
}

const ICO = {
  agenzia: '<path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6"/>',
  dashboard: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  nuovo: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  riunioni: '<circle cx="12" cy="8" r="3"/><path d="M5 20c.8-3.5 3.6-5.5 7-5.5s6.2 2 7 5.5M4.5 10.5a2.3 2.3 0 1 0 0-.1M19.5 10.5a2.3 2.3 0 1 0 0-.1"/>',
  profilo: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/>',
  approvazioni: '<path d="M20 6 9 17l-5-5"/>', approvati: '<path d="M22 11.1V12a10 10 0 1 1-5.9-9.1"/><path d="M22 4 12 14l-3-3"/>', lavorazione: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  calendario: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h3M13 14h3M8 17h3"/>',
  archivio: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  clienti: '<path d="M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20M9.5 10.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M21 20v-1.5a4 4 0 0 0-3-3.9M15.5 3.6a3.5 3.5 0 0 1 0 6.8"/>',
  post: '<rect x="3" y="3" width="14" height="14" rx="2"/><path d="M7 21h12a2 2 0 0 0 2-2V7M3 13l4-4 4 4 3-3 3 3"/>',
  costi: '<path d="M12 2v20M17 6.5c0-1.9-2.2-3-5-3s-5 1.3-5 3.3c0 4.7 10 2.4 10 7.2 0 2-2.2 3.5-5 3.5s-5-1.2-5-3.2"/>',
  reel: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m10 9 5 3-5 3z"/>',
  copioni: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4"/>',
  gestionale: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  impostazioni: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'
};
// IL PERCORSO DI JOHNNY in 4 schermate: dà l'argomento, guarda a che punto è, approva il finito, pubblica. Tutto il resto è dietro le quinte.
const VOCI = [['dashboard', 'Dashboard', '#/'], ['nuovo', 'Nuovo', '#/richiesta'], ['lavorazione', 'In lavorazione', '#/lavorazione'], ['approvazioni', 'Da approvare', '#/approvazioni'], ['approvati', 'Pronti', '#/approvati']];
const STRUMENTI = [['agenzia', 'Agenzia 3D', '#/agenzia'], ['calendario', 'Calendario', '#/calendario'], ['clienti', 'Clienti', '#/clienti'], ['archivio', 'Archivio', '#/archivio'], ['profilo', 'Profilo IG', '#/profilo'], ['gestionale', 'Gestionale', '#/gestionale'], ['costi', 'Costi', '#/costi']];
const voce = (v) => '<a class="vm" href="' + v[2] + '" data-k="' + v[0] + '"><svg viewBox="0 0 24 24">' + ICO[v[0]] + '</svg><span class="tx">' + v[1] + '</span>' + (['costi', 'riunioni', 'lavorazione', 'approvazioni'].includes(v[0]) ? '<span class="num" id="num_' + v[0] + '"></span>' : '') + '</a>';
function menu(on) {
  document.body.classList.toggle('dentro', !!on);
  $('#ham').hidden = !on;
  let aperte = false; try { aperte = localStorage.getItem('quinte') === 'si'; } catch (_) {}
  $('#nav').innerHTML = on ? VOCI.map(voce).join('') + '<button class="gruppo" id="g_quinte" style="background:none;border:0;width:100%;text-align:left;cursor:pointer;font-family:inherit">Dietro le quinte <span id="g_fr">' + (aperte ? '▾' : '▸') + '</span></button><div id="quinte"' + (aperte ? '' : ' hidden') + '>' + STRUMENTI.map(voce).join('') + voce(['impostazioni', 'Impostazioni', '#/impostazioni']) + '</div>' : '';
  if (!on) { $('#sez').textContent = ''; return; }
  $('#g_quinte').onclick = (ev) => { ev.stopPropagation(); const q = $('#quinte'); q.hidden = !q.hidden; $('#g_fr').textContent = q.hidden ? '▸' : '▾'; try { localStorage.setItem('quinte', q.hidden ? 'no' : 'si'); } catch (_) {} };
  $('#ham').onclick = (ev) => { ev.stopPropagation(); $('#testa').classList.toggle('aperto'); };
  $('#velo_menu').onclick = () => $('#testa').classList.remove('aperto');
  evidenzia();
  aggiornaNumCosti();
}
async function aggiornaNumCosti() {
  try { const c = await chiama('/api/consumi?giorni=30'); const n = $('#num_costi'); if (n) n.textContent = soldi(c.questo_mese, c.cambio); } catch (_) {}
  try { const k = await chiama('/api/conteggi'); [['riunioni', k.proposte], ['lavorazione', k.lavorazione], ['approvazioni', k.approvare]].forEach(([id, n]) => { const el = $('#num_' + id); if (el) el.textContent = n ? String(n) : ''; }); } catch (_) {}
}
const soldi = (usd, cambio) => '€ ' + (usd * (cambio || 0.86)).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function evidenzia() {
  const h = location.hash || '#/';
  const k = h === '#/' ? 'dashboard' : h === '#/richiesta' ? 'nuovo' : h === '#/agenzia' || h.startsWith('#/agente') || h.startsWith('#/ufficio') || h.startsWith('#/incarico') || h === '#/chat/capo' ? 'agenzia' : h.startsWith('#/riunion') ? 'riunioni' : h.startsWith('#/profilo') ? 'profilo' : h.startsWith('#/archivio') ? 'archivio' : h.startsWith('#/calendario') ? 'calendario' : h.startsWith('#/approvati') ? 'approvati' : h.startsWith('#/lavorazione') ? 'lavorazione' : h.startsWith('#/approvazion') ? 'approvazioni' : h.startsWith('#/client') ? 'clienti' :
    h.startsWith('#/reel') || h.startsWith('#/lavoro') || h.startsWith('#/nuovo') || h.startsWith('#/post') || h.startsWith('#/copion') || h.startsWith('#/piano') ? 'approvazioni' : h.startsWith('#/chat/gestionale') || h.startsWith('#/chat/contabile') || h === '#/gestionale' ? 'gestionale' : h.startsWith('#/costi') ? 'costi' : h.startsWith('#/impostazioni') ? 'impostazioni' : '';
  document.querySelectorAll('#nav .vm[data-k]').forEach((a) => a.classList.toggle('att', a.dataset.k === k));
  const tutte = VOCI.concat(STRUMENTI, [['impostazioni', 'Impostazioni']]).find((v) => v[0] === k);
  $('#sez').textContent = tutte ? tutte[1] : '';
  // se sei in una pagina dietro le quinte, il gruppo si apre da solo: vedi sempre dove sei
  if (k && !VOCI.some((v) => v[0] === k) && $('#quinte') && $('#quinte').hidden) { $('#quinte').hidden = false; $('#g_fr').textContent = '▾'; }
  $('#testa').classList.remove('aperto');
}
addEventListener('hashchange', () => { if ($('#nav').innerHTML) evidenzia(); });

async function accesso(modo) {
  clearTimeout(timer);
  // se il modulo d'accesso è già aperto non lo ridisegno: altrimenti si cancella quello che stai scrivendo
  if (!modo && $('#em') && $('#pw')) return;
  menu(false);
  const s = await fetch('/api/stato').then((r) => r.json());
  const crea = !s.configurato, recupera = modo === 'recupera' && !crea;
  const campo = (id, lab, tipo, auto, ph) => '<label>' + lab + '</label><input id="' + id + '" type="' + tipo + '" autocomplete="' + auto + '"' + (ph ? ' placeholder="' + ph + '"' : '') + '>';
  $('#app').innerHTML = '<div class="card" style="max-width:420px;margin:40px auto"><div class="mut" style="font-size:12px;letter-spacing:.12em;font-weight:600">MOMENTO AGENCY AI</div>' +
    '<h1>' + (crea ? 'Crea l’accesso' : recupera ? 'Password dimenticata' : 'Accedi') + '</h1>' +
    '<p class="mut">' + (crea ? 'Primo accesso: l’email e la password che scrivi diventano quelle dell’agenzia. Poi ti do un codice di recupero da conservare.' : recupera ? 'Scrivi la tua email e il codice di recupero che hai salvato, poi scegli una password nuova.' : 'Email e password dell’agenzia.') + '</p>' +
    campo('em', 'Email', 'email', 'username', 'nome@esempio.it') +
    (recupera ? campo('cod', 'Codice di recupero', 'text', 'off', 'XXXX-XXXX-XXXX-XXXX') : '') +
    campo('pw', recupera ? 'Nuova password' : 'Password', 'password', crea || recupera ? 'new-password' : 'current-password', crea || recupera ? 'almeno 8 caratteri' : '') +
    (crea || recupera ? campo('pw2', 'Ripeti la password', 'password', 'new-password') : '') +
    '<div class="riga" style="margin-top:14px"><button id="go">' + (crea ? 'Crea e entra' : recupera ? 'Cambia password' : 'Entra') + '</button>' +
    (crea ? '' : '<a href="#" id="alt" class="mut" style="font-size:13px">' + (recupera ? '← Torna all’accesso' : 'Password dimenticata?') + '</a>') + '</div><div id="er" class="err"></div></div>';
  const vai = async () => {
    $('#er').textContent = '';
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test($('#em').value.trim())) { $('#er').textContent = 'scrivi un’email valida'; return; }
    if ((crea || recupera) && $('#pw').value !== $('#pw2').value) { $('#er').textContent = 'le due password non coincidono'; return; }
    try {
      const r = await chiama(recupera ? '/api/recupera' : '/api/accedi', { method: 'POST', body: { email: $('#em').value.trim(), password: $('#pw').value, codice: recupera ? $('#cod').value : undefined } });
      if (r.codice_recupero) mostraCodice(r.codice_recupero); else { location.hash = '#/'; rotta(); }
    } catch (x) { $('#er').textContent = x.message; }
  };
  $('#go').onclick = vai;
  document.querySelectorAll('#app input').forEach((i, k, tutti) => { i.onkeydown = (ev) => { if (ev.key === 'Enter') { if (tutti[k + 1]) tutti[k + 1].focus(); else vai(); } }; });
  if ($('#alt')) $('#alt').onclick = (ev) => { ev.preventDefault(); accesso(recupera ? 'accedi' : 'recupera'); };
  $('#em').focus();
}
// il codice di recupero si vede una volta sola: serve se perdi la password
function mostraCodice(codice) {
  $('#app').innerHTML = '<div class="card" style="max-width:460px;margin:40px auto"><div class="mut" style="font-size:12px;letter-spacing:.12em;font-weight:600">MOMENTO AGENCY AI</div><h1>Il tuo codice di recupero</h1>' +
    '<p>Se perdi la password, con questo codice e la tua email ne scegli una nuova. <b>Lo vedi solo adesso</b>: salvalo (foto, note del telefono, gestore password).</p>' +
    '<div style="font:700 24px/1.2 ui-monospace,Menlo,monospace;letter-spacing:.06em;background:#141416;color:#fff;border-radius:14px;padding:18px;text-align:center;margin:14px 0">' + e(codice) + '</div>' +
    '<div class="riga"><button class="sec" id="cp">Copia</button><button id="ok">L’ho salvato, entra</button></div></div>';
  $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(codice); $('#cp').textContent = 'Copiato ✓'; } catch (_) { $('#cp').textContent = 'Copia a mano'; } };
  $('#ok').onclick = () => { location.hash = '#/'; rotta(); };
}

// LISTA REEL: tutti i reel dell'agenzia (clienti e profilo), con pausa / riprendi / elimina e l'avanzamento a colpo d'occhio
let FILTRO_REEL = 'tutti';
async function lista() {
  const L = await chiama('/api/lavori');
  const gruppo = (l) => l.stato === 'pausa' ? 'pausa' : l.stato === 'errore' ? 'errore' : l.stato === 'pronto' ? (l.approvato ? 'approvati' : 'da_vedere') : 'in_corso';
  const nomi = { tutti: 'Tutti', in_corso: 'In lavorazione', da_vedere: 'Da guardare', approvati: 'Approvati', pausa: 'In pausa', errore: 'Bloccati' };
  const conta = (g) => g === 'tutti' ? L.length : L.filter((l) => gruppo(l) === g).length;
  const vis = L.filter((l) => FILTRO_REEL === 'tutti' || gruppo(l) === FILTRO_REEL);
  const perc = (l) => { const i = FASI.findIndex((f) => f[0] === l.fase); return l.stato === 'pronto' ? 100 : Math.max(5, Math.round(((i < 0 ? 0 : i) + (l.fase === 'montaggio' && l.mstato === 'da_fare' ? 0.3 : 0)) / (FASI.length - 1) * 100)); };
  const carta = (l) => {
    const g = gruppo(l), p = perc(l);
    const azioni = (g === 'in_corso' || g === 'errore' ? '<button class="sec r_az" data-az="pausa" data-id="' + l.id + '" title="Metti in pausa">⏸ Pausa</button>' : '') +
      (g === 'pausa' || g === 'errore' ? '<button class="sec r_az" data-az="riprendi" data-id="' + l.id + '" title="Riprendi">▶ Riprendi</button>' : '') +
      '<button class="sec r_az" data-az="elimina" data-id="' + l.id + '" title="Elimina" style="color:var(--err)">🗑</button>';
    return '<div class="card lav reelc ' + g + '">' +
      '<a class="reel-cop" href="#/lavoro/' + l.id + '">' + (l.copertina ? '<img src="/api/lavori/' + l.id + '/copertina.jpg">' : '<span>' + (g === 'pronto' || g === 'da_vedere' ? '🎬' : g === 'pausa' ? '⏸' : g === 'errore' ? '⚠︎' : '⏳') + '</span>') + '</a>' +
      '<div style="flex:1;min-width:0"><a href="#/lavoro/' + l.id + '" class="reel-tit"><b>#' + l.id + ' · ' + e(l.titolo || l.prompt.slice(0, 80)) + '</b></a>' +
      '<div class="mut" style="margin:4px 0">' + (l.avatar ? '🎭 profilo · ' : '') + new Date(l.creato).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + ' · ' + e(g === 'in_corso' ? stato(l) : nomi[g]) + (l.errore && g === 'errore' ? ' · ' + e(l.errore.slice(0, 90)) : '') + '</div>' +
      (g === 'in_corso' || g === 'pausa' ? '<div class="avanz"><i style="width:' + p + '%"></i></div>' : '') +
      '<div class="riga" style="margin-top:8px;gap:6px">' + (g === 'da_vedere' ? '<a class="btn" style="padding:6px 12px" href="#/lavoro/' + l.id + '">▶ Guarda e approva</a>' : '') + azioni + '</div></div></div>';
  };
  $('#app').innerHTML = '<a class="mut" href="#/approvazioni">← Approvazioni</a><div class="riga"><h1 style="flex:1">Reel in lavorazione</h1><a class="btn sec" href="#/post">Post e caroselli in lavorazione</a><a class="btn sec" href="#/copioni">Copioni in lavorazione</a><a class="btn" href="#/nuovo">+ Nuovo reel</a></div>' +
    '<div class="filtri">' + Object.keys(nomi).map((g) => '<button class="' + (FILTRO_REEL === g ? 'on' : '') + ' r_f" data-f="' + g + '">' + nomi[g] + ' <span class="mut">' + conta(g) + '</span></button>').join('') + '</div>' +
    (vis.length ? vis.map(carta).join('') : '<div class="vuoto">' + (L.length ? 'Nessun reel in questa lista.' : 'Nessun reel. Scrivi il primo con “+ Nuovo reel”.') + '</div>');
  document.querySelectorAll('.r_f').forEach((b) => b.onclick = () => { FILTRO_REEL = b.dataset.f; lista(); });
  document.querySelectorAll('.r_az').forEach((b) => b.onclick = async () => {
    const id = b.dataset.id, az = b.dataset.az;
    if (az === 'elimina' && !confirm('Eliminare il reel #' + id + '? Si cancellano anche il video e il registro.')) return;
    b.disabled = true;
    try { await chiama('/api/lavori/' + id + (az === 'elimina' ? '' : '/' + az), { method: az === 'elimina' ? 'DELETE' : 'POST', body: az === 'elimina' ? undefined : {} }); } catch (x) { alert(x.message); }
    lista();
  });
  clearTimeout(timer);
  if (L.some((l) => l.stato === 'in_corso')) timer = setTimeout(rotta, 6000);
}
const stato = (l) => l.stato === 'pronto' ? 'pronto' : l.stato === 'errore' ? 'errore' : l.stato === 'pausa' ? 'in pausa' : (FASI.find((f) => f[0] === l.fase) || [0, l.fase])[1] + '…';

const STILI_UI = ${JSON.stringify(ELENCO_STILI)};
const LUT_UI = ${JSON.stringify(Object.fromEntries(Object.entries(LUT).map(([k, v]) => [k, v[1].split(':')[0]])))};
const GENERI_UI = STILI_UI.generi, MOOD_UI = STILI_UI.mood;
let ARCH_PREFILL = '';
function nuovo() {
  $('#app').innerHTML = '<h1>Nuovo reel</h1><p class="mut">Il Direttore creativo cerca i video che funzionano nel settore su YouTube, TikTok e Instagram, il motore li misura, Iris li studia, l\\'Analista studia le tue clip e alla fine ricevi la scheda tecnica.</p>' +
    '<label>Cosa deve essere il reel</label><textarea id="pr" placeholder="Es. Reel per la pizzeria Da Gino a Salerno, 30 secondi, clip in cucina e in sala. Deve far venire fame e portare prenotazioni. Target 25-40 anni, tono giovane ma non volgare."></textarea>' +
    '<div class="aiuto">Cliente, settore, obiettivo, durata, tono, a chi parla. Più sei preciso, migliore è la ricerca.</div>' +
    '<label>Clip dall’Archivio</label><select id="ar"><option value="">Scegli da sola dal testo (es. “torretta panettoni” → Clienti/Torretta/Panettoni)</option></select>' +
    '<label>Oppure: cartella delle clip su pCloud (facoltativo)</label><input id="pc" placeholder="https://e.pcloud.link/publink/show?code=…">' +
    '<label style="display:flex;gap:8px;align-items:center;font-weight:400;margin-top:8px"><input type="checkbox" id="solo" checked style="width:auto"> Usa solo le mie clip: niente ricerca di reel su YouTube/TikTok/Instagram (risparmi). Se metti dei reel modello, studia solo quelli.</label>' +
    '<div class="aiuto">Su pCloud: tasto destro sulla cartella → Condividi → Link di condivisione → copia. Senza clip ottieni scheda e lista delle riprese, e il girato lo aggiungi dopo.</div>' +
    '<label>Reel MODELLO: lo stile che vuoi (facoltativo, ma fa la differenza)</label><textarea id="lr" style="min-height:70px" placeholder="Un link per riga: Instagram, TikTok, Pinterest, YouTube, Vimeo… La squadra copia il suo linguaggio (look, ritmo, testi sì/no, finale), non i contenuti."></textarea>' +
    '<label>Stile di montaggio</label><div class="riga" style="gap:10px"><select id="sg" style="flex:1"><option value="">Genere: lo capisce Stella</option>' + Object.entries(GENERI_UI).map(([k, v]) => '<option value="' + k + '">' + v + '</option>').join('') + '</select><select id="sm" style="flex:1"><option value="">Mood: lo capisce Stella</option>' + Object.entries(MOOD_UI).map(([k, v]) => '<option value="' + k + '">' + v + '</option>').join('') + '</select></div>' +
    '<div class="aiuto">Puoi anche solo scriverlo nella richiesta (es. “street emozionale”, “romantico”, “natalizio”): Stella cerca reel montati così e la squadra applica quello stile alle tue clip.</div>' +
    '<label>LUT (la scegli tu)</label><select id="lt"><option value="">nessuna LUT</option>' + Object.entries(LUT_UI).map(([k, d]) => '<option value="' + k + '">' + e(d) + '</option>').join('') + '</select>' +
    '<div style="margin-top:18px"><button id="go">Avvia la squadra</button></div><div id="er" class="err"></div>';
  if (PREFILL) { $('#pr').value = PREFILL; PREFILL = ''; }
  chiama('/api/archivio/cartelle').then((C) => { const sel = $('#ar'); if (!sel) return; C.forEach((c) => { const o = document.createElement('option'); o.value = c.percorso; o.textContent = '🗂️ ' + c.percorso; sel.appendChild(o); });
    if (ARCH_PREFILL) { sel.value = ARCH_PREFILL; ARCH_PREFILL = ''; } }).catch(() => {});
  $('#go').onclick = async () => {
    $('#go').disabled = true;
    try { const r = await chiama('/api/lavori', { method: 'POST', body: { prompt: $('#pr').value, pcloud: $('#pc').value, archivio: $('#ar').value, link_rif: $('#lr').value, solo_clip: $('#solo').checked, stile: ($('#sg').value || '') + '+' + ($('#sm').value || ''), lut: $('#lt').value || null } }); location.hash = '#/lavoro/' + r.id; }
    catch (x) { $('#er').textContent = x.message; $('#go').disabled = false; }
  };
}

function lst(a) { return a && a.length ? '<ul>' + a.map((x) => '<li>' + e(typeof x === 'object' ? Object.values(x).join(' · ') : x) + '</li>').join('') + '</ul>' : '<p class="mut">—</p>'; }

function vistaScheda(s) {
  if (!s) return '';
  const st = (s.struttura || []).map((x) => '<tr><td style="white-space:nowrap">' + e(x.da) + '–' + e(x.a) + ' s</td><td><b>' + e(x.fase) + '</b><div class="mut">' + e(x.obiettivo) + '</div></td><td>' + e(x.contenuto) + '</td></tr>').join('');
  const a = s.audio || {}, t = s.testi || {};
  return '<h2>Concept</h2><div class="card"><h1>' + e(s.titolo_lavoro) + '</h1><p>' + e(s.concept) + '</p><div class="kv">' +
    '<b>Durata</b><span>' + e(s.durata_target_sec) + ' s · ' + e(s.formato) + '</span>' +
    '<b>Gancio</b><span>' + e((s.gancio || {}).idea) + (s.gancio?.testo_proposto ? ' — “' + e(s.gancio.testo_proposto) + '”' : '') + '</span>' +
    '<b>Ritmo</b><span>inquadratura media ' + e(s.ritmo?.durata_media_inquadratura_sec) + ' s · ' + (s.ritmo?.tagli_sul_beat ? 'tagli sul beat' : 'tagli liberi') + ' · ' + e(s.ritmo?.variazioni) + '</span>' +
    '<b>Colore</b><span>' + e(s.colore?.look) + ' — ' + e(s.colore?.note) + '</span>' +
    '<b>Testi</b><span>' + e(t.stile) + ' · ' + e(t.posizione) + ' · ' + e(t.font_suggerito) + ' · ' + e(t.colori) + ' · ' + e(t.animazione) + '</span>' +
    '<b>Sottotitoli</b><span>' + (s.sottotitoli?.usare ? e(s.sottotitoli.stile) : 'no') + '</span>' +
    '<b>Effetti</b><span>' + e((s.effetti || []).map((x) => x.nome + ' (' + x.dove + ')').join(' · ')) + '</span>' +
    '<b>Transizioni</b><span>' + e((s.transizioni || []).join(', ')) + '</span>' +
    '<b>Audio</b><span>' + e(a.mood) + ' · ' + e(a.bpm) + ' BPM · ' + e(a.musica_suggerita) + '<br>voce: ' + e(a.voce) + (a.note_voce ? ' — ' + e(a.note_voce) : '') + '<br>effetti sonori: ' + e((a.effetti_sonori || []).join(', ')) + '</span>' +
    '<b>Chiusura</b><span>' + e(s.chiusura?.tipo) + ' — ' + e(s.chiusura?.cta) + '</span>' +
    (s.obiettivo_reel ? '<b>Obiettivo</b><span>' + e(s.obiettivo_reel) + (s.leva_invio ? ' · chi lo manda a chi: ' + e(s.leva_invio) : '') + '</span>' : '') +
    (s.loop ? '<b>Loop</b><span>' + e(s.loop) + '</span>' : '') +
    (s.parola_chiave ? '<b>Parola chiave</b><span>' + e(s.parola_chiave) + '</span>' : '') +
    (s.copertina ? '<b>Copertina</b><span>' + e(s.copertina.momento) + ' — “' + e(s.copertina.testo) + '”</span>' : '') + '</div></div>' +
    '<h2>Cosa funziona nel settore</h2><div class="card">' + lst(s.cosa_funziona_nel_settore) + '</div>' +
    '<h2>Struttura</h2><div class="card"><table>' + st + '</table></div>' +
    '<h2>Clip da usare</h2><div class="card">' + lst((s.clip_da_usare || []).map((c) => c.file + ' · ' + c.momento + ' → ' + c.per)) + '</div>' +
    '<h2>Clip mancanti</h2><div class="card">' + lst(s.clip_mancanti) + '</div>' +
    '<h2>Rischi</h2><div class="card">' + lst(s.rischi) + '</div>' +
    '<h2>Caption</h2><div class="card"><p style="white-space:pre-wrap">' + e(s.caption) + '</p><p class="mut">' + e((s.hashtag || []).map((h) => '#' + String(h).replace(/^#/, '')).join(' ')) + '</p></div>';
}

const LOOKS_UI = [['', 'come prima'], ['neon_notte', 'Neon notte'], ['estate_luminosa', 'Estate luminosa'], ['autunno_caldo', 'Autunno caldo'], ['inverno_freddo', 'Inverno freddo'], ['street_urbano', 'Street urbano'], ['emozionale_film', 'Emozionale film'], ['romantico_soft', 'Romantico soft'], ['amichevole_solare', 'Amichevole solare'], ['natalizio_caldo', 'Natalizio caldo'], ['caldo_cinematico', 'Caldo cinematico'], ['pulito_commerciale', 'Pulito commerciale'], ['teal_orange', 'Teal & orange'], ['moody_scuro', 'Moody scuro'], ['naturale_vivace', 'Naturale vivace'], ['bn_contrasto', 'Bianco e nero'], ['pastello_soft', 'Pastello'], ['vintage_film', 'Vintage film']];

function boxGirato(L) {
  return '<div class="card"><b>Aggiungi il girato</b><p class="mut">Link pubblico della cartella pCloud con le clip: Max le scarica e le misura, poi scheda, piano e montaggio.</p>' +
    '<input id="gir" placeholder="https://e.pcloud.link/publink/show?code=…"><div style="margin-top:10px"><button id="gir_ok">Collega e monta</button></div><div id="gir_er" class="err"></div></div>';
}

function vistaReel(L) {
  const m = L.montaggio;
  if (!m) return L.stato === 'pronto' && !L.pcloud ? '<h2>Girato</h2>' + boxGirato(L) : '';
  if (m.stato === 'senza_girato') {
    const lr = m.lista_riprese || {};
    return '<h2>Lista delle riprese</h2><div class="card"><p class="mut">Non c’è ancora girato: ecco cosa serve, nell’ordine del montaggio.</p><table><tr><th>#</th><th>Fase</th><th>Inquadratura</th><th>Note</th></tr>' +
      (lr.riprese || []).map((r) => '<tr><td>' + e(r.n) + '</td><td>' + e(r.fase) + '</td><td><b>' + e(r.inquadratura) + '</b> · ' + e(r.cosa) + '<div class="mut">' + e(r.movimento) + ' · ' + e(r.durata_utile_sec) + ' s · ' + e(r.fps_consigliati) + ' fps</div></td><td class="mut">' + e(r.note) + '</td></tr>').join('') + '</table>' +
      ((lr.consigli_ripresa || []).length ? '<p><b>Consigli</b></p>' + lst(lr.consigli_ripresa) : '') + '</div>' + boxGirato(L);
  }
  if (m.stato !== 'fatto') return '<h2>Reel</h2><div class="card">' + (m.stato === 'errore' ? '<span class="err">Montaggio non riuscito: ' + e(m.errore) + '</span>' : '🎬 In montaggio… (sul tuo Mac quando acceso, altrimenti sulle macchine di GitHub: il registro qui sotto dice dove)') + '</div>';
  const r = m.revisore || {}, p = m.piano || {};
  const t0 = Date.now();
  return '<h2>Il reel' + (m.versione > 1 ? ' · versione ' + m.versione : '') + '</h2><div class="card" style="text-align:center"><div class="riga" style="justify-content:center;align-items:flex-start;gap:14px">' +
    '<video src="/api/lavori/' + L.id + '/reel.mp4?v=' + e(m.versione || 1) + '" controls playsinline preload="metadata" style="width:100%;max-width:330px;border-radius:12px;background:#000"></video>' +
    (m.copertina ? '<div><img src="/api/lavori/' + L.id + '/copertina.jpg?v=' + e(m.versione || 1) + '" style="width:150px;border-radius:10px;display:block"><div class="mut">copertina</div></div><div><img src="/api/lavori/' + L.id + '/copertina.jpg?v=' + e(m.versione || 1) + '" style="width:150px;aspect-ratio:3/4;object-fit:cover;border-radius:4px;display:block"><div class="mut">come appare nella griglia</div></div>' : '') + '</div>' +
    '<div class="riga" style="justify-content:center;margin-top:10px"><a class="btn" href="/api/lavori/' + L.id + '/reel.mp4?scarica=1">Scarica MP4</a>' + (m.copertina ? '<a class="btn sec" href="/api/lavori/' + L.id + '/copertina.jpg?scarica=1">Scarica copertina</a>' : '') + '</div>' +
    '<p class="mut">' + e(r.durata) + ' s · ' + e(r.lufs) + ' LUFS · ' + e(r.mb) + ' MB · montato in ' + e(r.secondi_di_lavoro) + ' s</p>' +
    ((r.problemi || []).length ? '<p class="err">⚠︎ ' + e(r.problemi.join(' · ')) + '</p>' : '<p style="color:var(--ok)">✓ Revisore: tutto ok</p>') + '</div>' +
    '<div class="card"><div class="kv">' +
    '<b>Formato</b><span>' + e({ talking_head: 'Talking-head', carosello: 'Carosello → reel' }[p.formato] || 'Montaggio') + '</span>' +
    (p.parola_chiave ? '<b>Parola chiave</b><span>' + e(p.parola_chiave) + '</span>' : '') +
    (p.loop ? '<b>Loop</b><span>' + e(p.loop) + '</span>' : '') +
    (p.musica_da_mettere ? '<b>Musica (in app)</b><span>' + e(p.musica_da_mettere) + '</span>' : '') + '</div>' +
    (p.caption ? '<p style="white-space:pre-wrap"><b>Caption</b><br>' + e(p.caption) + '</p>' : '') +
    ((p.hashtag || []).length ? '<p class="mut">' + e(p.hashtag.map((h) => '#' + String(h).replace(/^#/, '')).join(' ')) + '</p>' : '') +
    ((p.ganci_alternativi || []).length ? '<p><b>Ganci alternativi da provare</b></p>' + lst(p.ganci_alternativi.map((g) => g.testo + ' (' + g.meccanismo + ')')) : '') + '</div>' +
    ((r.tratti || []).length ? '<div class="card" id="pz_card"' + (m.taglio ? ' style="border:2px solid var(--err)"' : '') + '><b>✂️ I pezzi del reel</b>' +
      (m.taglio ? '<p class="err">Il revisore ha trovato un problema: taglia tu i pezzi segnati e premi Rimonta con i miei tagli.</p>' : '<p class="mut">Tocca Taglia su un pezzo, guarda la clip intera e scegli tu inizio e fine. Il resto del reel resta uguale.</p>') +
      '<div id="pz_lista" class="mut">carico i pezzi…</div><div id="pz_ed"></div>' +
      '<div style="margin-top:10px"><button id="pz_ok" disabled>Rimonta con le mie modifiche</button> <span id="pz_er" class="err"></span></div></div>' : '') +
    '<div class="card"><b>Rimonta</b><p class="mut">Rifà solo piano e montaggio (niente nuova ricerca né analisi).</p>' +
    '<label>Cosa cambiare</label><textarea id="rim_t" style="min-height:70px" placeholder="Es. più veloce, gancio con la tazza, meno testi, chiusura con il logo"></textarea>' +
    '<div class="riga"><div style="flex:1"><label>Look</label><select id="rim_l">' + LOOKS_UI.map(([v, n]) => '<option value="' + v + '">' + n + '</option>').join('') + '</select></div>' +
    '<div style="flex:1"><label>LUT (pellicola / grading)</label><select id="rim_lut"><option value="">come prima</option><option value="nessuna">nessuna LUT</option>' + Object.entries(LUT_UI).map(([k, d]) => '<option value="' + k + '">' + e(d) + '</option>').join('') + '</select></div>' +
    '<div style="flex:1"><label>Durata (s)</label><input id="rim_d" type="number" min="7" max="90" placeholder="come prima"></div>' +
    '<div style="flex:1"><label>Formato</label><select id="rim_f"><option value="">decide Rocco</option><option value="montaggio">Montaggio</option><option value="talking_head">Talking-head</option><option value="carosello">Carosello → reel</option></select></div></div>' +
    '<div style="margin-top:12px"><button id="rim_ok">Rimonta</button></div><div id="rim_er" class="err"></div></div>';
}

function vistaRiferimenti(R) {
  if (!R || !R.length) return '';
  return '<h2>Riferimenti (' + R.filter((r) => r.stato === 'fatto').length + '/' + R.length + ' guardati)</h2><div class="grid">' + R.map((r) => {
    const v = r.video, a = r.analisi || {};
    return '<div class="card"><div class="riga"><span class="tag ' + v.piattaforma + '">' + v.piattaforma + '</span>' + (v.scelto_da_johnny ? '<span class="pill">scelto da te</span>' : '') + '<span class="pill">' + e(r.stato.replace('_', ' ')) + '</span></div>' +
      '<p style="margin:8px 0 4px"><a href="' + e(v.url) + '" target="_blank" rel="noopener">' + e((v.titolo || v.url).slice(0, 80)) + '</a></p>' +
      '<div class="mut">' + n(v.views) + ' views · ' + n(v.likes) + ' like · ' + e(v.durata) + ' s · ' + e(v.autore) + '</div>' +
      (r.analisi ? '<p><b>Gancio</b> ' + e(a.gancio?.cosa_succede) + ' (fino a ' + e(a.gancio?.fine_sec) + ' s)<br><b>Ritmo</b> ' + e(a.ritmo) + ' · ' + e(a.numero_tagli) + ' tagli · media ' + e(a.durata_media_inquadratura_sec) + ' s<br><b>Look</b> ' + e(a.colore?.look) + ' · <b>Effetti</b> ' + e((a.effetti || []).join(', ')) + '<br><b>Audio</b> ' + e(a.audio?.mood) + ' ' + e(a.audio?.bpm_stimato) + ' BPM · voce ' + e(a.audio?.voce) + '</p><p class="mut">' + e(a.perche_funziona) + '</p>' + (a.principio ? '<p><b>Principio</b> ' + e(a.principio) + (a.replicabile && a.replicabile.si === false ? ' <span class="pill errore">poco replicabile</span>' : '') + '</p>' : '') : '') +
      (r.errore ? '<p class="err">' + e(r.errore) + '</p>' : '') + '</div>';
  }).join('') + '</div>';
}

function vistaClip(C) {
  if (!C || !C.length) return '';
  return '<h2>Le tue clip (' + C.length + ')</h2><div class="card"><table><tr><th>Clip</th><th>Tecnico</th><th>Contenuto</th></tr>' + C.map((c) => {
    const t = c.tecnico || {}, a = c.analisi || {};
    return '<tr><td>' + e(c.nome) + '<div class="mut">' + e(c.stato.replace('_', ' ')) + '</div></td><td class="mut">' + e(t.risoluzione) + '<br>' + (t.tipo === 'immagine' ? 'foto' : e(t.fps) + ' fps · ' + e(t.durata_sec) + ' s') + '</td><td>' + e(a.descrizione || c.errore) +
      ((a.problemi || []).length ? '<div class="mut">⚠︎ ' + e(a.problemi.map((p) => p.tipo + ' ' + p.da + '-' + p.a + 's').join(', ')) + '</div>' : '') + '</td></tr>';
  }).join('') + '</table></div>';
}

// MODIFICA A MANO DI UN POST, CAROSELLO O STORIE: testi, grafica, foto e regolazioni della foto di ogni slide, ordine, slide tolte
const POST_AP = {};
const MOD_SLIDE = ['copertina_foto', 'copertina_titolo', 'testo', 'foto_testo', 'lista', 'citazione', 'numero', 'cta', 'checklist', 'confronto', 'collage', 'editoriale', 'nota', 'panorama', 'scheda_info'];
function editorPostAMano(pid, n) {
  const P = POST_AP[pid], box = $('#po_ed_' + pid + '_' + n); if (!P || !box) return;
  if (box.innerHTML) { box.innerHTML = ''; return; }
  const x = ((P.contenuti || {}).post || []).find((y) => Number(y.n) === n); if (!x) return;
  const foto = ((P.foto || {}).foto || []).map((f) => f.nome);
  const st = { slide: (x.slide || []).map((s, k) => Object.assign({ da: k }, s)), storie: (x.storie || []).map((s, k) => Object.assign({ da: k }, s)) };
  const opz = (lista, sel, vuota) => (vuota ? '<option value="">' + vuota + '</option>' : '') + lista.map((v) => '<option value="' + e(v) + '"' + (v === sel ? ' selected' : '') + '>' + e(String(v).replace(/_/g, ' ')) + '</option>').join('');
  const scheda = (q, s, k) => { const rf = s.regola_foto || {}; const id = q + k;
    const cur = (c, et, min, max, stp, val) => '<label style="margin:4px 0 0;font-size:13px">' + et + ' <span class="mut" id="me_' + c + '_' + id + '_v">' + val + '</span></label><input type="range" class="me_r" data-q="' + q + '" data-k="' + k + '" data-c="' + c + '" id="me_' + c + '_' + id + '" min="' + min + '" max="' + max + '" step="' + stp + '" value="' + val + '">';
    return '<div class="card" style="margin:8px 0;padding:10px"><div class="riga" style="gap:6px"><b style="flex:1">' + (q === 'slide' ? 'Slide ' : 'Storia ') + (k + 1) + '</b>' +
      '<button class="sec me_su" data-q="' + q + '" data-k="' + k + '" style="width:auto">↑</button><button class="sec me_via" data-q="' + q + '" data-k="' + k + '" style="width:auto">🗑</button></div>' +
      '<label>Grafica</label><select class="me_f" data-q="' + q + '" data-k="' + k + '" data-c="modello">' + opz(MOD_SLIDE, s.modello) + '</select>' +
      '<label>Occhiello</label><input class="me_f" data-q="' + q + '" data-k="' + k + '" data-c="occhiello" value="' + e(s.occhiello || '') + '">' +
      '<label>Titolo</label><input class="me_f" data-q="' + q + '" data-k="' + k + '" data-c="titolo" value="' + e(s.titolo || '') + '">' +
      '<label>Parole in evidenza (corsivo)</label><input class="me_f" data-q="' + q + '" data-k="' + k + '" data-c="enfasi" value="' + e(s.enfasi || '') + '">' +
      '<label>Testo</label><textarea class="me_f" data-q="' + q + '" data-k="' + k + '" data-c="testo" style="min-height:60px">' + e(s.testo || '') + '</textarea>' +
      '<label>Foto</label><select class="me_f" data-q="' + q + '" data-k="' + k + '" data-c="foto">' + opz(foto, s.foto || '', 'nessuna foto') + '</select>' +
      '<details style="margin-top:6px"><summary>🎛 Regola la foto</summary>' +
      cur('zoom', 'Zoom', 1, 3, 0.05, rf.zoom || 1) + cur('x', 'Punto: sinistra → destra', 0, 100, 1, rf.x ?? 50) + cur('y', 'Punto: alto → basso', 0, 100, 1, rf.y ?? 50) +
      '<label style="font-size:13px">Rotazione</label><select class="me_rg" data-q="' + q + '" data-k="' + k + '" data-c="ruota">' + [0, 90, 180, 270].map((g) => '<option value="' + g + '"' + (Number(rf.ruota || 0) === g ? ' selected' : '') + '>' + g + '°</option>').join('') + '</select>' +
      '<label style="display:flex;gap:6px;align-items:center;font-size:13px"><input type="checkbox" class="me_rg" data-q="' + q + '" data-k="' + k + '" data-c="specchia" style="width:auto"' + (rf.specchia ? ' checked' : '') + '> Specchia</label>' +
      cur('luce', 'Luce', 0.5, 1.5, 0.02, rf.luce ?? 1) + cur('contrasto', 'Contrasto', 0.7, 1.4, 0.02, rf.contrasto ?? 1) + cur('saturazione', 'Saturazione (0 = bianco e nero)', 0, 1.6, 0.05, rf.saturazione ?? 1) +
      '</details></div>'; };
  const disegna = () => {
    box.innerHTML = '<div class="card" style="margin-top:8px"><b>🎛 Modifica a mano · post ' + n + '</b><div class="mut">Cambi quello che vuoi: al salvataggio il post si reimpagina così com’è, senza riscritture.</div>' +
      st.slide.map((s, k) => scheda('slide', s, k)).join('') + (st.storie.length ? '<h3 style="margin:10px 0 0">Storie</h3>' + st.storie.map((s, k) => scheda('storie', s, k)).join('') : '') +
      '<div class="riga" style="gap:6px;margin-top:8px"><button id="me_ok_' + pid + '_' + n + '" style="width:auto">💾 Salva e reimpagina</button><button class="sec" id="me_no_' + pid + '_' + n + '" style="width:auto">Chiudi</button></div><div class="err" id="me_er_' + pid + '_' + n + '"></div></div>';
    box.querySelectorAll('.me_f').forEach((i) => i.oninput = () => { st[i.dataset.q][Number(i.dataset.k)][i.dataset.c] = i.value; });
    box.querySelectorAll('.me_r').forEach((i) => i.oninput = () => { const s = st[i.dataset.q][Number(i.dataset.k)]; s.regola_foto = Object.assign({}, s.regola_foto || {}); s.regola_foto[i.dataset.c] = Number(i.value); const l = $('#' + i.id + '_v'); if (l) l.textContent = i.value; });
    box.querySelectorAll('.me_rg').forEach((i) => i.onchange = () => { const s = st[i.dataset.q][Number(i.dataset.k)]; s.regola_foto = Object.assign({}, s.regola_foto || {}); s.regola_foto[i.dataset.c] = i.type === 'checkbox' ? i.checked : Number(i.value); });
    box.querySelectorAll('.me_su').forEach((b) => b.onclick = () => { const a = st[b.dataset.q], k = Number(b.dataset.k); if (k > 0) { const t = a[k - 1]; a[k - 1] = a[k]; a[k] = t; disegna(); } });
    box.querySelectorAll('.me_via').forEach((b) => b.onclick = () => { const a = st[b.dataset.q]; if (b.dataset.q === 'slide' && a.length <= 1) return alert('Deve restare almeno una slide'); a.splice(Number(b.dataset.k), 1); disegna(); });
    $('#me_no_' + pid + '_' + n).onclick = () => { box.innerHTML = ''; };
    $('#me_ok_' + pid + '_' + n).onclick = async () => {
      const bt = $('#me_ok_' + pid + '_' + n); bt.disabled = true; bt.textContent = 'Reimpagino…';
      try { await chiama('/api/post/' + pid + '/finale', { method: 'POST', body: { n: n, azione: 'modifica', post: { slide: st.slide, storie: st.storie } } }); rotta(); }
      catch (z) { bt.disabled = false; bt.textContent = '💾 Salva e reimpagina'; $('#me_er_' + pid + '_' + n).textContent = z.message; }
    };
  };
  disegna();
}

// REGOLAZIONI DI UN PEZZO: tutto quello che si fa a una clip in un programma di montaggio, a comandi diretti
const TR_PEZZO = ['taglio_netto','dissolvenza','fadenero','flash_bianco','flash_nero','whip_pan','whip_sx','whip_dx','whip_su','zoom','zoom_in','zoom_out','zoom_blur','glitch','rgb_split','light_leak','sfocatura','slide','scorri_su','spin','iris','tendina_sx','tendina_dx','tendina_su','tendina_giu','spingi_sx','spingi_dx','spingi_giu','copri_sx','copri_dx','copri_su','copri_giu','cerchio_chiudi','rombo','rettangolo','apri_verticale','apri_orizzontale','diagonale_sx','diagonale_dx','strisce_orizzontali','strisce_verticali','radiale','schiaccia_o','schiaccia_v','grigio','cubo_sx','cubo_dx','ribalta','caduta','persiana'];
const EF_PEZZO = ['nessuno','dolly_in','zoom_lento','zoom_out','punch_in','slider_dx','slider_sx','shake'];
const NOMI_EF = { nessuno: 'fermo', dolly_in: 'avvicina lento', zoom_lento: 'zoom lento', zoom_out: 'allontana', punch_in: 'zoom secco', slider_dx: 'scorre a destra', slider_sx: 'scorre a sinistra', shake: 'scossa' };
function regolaHTML(r, g) {
  const v = (k, d) => (g[k] != null ? g[k] : r[k] != null ? r[k] : d);
  const opz = (lista, sel, nomi) => lista.map((x) => '<option value="' + x + '"' + (x === sel ? ' selected' : '') + '>' + e((nomi && nomi[x]) || x.replace(/_/g, ' ')) + '</option>').join('');
  const cur = (id, et, min, max, st, val) => '<label style="margin:6px 0 2px">' + et + ' <span class="mut" id="' + id + '_v">' + val + '</span></label><input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + st + '" value="' + val + '">';
  return '<details class="card" open style="margin:8px 0;padding:10px"><summary><b>🎛 Regola il pezzo</b></summary>' +
    '<div class="riga" style="gap:6px;flex-wrap:wrap;margin-top:6px"><span class="mut">Ruota:</span><button class="sec rg_ruota" data-g="-90">↺ 90°</button><button class="sec rg_ruota" data-g="90">↻ 90°</button><button class="sec rg_ruota" data-g="180">180°</button><span class="pill" id="rg_g">' + (Number(g.ruota) || 0) + '°</span>' +
    '<label style="display:flex;gap:6px;align-items:center;margin:0 0 0 10px"><input type="checkbox" id="rg_sp" style="width:auto"' + (v('specchia', false) ? ' checked' : '') + '> Specchia</label></div>' +
    cur('rg_z', 'Zoom', 1, 3, 0.1, v('zoom', 1)) + cur('rg_cx', 'Punto dello zoom: orizzontale', 0, 1, 0.05, v('cx', 0.5)) + cur('rg_cy', 'Punto dello zoom: verticale', 0, 1, 0.05, v('cy', 0.5)) +
    cur('rg_ix', 'Inquadratura (clip orizzontali): sinistra → destra', 0, 1, 0.05, v('centro_x', 0.5) == null ? 0.5 : v('centro_x', 0.5)) +
    '<label style="margin:6px 0 2px">Movimento di camera</label><select id="rg_ef">' + opz(EF_PEZZO, v('effetto', 'nessuno'), NOMI_EF) + '</select>' +
    '<label style="margin:6px 0 2px">Transizione in entrata (dal pezzo prima)</label><select id="rg_tr">' + opz(TR_PEZZO, v('transizione_in', 'taglio_netto')) + '</select>' +
    '<label style="margin:6px 0 2px">Velocità</label><select id="rg_vel">' + opz(['0.5', '0.75', '1', '1.25', '1.5', '2'], String(v('velocita', 1)), { '0.5': 'rallenty 0,5x', '0.75': 'lenta 0,75x', '1': 'normale', '1.25': 'veloce 1,25x', '1.5': 'veloce 1,5x', '2': 'doppia 2x' }) + '</select>' +
    cur('rg_au', 'Volume del suono originale', 0, 1, 0.05, v('audio', 0.3) == null ? 0.3 : v('audio', 0.3)) +
    cur('rg_lu', 'Luminosità', -0.3, 0.3, 0.02, v('luminosita', 0)) + cur('rg_co', 'Contrasto', 0.7, 1.4, 0.02, v('contrasto', 1)) + cur('rg_sa', 'Saturazione (0 = bianco e nero)', 0, 1.6, 0.05, v('saturazione', 1)) +
    '<label style="margin:6px 0 2px">Testo sul pezzo (vuoto = nessuno)</label><input id="rg_tx" value="' + e(v('testo', '')) + '" placeholder="Scritta che compare su questa clip">' +
    '</details>';
}
let RG_GIRO = 0;
function regolaEventi() {
  RG_GIRO = Number(($('#rg_g') || {}).textContent ? parseInt($('#rg_g').textContent, 10) : 0) || 0;
  document.querySelectorAll('.rg_ruota').forEach((b) => b.onclick = () => { RG_GIRO = (((RG_GIRO + Number(b.dataset.g)) % 360) + 360) % 360; $('#rg_g').textContent = RG_GIRO + '°'; const vd = $('#pz_v'); if (vd) vd.style.transform = 'rotate(' + RG_GIRO + 'deg)' + (($('#rg_sp') || {}).checked ? ' scaleX(-1)' : ''); });
  if ($('#rg_sp')) $('#rg_sp').onchange = () => { const vd = $('#pz_v'); if (vd) vd.style.transform = 'rotate(' + RG_GIRO + 'deg)' + ($('#rg_sp').checked ? ' scaleX(-1)' : ''); };
  document.querySelectorAll('input[type=range][id^="rg_"]').forEach((x) => x.oninput = () => { const l = $('#' + x.id + '_v'); if (l) l.textContent = x.value; const vd = $('#pz_v');
    if (vd && (x.id === 'rg_lu' || x.id === 'rg_co' || x.id === 'rg_sa')) vd.style.filter = 'brightness(' + (1 + Number($('#rg_lu').value)) + ') contrast(' + $('#rg_co').value + ') saturate(' + $('#rg_sa').value + ')'; });
}
function leggiRegola(r) {
  const n = (id) => Number(($('#' + id) || {}).value);
  const o = { ruota: RG_GIRO || 0, specchia: !!($('#rg_sp') || {}).checked, zoom: n('rg_z'), cx: n('rg_cx'), cy: n('rg_cy'), centro_x: n('rg_ix'),
    effetto: ($('#rg_ef') || {}).value, transizione_in: ($('#rg_tr') || {}).value, velocita: n('rg_vel'), audio: n('rg_au'), luminosita: n('rg_lu'), contrasto: n('rg_co'), saturazione: n('rg_sa'), testo: ($('#rg_tx') || {}).value || '' };
  // si mandano solo le regolazioni cambiate: il resto del pezzo resta com'è
  const prima = { ruota: 0, specchia: !!r.specchia, zoom: Number(r.zoom) || 1, cx: r.cx ?? 0.5, cy: r.cy ?? 0.5, centro_x: r.centro_x == null ? 0.5 : r.centro_x, effetto: r.effetto || 'nessuno', transizione_in: r.transizione_in || 'taglio_netto',
    velocita: Number(r.velocita) || 1, audio: r.audio == null ? 0.3 : r.audio, luminosita: r.luminosita || 0, contrasto: r.contrasto || 1, saturazione: r.saturazione ?? 1, testo: r.testo || '' };
  for (const k of Object.keys(o)) if (String(o[k]) === String(prima[k])) delete o[k];
  if (('cx' in o || 'cy' in o) && !('zoom' in o)) o.zoom = prima.zoom;
  if ('luminosita' in o || 'contrasto' in o || 'saturazione' in o) { o.luminosita = n('rg_lu'); o.contrasto = n('rg_co'); o.saturazione = n('rg_sa'); }
  return o;
}

// TAGLIO DI JOHNNY: guardi la clip intera, segni inizio e fine, il montatore rimonta solo con i tuoi tagli
async function editorTagli(id) {
  let D;
  try { D = await chiama('/api/lavori/' + id + '/pezzi'); } catch (x) { $('#pz_lista').textContent = x.message; return; }
  const tagli = {};
  const disegna = () => {
    $('#pz_lista').innerHTML = D.pezzi.map((p) => {
      const t = tagli[p.pezzo];
      return '<div class="riga" style="padding:6px 0;border-bottom:1px solid var(--bordo,#2a2a2a);' + (p.problema ? 'color:var(--err)' : '') + '"><div style="flex:1;min-width:0"><b>' + (p.pezzo + 1) + '.</b> ' + e(p.nome) +
        (t && t.elimina ? ' <span class="pill errore">eliminato</span>' : ' <span class="mut">da ' + Number(t ? t.da : p.in).toFixed(1) + ' s per ' + Number(t ? t.a - t.da : p.dur).toFixed(1) + ' s</span>' + (t ? ' <span class="pill">' + (t.da !== p.in || Math.abs((t.a - t.da) - p.dur) > 0.05 ? 'tagliato da te' : 'modifica') + '</span>' : '') + (t && t.nota ? '<div class="mut">📝 ' + e(t.nota) + '</div>' : '')) +
        (p.problema ? '<div>⚠︎ ' + e(p.problema) + '</div>' : '') + '</div>' +
        (p.link ? '<button class="sec pz_t" data-k="' + p.pezzo + '">▾ Guarda e taglia</button>' : '<span class="mut">clip non visibile qui</span>') +
        '<button class="sec pz_x" data-k="' + p.pezzo + '" style="margin-left:6px">' + (t && t.elimina ? '↩︎ Rimetti' : '🗑 Elimina') + '</button></div><div class="pz_d" id="pz_d' + p.pezzo + '"></div>';
    }).join('');
    $('#pz_ok').disabled = !Object.keys(tagli).length;
    document.querySelectorAll('.pz_t').forEach((b) => b.onclick = () => { const k = Number(b.dataset.k), aperto = !!$('#pz_d' + k).innerHTML; chiudi(); if (!aperto) apri(k); });
    document.querySelectorAll('.pz_x').forEach((b) => b.onclick = () => { const k = Number(b.dataset.k); if (tagli[k] && tagli[k].elimina) delete tagli[k]; else { if (D.pezzi.filter((x) => !(tagli[x.pezzo] && tagli[x.pezzo].elimina)).length <= 1) return alert('Deve restare almeno un pezzo'); tagli[k] = { pezzo: k, elimina: true }; } disegna(); });
  };
  const chiudi = () => { document.querySelectorAll('.pz_d').forEach((x) => { x.innerHTML = ''; }); document.querySelectorAll('.pz_t').forEach((b) => { b.textContent = '▾ Guarda e taglia'; }); };
  const apri = (k) => {
    const p = D.pezzi.find((x) => x.pezzo === k);
    const t = tagli[k] && !tagli[k].elimina ? tagli[k] : { da: p.in, a: p.in + p.dur };
    const r = Number(p.ruota) || 0;
    const giro = r === 90 || r === -90;
    $('#pz_d' + k).innerHTML = '<div class="card" style="margin:8px 0 12px"><b>Pezzo ' + (k + 1) + ' · ' + e(p.nome) + '</b>' +
      '<div style="display:flex;justify-content:center;align-items:center;overflow:hidden;' + (giro ? 'height:420px' : '') + '"><video id="pz_v" src="' + e(p.link) + '#t=' + t.da + '" controls playsinline preload="metadata" style="background:#000;border-radius:10px;' +
      (giro ? 'width:420px;max-width:none;transform:rotate(' + r + 'deg)' : 'width:100%;max-width:360px') + '"></video></div>' +
      '<div class="riga" style="justify-content:center;margin-top:8px"><button class="sec" id="pz_m1">−0,1 s</button><button class="sec" id="pz_p1">+0,1 s</button></div>' +
      '<div class="riga" style="justify-content:center;margin-top:8px"><button id="pz_in">Inizio qui</button><button id="pz_out">Fine qui</button><button class="sec" id="pz_prova">▶ Riguarda il taglio</button></div>' +
      '<p style="text-align:center" id="pz_info"></p>' + regolaHTML(p.regola || {}, (tagli[k] && tagli[k].regola) || {}) + '<label>Altro da cambiare su questa clip, a parole (facoltativo)</label><textarea id="pz_nota" style="min-height:54px" placeholder="Es. girala di 90° · zoom sulle mani · più luminosa · rallentala · togli la scritta · specchiala · tienila ferma">' + e((tagli[k] && tagli[k].nota) || '') + '</textarea>' +
      '<div style="text-align:center;margin-top:8px"><button id="pz_tieni">Tieni taglio e nota</button> <button class="sec" id="pz_via">🗑 Elimina questa clip</button> <button class="sec" id="pz_chiudi">Chiudi</button></div></div>';
    const bt = document.querySelector('.pz_t[data-k="' + k + '"]'); if (bt) bt.textContent = '▴ Chiudi';
    const v = $('#pz_v');
    const info = () => { $('#pz_info').textContent = 'da ' + t.da.toFixed(1) + ' s a ' + t.a.toFixed(1) + ' s (' + (t.a - t.da).toFixed(1) + ' s)' + (t.a - t.da < 0.5 ? ' · troppo corto' : ''); };
    info();
    $('#pz_m1').onclick = () => { v.currentTime = Math.max(0, v.currentTime - 0.1); };
    $('#pz_p1').onclick = () => { v.currentTime = v.currentTime + 0.1; };
    $('#pz_in').onclick = () => { t.da = Math.round(v.currentTime * 10) / 10; if (t.a <= t.da) t.a = t.da + Math.max(1, p.dur); info(); };
    $('#pz_out').onclick = () => { t.a = Math.round(v.currentTime * 10) / 10; info(); };
    $('#pz_prova').onclick = () => { v.currentTime = t.da; v.play(); const st = () => { if (v.currentTime >= t.a) { v.pause(); v.removeEventListener('timeupdate', st); } }; v.addEventListener('timeupdate', st); };
    $('#pz_tieni').onclick = () => { if (t.a - t.da < 0.5) return alert('Il pezzo deve durare almeno mezzo secondo'); tagli[k] = { pezzo: k, da: t.da, a: t.a, nota: $('#pz_nota').value.trim(), regola: leggiRegola(p.regola || {}) }; disegna(); };
    regolaEventi();
    $('#pz_via').onclick = () => { const x = document.querySelector('.pz_x[data-k="' + k + '"]'); if (x) x.click(); };
    $('#pz_chiudi').onclick = chiudi;
    $('#pz_d' + k).scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };
  $('#pz_ok').onclick = async () => {
    $('#pz_ok').disabled = true;
    try { await chiama('/api/lavori/' + id + '/taglio', { method: 'POST', body: { tagli: Object.values(tagli) } }); rotta(); } catch (x) { $('#pz_er').textContent = x.message; $('#pz_ok').disabled = false; }
  };
  disegna();
}

async function dettaglio(id) {
  const L = await chiama('/api/lavori/' + id);
  const i = FASI.findIndex((f) => f[0] === L.fase);
  const barra = '<div class="fasi">' + FASI.map((f, k) => '<div class="' + (k < i || L.stato === 'pronto' ? 'ok' : k === i && L.stato === 'in_corso' ? 'ora' : '') + '"></div>').join('') + '</div><div class="fasinomi">' + FASI.map((f) => '<span>' + f[1] + '</span>').join('') + '</div>';
  $('#app').innerHTML = '<div class="riga"><span class="pill ' + L.stato + '">' + e(stato(L)) + '</span><span class="mut">#' + L.id + ' · ' + new Date(L.creato).toLocaleString('it-IT') + '</span></div>' +
    '<p style="white-space:pre-wrap;margin:10px 0">' + e(L.prompt) + '</p>' + barra +
    (L.errore ? '<div class="card err">' + e(L.errore) + '</div>' : '') +
    '<div class="riga" style="margin-top:14px">' + (L.stato !== 'in_corso' ? '<button class="sec" id="rip">Riprova' + (L.stato === 'pronto' ? ' la scheda' : '') + '</button>' : '') +
    (L.scheda ? '<button class="sec" id="dl">Scarica scheda (JSON)</button>' : '') + '<button class="rosso" id="del">Elimina</button></div>' +
    vistaReel(L) + vistaScheda(L.scheda) + vistaRiferimenti(L.riferimenti) + vistaClip(L.clip) +
    '<h2>Cosa stanno facendo gli agenti</h2><div class="log">' + L.registro.map((r) => { const A = AGENTI[AGID(r.agente)]; return '<div class="' + r.livello + '"><span class="mut">' + new Date(r.quando).toLocaleTimeString('it-IT') + '</span> ' + A.i + ' <b>' + e(A.n) + '</b> ' + e(r.messaggio) + '</div>'; }).join('') + '</div>';
  if ($('#gir_ok')) $('#gir_ok').onclick = async () => { try { await chiama('/api/lavori/' + id + '/girato', { method: 'POST', body: { pcloud: $('#gir').value } }); rotta(); } catch (x) { $('#gir_er').textContent = x.message; } };
  if ($('#rim_ok')) $('#rim_ok').onclick = async () => { try { await chiama('/api/lavori/' + id + '/rimonta', { method: 'POST', body: { testo: $('#rim_t').value, look: $('#rim_l').value || null, durata: $('#rim_d').value || null, formato: $('#rim_f').value || null, lut: $('#rim_lut').value || null } }); rotta(); } catch (x) { $('#rim_er').textContent = x.message; } };
  if ($('#pz_card')) editorTagli(id);
  if ($('#rip')) $('#rip').onclick = async () => { await chiama('/api/lavori/' + id + '/riprova', { method: 'POST', body: {} }); rotta(); };
  if ($('#dl')) $('#dl').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(L.scheda, null, 2)], { type: 'application/json' })); a.download = 'scheda-' + id + '.json'; a.click(); };
  $('#del').onclick = async () => { if (confirm('Eliminare questo lavoro?')) { await chiama('/api/lavori/' + id, { method: 'DELETE' }); location.hash = '#/'; } };
  if (L.stato === 'in_corso') timer = setTimeout(() => { if (!document.activeElement || !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) rotta(); else timer = setTimeout(rotta, 6000); }, 6000);
}

const NOMI = { ANTHROPIC_API_KEY: ['Claude', 'console.anthropic.com → API Keys'], GEMINI_API_KEY: ['Gemini (gli occhi)', 'aistudio.google.com/apikey'], YOUTUBE_API_KEY: ['YouTube Data API v3 (facoltativa: senza, Yuri cerca sul web)', 'console.cloud.google.com → abilita “YouTube Data API v3” → Credenziali → Chiave API'], APIFY_TOKEN: ['Apify (facoltativa: TikTok e Instagram)', 'console.apify.com → Settings → API & Integrations'], HEYGEN_API_KEY: ['HeyGen (avatar: genera i video da solo)', 'app.heygen.com → Settings → API (serve un piano con API)'], GITHUB_TOKEN: ['GitHub (avvio immediato del motore)', 'github.com/settings/personal-access-tokens/new → solo il repository momento-montaggio → permesso Actions: Read and write'] };
async function impostazioni() {
  const d = await chiama('/api/impostazioni');
  $('#app').innerHTML = '<h1>Impostazioni</h1><p class="mut">Le chiavi API stanno solo nei segreti di Cloudflare, mai nel database.</p>' +
    Object.entries(d.segreti).map(([k, v]) => '<label>' + (NOMI[k] || [k])[0] + ' ' + (v.impostata ? '<span class="pill pronto">impostata ' + e(v.anteprima) + '</span>' : '<span class="pill errore">manca</span>') + '</label>' +
      '<div class="aiuto">' + (v.da_cloudflare ? 'Impostata come segreto su Cloudflare.' : (NOMI[k] || ['', ''])[1] + ' · Per sicurezza non si incolla qui: chiedi a Claude in chat di metterla come segreto su Cloudflare.') + '</div>').join('') +
    '<h2>📏 Regole fisse dei reel</h2><div class="aiuto">Rocco le legge in ogni montaggio e valgono più di ogni altra indicazione. Scrivi una regola per riga: così non devi ripeterle e i reel sbagliano meno.</div><textarea id="rr" style="min-height:150px"></textarea><div class="riga" style="margin-top:8px"><button id="rr_sv" style="width:auto">Salva le regole</button><span id="rr_ok" class="mut"></span></div>' +
    '<h2>Avanzate</h2>' + Object.entries(d.opzioni).map(([k, v]) => '<label>' + k + '</label><input data-k="' + k + '" data-o="1" value="' + e(v) + '">').join('') +
    '<div class="riga" style="margin-top:18px"><button id="sv">Salva</button><button class="sec" id="out">Esci</button></div><div id="er" class="err"></div>' +
    '<h2>Password dell’agenzia</h2><div class="card"><label>Password attuale</label><input id="pa" type="password" autocomplete="current-password"><label>Nuova password</label><input id="pn" type="password" autocomplete="new-password" placeholder="almeno 8 caratteri"><label>Ripeti la nuova password</label><input id="pn2" type="password" autocomplete="new-password">' +
    '<div class="aiuto">Cambiandola ricevi anche un codice di recupero nuovo (quello vecchio non vale più).</div><div style="margin-top:12px"><button id="cpw">Cambia password</button></div><div id="erp" class="err"></div></div>';
  chiama('/api/regole-reel').then((R) => { $('#rr').value = R.testo || ''; }).catch(() => {});
  $('#rr_sv').onclick = async () => { try { await chiama('/api/regole-reel', { method: 'POST', body: { testo: $('#rr').value } }); $('#rr_ok').textContent = '✓ Salvate: valgono dal prossimo reel'; } catch (x) { $('#rr_ok').textContent = x.message; } };
  $('#sv').onclick = async () => {
    const body = {};
    document.querySelectorAll('[data-k]').forEach((i) => { if (i.dataset.o || i.value.trim()) body[i.dataset.k] = i.value; });
    try { await chiama('/api/impostazioni', { method: 'POST', body }); await impostazioni(); $('#er').style.color = 'var(--ok)'; $('#er').textContent = '✓ Salvato'; } catch (x) { $('#er').textContent = x.message; }
  };
  $('#out').onclick = async () => { await fetch('/api/esci'); accesso('accedi'); };
  $('#cpw').onclick = async () => {
    $('#erp').textContent = '';
    if ($('#pn').value !== $('#pn2').value) { $('#erp').textContent = 'le due password non coincidono'; return; }
    try { const r = await chiama('/api/password', { method: 'POST', body: { attuale: $('#pa').value, nuova: $('#pn').value } }); mostraCodice(r.codice_recupero); } catch (x) { $('#erp').textContent = x.message; }
  };
}

// ---------------------------------------------------------------- Post e caroselli
const ST_POST = { in_corso: 'in corso', da_approvare: 'testi da approvare', attende_canva: 'da impaginare', da_vedere: 'slide da guardare', fatto: 'pronto', errore: 'errore' };
const PILL_POST = { in_corso: 'corso', da_approvare: 'errore', attende_canva: 'errore', da_vedere: 'errore', fatto: 'pronto', errore: 'errore' };
const imgEst = (u) => '/api/post/img?u=' + encodeURIComponent(u);
async function postLista() {
  const L = await chiama('/api/post');
  $('#app').innerHTML = '<a class="mut" href="#/approvazioni">← Approvazioni</a><div class="riga"><h1 style="flex:1">Post e caroselli in lavorazione</h1><a class="btn" href="#/post/nuovo">+ Nuovo lavoro</a></div>' +
    '<p class="mut">Ines e Tea cercano su Instagram e TikTok i post e i caroselli più virali della nicchia, Iris li studia, Ada sceglie le tue foto da pCloud, Pietro e Giulia scrivono slide, caption e hashtag. Tu approvi, poi si impaginano su Canva e tornano qui pronti da pubblicare.</p>' +
    (L.map((x) => '<a class="card lav" href="#/post/' + x.id + '"><div class="riga"><b style="flex:1">#' + x.id + ' · ' + e(x.cliente || 'cliente') + (x.titolo ? ' · ' + e(x.titolo) : '') + '</b><span class="pill ' + (PILL_POST[x.stato] || '') + '">' + (ST_POST[x.stato] || x.stato) + '</span></div>' +
      '<div class="mut">' + x.numero + ' ' + (x.tipo === 'post' ? 'post' : x.tipo === 'misto' ? 'contenuti' : 'caroselli') + ' · fase: ' + e(x.fase) + ' · ' + new Date(x.creato).toLocaleString('it-IT', { dateStyle: 'medium', timeStyle: 'short' }) + '</div>' + (x.errore ? '<div class="err">' + e(x.errore) + '</div>' : '') + '</a>').join('') || '<p class="mut">Ancora nessun lavoro.</p>');
  if (L.some((x) => x.stato === 'in_corso')) timer = setTimeout(rotta, 8000);
}

async function postNuovo() {
  const CL = await chiama('/api/clienti').catch(() => []);
  $('#app').innerHTML = '<a class="mut" href="#/approvazioni">← Approvazioni</a><h1>Nuovi post e caroselli</h1>' +
    '<label>Cliente</label><select id="p_cl"><option value="">— scrivi sotto un cliente nuovo —</option>' + CL.map((c) => '<option value="' + c.id + '">' + e(c.nome) + (c.nicchia ? ' · ' + e(c.nicchia) : '') + '</option>').join('') + '</select>' +
    '<input id="p_cn" placeholder="Nome del cliente (se non è in elenco)" style="margin-top:8px">' +
    '<label>Nicchia (per cercare i virali giusti)</label><input id="p_ni" placeholder="Es. ristorante di pesce a Salerno, B&B in Costiera, palestra">' +
    '<div class="riga" style="gap:12px"><div style="flex:1;min-width:140px"><label>Cosa</label><select id="p_ti"><option value="carosello">Caroselli</option><option value="post">Post a foto singola</option><option value="misto">Misto</option></select></div>' +
    '<div style="flex:1;min-width:110px"><label>Quanti</label><input id="p_nu" type="number" min="1" max="12" value="3"></div>' +
    '<div style="flex:1;min-width:110px"><label>Slide per carosello</label><input id="p_sl" type="number" min="2" max="10" value="7"></div></div>' +
    '<label>Di cosa parlano</label><textarea id="p_br" placeholder="Es. 3 caroselli per la Torretta: la tostatura artigianale, le miscele della casa, la colazione del sabato. Obiettivo: salvataggi e visite al bar."></textarea>' +
    '<label>Le foto: cartella dell’Archivio</label><select id="p_ar"><option value="">Nessuna (o link pCloud qui sotto)</option></select>' +
    '<label>Oppure: link della cartella pCloud</label><input id="p_pc" placeholder="https://e.pcloud.link/publink/show?code=…">' +
    '<div class="aiuto">Iris guarda gli scatti e sceglie i migliori per ogni slide; il logo lo prende dalla cartella del cliente nell’Archivio. Senza foto i caroselli sono grafici.</div>' +
    '<label>Post che ti piacciono come esempio (facoltativo)</label><textarea id="p_es" style="min-height:60px" placeholder="Un link Instagram o TikTok per riga"></textarea>' +
    '<label>Note (facoltativo)</label><input id="p_no" placeholder="Colori del brand, cose da non dire, date…">' +
    '<div style="margin-top:18px"><button id="p_go">Avvia la squadra</button></div><div id="p_er" class="err"></div>';
  chiama('/api/archivio/cartelle').then((C) => C.forEach((c) => { const o = document.createElement('option'); o.value = c.percorso; o.textContent = '🗂️ ' + c.percorso; $('#p_ar').appendChild(o); })).catch(() => {});
  $('#p_go').onclick = async () => {
    const d = { cliente_id: Number($('#p_cl').value) || null, cliente: $('#p_cn').value.trim(), nicchia: $('#p_ni').value.trim(), tipo: $('#p_ti').value, numero: Number($('#p_nu').value), slide: Number($('#p_sl').value),
      brief: $('#p_br').value.trim(), pcloud: $('#p_pc').value.trim() || $('#p_ar').value, esempi: $('#p_es').value.split(/\\s+/).filter((x) => /^https:/.test(x)), note: $('#p_no').value.trim() };
    $('#p_go').disabled = true;
    try { const r = await chiama('/api/post', { method: 'POST', body: d }); location.hash = '#/post/' + r.id; } catch (x) { $('#p_er').textContent = x.message; $('#p_go').disabled = false; }
  };
}

async function postDettaglio(id) {
  const P = await chiama('/api/post/' + id);
  const i = P.fasi.findIndex((f) => f[0] === P.fase);
  const passi = '<div class="riga" style="flex-wrap:wrap;gap:6px;margin:10px 0">' + P.fasi.map((f, k) => '<span class="pill ' + (k < i || P.fase === 'fatto' ? 'pronto' : k === i ? 'in_corso' : '') + '">' + f[1] + '</span>').join('') + '</div>';
  const V = P.virali || {}, St = P.studio, F = P.foto, Ct = P.contenuti, da = P.stato === 'da_approvare';
  const lista = (a) => (a || []).map((x) => '<li>' + e(typeof x === 'string' ? x : JSON.stringify(x)) + '</li>').join('');
  const virali = (V.post || []).length ? '<h2>Post virali trovati da Ines e Tea</h2><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px">' + V.post.map((x) => '<a href="' + e(x.url) + '" target="_blank" rel="noopener" class="card" style="margin:0;padding:8px;text-decoration:none;color:inherit">' +
    (x.immagini?.[0] ? '<div style="aspect-ratio:4/5;border-radius:10px;background:var(--s2) url(' + imgEst(x.immagini[0]) + ') center/cover"></div>' : '<div style="aspect-ratio:4/5;border-radius:10px;background:var(--s2);display:grid;place-items:center">🗂️</div>') +
    '<div style="font-size:12px;margin-top:6px"><b>@' + e(x.autore || '') + '</b><br><span class="mut">' + e(x.piattaforma) + ' · ' + (x.carosello ? x.slide + ' slide' : 'foto') + ' · ♥ ' + n(x.likes) + ' · 💬 ' + n(x.commenti) + '</span></div></a>').join('') + '</div>' : '';
  const studio = St ? '<h2>Cosa ha imparato Iris</h2><div class="card"><p>' + e(St.sintesi || '') + '</p><b>Copertine</b><ul>' + lista(St.copertine) + '</ul><b>Struttura</b><ul>' + lista(St.struttura) + '</ul><b>Ganci</b><ul>' + lista(St.ganci) + '</ul>' +
    (St.stile_grafico ? '<b>Stile grafico</b><ul>' + Object.entries(St.stile_grafico).map(([k, v]) => '<li>' + e(k.replace('_', ' ')) + ': ' + e(v) + '</li>').join('') + '</ul>' : '') + '<b>Da evitare</b><ul>' + lista(St.da_evitare) + '</ul></div>' : '';
  const foto = F && !F.nessuna ? '<h2>Le tue foto viste da Ada</h2><div class="card"><div class="mut">' + (F.foto || []).length + ' di ' + (F.totale || '?') + ' guardate · ' + (F.foto || []).filter((x) => x.uso !== 'scarta').length + ' buone</div><ul>' +
    (F.foto || []).filter((x) => x.uso !== 'scarta').sort((a, b) => (b.qualita || 0) - (a.qualita || 0)).slice(0, 12).map((x) => '<li><b>' + e(x.nome) + '</b> · ' + e(x.uso || '') + ' · ' + (x.qualita || '?') + '/10 · ' + e(x.descrizione || '') + '</li>').join('') + '</ul></div>' : '';
  const slideFile = new Set(P.slide_file || []);
  const pubblicabili = (Ct?.post || []).some((x) => !x.ig_id && (P.canva?.post || []).some((c) => c.n === x.n)) && slideFile.size;
  const posts = Ct ? '<h2>' + (P.tipo === 'post' ? 'Post' : 'Caroselli') + '</h2>' + (Ct.stile?.palette ? '<div class="card"><b>Stile del set</b><div class="riga" style="margin:8px 0">' + Ct.stile.palette.map((c) => '<span style="width:26px;height:26px;border-radius:8px;border:1px solid var(--line);background:' + e(c) + '" title="' + e(c) + '"></span>').join('') + '<span class="mut">' + e(Ct.stile.font_titoli || '') + ' / ' + e(Ct.stile.font_testo || '') + ' · ' + e(Ct.stile.mood || '') + '</span></div><div class="mut">' + e(Ct.stile.regole || '') + '</div></div>' : '') +
    Ct.post.map((x) => {
      const cv = (P.canva?.post || []).find((c) => c.n === x.n);
      const png = cv ? cv.png.map((_, k) => '/api/post/' + P.id + '/slide/' + x.n + '-' + (k + 1) + '.png').filter((u, k) => slideFile.has('post-' + P.id + '/' + x.n + '-' + (k + 1) + '.png')) : [];
      return '<div class="card"><div class="riga"><b style="flex:1">' + x.n + '. ' + e(x.titolo || '') + '</b><span class="pill">' + (x.slide || []).length + ' slide · ' + e(x.obiettivo || '') + '</span>' +
        (da ? '<label style="display:flex;gap:6px;font-weight:400;margin:0"><input type="checkbox" class="po_ok" data-n="' + x.n + '" checked style="width:auto"> approva</label>' : '<span class="pill ' + (x.stato === 'approvato' ? 'pronto' : '') + '">' + e(x.stato || '') + '</span>') + '</div>' +
        (png.length ? '<div style="display:flex;gap:8px;overflow-x:auto;margin:10px 0">' + png.map((u) => '<a href="' + u + '?scarica=1"><img src="' + u + '" style="height:220px;border-radius:10px;border:1px solid var(--line)"></a>').join('') + '</div>' : '') +
        '<div class="riga" style="gap:8px;margin:6px 0">' + (cv?.link ? '<a class="btn sec" href="' + e(cv.link) + '" target="_blank" rel="noopener">Modifica su Canva ↗</a>' : '') +
          (x.ig_id ? '<span class="pill ' + (x.ig_stato === 'pubblicato' ? 'pronto' : x.ig_stato === 'errore' ? 'errore' : 'in_corso') + '">📲 ' + e(x.ig_stato || 'programmato') + ' · ' + new Date(x.ig_quando).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' }) + '</span>' + (x.ig_link ? '<a href="' + e(x.ig_link) + '" target="_blank" rel="noopener">apri su Instagram</a>' : '') + (x.ig_errore ? '<span class="err">' + e(x.ig_errore) + '</span>' : '')
            : png.length && P.instagram?.suo_profilo ? '' : '') + '</div>' +
        '<ol style="padding-left:18px">' + (x.slide || []).map((s, k) => '<li style="margin:8px 0">' + (da ? '<input class="po_ti" data-n="' + x.n + '" data-k="' + k + '" value="' + e(s.titolo || '') + '" style="font-weight:600"><textarea class="po_te" data-n="' + x.n + '" data-k="' + k + '" style="min-height:50px;margin-top:4px">' + e(s.testo || '') + '</textarea>'
          : '<b>' + e(s.titolo || '') + '</b>' + (s.testo ? '<br>' + e(s.testo) : '')) + '<div class="mut">' + e(s.ruolo || '') + (s.foto ? ' · 📷 ' + e(s.foto) : '') + (s.layout ? ' · ' + e(s.layout) : '') + '</div></li>').join('') + '</ol>' +
        '<label>Caption</label>' + (da ? '<textarea class="po_ca" data-n="' + x.n + '">' + e(x.caption || '') + '</textarea>' : '<div style="white-space:pre-wrap" class="card">' + e(x.caption || '') + '</div>') +
        '<div class="mut">' + (x.hashtag || []).map((h) => '#' + e(String(h).replace(/^#/, ''))).join(' ') + '</div></div>';
    }).join('') + (da ? '<div class="riga"><button id="po_ok">Approva i selezionati</button></div><div id="po_er" class="err"></div>' : '') : '';
  $('#app').innerHTML = '<a class="mut" href="#/post">← Post e caroselli</a><h1>' + e(P.cliente || 'Cliente') + ' · ' + P.numero + ' ' + (P.tipo === 'post' ? 'post' : P.tipo === 'misto' ? 'contenuti' : 'caroselli') + '</h1><div class="mut">#' + P.id + ' · ' + e(P.nicchia || '') + '</div>' + passi +
    '<div class="card"><b>Brief</b><div style="white-space:pre-wrap">' + e(P.brief) + '</div>' + (P.pcloud ? '<div class="mut">📁 foto: <a href="' + e(P.pcloud) + '" target="_blank" rel="noopener">cartella pCloud</a></div>' : '') + '</div>' +
    (P.errore ? '<div class="card err">' + e(P.errore) + ' <button class="sec" id="po_rp">Riprova</button></div>' : '') +
    (P.fase === 'impagina' && P.stato === 'in_corso' ? '<div class="card">🎨 <b>Impaginazione in corso.</b> Il motore sta creando le slide con i modelli dell’agenzia (colori, font e logo del cliente). Ti arrivano in Approvazioni.</div>' : '') +
    (pubblicabili ? '<div class="card"><b>📲 Pubblicazione su Instagram</b>' + (P.instagram?.suo_profilo ? '<p class="mut">Si pubblica solo da <a href="#/approvati">Pronti</a>: lì scegli se subito o a una data.</p>'
      : '<p class="mut" style="margin-bottom:0">Per ora si pubblica in automatico solo sul tuo profilo. Per i clienti scarichi le slide e la caption, oppure colleghiamo il loro account Instagram.</p>') + '</div>' : '') +
    posts + studio + foto + virali + '<div class="riga" style="margin-top:14px"><button class="sec" id="po_del">Elimina</button></div>';
  if ($('#po_ok')) $('#po_ok').onclick = async () => {
    const nn = [...document.querySelectorAll('.po_ok')].filter((x) => x.checked).map((x) => Number(x.dataset.n));
    const modifiche = {};
    for (const x of Ct.post) {
      const slide = x.slide.map((s, k) => ({ ...s, titolo: document.querySelector('.po_ti[data-n="' + x.n + '"][data-k="' + k + '"]')?.value ?? s.titolo, testo: document.querySelector('.po_te[data-n="' + x.n + '"][data-k="' + k + '"]')?.value ?? s.testo }));
      modifiche[x.n] = { slide, caption: document.querySelector('.po_ca[data-n="' + x.n + '"]')?.value ?? x.caption };
    }
    try { await chiama('/api/post/' + id + '/approva', { method: 'POST', body: { n: nn, modifiche } }); rotta(); } catch (x) { $('#po_er').textContent = x.message; }
  };
  document.querySelectorAll('.pi_q').forEach((x, k) => { const d = new Date(); d.setDate(d.getDate() + 1 + k); d.setHours(19, 0, 0, 0); x.value = new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); });
  if ($('#pi_go')) $('#pi_go').onclick = async () => {
    const nn = [...document.querySelectorAll('.pi_ok')].filter((x) => x.checked).map((x) => Number(x.dataset.n));
    if (!nn.length) { $('#pi_er').textContent = 'seleziona almeno un carosello'; return; }
    const quando = {}; document.querySelectorAll('.pi_q').forEach((x) => { if (x.value) quando[x.dataset.n] = new Date(x.value).toISOString(); });
    if (!confirm('Programmare ' + nn.length + ' contenuti sul tuo profilo Instagram? Verranno pubblicati da soli agli orari scelti.')) return;
    try { const r = await chiama('/api/post/' + id + '/pubblica', { method: 'POST', body: { n: nn, quando } }); const ko = r.fatti.filter((f) => f.errore); if (ko.length) $('#pi_er').textContent = ko.map((f) => '#' + f.n + ': ' + f.errore).join(' · '); else rotta(); } catch (x) { $('#pi_er').textContent = x.message; }
  };
  if ($('#po_rp')) $('#po_rp').onclick = async () => { await chiama('/api/post/' + id + '/riprova', { method: 'POST' }); rotta(); };
  $('#po_del').onclick = async () => { if (!confirm('Eliminare questo lavoro?')) return; await chiama('/api/post/' + id, { method: 'DELETE' }); location.hash = '#/post'; };
  if (P.stato === 'in_corso') timer = setTimeout(rotta, 8000);
}

// ---------------------------------------------------------------- Gestionale ufficiale + Gino e Dora
const SCHEDE_G = (att) => '<div class="riga" style="flex-wrap:wrap;gap:10px;margin-bottom:12px"><div style="display:flex;background:var(--s2);border-radius:12px;padding:3px;flex-wrap:wrap">' +
  [['#/gestionale', '📒 Gestionale'], ['#/chat/gestionale', '🗂️ Gino'], ['#/chat/contabile', '🧾 Dora']].map(([h, n]) => '<a href="' + h + '" style="padding:7px 14px;border-radius:9px;font-size:13.5px;font-weight:600;text-decoration:none;' + (h === att ? 'background:var(--card);color:var(--txt);box-shadow:0 1px 3px rgba(0,0,0,.08)' : 'color:#6b6862') + '">' + n + '</a>').join('') +
  '</div><span style="flex:1"></span><a class="btn sec" href="https://momento-gestionale.gestionalelcl.workers.dev/" target="_blank" rel="noopener">Apri in una nuova scheda ↗</a></div>';
function gestionalePagina() {
  $('#app').innerHTML = SCHEDE_G('#/gestionale') + '<iframe src="/gestionale/" title="Gestionale Momento" style="width:100%;height:calc(100vh - 150px);min-height:560px;border:1px solid var(--line);border-radius:18px;background:var(--card)"></iframe>' +
    '<p class="mut" style="font-size:12.5px">È il gestionale ufficiale, con i suoi utenti e permessi: la prima volta accedi con il tuo utente del gestionale. Gino e Dora lavorano sugli stessi dati.</p>';
}

// ---------------------------------------------------------------- Costi: contatori di ogni chiamata a pagamento
const AREE_C = { reel: 'Comparto Reel', post: 'Post e caroselli', uffici: 'Uffici (incarichi)', riunioni: 'Riunioni', profilo: 'Profilo IG (ricerca, copioni, avatar)', copioni: 'Copioni di Nora', gestionale: 'Gestionale e contabilità', altro: 'Altro' };
const SERV_C = { claude: 'Claude (agenti + ricerche web)', heygen: 'HeyGen (avatar)' };
async function costiPagina(giorni) {
  const C = await chiama('/api/consumi?giorni=' + giorni);
  if (!AGENTI.capo?.n) { try { const A = await chiama('/api/azienda'); Object.assign(AGENTI, A.squadra); } catch (_) {} }
  const eur = (u) => soldi(u || 0, C.cambio), usd = (u) => '$ ' + (u || 0).toFixed(2);
  const k = (tit, val, sub) => '<div class="card" style="margin:0"><div class="mut" style="font-size:12px;text-transform:uppercase;letter-spacing:1px">' + tit + '</div><div style="font-size:26px;font-weight:700;margin:6px 0 2px;letter-spacing:-.5px">' + val + '</div><div class="mut" style="font-size:12.5px">' + sub + '</div></div>';
  const max = Math.max(0.0001, ...C.giornaliero.map((g) => g.costo));
  const barre = C.giornaliero.length ? '<div style="display:flex;align-items:flex-end;gap:3px;height:120px;margin-top:10px">' + C.giornaliero.map((g) => '<div title="' + g.giorno + ': ' + eur(g.costo) + '" style="flex:1;min-width:4px;background:var(--teal);opacity:.85;border-radius:4px 4px 0 0;height:' + Math.max(2, (g.costo / max) * 100) + '%"></div>').join('') + '</div><div class="riga mut" style="font-size:11.5px;margin-top:4px"><span style="flex:1">' + C.giornaliero[0].giorno + '</span><span>' + C.giornaliero.at(-1).giorno + '</span></div>' : '<p class="mut">Ancora nessun dato.</p>';
  const tab = (titolo, righe, nome) => '<div class="card"><b>' + titolo + '</b>' + (righe.length ? '<table style="width:100%;border-collapse:collapse;margin-top:8px;font-size:14px">' + righe.map((r) => '<tr style="border-top:1px solid var(--line)"><td style="padding:7px 0">' + nome(r) + '</td><td class="mut" style="text-align:right;padding:7px 8px;white-space:nowrap">' + r.n + ' chiam.</td><td style="text-align:right;font-weight:600;white-space:nowrap;font-variant-numeric:tabular-nums">' + eur(r.costo) + '</td></tr>').join('') + '</table>' : '<p class="mut" style="margin:8px 0 0">Niente in questo periodo.</p>') + '</div>';
  const nomeAg = (a) => (AGENTI[a] ? AGENTI[a].i + ' ' + AGENTI[a].n + ' <span class="mut">' + e(AGENTI[a].r || '') + '</span>' : e(a));
  const T = C.totale;
  $('#app').innerHTML = '<div class="riga" style="flex-wrap:wrap;gap:10px"><h1 style="flex:1;margin-right:auto">Costi</h1><div style="display:flex;background:var(--s2);border-radius:12px;padding:3px">' + [7, 30, 90].map((g) => '<a href="#/costi/' + g + '" style="padding:7px 14px;border-radius:9px;font-size:13.5px;font-weight:600;text-decoration:none;' + (g === giorni ? 'background:var(--card);color:var(--txt);box-shadow:0 1px 3px rgba(0,0,0,.08)' : 'color:#6b6862') + '">' + g + ' gg</a>').join('') + '</div></div>' +
    '<div class="card" style="border-left:5px solid ' + (C.saldo ? (C.saldo.residuo < 5 ? '#d33' : C.saldo.residuo < 15 ? '#e0a63a' : 'var(--teal)') : 'var(--line)') + '"><div class="riga" style="gap:14px;flex-wrap:wrap;align-items:center"><div style="flex:1;min-width:220px"><div class="mut" style="font-size:12px;text-transform:uppercase;letter-spacing:1px">Saldo Claude stimato</div>' +
      (C.saldo ? '<div style="font-size:30px;font-weight:700;letter-spacing:-.5px;margin:4px 0">' + usd(Math.max(0, C.saldo.residuo)) + '</div><div class="mut" style="font-size:13px">' + (C.saldo.giorni != null ? 'al ritmo degli ultimi 7 giorni basta per circa ' + Math.floor(C.saldo.giorni) + ' giorni · ' : '') + 'partito da ' + usd(C.saldo.iniziale) + ' il ' + new Date(C.saldo.quando).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' }) + ', spesi ' + usd(C.saldo.speso) + '</div>' + (C.saldo.residuo < 5 ? '<div class="err">Sta finendo: ricarica dalla Console di Anthropic, altrimenti gli agenti si fermano.</div>' : '') : '<div class="mut" style="margin-top:4px">Scrivi qui a fianco il saldo che vedi nella Console di Anthropic: da lì lo tengo aggiornato io.</div>') + '</div>' +
      '<div class="riga" style="gap:8px;align-items:center"><input id="sa_v" inputmode="decimal" placeholder="saldo in $" style="width:120px"><button class="sec" id="sa_go" style="width:auto">' + (C.saldo ? 'Aggiorna' : 'Salva') + '</button></div></div>' +
      '<div class="mut" style="font-size:12.5px;margin-top:8px">È una stima: Anthropic non permette di leggere il saldo vero in automatico. Conto solo le chiamate fatte dall’agenzia. Quando ricarichi, o ogni tanto per riallinearlo, riscrivi il saldo letto su <a href="https://console.anthropic.com/settings/billing" target="_blank" rel="noopener">console.anthropic.com</a>.</div><div id="sa_er" class="err"></div></div>' +
    '<p class="mut">Ogni chiamata a pagamento degli agenti viene contata qui: chi l’ha fatta, per quale cliente o reel, quanto costa a prezzo di listino. Importi in euro al cambio ' + C.cambio + ' (modificabile in Impostazioni).</p>' +
    '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin:14px 0">' +
      k('Questo mese', eur(C.questo_mese), usd(C.questo_mese) + ' a consumo') +
      k('Previsione mese', eur(C.proiezione_mese), C.giorni_con_dati >= 3 ? 'media ' + eur(C.al_giorno) + '/giorno × 30 + fissi' : 'servono qualche giorno di dati') +
      k('Ultimi ' + giorni + ' giorni', eur(T.costo), T.chiamate + ' chiamate · ' + T.ricerche + ' ricerche web') +
      k('Costi fissi', eur(C.fissi_totale), C.fissi.map((f) => e(f.nome)).join(', ') || 'nessuno') + '</div>' +
    '<div class="card"><b>Spesa al giorno</b>' + barre + '</div>' +
    '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:12px">' +
      tab('Per servizio', C.servizi, (r) => e(SERV_C[r.servizio] || r.servizio)) +
      tab('Per area', C.aree, (r) => e(AREE_C[r.area] || r.area)) + '</div>' +
    tab('Per agente', C.agenti, (r) => nomeAg(r.agente)) +
    '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:12px">' +
      tab('Costo per reel', C.reel, (r) => '<a href="#/lavoro/' + r.lavoro_id + '">#' + r.lavoro_id + ' ' + e(r.titolo || r.prompt || '') + '</a>' + (r.stato === 'pronto' ? '' : ' <span class="mut">(' + e(r.stato || '') + ')</span>')) +
      tab('Per cliente', C.clienti, (r) => '<a href="#/cliente/' + r.cliente_id + '">' + e(r.nome || '#' + r.cliente_id) + '</a>') + '</div>' +
    tab('Profilo IG: costo per argomento (ricerca, copioni, avatar; il montaggio è nei reel)', C.profilo, (r) => '<a href="#/profilo/' + r.piano_id + '">' + e(r.argomento || '#' + r.piano_id) + '</a> <span class="mut">· ' + (r.numero || '') + ' reel</span>') +
    '<div class="card"><b>Costi fissi del mese</b>' + (C.fissi.length ? '<table style="width:100%;margin-top:8px;font-size:14px">' + C.fissi.map((f) => '<tr><td style="padding:5px 0">' + e(f.nome) + '</td><td style="text-align:right;font-weight:600">' + eur(f.dollari) + ' <span class="mut">(' + usd(f.dollari) + ')</span></td></tr>').join('') + '</table>' : '') +
      '<p class="mut" style="font-size:13px;margin-bottom:0">Si cambiano in ⚙︎ Impostazioni → COSTI_FISSI (es. <code>Cloudflare Workers Paid:5,Apify:19</code>). HeyGen è contato a ' + usd(C.heygen_minuto) + ' al minuto di video (HEYGEN_DOLLARI_MINUTO). Gli importi sono a listino: la cifra esatta addebitata la trovi nelle console di Anthropic e HeyGen.</p></div>';
  if ($('#sa_go')) $('#sa_go').onclick = async () => { try { await chiama('/api/consumi', { method: 'POST', body: { saldo: $('#sa_v').value } }); rotta(); } catch (x) { $('#sa_er').textContent = x.message; } };
}

// ---------------------------------------------------------------- Nora · idee e copioni
let PREFILL = '';
async function piani() {
  const P = await chiama('/api/piani');
  $('#app').innerHTML = '<a class="mut" href="#/approvazioni">← Approvazioni</a><div class="riga"><h1 style="flex:1">Copioni in lavorazione</h1><a class="btn" href="#/copioni/nuovo">+ Nuovo piano</a></div>' +
    '<p class="mut">Nora prende i tuoi argomenti e scrive il piano del contratto: calendario, giornate di ripresa e un copione per ogni reel con le clip da girare.</p>' +
    (P.map((x) => '<a class="card lav" href="#/copioni/' + x.id + '"><div class="riga"><b style="flex:1">#' + x.id + ' · ' + e(x.titolo || x.cliente) + '</b><span class="pill ' + x.stato + '">' + (x.stato === 'pronto' ? 'pronto' : x.stato === 'errore' ? 'errore' : (x.fase === 'strategia' ? 'strategia…' : 'copioni ' + x.scritti + '/' + x.numero)) + '</span></div><div class="mut">' + e(x.cliente) + ' · ' + x.numero + ' reel in ' + x.mesi + ' mesi · ' + fa(x.creato) + '</div></a>').join('') || '<div class="vuoto">Nessun piano ancora. Crea il primo con “+ Nuovo piano”.</div>');
}

function nuovoPiano() {
  const oggi = new Date(); oggi.setDate(oggi.getDate() + ((8 - oggi.getDay()) % 7 || 7));
  $('#app').innerHTML = '<h1>Nuovo piano di copioni</h1><p class="mut">Tu dai cliente, argomenti e numero di reel. Nora fa strategia, calendario e copioni da girare.</p>' +
    '<label>Cliente</label><input id="c_cl" placeholder="Es. Caffetteria Torretta">' +
    '<label>Settore / attività (facoltativo)</label><input id="c_se" placeholder="Es. torrefazione artigianale e bar, Salerno">' +
    '<label>Argomenti (uno per riga)</label><textarea id="c_ar" style="min-height:160px" placeholder="La tostatura dei chicchi&#10;Il mastro tostatore&#10;Le miscele della casa&#10;La colazione del sabato&#10;…"></textarea>' +
    '<div class="aiuto">Più sono concreti (prodotti, persone, momenti, promozioni) più i copioni sono girabili. Nora non inventa cose che non hai scritto.</div>' +
    '<div class="riga" style="gap:12px"><div style="flex:1;min-width:120px"><label>Numero di reel</label><input id="c_nu" type="number" min="1" max="60" value="20"></div>' +
    '<div style="flex:1;min-width:120px"><label>Mesi di contratto</label><input id="c_me" type="number" min="1" max="24" value="3"></div>' +
    '<div style="flex:1;min-width:160px"><label>Inizio</label><input id="c_in" type="date" value="' + oggi.toISOString().slice(0, 10) + '"></div></div>' +
    '<label>Obiettivo del cliente (facoltativo)</label><input id="c_ob" placeholder="Es. più clienti al bancone il weekend, vendere le miscele online">' +
    '<label>Pubblico (facoltativo)</label><input id="c_pu" placeholder="Es. 25-45 anni, amanti del caffè, turisti">' +
    '<label>Tono (facoltativo)</label><input id="c_to" placeholder="Es. caldo, artigianale, cinematografico, niente testi">' +
    '<label>Piattaforme (facoltativo)</label><input id="c_pi" placeholder="Instagram Reels + TikTok">' +
    '<label>Note per Nora (facoltativo)</label><textarea id="c_no" style="min-height:70px" placeholder="Vincoli, date importanti, chi può andare in camera, reel modello…"></textarea>' +
    '<div style="margin-top:18px"><button id="c_go">Fai lavorare Nora</button></div><div id="c_er" class="err"></div>';
  $('#c_go').onclick = async () => {
    $('#c_go').disabled = true;
    try {
      const r = await chiama('/api/piani', { method: 'POST', body: { cliente: $('#c_cl').value, settore: $('#c_se').value, argomenti: $('#c_ar').value, numero: $('#c_nu').value, mesi: $('#c_me').value, inizio: $('#c_in').value, obiettivo: $('#c_ob').value, pubblico: $('#c_pu').value, tono: $('#c_to').value, piattaforme: $('#c_pi').value, note: $('#c_no').value } });
      location.hash = '#/copioni/' + r.id;
    } catch (x) { $('#c_er').textContent = x.message; $('#c_go').disabled = false; }
  };
}

function testoCopione(c, d) {
  const g = c.gancio || {};
  return 'REEL #' + c.numero + ' · ' + c.titolo + '\\nCliente: ' + d.cliente + ' · Formato: ' + c.formato + ' · ' + c.durata_sec + ' s\\n\\n' + c.concetto +
    '\\n\\nGANCIO: ' + (g.visivo || '') + (g.testo_a_schermo ? ' | testo: ' + g.testo_a_schermo : '') + (g.parlato ? ' | parlato: ' + g.parlato : '') +
    '\\n\\nSCENE:\\n' + (c.scene || []).map((s) => s.n + '. ' + s.da_sec + '-' + s.a_sec + ' s · ' + s.inquadratura + ' · ' + s.cosa_riprendere + ' · camera: ' + s.camera + (s.fps && String(s.fps).includes('50') ? ' · 50 fps' : '') + (s.testo_a_schermo ? ' · testo: ' + s.testo_a_schermo : '') + (s.parlato ? ' · parlato: ' + s.parlato : '')).join('\\n') +
    '\\n\\nLISTA RIPRESE:\\n' + (c.lista_riprese || []).map((x) => '- ' + x).join('\\n') +
    '\\n\\nMUSICA: ' + (c.musica || '') + '\\n\\nCAPTION:\\n' + (c.caption || '') + '\\n' + (c.hashtag || []).join(' ');
}

function vistaCopione(r, cal, d, id) {
  const c = r.copione;
  const t = '<div class="riga"><b style="flex:1">#' + r.numero + ' · ' + e(c ? c.titolo : (cal.idea || cal.argomento || '')) + '</b><span class="pill">' + e(cal.data || ('sett. ' + cal.settimana)) + '</span><span class="pill">' + e((c && c.formato) || cal.formato || '') + '</span></div>' +
    '<div class="mut">' + e(cal.argomento || '') + ' · ' + e(cal.pilastro || '') + ' · obiettivo ' + e((c && c.obiettivo) || cal.obiettivo || '') + '</div>';
  if (!c) return '<div class="card">' + t + '<p class="mut">' + (r.stato === 'da_scrivere' ? '✍️ Nora lo sta scrivendo…' : '') + (r.nota ? ' (' + e(r.nota) + ')' : '') + '</p></div>';
  const g = c.gancio || {}, mo = c.montaggio || {};
  const scene = (c.scene || []).map((s) => '<tr><td style="white-space:nowrap"><b>' + e(s.da_sec) + '–' + e(s.a_sec) + ' s</b><div class="mut">gira ' + e(s.girare_sec || '') + '</div></td><td><b>' + e(s.inquadratura) + '</b><div class="mut">' + e(s.angolo || '') + '</div></td><td>' + e(s.cosa_riprendere) +
    '<div class="mut">🎥 ' + e(s.camera || '') + ' · 💡 ' + e(s.luce || '') + (s.fps ? ' · ' + e(s.fps) + ' fps' : '') + ' · 🔊 ' + e(s.audio || '') + '</div>' +
    (s.testo_a_schermo ? '<div>🅣 “' + e(s.testo_a_schermo) + '”</div>' : '') + (s.parlato ? '<div>🗣️ “' + e(s.parlato) + '”</div>' : '') + '</td></tr>').join('');
  return '<details class="card copione"><summary>' + t + '</summary>' +
    '<p>' + e(c.concetto) + '</p>' +
    '<div class="kv"><b>Gancio</b><span>' + e(g.visivo || '') + (g.testo_a_schermo ? '<br>🅣 “' + e(g.testo_a_schermo) + '”' : '') + (g.parlato ? '<br>🗣️ “' + e(g.parlato) + '”' : '') + '</span>' +
    '<b>Durata</b><span>' + e(c.durata_sec) + ' s</span><b>Musica</b><span>' + e(c.musica || '') + '</span>' +
    '<b>Montaggio</b><span>' + e([mo.ritmo, mo.look, mo.transizioni, mo.finale].filter(Boolean).join(' · ')) + '</span></div>' +
    '<h3 style="margin:16px 0 6px">Scene da girare</h3><table><tr><th>Tempo</th><th>Inquadratura</th><th>Cosa e come</th></tr>' + scene + '</table>' +
    (c.parlato_completo ? '<h3 style="margin:16px 0 6px">Testo parlato</h3><p>' + e(c.parlato_completo) + '</p>' : '') +
    '<div class="grid"><div><h3 style="margin:16px 0 6px">✅ Lista riprese</h3>' + (c.lista_riprese || []).map((x) => '<label style="font-weight:400;margin:4px 0;display:flex;gap:8px"><input type="checkbox" style="width:auto"> ' + e(x) + '</label>').join('') + '</div>' +
    '<div><h3 style="margin:16px 0 6px">📦 Da preparare</h3>' + lst(c.da_preparare) + '<h3 style="margin:16px 0 6px">🎬 Note set</h3><p>' + e(c.note_set || '—') + '</p></div></div>' +
    '<h3 style="margin:16px 0 6px">Caption</h3><div class="card" style="white-space:pre-wrap">' + e(c.caption || '') + '\\n\\n' + e((c.hashtag || []).join(' ')) + '</div>' +
    '<div class="mut">CTA: ' + e(c.cta || '') + ' · Ganci da testare: ' + e((c.ganci_alternativi || []).join(' / ')) + '</div>' +
    '<div class="riga" style="margin-top:12px"><button class="sec" data-copia="' + r.numero + '">Copia copione</button><button class="sec" data-lavoro="' + r.numero + '">🎬 Crea il reel da questo</button><button class="sec" data-rifai="' + r.numero + '">✍️ Riscrivi</button></div></details>';
}

async function piano(id) {
  const P = await chiama('/api/piani/' + id);
  const d = P.dati || {}, s = P.strategia || {}, cal = s.calendario || [];
  const fatti = P.reel.filter((r) => r.stato === 'fatto').length;
  const stato = P.stato === 'errore' ? '<div class="card err">❌ ' + e(P.errore || '') + ' <button class="sec" id="p_rip">Riprova</button></div>' :
    P.stato === 'in_corso' ? '<div class="card attivo">💡 Nora ' + (P.fase === 'strategia' ? 'sta studiando la strategia…' : 'sta scrivendo i copioni: ' + fatti + '/' + P.reel.length) + (P.errore ? '<div class="mut">' + e(P.errore) + '</div>' : '') + '<div class="fasi">' + P.reel.map((r) => '<div class="' + (r.stato === 'fatto' ? 'ok' : '') + '"></div>').join('') + '</div></div>' : '';
  const strat = !P.strategia ? '' : '<h2>Strategia</h2><div class="card"><h1>' + e(s.titolo_piano || d.cliente) + '</h1><p>' + e(s.sintesi || '') + '</p><div class="kv">' +
    '<b>Pubblico</b><span>' + e(s.pubblico || '') + '</span><b>Linea</b><span>' + e(s.linea_editoriale || '') + '</span><b>Formati</b><span>' + e(s.mix_formati || '') + '</span><b>Frequenza</b><span>' + e(s.frequenza || '') + '</span></div>' +
    '<h3 style="margin:16px 0 6px">Pilastri</h3>' + lst((s.pilastri || []).map((x) => x.nome + ' (' + (x.quota || '') + ') — ' + (x.perche || ''))) +
    '<h3 style="margin:16px 0 6px">Consigli</h3>' + lst(s.consigli) + '</div>' +
    '<h2>Giornate di ripresa</h2>' + (s.giornate_di_ripresa || []).map((gr) => '<div class="card"><b>Giorno ' + e(gr.giorno) + ' · ' + e(gr.dove || '') + '</b> <span class="pill">' + e(gr.durata || '') + '</span><div>Reel: ' + (gr.reel || []).map((n) => '#' + n).join(', ') + '</div><div class="mut">Chi: ' + e(gr.chi || '') + (gr.note ? ' · ' + e(gr.note) : '') + '</div></div>').join('') +
    '<h2>Calendario e copioni</h2>' + P.reel.map((r) => vistaCopione(r, cal.find((x) => x.numero === r.numero) || {}, d, id)).join('');
  $('#app').innerHTML = '<div class="riga noprint"><a class="mut" href="#/copioni">← Copioni</a><span style="flex:1"></span>' + (P.stato === 'pronto' ? (P.approvato ? '<span class="pill pronto">✅ approvati</span>' : '<button id="p_ok" style="width:auto">✅ Approva i copioni</button>') + '<button class="sec" id="p_print">🖨️ Stampa / PDF</button>' : '') + '<button class="rosso" id="p_del">Elimina</button></div>' +
    '<h1>' + e(d.cliente) + '</h1><div class="mut">' + d.numero + ' reel · ' + d.mesi + ' mesi dal ' + e(d.inizio) + ' · argomenti: ' + e((d.argomenti || []).join(', ')) + '</div>' + stato + strat;
  const trova = (n) => ({ r: P.reel.find((x) => x.numero === Number(n)), c: cal.find((x) => x.numero === Number(n)) || {} });
  document.querySelectorAll('[data-copia]').forEach((b) => b.onclick = async () => { await navigator.clipboard.writeText(testoCopione(trova(b.dataset.copia).r.copione, d)); b.textContent = 'Copiato ✓'; });
  document.querySelectorAll('[data-lavoro]').forEach((b) => b.onclick = () => { const c = trova(b.dataset.lavoro).r.copione; PREFILL = 'Reel per ' + d.cliente + (d.settore ? ' (' + d.settore + ')' : '') + ', ' + c.durata_sec + ' secondi, formato ' + c.formato + '. Segui questo copione:\\n\\n' + testoCopione(c, d); location.hash = '#/nuovo'; });
  document.querySelectorAll('[data-rifai]').forEach((b) => b.onclick = async () => { const nota = prompt('Cosa vuoi cambiare in questo copione? (vuoto = riscrivilo da capo)'); if (nota === null) return; await chiama('/api/piani/' + id + '/reel/' + b.dataset.rifai + '/rifai', { method: 'POST', body: { nota } }); rotta(); });
  if ($('#p_print')) $('#p_print').onclick = () => { document.querySelectorAll('details').forEach((x) => x.open = true); print(); };
  if ($('#p_ok')) $('#p_ok').onclick = async () => { await chiama('/api/piani/' + id + '/approva', { method: 'POST', body: {} }); rotta(); };
  if ($('#p_rip')) $('#p_rip').onclick = async () => { await chiama('/api/piani/' + id + '/riprova', { method: 'POST', body: {} }); rotta(); };
  $('#p_del').onclick = async () => { if (!confirm('Eliminare questo piano?')) return; await chiama('/api/piani/' + id, { method: 'DELETE' }); location.hash = '#/copioni'; };
  if (P.stato === 'in_corso') timer = setTimeout(rotta, 5000);
}

// ---------------------------------------------------------------- AGENZIA MOMENTO AI
let CLIENTI_CACHE = null;
const ST_INC = { in_coda: 'in coda', in_corso: 'al lavoro', da_approvare: 'da approvare', fatto: 'fatto', errore: 'errore', approvato: 'approvato' };
function md(t) {
  const righe = e(t || '').split('\\n');
  let h = '', lista = false;
  for (let r of righe) {
    r = r.replace(/\\*\\*(.+?)\\*\\*/g, '<b>$1</b>');
    const li = /^\\s*([-*]|\\d+[.)])\\s+(.*)$/.exec(r);
    if (li) { if (!lista) { h += '<ul>'; lista = true; } h += '<li>' + li[2] + '</li>'; continue; }
    if (lista) { h += '</ul>'; lista = false; }
    const ti = /^(#{1,4})\\s+(.*)$/.exec(r);
    if (ti) h += '<h' + (ti[1].length + 1) + ' style="margin:14px 0 6px">' + ti[2] + '</h' + (ti[1].length + 1) + '>';
    else if (r.trim()) h += '<p style="margin:6px 0">' + r + '</p>';
  }
  return h + (lista ? '</ul>' : '');
}
async function clientiSel(id, scelto, vuoto) {
  CLIENTI_CACHE = await chiama('/api/clienti');
  return '<select id="' + id + '"><option value="">' + (vuoto || '— nessun cliente —') + '</option>' + CLIENTI_CACHE.map((c) => '<option value="' + c.id + '"' + (String(scelto) === String(c.id) ? ' selected' : '') + '>' + e(c.nome) + (c.ha_scheda ? '' : ' (senza scheda)') + '</option>').join('') + '</select>';
}

// ---------------------------------------------------------------- LA SALA: l'agenzia vista dall'alto
// Grandangolo isometrico con tutti gli uffici; tocchi un ufficio e la camera entra; tocchi un agente e si avvicina,
// a destra (o in basso sul telefono) vedi cosa sta facendo.
const PIANTA = [
  // [ufficio, nome, x, y, larghezza, altezza, colore tappeto]
  ['direzione', 'Direzione', 0, 0, 480, 300, '#dfe6ff'],
  ['marketing', 'Marketing', 480, 0, 480, 300, '#ffe4d6'],
  ['social', 'Social', 960, 0, 480, 300, '#ffe9f2'],
  ['video', 'Video · comparto Reel', 0, 300, 960, 440, '#e4f3ea'],
  ['foto', 'Foto', 960, 300, 480, 440, '#fff3d6'],
  ['web', 'Web & E-commerce', 0, 740, 360, 260, '#e3f1fb'],
  ['booking', 'Booking & WhatsApp', 360, 740, 360, 260, '#eaf8df'],
  ['gestionale', 'Gestionale', 720, 740, 360, 260, '#efe9ff'],
  ['contabilita', 'Contabilità', 1080, 740, 360, 260, '#fff0d9'],
  ['meeting', 'Sala meeting', 1440, 740, 300, 260, '#eef2f7'],
  ['giochi', 'Sala giochi', 1440, 0, 300, 300, '#ffe9f0'],
];
const FASE_PROFILO = { ricerca: ['ricerca'], virali: ['trend'], copioni: ['idee'], avatar: ['avatar'], montaggio: ['avatar'] };
const FASE_POST_AG = { ricerca: ['scout'], studio: ['occhi'], foto: ['occhi'], contenuti: ['caroselli'], scarica: ['caroselli'] };
const VIDEO_TEAM = ['idee', 'videomaker', 'scout', 'occhi', 'regista', 'motore', 'avatar'];
let SALA = { s: 1, x: 0, y: 0, dati: null, sel: null, ufficio: null };

function statiAgenti(R) {
  const st = {}, cosa = {}, ultimo = {};
  for (const r of R.feed) { const a = AGID(r.agente); if (!ultimo[a]) ultimo[a] = r; }
  for (const I of R.attivi) {
    const s = I.stato === 'in_corso' && I.blocco_fino > R.adesso ? 'lavora' : 'coda';
    if (st[I.agente] !== 'lavora') { st[I.agente] = s; cosa[I.agente] = { testo: I.titolo, link: '#/incarico/' + I.id }; }
  }
  for (const L of R.reel) for (const a of FASE_AGENTI[L.fase] || []) {
    const s = L.blocco_fino && L.blocco_fino > R.adesso ? 'lavora' : 'coda';
    if (st[a] !== 'lavora') { st[a] = s; cosa[a] = { testo: 'Reel #' + L.id + ' · fase ' + L.fase, link: '#/lavoro/' + L.id }; }
  }
  if (R.piani.length) { st.idee = 'lavora'; cosa.idee = { testo: 'Piano copioni #' + R.piani[0].id, link: '#/copioni/' + R.piani[0].id }; }
  // reel del profilo di Johnny e caroselli: chi lavora dipende dalla fase
  for (const A of R.profilo || []) for (const a of FASE_PROFILO[A.fase] || []) {
    const s = A.blocco_fino && A.blocco_fino > R.adesso ? 'lavora' : 'coda';
    if (st[a] !== 'lavora') { st[a] = s; cosa[a] = { testo: 'Profilo IG · “' + String(A.argomento || '').slice(0, 40) + '”', link: '#/profilo/' + A.id }; }
  }
  for (const Q of R.postl || []) for (const a of FASE_POST_AG[Q.fase] || []) {
    const s = Q.blocco_fino && Q.blocco_fino > R.adesso ? 'lavora' : 'coda';
    if (st[a] !== 'lavora') { st[a] = s; cosa[a] = { testo: 'Caroselli #' + Q.id + (Q.cliente ? ' · ' + Q.cliente : ''), link: '#/post/' + Q.id }; }
  }
  // cosa sta facendo in questo momento: l'ultimo messaggio nel registro (se recente)
  for (const a of Object.keys(st)) { const u = ultimo[a]; if (cosa[a] && u && Date.now() - new Date(u.quando) < 20 * 60e3) cosa[a].ora = u.messaggio; }
  for (const Q of (R.riunioni || []).filter((x) => x.in_sala)) for (const a of Q.partecipanti) cosa[a] = { testo: 'In riunione: ' + (Q.titolo || ''), link: '#/riunione/' + Q.id };
  for (const [a, u] of Object.entries(ultimo)) if (!st[a] && u.livello === 'errore' && Date.now() - new Date(u.quando) < 30 * 60e3) st[a] = 'errore';
  return { st, cosa, ultimo };
}

function agentiUfficio(R, u) {
  if (u === 'video') return VIDEO_TEAM.filter((a) => AGENTI[a]);
  const ids = Object.keys(R.squadra).filter((k) => R.squadra[k].u === u);
  return ids;
}

function datiSala(R) {
  const { st, cosa, ultimo } = statiAgenti(R);
  SALA.info = { st, cosa, ultimo };
  const agenti = [];
  const registro = {};
  for (const r of R.feed) { const a = AGID(r.agente); (registro[a] ||= []).length < 4 && registro[a].push(r.messaggio); }
  const reelImg = (a) => { const L = R.reel.find((x) => (FASE_AGENTI[x.fase] || []).includes(a)); return L && L.fase === 'fatto' ? '/api/lavori/' + L.id + '/anteprima.jpg' : null; };
  for (const [u] of PIANTA) for (const a of agentiUfficio(R, u)) { const A = AGENTI[a]; if (A) agenti.push({ id: a, n: A.n, i: A.i, r: A.r, c: A.c || '#888888', u, stato: st[a] || '', msg: cosa[a]?.ora || cosa[a]?.testo || ultimo[a]?.messaggio || '', lavoro: cosa[a]?.testo || '', log: registro[a] || [], img: reelImg(a) }); }
  const riunioni = (R.riunioni || []).filter((x) => x.in_sala).map((x) => ({ id: x.id, stanza: x.tipo === 'settimanale' ? 'direzione' : 'meeting', partecipanti: x.partecipanti, titolo: x.titolo }));
  const reelTv = (R.reel || []).map((l) => { const i = FASI.findIndex((f) => f[0] === l.fase); return { t: '#' + l.id + ' ' + (l.titolo || 'reel'), f: (FASI[i] || [, l.fase])[1] || l.fase, p: Math.max(6, Math.round(((i < 0 ? 0 : i) + 0.5) / FASI.length * 100)) }; });
  return { uffici: PIANTA.map(([id, nome, x, y, w, h, col]) => ({ id, nome, x, y, w, h, col })), agenti, riunioni, reelTv };
}
let SALA3D = null;
function vaiAgente(a) { if (SALA3D) SALA3D.vaiAgente(a); }
function entraUfficio(u) { if (SALA3D) SALA3D.entraUfficio(u); }
function grandangolo() { if (SALA3D) SALA3D.grandangolo(); }

function chiudiLato() { const l = $('#lato'); if (l) l.classList.remove('aperto'); }

async function apriLato(a) {
  const A = AGENTI[a], R = SALA.dati, I = SALA.info;
  // l'aggiornamento periodico della sala ridisegna il pannello: il testo che Johnny sta scrivendo non deve sparire
  const vecchio = $('#lato_t'), bozza = vecchio && SALA.selPrima === a ? { v: vecchio.value, f: document.activeElement === vecchio, i: vecchio.selectionStart, j: vecchio.selectionEnd, r: $('#lato_r') ? $('#lato_r').innerHTML : '' } : null;
  SALA.selPrima = a;
  const s = I.st[a];
  const testoStato = { lavora: 'al lavoro', coda: 'parte a breve', errore: 'bloccato' }[s] || 'libero';
  const miei = R.feed.filter((r) => AGID(r.agente) === a).slice(0, 8);
  const ora = I.cosa[a] ? '<div class="ora"><b>Sta facendo</b>' + e(I.cosa[a].testo) + (I.ultimo[a] ? '<div class="mut" style="margin-top:6px">' + e(I.ultimo[a].messaggio) + '</div>' : '') + '<div style="margin-top:10px"><a class="btn" href="' + I.cosa[a].link + '">Guarda il lavoro ▸</a></div></div>' :
    '<div class="ora"><b>Adesso</b>' + (I.ultimo[a] ? 'Ultima cosa fatta: ' + e(I.ultimo[a].messaggio) + ' <span class="mut">(' + fa(I.ultimo[a].quando) + ')</span>' : 'Libero, aspetta un lavoro.') + '</div>';
  // Johnny parla solo con la Direttrice: a chiunque scriva, il messaggio arriva ad Alba che convoca la riunione
  const azione = a === 'capo' ? '<a class="btn" href="#/riunioni">Riunioni e proposte</a>' : A.chat ? '<a class="btn" href="#/chat/' + a + '">Scrivi a ' + e(A.n) + '</a>' : R.squadra[a] ? '<a class="btn sec" href="#/agente/' + a + '">I suoi lavori</a>' : a === 'idee' ? '<a class="btn sec" href="#/copioni">I suoi piani</a>' : '<a class="btn sec" href="#/reel">Comparto Reel</a>';
  const via = a === 'capo' || A.chat ? '' : '<div class="mut" style="font-size:13px;margin-bottom:6px">Il messaggio arriva ad Alba, che lo passa subito al reparto giusto.</div>';
  $('#lato').style.setProperty('--c', A.c || '#888');
  $('#lato').innerHTML = '<button class="sec x" id="lato_x">✕</button><div class="riga"><div class="faccia">' + A.i + '</div><div><h1 style="font-size:21px">' + e(A.n) + '</h1><div class="mut">' + e(A.r) + ' · <b style="color:' + (s === 'lavora' ? 'var(--ok)' : s === 'errore' ? 'var(--err)' : 'var(--mut)') + '">' + testoStato + '</b></div></div></div>' +
    ora + '<p style="font-size:14px;line-height:1.5;color:#4d4b46">' + e(A.d || '') + '</p>' +
    ((A.skill || []).length ? '<div style="margin:8px 0 14px">' + A.skill.map((k) => '<span class="chip">' + e(k) + '</span>').join('') + '</div>' : '') +
    '<div class="riga">' + azione + '</div>' +
    '<div class="scrivi"><h2>' + (a === 'capo' || A.chat ? 'Scrivi a ' + e(A.n) : 'Chiedi qualcosa a ' + e(A.n)) + '</h2>' + via + '<textarea id="lato_t" placeholder="Cosa deve fare? Es. ' + (A.chat ? 'segnami uno shooting il 12' : 'prepara 3 idee per il weekend') + '"></textarea><div class="riga"><button id="lato_go">Manda</button><span class="mut" id="lato_r"></span></div></div>' +
    (miei.length ? '<h2>Ultime attività</h2><div class="log" style="max-height:none">' + miei.map((r) => '<div class="' + r.livello + '"><span class="mut">' + new Date(r.quando).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) + '</span> ' + e(r.messaggio) + '</div>').join('') + '</div>' : '');
  $('#lato').classList.add('aperto');
  if (bozza) { const t = $('#lato_t'); t.value = bozza.v; if ($('#lato_r')) $('#lato_r').innerHTML = bozza.r; if (bozza.f) { t.focus(); try { t.setSelectionRange(bozza.i, bozza.j); } catch (x) {} } }
  $('#lato_x').onclick = () => { chiudiLato(); SALA.sel = null; if (SALA.ufficio) entraUfficio(SALA.ufficio); else grandangolo(); };
  $('#lato_go').onclick = async () => {
    const testo = $('#lato_t').value.trim(); if (!testo) return;
    $('#lato_go').disabled = true; $('#lato_r').textContent = 'invio…';
    try {
      if (A.chat) { const r = await chiama('/api/chat/' + a, { method: 'POST', body: { testo } }); $('#lato_r').textContent = r.risposta.slice(0, 160); }
      else { const r = await chiama('/api/capo', { method: 'POST', body: { testo: a === 'capo' ? testo : 'Per ' + A.n + ' (' + A.r + '): ' + testo } }); $('#lato_r').innerHTML = e(r.risposta.slice(0, 160)) + (r.riunione ? ' <a href="#/riunione/' + r.riunione + '">Segui la riunione ▸</a>' : r.avatar ? ' <a href="#/profilo/' + r.avatar + '">Segui il lavoro ▸</a>' : r.post ? ' <a href="#/post/' + r.post + '">Segui il lavoro ▸</a>' : ''); }
      $('#lato_t').value = '';
    } catch (x) { $('#lato_r').textContent = x.message; }
    $('#lato_go').disabled = false;
  };
}

function apriCervello() {
  const R = SALA.dati;
  const tot = R.conti.reduce((a, c) => a + c.n, 0);
  $('#lato').style.setProperty('--c', '#2B59FF');
  $('#lato').innerHTML = '<button class="sec x" id="lato_x">✕</button><div class="riga"><div class="faccia">🧠</div><div><h1 style="font-size:21px">Cervello condiviso</h1><div class="mut">quello che l’agenzia sa e ha fatto</div></div></div>' +
    '<div class="grid" style="grid-template-columns:1fr 1fr;margin-top:14px">' +
    [[R.clienti, 'clienti con scheda'], [tot, 'incarichi in 30 giorni'], [R.da_approvare, 'da approvare'], [R.reel.length, 'reel in lavorazione']].map(([n, t]) => '<div style="background:#141416;color:#fff;border-radius:14px;padding:14px"><div style="font-size:26px;font-weight:700">' + n + '</div><div style="font-size:12px;color:#bdb8ae">' + t + '</div></div>').join('') + '</div>' +
    '<p class="mut" style="margin-top:14px">Ogni agente legge la scheda del cliente, le tue correzioni e il lavoro dei colleghi prima di partire.</p><div class="riga"><a class="btn" href="#/clienti">Schede clienti</a><a class="btn sec" href="#/approvazioni">Approvazioni</a></div>';
  $('#lato').classList.add('aperto');
  $('#lato_x').onclick = chiudiLato;
}

async function azienda() {
  const [R, lavori, riunioni, avatarL, postL] = await Promise.all([chiama('/api/azienda'), chiama('/api/lavori').catch(() => []), chiama('/api/riunioni').catch(() => []), chiama('/api/avatar').catch(() => []), chiama('/api/post').catch(() => [])]);
  Object.assign(AGENTI, R.squadra);
  R.riunioni = riunioni;
  SALA.dati = R;
  const prima = !$('#sala');
  // se la sala è già aperta aggiorno solo i dati (stati, fumetti, saluto) senza muovere la camera
  const { st, cosa } = statiAgenti(R);
  const nomi = (ids, col) => ids.slice(0, 3).map((a) => '<b class="n" style="color:' + col + '">' + e(AGENTI[a]?.n || a) + '</b>').join(', ') + (ids.length > 3 ? ' e altri ' + (ids.length - 3) : '');
  const lavorano = Object.keys(st).filter((a) => st[a] === 'lavora'), coda = Object.keys(st).filter((a) => st[a] === 'coda');
  const tutti = Object.keys(AGENTI).filter((a) => a !== 'regia').length;
  const h = new Date().getHours();
  const frase = [
    R.da_approvare ? '<b class="n" style="color:var(--warn)">' + R.da_approvare + (R.da_approvare === 1 ? ' cosa</b> ti aspetta' : ' cose</b> ti aspettano') + ' in approvazione.' : '',
    lavorano.length ? nomi(lavorano, 'var(--teal)') + (lavorano.length === 1 ? ' sta' : ' stanno') + ' lavorando.' : 'Nessuno sta lavorando adesso.',
    coda.length ? nomi(coda, 'var(--warn)') + (coda.length === 1 ? ' parte' : ' partono') + ' a breve.' : '',
    (tutti - lavorano.length - coda.length) + ' sono liberi.',
  ].filter(Boolean).join(' ');
  // striscia "al lavoro adesso": chi lavora, su cosa e l'ultima cosa che ha fatto; toccando vola dall'agente
  const striscia = [...lavorano, ...coda].filter((a) => AGENTI[a]).map((a) => '<button class="att ' + st[a] + '" data-va="' + a + '"><span class="pt"></span><span class="fa">' + (AGENTI[a].i || '•') + '</span><span class="tx"><b>' + e(AGENTI[a].n) + ' <em>' + (st[a] === 'lavora' ? 'al lavoro' : 'in coda') + '</em></b>' +
    (cosa[a]?.testo ? '<small class="su">' + e(cosa[a].testo) + '</small>' : '') + (cosa[a]?.ora ? '<small>' + e(cosa[a].ora) + '</small>' : '') + '</span></button>').join('');
  // LAVORAZIONI IN CORSO a colpo d'occhio: ogni reel, copione, carosello e incarico con la fase e quanto manca
  const FASI_PR = { piano: 'Rocco legge la richiesta', ricerca: 'cerca i reel di riferimento', riferimenti: 'studia i riferimenti', clip: 'Max scarica e misura le clip', scheda: 'Ada scrive la scheda', regia: 'Rocco prepara il montaggio', montaggio: 'il motore monta il reel' };
  const FASI_AVP = { ricerca: 'Sofia si documenta', virali: 'cerca i video virali', copioni: 'Nora scrive i copioni', approvazione: 'aspetta te', avatar: 'Ava genera il video HeyGen', montaggio: 'il motore monta' };
  const lav = [
    ...(R.reel || []).map((l) => { const i = FASI.findIndex((f) => f[0] === l.fase); return { ic: '🎬', t: '#' + l.id + ' ' + (l.titolo || 'reel'), f: FASI_PR[l.fase] || l.fase, p: Math.max(6, Math.round((i + (l.fase === 'montaggio' && l.mstato !== 'da_fare' ? 0.6 : 0.2)) / (FASI.length - 1) * 100)), link: '#/lavoro/' + l.id }; }),
    ...(R.profilo || []).map((x) => { const k = Object.keys(FASI_AVP), i = k.indexOf(x.fase); return { ic: '🎭', t: x.argomento || 'profilo', f: FASI_AVP[x.fase] || x.fase, p: Math.max(6, Math.round((i + 0.4) / k.length * 100)), link: '#/profilo/' + x.id }; }),
    ...(R.postl || []).map((x) => ({ ic: '🗂️', t: 'Caroselli ' + (x.cliente || ''), f: x.fase, p: 50, link: '#/post/' + x.id })),
    ...(R.piani || []).map((x) => ({ ic: '📝', t: 'Copioni ' + (x.cliente || ''), f: x.fase === 'strategia' ? 'Nora studia la strategia' : 'Nora scrive i copioni', p: x.fase === 'strategia' ? 25 : 65, link: '#/copioni/' + x.id })),
    ...(R.attivi || []).map((x) => ({ ic: (AGENTI[x.agente] || {}).i || '•', t: x.titolo || 'incarico', f: ((AGENTI[x.agente] || {}).n || x.agente) + (x.stato === 'in_corso' ? ' al lavoro' : ' in coda'), p: x.stato === 'in_corso' ? 55 : 10, link: '#/incarico/' + x.id })),
  ];
  const pannelloLav = lav.length ? '<div class="lavorazioni">' + lav.slice(0, 12).map((x) => '<a class="lz" href="' + x.link + '"><span class="ic">' + x.ic + '</span><span class="tx"><b>' + e(String(x.t).slice(0, 60)) + '</b><small>' + e(x.f) + '</small><span class="avanz"><i style="width:' + x.p + '%"></i></span></span></a>').join('') + '</div>' : '';
  const saluto = '<div class="saluto"><h1>' + (h < 13 ? 'Buongiorno' : h < 18 ? 'Buon pomeriggio' : 'Buonasera') + ', Johnny</h1><p>' + frase + (R.da_approvare ? ' <a href="#/approvazioni">Apri le approvazioni ▸</a>' : '') + '</p>' + pannelloLav + (striscia ? '<div class="attivi">' + striscia + '</div>' : '') + '</div>';
  if (!prima) {
    $('#saluto').innerHTML = saluto;
    if (SALA3D) SALA3D.aggiorna(datiSala(R)); else datiSala(R);
    if (SALA.sel && $('#lato').classList.contains('aperto')) apriLato(SALA.sel);
    timer = setTimeout(rotta, R.attivi.length || R.reel.length || (R.profilo || []).length || (R.postl || []).length ? 5000 : 15000);
    return;
  }
  const C = await clientiSel('k_cli', '', 'cliente: lo capisce Alba');
  const daScegliere = riunioni.filter((x) => x.stato === 'proposte').map((x) => ({ t: '🗳️ PROPOSTE DA SCEGLIERE', b: x.titolo || x.richiesta || '', link: '#/approvazioni', img: null, i: '🗳️' }));
  const daDomande = riunioni.filter((x) => x.stato === 'domande').map((x) => ({ t: '❓ CLAUDE HA DELLE DOMANDE', b: x.titolo || x.richiesta || '', link: '#/riunione/' + x.id, img: null, i: '❓' }));
  const ultimoReport = riunioni.find((x) => x.tipo === 'settimanale' && x.stato === 'report');
  const daApprovareAv = avatarL.filter((x) => x.stato === 'da_approvare').map((x) => ({ t: '🎭 COPIONI AVATAR DA APPROVARE', b: x.argomento, link: '#/profilo/' + x.id, img: null, i: '🎭' }));
  const daPost = postL.filter((x) => ['da_approvare', 'da_vedere', 'fatto'].includes(x.stato)).slice(0, 4).map((x) => ({ t: x.stato === 'da_approvare' ? '🗂️ CAROSELLI DA APPROVARE' : x.stato === 'da_vedere' ? '🎨 SLIDE DA GUARDARE' : '🗂️ CAROSELLI PRONTI', b: (x.cliente || '') + (x.titolo ? ' · ' + x.titolo : ''), link: '#/post/' + x.id, img: x.stato === 'fatto' ? '/api/post/' + x.id + '/slide/1-1.png' : null, i: '🗂️' }));
  const recenti = [...daDomande, ...daScegliere, ...daApprovareAv, ...daPost, ...(ultimoReport ? [{ t: '📊 REPORT RIUNIONE OPERATIVA', b: ultimoReport.titolo, link: '#/riunione/' + ultimoReport.id, img: null, i: '📊' }] : []), ...lavori.slice(0, 4).map((L) => ({ t: 'REEL · ' + (L.stato === 'pronto' ? 'pronto' : L.stato === 'errore' ? 'errore' : 'in lavorazione'), b: (L.titolo || L.prompt || '').slice(0, 60), link: '#/lavoro/' + L.id, img: L.stato === 'pronto' ? '/api/lavori/' + L.id + '/anteprima.jpg' : null, i: '🎬' })),
    ...R.recenti.slice(0, 4).map((I) => ({ t: (AGENTI[I.agente]?.n || I.agente) + ' · ' + (ST_INC[I.stato] || I.stato), b: I.titolo, link: '#/incarico/' + I.id, img: null, i: AGENTI[I.agente]?.i || '📄' }))];
  $('#app').innerHTML = '<div id="saluto">' + saluto + '</div>' +
    '<div class="chiedi"><span>🧭</span><input id="k_t" placeholder="Chiedi all’agenzia… es. 6 post per dicembre per A’ Villetta, romantici">' + C + '<button id="k_go">Invia</button></div><div id="k_r"></div>' +
    '<div class="filtri" id="filtri"><button class="on" data-f="">Tutto</button>' + PIANTA.map(([u, n]) => '<button data-f="' + u + '">' + e(n.split(' · ')[0]) + '</button>').join('') + '</div>' +
    '<div class="sala" id="sala"><div class="comandi"><button class="sec" id="torna" style="display:none">← Tutta l’agenzia</button></div>' +
    '<div class="carico" id="carico">Accendo le luci dell’ufficio…</div>' +
    '<div class="legenda"><span style="color:#22A55B">●</span> al lavoro &nbsp; <span style="color:#E8930C">●</span> in coda &nbsp; <span style="color:#8b8780">●</span> libero</div></div>' +
    '<h2>Tocca a te</h2><div class="lavori">' + (recenti.map((x) => '<a class="lavoro-card" href="' + x.link + '"><div class="min" style="' + (x.img ? 'background-image:url(' + x.img + ')' : '') + '">' + (x.img ? '' : x.i) + '</div><div style="min-width:0"><small>' + e(x.t) + '</small><b>' + e(x.b) + '</b><span class="btn" style="padding:5px 12px;font-size:12px">Guarda ▸</span></div></a>').join('') || '<p class="mut">Ancora niente.</p>') + '</div>' +
    '<h2>In diretta</h2><div class="log">' + (R.feed.slice(0, 25).map((r) => { const A = AGENTI[AGID(r.agente)] || AGENTI.regia; return '<div class="' + r.livello + '"><span class="mut">' + new Date(r.quando).toLocaleTimeString('it-IT') + '</span> ' + A.i + ' <b>' + e(A.n) + '</b> ' + e(r.messaggio) + '</div>'; }).join('') || '<div class="mut">ancora niente</div>') + '</div>' +
    '<div class="lato" id="lato"></div>';
  $('#saluto').onclick = (ev) => { const b = ev.target.closest('[data-va]'); if (!b) return; $('#sala').scrollIntoView({ behavior: 'smooth', block: 'center' }); vaiAgente(b.dataset.va); };
  const D = datiSala(R);
  const accendiSala = () => {
  import('/sala3d.js').then((m) => {
      if (!$('#sala')) return;
      SALA3D = m; window.__sala = m;
      m.avvia($('#sala'), D, {
        agente: (a) => { SALA.sel = a; $('#torna').style.display = ''; apriLato(a); },
        ufficio: (u) => { SALA.ufficio = u; SALA.sel = null; chiudiLato(); $('#torna').style.display = ''; },
        vista: () => { SALA.ufficio = null; SALA.sel = null; chiudiLato(); $('#torna').style.display = 'none'; },
        cervello: apriCervello,
      });
      $('#carico').remove();
    }).catch((x) => { $('#carico').textContent = 'La sala 3D non si è caricata (' + x.message + '). Ricarica la pagina.'; });
  };
  // sul telefono la sala 3D pesa (scarica un motore grafico e disegna di continuo): si accende solo se la chiedi
  let vuole3d = innerWidth >= 900; try { const v = localStorage.getItem('sala3d'); if (v) vuole3d = v === 'si'; } catch (x) {}
  if (vuole3d) accendiSala();
  else { $('#sala').style.minHeight = '0'; $('#sala').style.height = 'auto'; $('#carico').innerHTML = '<button class="sec" id="accendi3d" style="width:auto">🏢 Mostra la sala 3D degli agenti</button>'; $('#accendi3d').onclick = () => { try { localStorage.setItem('sala3d', 'si'); } catch (x) {} rotta(); }; }
  document.querySelectorAll('#filtri button').forEach((b) => b.onclick = () => {
    document.querySelectorAll('#filtri button').forEach((x) => x.classList.toggle('on', x === b));
    if (b.dataset.f) entraUfficio(b.dataset.f); else grandangolo();
  });
  $('#torna').onclick = () => { if (SALA.sel && SALA.ufficio) { SALA.sel = null; chiudiLato(); entraUfficio(SALA.ufficio); } else grandangolo(); };
  $('#k_go').onclick = async () => {
    const t = $('#k_t').value.trim(); if (!t) return;
    $('#k_go').disabled = true; $('#k_r').innerHTML = '<p class="mut">Alba sta convocando i capireparto…</p>';
    try {
      const r = await chiama('/api/capo', { method: 'POST', body: { testo: t, cliente_id: $('#k_cli').value || null } });
      $('#k_t').value = '';
      $('#k_r').innerHTML = '<div class="card">🧭 <b>Alba:</b> ' + e(r.risposta) + (r.domanda_stile ? '<div class="riga" style="gap:8px;margin-top:8px;flex-wrap:wrap">' + ['Classico', 'Cinetico', 'Lista', 'Studio'].map((x) => '<button class="k_st" data-v="' + x.toLowerCase() + '" style="width:auto">' + x + '</button>').join('') + '</div>' : r.riunione ? '<div style="margin-top:8px" class="mut">Quando le proposte sono pronte ti arrivano in <a href="#/approvazioni">Approvazioni</a>.</div>' : r.avatar ? '<div style="margin-top:8px"><a class="btn" href="#/profilo/' + r.avatar + '">Segui il lavoro sul profilo ▸</a></div>' : r.post ? '<div style="margin-top:8px"><a class="btn" href="#/post/' + r.post + '">Segui i caroselli ▸</a></div>' : '') + '</div>';
      document.querySelectorAll('.k_st').forEach((b) => { b.onclick = () => { $('#k_t').value = b.dataset.v; $('#k_go').click(); }; });
    } catch (x) { $('#k_r').innerHTML = '<div class="err">' + e(x.message) + '</div>'; }
    $('#k_go').disabled = false;
  };
  timer = setTimeout(rotta, R.attivi.length || R.reel.length || (R.profilo || []).length || (R.postl || []).length ? 5000 : 15000);
}

async function agentePagina(id) {
  const R = await chiama('/api/azienda'); Object.assign(AGENTI, R.squadra);
  const A = AGENTI[id];
  const L = await chiama('/api/incarichi?agente=' + id);
  const C = await clientiSel('a_cli', '');
  $('#app').innerHTML = '<a class="mut" href="#/agenzia">← Agenzia</a><div class="riga" style="margin-top:8px"><div class="av" style="font-size:34px">' + A.i + '</div><div><h1>' + e(A.n) + ' · ' + e(A.r) + '</h1><div class="mut">' + e(A.d) + '</div><div class="mut">Metodo: ' + (A.skill || []).join(', ') + '</div></div></div>' +
    '<h2>Chiedi qualcosa a ' + e(A.n) + '</h2><div class="card"><p class="mut" style="margin-top:0">Passa da Alba: i capireparto ne parlano in riunione e ti portano le proposte da scegliere.</p><label>Cliente</label>' + C + '<label>Cosa deve fare</label><input id="a_ti" placeholder="Es. 6 post per dicembre"><label>Dettagli (facoltativo)</label><textarea id="a_br" placeholder="Tutto quello che deve sapere: obiettivo, date, prodotti, vincoli…"></textarea><div style="margin-top:12px"><button id="a_go">Manda ad Alba</button></div><div id="a_er" class="err"></div></div>' +
    '<h2>I suoi incarichi</h2>' + (L.map((I) => '<a class="card lav" href="#/incarico/' + I.id + '"><div class="riga"><b style="flex:1">#' + I.id + ' · ' + e(I.titolo) + '</b><span class="pill">' + (ST_INC[I.stato] || I.stato) + '</span></div><div class="mut">' + (I.cliente ? e(I.cliente) + ' · ' : '') + fa(I.aggiornato) + '</div></a>').join('') || '<p class="mut">Nessuno.</p>');
  $('#a_go').onclick = async () => {
    const ti = $('#a_ti').value.trim(); if (!ti) { $('#a_er').textContent = 'scrivi cosa deve fare'; return; }
    try { const r = await chiama('/api/capo', { method: 'POST', body: { testo: 'Per ' + A.n + ' (' + A.r + '): ' + ti + ($('#a_br').value.trim() ? '\\n' + $('#a_br').value.trim() : ''), cliente_id: $('#a_cli').value || null } }); location.hash = r.riunione ? '#/riunione/' + r.riunione : r.avatar ? '#/profilo/' + r.avatar : location.hash; if (!r.riunione && !r.avatar) alert(r.risposta); }
    catch (x) { $('#a_er').textContent = x.message; }
  };
}

function vistaContenuto(c, conElimina) {
  const h = JSON.parse(c.hashtag || '[]');
  const az = c.stato === 'da_approvare' ? '<button data-ok="' + c.id + '">✅ Approva</button><button class="sec" data-mod="' + c.id + '">✏️ Modifica</button><button class="rosso" data-no="' + c.id + '">Scarta</button>' :
    (c.stato === 'programmato' || c.stato === 'approvato' || c.stato === 'da_pubblicare') ? '<button class="sec" data-pub="' + c.id + '">Segna pubblicato</button><button class="sec" data-mod="' + c.id + '">✏️ Modifica</button>' : '';
  return '<div class="card" id="cn' + c.id + '"><div class="riga"><span class="pill">' + e(c.tipo) + ' · ' + e(c.piattaforma) + '</span><b style="flex:1">' + e(c.titolo || '') + '</b><span class="pill ' + (c.stato === 'da_pubblicare' ? 'errore' : c.stato === 'programmato' ? 'pronto' : '') + '">' + e(c.stato.replace('_', ' ')) + '</span></div>' +
    '<div class="mut">' + (c.cliente ? e(c.cliente) + ' · ' : '') + (c.data ? '📅 ' + e(c.data) + (c.ora ? ' ' + e(c.ora) : '') : 'senza data') + ' · ' + e(AGENTI[c.agente]?.n || '') + '</div>' +
    '<div style="white-space:pre-wrap;margin:8px 0">' + e(c.testo || '') + (h.length ? '\\n\\n' + e(h.join(' ')) : '') + '</div>' +
    (c.visual ? '<div class="mut" style="white-space:pre-wrap">🖼️ ' + e(c.visual) + '</div>' : '') +
    '<div class="riga" style="margin-top:8px">' + az + '<button class="sec" data-copia="' + c.id + '">Copia testo</button>' + (conElimina === true ? btnDel('/api/contenuti/' + c.id, 'il post “' + (c.titolo || '') + '”') : conElimina === 'prog' ? '<button class="rosso cn_del" data-id="' + c.id + '" style="width:auto">🗑 Cancella</button>' : '') + '</div></div>';
}
function agganciaContenuti(lista, dopo) {
  const trova = (id) => lista.find((x) => String(x.id) === String(id));
  const manda = async (id, body) => { await chiama('/api/contenuti/' + id, { method: 'POST', body }); dopo(); };
  document.querySelectorAll('[data-ok]').forEach((b) => b.onclick = () => manda(b.dataset.ok, { azione: 'approva' }));
  document.querySelectorAll('[data-no]').forEach((b) => b.onclick = () => manda(b.dataset.no, { azione: 'scarta' }));
  document.querySelectorAll('[data-pub]').forEach((b) => b.onclick = () => manda(b.dataset.pub, { azione: 'pubblicato' }));
  document.querySelectorAll('[data-copia]').forEach((b) => b.onclick = async () => { const c = trova(b.dataset.copia); await navigator.clipboard.writeText((c.testo || '') + '\\n\\n' + JSON.parse(c.hashtag || '[]').join(' ')); b.textContent = 'Copiato ✓'; });
  document.querySelectorAll('[data-mod]').forEach((b) => b.onclick = () => {
    const c = trova(b.dataset.mod), box = $('#cn' + c.id);
    box.innerHTML = '<label>Testo</label><textarea id="m_t" style="min-height:160px">' + e(c.testo || '') + '</textarea><div class="riga" style="gap:10px"><div style="flex:1"><label>Data</label><input id="m_d" type="date" value="' + (c.data || '') + '"></div><div style="flex:1"><label>Ora</label><input id="m_o" type="time" value="' + (c.ora || '') + '"></div></div><label>Visual</label><textarea id="m_v" style="min-height:60px">' + e(c.visual || '') + '</textarea><div class="riga" style="margin-top:10px"><button id="m_ok">Salva e approva</button><button class="sec" id="m_s">Solo salva</button></div>';
    const val = () => ({ testo: $('#m_t').value, data: $('#m_d').value || null, ora: $('#m_o').value || null, visual: $('#m_v').value });
    $('#m_ok').onclick = () => manda(c.id, { ...val(), azione: 'approva' });
    $('#m_s').onclick = () => manda(c.id, val());
  });
}

async function incarico(id) {
  const I = await chiama('/api/incarichi/' + id);
  if (!AGENTI.capo) { const R = await chiama('/api/azienda'); Object.assign(AGENTI, R.squadra); }
  const A = AGENTI[I.agente] || { n: I.agente, i: '' }, E = I.esito || {};
  $('#app').innerHTML = '<div class="riga noprint"><a class="mut" href="#/agenzia">← Agenzia</a><span style="flex:1"></span><button class="sec" id="i_pr">🖨️ PDF</button><button class="rosso" id="i_del">Elimina</button></div>' +
    '<h1>' + A.i + ' #' + I.id + ' · ' + e(E.titolo || I.titolo) + '</h1><div class="mut">' + e(A.n) + ' · ' + e(A.r || '') + (I.cliente ? ' · ' + e(I.cliente) : '') + ' · ' + (ST_INC[I.stato] || I.stato) + '</div>' +
    (I.stato === 'in_coda' || I.stato === 'in_corso' ? '<div class="card attivo">' + A.i + ' ' + e(A.n) + (I.stato === 'in_corso' ? ' ci sta lavorando…' : I.dipende_da ? ' aspetta il lavoro del collega (#' + I.dipende_da + ')' : ' parte entro un minuto') + (I.errore ? '<div class="mut">' + e(I.errore) + '</div>' : '') + '</div>' : '') +
    (I.stato === 'errore' ? '<div class="card err">' + e(I.errore || '') + ' <button class="sec" id="i_rip">Riprova</button></div>' : '') +
    (I.brief ? '<details class="card"><summary class="mut">Brief</summary><div style="white-space:pre-wrap">' + e(I.brief) + '</div></details>' : '') +
    (E.sintesi ? '<div class="card"><b>In breve</b><p>' + e(E.sintesi) + '</p></div>' : '') +
    (I.contenuti.length ? '<h2>Contenuti (' + I.contenuti.length + ')</h2>' + I.contenuti.map(vistaContenuto).join('') : '') +
    (E.documento ? '<h2>Lavoro</h2><div class="card">' + md(E.documento) + '</div>' : '') +
    ((E.domande || []).length ? '<h2>Domande per te</h2><div class="card">' + lst(E.domande) + '</div>' : '') +
    (I.figli.length ? '<h2>Passato ai colleghi</h2>' + I.figli.map((f) => '<a class="card lav" href="#/incarico/' + f.id + '">' + (AGENTI[f.agente]?.i || '') + ' <b>#' + f.id + ' · ' + e(f.titolo) + '</b> <span class="pill">' + (ST_INC[f.stato] || f.stato) + '</span></a>').join('') : '') +
    (E.documento ? '<h2>Non va bene?</h2><div class="card noprint"><textarea id="i_nota" placeholder="Cosa deve cambiare"></textarea><div style="margin-top:8px"><button class="sec" id="i_rifai">Rifallo con queste correzioni</button></div></div>' : '');
  agganciaContenuti(I.contenuti, rotta);
  $('#i_pr').onclick = () => print();
  $('#i_del').onclick = async () => { if (!confirm('Eliminare questo incarico?')) return; await chiama('/api/incarichi/' + id, { method: 'DELETE' }); location.hash = '#/'; };
  if ($('#i_rip')) $('#i_rip').onclick = async () => { await chiama('/api/incarichi/' + id + '/riprova', { method: 'POST', body: {} }); rotta(); };
  if ($('#i_rifai')) $('#i_rifai').onclick = async () => { const r = await chiama('/api/incarichi/' + id + '/rifai', { method: 'POST', body: { nota: $('#i_nota').value } }); location.hash = '#/incarico/' + r.id; };
  if (I.stato === 'in_coda' || I.stato === 'in_corso' || I.figli.some((f) => f.stato === 'in_coda' || f.stato === 'in_corso')) timer = setTimeout(rotta, 6000);
}

const ST_RIU = { in_corso: 'in corso', avvio: 'in partenza', proposte: 'proposte da scegliere', decisa: 'decisa', report: 'report pronto', chiusa: 'rifatta', errore: 'errore' };
const PILL_RIU = { in_corso: 'corso', proposte: 'errore', decisa: 'pronto', report: 'pronto', chiusa: '', errore: 'errore' };
// ---------------------------------------------------------------- PROFILO IG: reel con l'avatar di Johnny
const FASI_AV = [['ricerca', '📚 Sofia si documenta'], ['virali', '🔥 Zoe studia i video virali'], ['copioni', '✍️ Nora scrive i copioni'], ['approvazione', '✅ Approvi tu'], ['avatar', '🎭 Ava genera con il tuo avatar'], ['montaggio', '🎬 Il comparto Reel monta'], ['fatto', 'Pronti']];
async function profiloPagina() {
  const [L, PP] = await Promise.all([chiama('/api/avatar'), chiama('/api/post').catch(() => [])]);
  const MIEI = PP.filter((x) => /profilo instagram/i.test(x.cliente || ''));
  const fase = (x) => (FASI_AV.find((f) => f[0] === x.fase) || [0, x.fase])[1];
  $('#app').innerHTML = '<h1>Profilo Instagram · reel, caroselli e post</h1><p class="mut">Dai l’argomento ad Alba: Sofia si documenta sul web, Zoe guarda i video simili e quelli virali, Nora scrive i copioni gancio → problema → tensione → soluzione. Tu li approvi, poi Ava li genera con il tuo avatar HeyGen e il comparto Reel li monta con le grafiche del talking head educativo.</p>' +
    '<div class="card"><label>Cosa</label><select id="av_cosa"><option value="reel">Reel con il tuo avatar</option><option value="carosello">Caroselli</option><option value="post">Post a immagine singola</option></select><label>Argomento</label><input id="av_a" placeholder="Es. perché i reel dei ristoranti non funzionano"><div class="riga" style="gap:12px;align-items:end"><div><label id="av_nl">Quanti</label><input id="av_n" type="number" min="1" max="10" value="1" style="width:90px"></div><div style="flex:1"><label>Indicazioni (facoltative)</label><input id="av_note" placeholder="Es. tono ironico, parla ai titolari di B&B"></div></div><div style="margin-top:12px"><button id="av_go">Manda ad Alba</button></div><div id="av_er" class="err"></div></div>' +
    '<h2>Caroselli e post</h2>' + (MIEI.map((x) => '<a class="card lav" href="#/post/' + x.id + '"><div class="riga"><b style="flex:1">' + e(x.titolo || x.tipo) + '</b><span class="pill ' + (x.stato === 'errore' ? 'errore' : x.da_finale ? 'errore' : x.fase === 'fatto' ? 'pronto' : 'corso') + '">' + (x.stato === 'errore' ? 'errore' : x.da_finale ? 'da approvare' : x.approvati ? 'approvato' : 'in lavorazione') + '</span></div><div class="mut">#' + x.id + ' · ' + x.numero + ' ' + e(x.tipo) + ' · ' + fa(x.aggiornato) + '</div></a>').join('') || '<p class="mut">Ancora nessuno.</p>') + '<h2>Reel</h2>' + (L.map((x) => '<a class="card lav" href="#/profilo/' + x.id + '"><div class="riga"><b style="flex:1">' + e(x.argomento) + '</b><span class="pill ' + (x.stato === 'da_approvare' ? 'errore' : x.stato === 'fatto' ? 'pronto' : x.stato === 'errore' ? 'errore' : 'corso') + '">' + (x.stato === 'da_approvare' ? 'da approvare' : x.stato === 'attende_avatar' ? 'aspetta l’avatar' : x.stato === 'errore' ? 'errore' : fase(x)) + '</span></div><div class="mut">#' + x.id + ' · ' + x.numero + ' reel · ' + fa(x.aggiornato) + (x.errore ? ' · ' + e(x.errore.slice(0, 90)) : '') + '</div></a>').join('') || '<p class="mut">Ancora nessuno.</p>');
  $('#av_go').onclick = async () => {
    try {
      const cosa = $('#av_cosa').value, num = Number($('#av_n').value) || 1;
      if (cosa !== 'reel') { const r = await chiama('/api/post', { method: 'POST', body: { profilo: true, cliente: 'Johnny · profilo Instagram', tipo: cosa, numero: num, slide: 7, brief: $('#av_a').value.trim(), note: $('#av_note').value.trim() } }); location.hash = '#/post/' + r.id; return; }
      const r = await chiama('/api/avatar', { method: 'POST', body: { argomento: $('#av_a').value, numero: num, note: $('#av_note').value } }); location.hash = '#/profilo/' + r.id;
    }
    catch (x) { $('#av_er').textContent = x.message; }
  };
  if (L.some((x) => x.stato === 'in_corso')) timer = setTimeout(rotta, 8000);
}

async function profiloDettaglio(id) {
  const A = await chiama('/api/avatar/' + id);
  const i = FASI_AV.findIndex((f) => f[0] === A.fase);
  const passi = '<div class="riga" style="flex-wrap:wrap;gap:6px;margin:10px 0">' + FASI_AV.map((f, k) => '<span class="pill ' + (k < i || A.fase === 'fatto' ? 'pronto' : k === i ? 'corso' : '') + '">' + f[1] + '</span>').join('') + '</div>';
  const R = A.ricerca, V = A.virali;
  const lista = (a) => (a || []).map((x) => '<li>' + e(typeof x === 'string' ? x : x.fatto || x.dato || '') + (x.fonte ? ' <a href="' + e(x.fonte) + '" target="_blank" rel="noopener" class="mut">fonte</a>' : '') + '</li>').join('');
  const vid = (n) => (A.video || []).find((v) => v.n === n), lav = (n) => (A.lavori || []).find((v) => v.n === n);
  const copioni = A.copioni.map((c) => '<div class="card"><div class="riga"><b style="flex:1">' + c.n + '. ' + e(c.titolo || '') + '</b><span class="pill">' + (c.parole || 0) + ' parole</span>' +
    (A.stato === 'da_approvare' && c.stato === 'da_approvare' ? '<label style="display:flex;gap:6px;font-weight:400"><input type="checkbox" class="av_ok" data-n="' + c.n + '" checked style="width:auto"> approva</label>' : '<span class="pill ' + (c.stato === 'approvato' ? 'pronto' : '') + '">' + e(c.stato) + '</span>') + '</div>' +
    '<p class="mut" style="margin:6px 0">' + e(c.angolo || '') + '</p>' +
    (A.stato === 'da_approvare' && c.stato === 'da_approvare' ? '<textarea class="av_t" data-n="' + c.n + '" style="min-height:160px">' + e(c.testo || '') + '</textarea>' + '<div class="riga" style="gap:8px;margin-top:6px"><input class="av_nota" data-n="' + c.n + '" placeholder="Dì a Nora cosa cambiare: es. aggiungi i costi, togli la parte sul tempo" style="flex:1"><button class="sec av_nora" data-n="' + c.n + '" style="width:auto">✍️ Nora, riscrivilo</button></div>' : '<div style="white-space:pre-wrap">' + e(c.testo || '') + '</div>') +
    '<p class="mut"><b>Cartelli:</b> ' + (c.cartelli || []).map((k) => e(k.testo) + (k.stile === 'barrato' ? ' (barrato)' : '')).join(' · ') + '</p>' +
    '<p class="mut"><b>Caption:</b> ' + e(c.caption || '') + ' ' + e((c.hashtag || []).join(' ')) + '</p>' +
    (vid(c.n) ? '<p>🎭 Avatar: ' + e(vid(c.n).stato) + (vid(c.n).url ? ' · <a href="' + e(vid(c.n).url) + '" target="_blank" rel="noopener">video grezzo</a>' : '') + '</p>' : '') +
    (lav(c.n) ? '<div class="riga" style="gap:8px;flex-wrap:wrap"><a class="btn" href="#/lavoro/' + lav(c.n).lavoro + '">Reel ' + (lav(c.n).stato === 'pronto' ? 'montato' : 'in montaggio') + ' ▸</a>' +
      (lav(c.n).ig_id ? '<span class="pill ' + (lav(c.n).ig_stato === 'pubblicato' ? 'pronto' : lav(c.n).ig_stato === 'errore' ? 'err' : 'corso') + '">📲 ' + e(lav(c.n).ig_stato || 'programmato') + ' · ' + new Date(lav(c.n).ig_quando).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' }) + '</span>' + (lav(c.n).ig_link ? ' <a href="' + e(lav(c.n).ig_link) + '" target="_blank" rel="noopener">apri su Instagram</a>' : '') + (lav(c.n).ig_errore ? ' <span class="err">' + e(lav(c.n).ig_errore) + '</span>' : '')
        : lav(c.n).stato === 'pronto' ? '' : '') + '</div>' : '') + '</div>').join('');
  const daPubblicare = (A.lavori || []).filter((l) => l.stato === 'pronto' && !l.ig_id).length;
  $('#app').innerHTML = '<a class="mut" href="#/profilo">← Profilo IG</a><h1>' + e(A.argomento) + '</h1><div class="mut">#' + A.id + ' · ' + A.numero + ' reel' + (A.note ? ' · ' + e(A.note) : '') + '</div>' + passi +
    (A.errore ? '<div class="card err">' + e(A.errore) + ' <button class="sec" id="av_rp">Riprova</button></div>' : '') +
    (A.stato === 'attende_avatar' ? '<div class="card">🎭 I copioni sono approvati. Ava li genera da sola appena inserisci la chiave HeyGen in ⚙︎ Impostazioni; intanto puoi chiedere a Claude in chat di generarli con il tuo avatar.</div>' : '') +
    ((A.idee || []).length ? '<h2>💡 Le 10 idee di Nora</h2><p class="mut">Una sola ricerca per 10 reel: Nora ha scritto il copione delle migliori, le altre sono in riserva. Scegline una e scrive il copione senza rifare la ricerca.</p>' +
      A.idee.map((x, k) => '<div class="card"><div class="riga"><b style="flex:1">' + (k + 1) + '. ' + e(x.titolo || '') + '</b><span class="pill">voto ' + e(x.voto || '-') + '</span>' +
        (x.usata ? '<span class="pill pronto">copione #' + x.usata + '</span>' : '<button class="sec av_idea" data-i="' + k + '">✍️ Fai questo reel</button>') + '</div>' +
        '<p class="mut" style="margin:6px 0">' + e(x.angolo || '') + '</p><p style="margin:4px 0"><b>Gancio:</b> ' + e(x.gancio || '') + '</p><p class="mut" style="margin:0">' + e(x.perche || '') + '</p></div>').join('') : '') +
    (A.copioni.length ? '<h2>Copioni</h2>' + copioni + (A.stato === 'da_approvare' ? '<label>Clip tue da aggiungere, cartella pCloud (facoltativo)</label><input id="av_pc" placeholder="https://e.pcloud.link/publink/show?code=…" value="' + e(A.cartella || '') + '"><div class="aiuto">Solo se le vuoi: il montatore usa queste clip (b-roll, foto, schermate) sopra il parlato, senza cercare nient\\'altro.</div><div class="riga"><button id="av_ok">Approva i selezionati e genera</button></div><div id="av_er" class="err"></div>' : '') : '') +
    (daPubblicare ? '<div class="card"><b>📲 Pubblicazione su Instagram</b><p class="mut">Prima approvi il reel finito in <a href="#/approvazioni">Da approvare</a>, poi lo pubblichi da <a href="#/approvati">Pronti</a>: subito o a una data.</p></div>' : '') +
    (R ? '<h2>Ricerca di Sofia</h2><div class="card"><p>' + e(R.sintesi || '') + '</p><b>Fatti verificati</b><ul>' + lista(R.fatti) + '</ul><b>Numeri</b><ul>' + lista(R.numeri) + '</ul><b>Errori comuni</b><ul>' + lista(R.errori_comuni) + '</ul><b>Domande della gente</b><ul>' + lista(R.domande_della_gente) + '</ul></div>' : '') +
    (V ? '<h2>Video virali studiati da Zoe</h2><div class="card"><b>Ganci che funzionano</b><ul>' + lista(V.ganci_che_funzionano) + '</ul><b>Angoli scoperti</b><ul>' + lista(V.angoli_scoperti) + '</ul><b>Da evitare</b><ul>' + lista(V.da_evitare) + '</ul><b>I video</b><ul>' + (V.video || []).map((v) => '<li><a href="' + e(v.url) + '" target="_blank" rel="noopener">' + e((v.titolo || v.url).slice(0, 90)) + '</a> <span class="mut">' + e(v.piattaforma || '') + (v.views ? ' · ' + Number(v.views).toLocaleString('it-IT') + ' views' : '') + '</span></li>').join('') + '</ul></div>' : '') +
    '<div class="riga" style="margin-top:14px"><button class="sec" id="av_del">Elimina</button></div>';
  document.querySelectorAll('.av_nora').forEach((b) => b.onclick = async () => {
    const nota = document.querySelector('.av_nota[data-n="' + b.dataset.n + '"]').value.trim(); if (!nota) return;
    b.disabled = true; b.textContent = 'Nora sta riscrivendo…';
    try { await chiama('/api/avatar/' + id + '/nora', { method: 'POST', body: { n: Number(b.dataset.n), nota } }); rotta(); } catch (x) { b.disabled = false; b.textContent = '✍️ Nora, riscrivilo'; alert(x.message); }
  });
  if ($('#av_ok')) $('#av_ok').onclick = async () => {
    const n = [...document.querySelectorAll('.av_ok')].filter((x) => x.checked).map((x) => Number(x.dataset.n));
    const modifiche = {}; document.querySelectorAll('.av_t').forEach((x) => { const c = A.copioni.find((k) => k.n === Number(x.dataset.n)); if (c && x.value !== c.testo) modifiche[c.n] = x.value; });
    try { await chiama('/api/avatar/' + id + '/approva', { method: 'POST', body: { n, modifiche, cartella: ($('#av_pc') || {}).value || '' } }); rotta(); } catch (x) { $('#av_er').textContent = x.message; }
  };
  const libere = (A.lavori || []).filter((l) => l.stato === 'pronto' && !l.ig_id);
  document.querySelectorAll('.ig_q').forEach((x) => { const k = libere.findIndex((l) => l.n === Number(x.dataset.n)); const d = new Date((A.orari || [])[k] || Date.now() + 864e5); x.value = new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); });
  if ($('#ig_go')) $('#ig_go').onclick = async () => {
    const n = [...document.querySelectorAll('.ig_ok')].filter((x) => x.checked).map((x) => Number(x.dataset.n));
    if (!n.length) { $('#ig_er').textContent = 'seleziona almeno un reel'; return; }
    const quando = {}; document.querySelectorAll('.ig_q').forEach((x) => { if (x.value) quando[x.dataset.n] = new Date(x.value).toISOString(); });
    if (!confirm('Programmare ' + n.length + ' reel sul tuo profilo Instagram? Verranno pubblicati da soli agli orari scelti.')) return;
    try { const r = await chiama('/api/avatar/' + id + '/pubblica', { method: 'POST', body: { n, quando } }); const ko = r.fatti.filter((f) => f.errore); if (ko.length) alert(ko.map((f) => '#' + f.n + ': ' + f.errore).join('\\n')); rotta(); } catch (x) { $('#ig_er').textContent = x.message; }
  };
  document.querySelectorAll('.av_idea').forEach((b) => b.onclick = async () => { b.disabled = true; try { await chiama('/api/avatar/' + id + '/idea', { method: 'POST', body: { i: Number(b.dataset.i) } }); rotta(); } catch (x) { alert(x.message); b.disabled = false; } });
  if ($('#av_rp')) $('#av_rp').onclick = async () => { await chiama('/api/avatar/' + id + '/riprova', { method: 'POST' }); rotta(); };
  $('#av_del').onclick = async () => { if (!confirm('Eliminare questo argomento?')) return; await chiama('/api/avatar/' + id, { method: 'DELETE' }); location.hash = '#/profilo'; };
  if (['in_corso'].includes(A.stato)) timer = setTimeout(rotta, 8000);
}

async function riunioniPagina() {
  const L = await chiama('/api/riunioni');
  const riga = (x) => '<a class="card lav" href="#/riunione/' + x.id + '"><div class="riga"><b style="flex:1">' + (x.tipo === 'settimanale' ? '📊 ' : '🗳️ ') + e(x.titolo || x.richiesta || 'Riunione') + '</b><span class="pill ' + (PILL_RIU[x.stato] || '') + '">' + (ST_RIU[x.stato] || x.stato) + '</span></div><div class="mut">#' + x.id + ' · ' + new Date(x.creato).toLocaleString('it-IT', { dateStyle: 'medium', timeStyle: 'short' }) + (x.cliente ? ' · ' + e(x.cliente) : '') + (x.tipo === 'settimanale' ? ' · in direzione' : ' · in sala meeting') + '</div></a>';
  $('#app').innerHTML = '<h1>Riunioni</h1><p class="mut">Parli solo con Alba, la Direttrice. Per ogni tua richiesta i capireparto si riuniscono in sala meeting e ti preparano le proposte: scegli tu, anche modificandole. Ogni lunedì mattina c’è la riunione operativa in direzione con il report della settimana.</p>' +
    '<div class="riga"><button id="r_sett">Convoca adesso la riunione operativa</button></div>' +
    '<h2>Da scegliere</h2>' + (L.filter((x) => x.stato === 'proposte').map(riga).join('') || '<p class="mut">Niente in attesa.</p>') +
    '<h2>Riunioni operative</h2>' + (L.filter((x) => x.tipo === 'settimanale').map(riga).join('') || '<p class="mut">La prima è lunedì mattina (o convocala adesso).</p>') +
    '<h2>Tutte le richieste</h2>' + (L.filter((x) => x.tipo === 'richiesta' && x.stato !== 'proposte').map(riga).join('') || '<p class="mut">Ancora nessuna.</p>');
  $('#r_sett').onclick = async () => { const r = await chiama('/api/riunioni/settimanale', { method: 'POST' }); location.hash = '#/riunione/' + r.id; };
  if (L.some((x) => x.stato === 'in_corso')) timer = setTimeout(rotta, 8000);
}

async function riunionePagina(id) {
  const R = await chiama('/api/riunioni/' + id);
  if (!AGENTI.capo) { const A = await chiama('/api/azienda'); Object.assign(AGENTI, A.squadra); }
  const chi = (a) => { const A = AGENTI[a]; return (A ? A.i + ' ' : '') + '<b>' + e(R.nomi[a] || A?.n || a) + '</b>'; };
  const verbale = R.verbale.length ? '<h2>Verbale</h2><div class="card">' + R.verbale.map((v) => '<p style="margin:6px 0">' + chi(v.chi) + ': ' + e(v.testo) + '</p>').join('') + '</div>' : '';
  const testa = '<a class="mut" href="#/riunioni">← Riunioni</a><h1>' + (R.tipo === 'settimanale' ? '📊 ' : '🗳️ ') + e(R.titolo || 'Riunione') + '</h1>' +
    '<div class="mut">#' + R.id + ' · ' + (R.tipo === 'settimanale' ? 'riunione operativa in direzione' : 'riunione preventiva in sala meeting') + ' · ' + new Date(R.creato).toLocaleString('it-IT', { dateStyle: 'medium', timeStyle: 'short' }) + (R.cliente ? ' · ' + e(R.cliente) : '') + '</div>' +
    '<div class="mut" style="margin-top:4px">Presenti: ' + R.partecipanti.map((a) => e(R.nomi[a] || a)).join(', ') + '</div>' +
    (R.richiesta ? '<div class="card" style="margin-top:12px"><b>La tua richiesta</b><div style="white-space:pre-wrap">' + e(R.richiesta) + '</div></div>' : '');
  if (R.stato === 'domande' && R.domande) {
    $('#app').innerHTML = testa + '<div class="card" style="margin-top:12px"><b>❓ Prima di partire, Claude ti chiede</b>' +
      (R.domande.capito ? '<div class="mut" style="margin:6px 0 10px">Ho capito questo: ' + e(R.domande.capito) + '</div>' : '') +
      (R.domande.domande || []).map((q, i) => '<div style="margin:12px 0"><div style="font-weight:600;margin-bottom:6px">' + (i + 1) + '. ' + e(q) + '</div><textarea class="dom_r" data-i="' + i + '" rows="2" style="width:100%" placeholder="Scrivi qui la risposta"></textarea></div>').join('') +
      '<div class="riga" style="gap:8px;margin-top:8px"><button class="btn" id="dom_ok">Rispondi e parti</button><button class="btn sec" id="dom_no">Parti lo stesso</button></div><div id="dom_e" class="err"></div></div>';
    const manda = async (vuote) => { const risposte = [...document.querySelectorAll('.dom_r')].map((t) => vuote ? '' : t.value.trim());
      if (!vuote && !risposte.some(Boolean)) { $('#dom_e').textContent = 'Scrivi almeno una risposta, oppure premi Parti lo stesso'; return; }
      try { await chiama('/api/riunioni/' + id + '/rispondi', { method: 'POST', body: { risposte } }); rotta(); } catch (x) { $('#dom_e').textContent = x.message; } };
    $('#dom_ok').onclick = () => manda(false); $('#dom_no').onclick = () => manda(true);
    return;
  }
  if (R.stato === 'in_corso') {
    $('#app').innerHTML = testa + '<div class="card" style="margin-top:12px">⏳ I capireparto sono in riunione' + (R.tipo === 'settimanale' ? ' in direzione' : ' in sala meeting') + '. Li vedi nella sala 3D. ' + (R.errore ? '<div class="err">' + e(R.errore) + '</div>' : 'Tra qualche minuto qui trovi ' + (R.tipo === 'settimanale' ? 'il report.' : 'le proposte.')) + '</div>';
    timer = setTimeout(rotta, 6000); return;
  }
  if (R.stato === 'errore') { $('#app').innerHTML = testa + '<div class="card err">La riunione non è andata a buon fine: ' + e(R.errore || '') + '</div>'; return; }
  if (R.tipo === 'settimanale') {
    const P = R.report || {};
    const lista = (a) => (a || []).map((x) => '<li>' + e(x) + '</li>').join('');
    $('#app').innerHTML = testa +
      '<div class="card" style="margin-top:12px">🧭 <b>Alba:</b> ' + e(R.messaggio || '') + '<p>' + e(P.sintesi || '') + '</p></div>' +
      (P.numeri?.length ? '<h2>I numeri</h2><div class="riga" style="flex-wrap:wrap;gap:10px">' + P.numeri.map((n) => '<div class="card" style="min-width:150px;margin:0"><div class="mut">' + e(n.etichetta) + '</div><b style="font-size:22px">' + e(n.valore) + '</b></div>').join('') + '</div>' : '') +
      (P.reparti?.length ? '<h2>Reparto per reparto</h2>' + P.reparti.map((x) => '<div class="card"><b>' + e(x.ufficio) + '</b> · ' + e(x.capo || '') + '<p><b>Fatto:</b> ' + e(x.fatto || '') + '</p><p><b>Problemi:</b> ' + e(x.problemi || '') + '</p><p><b>Prossima settimana:</b> ' + e(x.prossima_settimana || '') + '</p></div>').join('') : '') +
      '<h2>Decisioni</h2><div class="card"><ul>' + lista(P.decisioni) + '</ul></div><h2>Priorità della settimana</h2><div class="card"><ol>' + lista(P.priorita) + '</ol></div>' +
      (P.per_johnny?.length ? '<h2>Cosa serve da te</h2><div class="card"><ul>' + lista(P.per_johnny) + '</ul></div>' : '') + verbale;
    return;
  }
  const scelta = R.stato === 'decisa' ? R.scelta : null, avvio = R.stato === 'avvio';
  if (avvio) setTimeout(() => { if (location.hash === '#/riunione/' + id) rotta(); }, 4000);
  $('#app').innerHTML = testa +
    '<div class="card" style="margin-top:12px">🧭 <b>Alba:</b> ' + e(R.messaggio || '') + '</div>' +
    (avvio ? '<div class="card" style="background:#0e9f9a14">⏳ Alba sta facendo partire la proposta consigliata. Tra qualche secondo puoi sceglierne un’altra.</div>' : '') +
    '<h2>' + (scelta == null ? 'Scegli come procedere' : 'Partita questa') + '</h2>' +
    (scelta != null ? '<p class="mut">Se preferisci un’altra proposta, premi «Usa questa invece»: i lavori della scelta attuale si fermano (se non hai ancora approvato niente) e parte quella nuova.</p>' : '') +
    R.proposte.map((P, i) => '<div class="card"' + (scelta === i ? ' style="outline:2px solid var(--teal)"' : scelta != null ? ' style="opacity:.55"' : '') + '><div class="riga"><b style="flex:1;font-size:17px">' + (i + 1) + '. ' + e(P.titolo) + '</b>' + (i === R.consigliata ? '<span class="pill pronto">consigliata</span>' : '') + (P.tempi ? '<span class="pill">' + e(P.tempi) + '</span>' : '') + '</div>' +
      '<p>' + e(P.sintesi || '') + '</p>' + (P.passi?.length ? '<ol>' + P.passi.map((x) => '<li>' + e(x) + '</li>').join('') + '</ol>' : '') +
      '<p class="mut"><b>Pro:</b> ' + e(P.pro || '') + ' · <b>Contro:</b> ' + e(P.contro || '') + '</p>' +
      (P.domande?.length ? '<p class="mut"><b>Domande per te:</b> ' + P.domande.map(e).join(' · ') + '</p>' : '') +
      (avvio ? '' : scelta === i ? '<p class="mut"><b>✅ Questa è partita.</b></p>' : '<label>Vuoi cambiare qualcosa prima di partire? (facoltativo)</label><textarea id="mod_' + i + '" placeholder="Es. niente reel, solo post; aggiungi una storia al giorno; tono più ironico…"></textarea><div class="riga" style="margin-top:8px"><button data-sc="' + i + '">' + (scelta == null ? 'Scegli questa' : 'Usa questa invece') + '</button></div>') + '</div>').join('') +
    (scelta == null ? '<h2>Nessuna ti convince?</h2><div class="card"><textarea id="r_nota" placeholder="Dì ad Alba cosa non va: i capireparto rifanno la riunione con le tue indicazioni"></textarea><div class="riga" style="margin-top:8px"><button class="sec" id="r_rifai">Rifate la riunione</button></div></div>' : '') +
    (R.esito ? '<h2>Partito</h2><div class="card">' + (R.esito.incarichi || []).map((i) => '<a href="#/incarico/' + i + '">incarico #' + i + '</a>').join(' · ') + (R.esito.reel ? ' · <a href="#/lavoro/' + R.esito.reel + '">reel #' + R.esito.reel + '</a>' : '') + (R.esito.piano ? ' · <a href="#/copioni/' + R.esito.piano + '">copioni #' + R.esito.piano + '</a>' : '') + (R.modifica ? '<p class="mut">Con le tue modifiche: ' + e(R.modifica) + '</p>' : '') + '</div>' : '') +
    verbale + '<div id="r_er" class="err"></div>';
  document.querySelectorAll('[data-sc]').forEach((b) => b.onclick = async () => {
    const i = Number(b.dataset.sc);
    const testo0 = b.textContent;
    if (scelta != null && !confirm('Fermo i lavori della proposta partita e faccio partire questa?')) return;
    document.querySelectorAll('[data-sc]').forEach((x) => { x.disabled = true; }); b.textContent = 'Alba fa partire gli uffici…';
    try { await chiama('/api/riunioni/' + id + '/scegli', { method: 'POST', body: { indice: i, modifica: ($('#mod_' + i) || {}).value || '' } }); rotta(); }
    catch (x) { $('#r_er').textContent = x.message; $('#r_er').scrollIntoView({ behavior: 'smooth', block: 'center' }); document.querySelectorAll('[data-sc]').forEach((y) => { y.disabled = false; }); b.textContent = testo0; }
  });
  if ($('#r_rifai')) $('#r_rifai').onclick = async () => { const r = await chiama('/api/riunioni/' + id + '/rifai', { method: 'POST', body: { nota: $('#r_nota').value } }); location.hash = '#/riunione/' + r.id; };
}

// APPROVAZIONI: un'unica casella con tutto quello che aspetta Johnny, e si approva da qui senza andare a cercare:
// reel finiti, copioni (profilo e clienti), caroselli, post del calendario, proposte delle riunioni, documenti degli agenti
// IN LAVORAZIONE: tutto ciò che l'agenzia sta facendo adesso, in un posto solo, con quello che si è fermato e come sbloccarlo
// DASHBOARD: la pagina iniziale. A che punto siamo con ogni campagna, cosa aspetta Johnny, cosa esce nei prossimi giorni.
// Il pulsante Nuovo porta alla pagina della richiesta (#/richiesta).
async function dashboard() {
  const nulla = () => ({});
  const [D, K, C, Co, Rg] = await Promise.all([chiama('/api/dashboard').catch(nulla), chiama('/api/conteggi').catch(nulla), chiama('/api/calendario').catch(nulla), chiama('/api/consumi?giorni=30').catch(nulla), chiama('/api/regia').catch(nulla)]);
  const camp = D.campagne || [], fermi = D.fermi || [], prop = D.proposte || [], studio = D.studio || [];
  const MESI = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
  const GG = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'];
  const oggi = C.oggi || new Date().toISOString().slice(0, 10);
  const fra7 = new Date(new Date(oggi + 'T12:00:00').getTime() + 7 * 864e5).toISOString().slice(0, 10);
  const uscite = (C.voci || []).filter((v) => v.data && v.data >= oggi && v.data <= fra7).sort((a, b) => (a.data + (a.ora || '')).localeCompare(b.data + (b.ora || '')));
  const dGiorno = (iso) => { const d = new Date(iso + 'T12:00:00'); return iso === oggi ? 'oggi' : GG[d.getDay()] + ' ' + d.getDate() + ' ' + MESI[d.getMonth()]; };
  const ora = new Date().getHours();
  const saluto = ora < 13 ? 'Buongiorno' : ora < 18 ? 'Buon pomeriggio' : 'Buonasera';
  const tile = (n, t, d, link, cl) => '<a class="db-t' + (cl ? ' ' + cl : '') + '" href="' + link + '"><b>' + n + '</b><span>' + t + '</span><small class="mut">' + d + '</small></a>';
  const nApp = Number(K.approvare) || 0, nLav = Number(K.lavorazione) || 0;
  const barra = (ok, fatto, tot) => { tot = Math.max(tot, fatto, 1); return '<div class="db-bar"><i style="width:' + (ok / tot * 100) + '%;background:var(--ok)"></i><i style="width:' + (Math.max(0, fatto - ok) / tot * 100) + '%;background:var(--teal)"></i></div>'; };
  const FASE = { piano: 'prepara', ricerca: 'cerca riferimenti', riferimenti: 'studia gli Shorts', clip: 'cerca le clip', scheda: 'scheda', regia: 'regia', montaggio: 'montaggio', fatto: 'montato' };
  const prossimi = (c) => {
    const p = [];
    if (c.stato === 'da_avviare' || c.stato === 'produco') p.push('🚀 Sto avviando la produzione: tra un paio di minuti vedi qui reel e post');
    if (['da_vedere', 'da_approvare'].includes(c.post.campione)) p.push('🧪 <a href="#/approvazioni">I 3 post di prova sono pronti: guardali e approvali</a>, poi parte il resto della serie');
    else if (c.post.campione === 'in_corso') p.push('🎨 Preparo i 3 post di prova');
    else if (c.post.da_vedere) p.push('🗂️ <a href="#/approvazioni">' + c.post.da_vedere + ' post da guardare</a>');
    const daVed = c.reel.montati - c.reel.approvati;
    if (daVed > 0) p.push('🎬 <a href="#/approvazioni">' + daVed + (daVed === 1 ? ' reel montato da guardare' : ' reel montati da guardare') + '</a>');
    if (c.reel.fermi || c.post.fermi) p.push('⚠️ <a href="#/lavorazione">' + (c.reel.fermi + c.post.fermi) + ((c.reel.fermi + c.post.fermi) === 1 ? ' lavoro fermo' : ' lavori fermi') + ': serve un tuo intervento</a>');
    if (!p.length && c.reel.totale && c.reel.approvati === c.reel.totale && c.post.previsti && c.post.approvati >= c.post.previsti) p.push('✅ Tutto approvato: <a href="#/approvati">programma le uscite</a>');
    if (!p.length) p.push('⏳ L’agenzia sta lavorando: non serve niente da te adesso');
    return p.map((x) => '<div>' + x + '</div>').join('');
  };
  const campagna = (c) => '<div class="card db-c"><div class="riga" style="justify-content:space-between;gap:10px;align-items:flex-start"><div style="min-width:0"><b style="font-size:16px">' + e(String(c.titolo || 'Campagna').slice(0, 90)) + '</b><div class="mut">' + e(c.cliente || '') + (c.aggiornato ? ' · ' + fa(c.aggiornato) : '') + '</div></div><span class="pill">' + (c.stato === 'decisa' ? 'in produzione' : 'in partenza') + '</span></div>' +
    (c.reel.totale ? '<div class="db-row"><span>🎬 Reel</span>' + barra(c.reel.approvati, c.reel.montati, c.reel.totale) + '<span class="mut">' + c.reel.montati + '/' + c.reel.totale + ' montati' + (c.reel.approvati ? ' · ' + c.reel.approvati + ' ok' : '') + '</span></div>' +
      '<div class="db-fasi">' + c.reel.fasi.map((r, k) => '<a href="#/lavoro/' + r.id + '" class="pill' + (r.stato === 'errore' || r.stato === 'pausa' ? ' db-perr' : r.approvato ? ' db-pok' : '') + '">' + (k + 1) + ' · ' + e(r.approvato ? 'approvato' : r.stato === 'errore' ? 'fermo' : r.stato === 'pausa' ? 'aspetta te' : r.stato === 'pronto' ? 'da guardare' : FASE[r.fase] || r.fase) + '</a>').join('') + '</div>' : '') +
    (c.post.previsti ? '<div class="db-row"><span>🗂️ Post</span>' + barra(c.post.approvati, c.post.fatti, c.post.previsti) + '<span class="mut">' + c.post.fatti + '/' + c.post.previsti + ' fatti' + (c.post.approvati ? ' · ' + c.post.approvati + ' ok' : '') + (c.post.programmati ? ' · ' + c.post.programmati + ' in calendario' : '') + '</span></div>' : '') +
    '<div class="db-next">' + prossimi(c) + '</div></div>';
  const tocca = [
    ...prop.map((r) => r.stato === 'domande' ? ({ i: '❓', t: 'Claude ha delle domande prima di partire', d: r.richiesta, l: '#/riunione/' + r.id }) : ({ i: '🗳️', t: 'Scegli una proposta', d: r.titolo || r.richiesta, l: '#/approvazioni' })),
    ...(nApp ? [{ i: '✅', t: nApp + (nApp === 1 ? ' contenuto da approvare' : ' contenuti da approvare'), d: 'reel, post, storie e copioni finiti', l: '#/approvazioni' }] : []),
    ...fermi.map((f) => ({ i: '⚠️', t: (f.tipo === 'reel' ? 'Reel #' : f.tipo === 'post' ? 'Post #' : 'Avatar #') + f.id + ' fermo', d: (f.errore || '').slice(0, 110), l: f.link })),
  ];
  const riga = (x) => '<a class="db-li" href="' + x.l + '"><span class="db-mini">' + x.i + '</span><span style="min-width:0;flex:1"><b style="display:block;font-size:14px">' + e(x.t) + '</b><small class="mut">' + e(String(x.d || '').slice(0, 120)) + '</small></span></a>';
  const uscita = (v) => '<a class="db-li" href="' + v.link + '"><span class="db-mini" style="' + (v.img ? 'background-image:url(' + v.img + ')' : '') + '">' + (v.img ? '' : v.tipo === 'reel' ? '🎬' : '🗂️') + '</span><span style="min-width:0;flex:1"><b style="display:block;font-size:14px">' + e(String(v.titolo || '').slice(0, 70)) + '</b><small class="mut">' + dGiorno(v.data) + (v.ora ? ' · ' + e(v.ora) : '') + (v.cliente ? ' · ' + e(v.cliente) : '') + ' · ' + (v.stato === 'programmato' ? 'programmato' : v.stato === 'approvato' ? 'approvato' : 'da approvare') + '</small></span></a>';
  const feed = (Rg.feed || []).filter((r) => r.livello !== 'warn').slice(0, 8);
  $('#app').innerHTML = '<style>' +
    '.db-top{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap}.db-top h1{margin:0}' +
    '.db-new{width:auto;font-size:16px;padding:12px 22px}' +
    '.db-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:16px 0}' +
    '.db-t{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px 16px;text-decoration:none;color:inherit;display:flex;flex-direction:column;gap:2px}' +
    '.db-t b{font-size:30px;line-height:1.1;font-variant-numeric:tabular-nums}.db-t span{font-weight:600}' +
    '.db-t.hot{border-color:var(--teal);background:var(--tealbg)}.db-t.err{border-color:var(--err)}.db-t.err b{color:var(--err)}' +
    '.db-grid{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);grid-template-rows:auto auto 1fr;grid-template-areas:"camp tocca" "camp usc" "camp att";column-gap:16px;align-items:start}.db-camp{grid-area:camp}.db-tocca{grid-area:tocca}.db-usc{grid-area:usc}.db-att{grid-area:att}' +
    '@media(max-width:900px){.db-grid{grid-template-columns:1fr;grid-template-rows:none;grid-template-areas:"tocca" "camp" "usc" "att"}}' +
    '.db-grid h2{margin:6px 0 4px}@media(max-width:600px){.db-t:last-child{grid-column:span 2}}' +
    '.db-row{display:grid;grid-template-columns:64px 1fr auto;gap:10px;align-items:center;margin:10px 0 4px;font-size:14px}' +
    '.db-bar{height:8px;border-radius:5px;background:var(--line);overflow:hidden;display:flex}.db-bar i{display:block;height:100%}' +
    '.db-fasi{display:flex;gap:6px;flex-wrap:wrap;margin:2px 0 4px 74px}.db-fasi a{text-decoration:none}.db-pok{background:#22A55B22!important;color:#15753F!important}.db-perr{background:#E5484D22!important;color:#B4262B!important}' +
    '.db-next{background:var(--evid,#FFF6DC);border-radius:10px;padding:8px 12px;margin-top:10px;font-size:14px;display:flex;flex-direction:column;gap:4px}' +
    '.db-li{display:flex;gap:10px;align-items:center;padding:9px 0;border-top:1px solid var(--line);text-decoration:none;color:inherit}.db-li:first-child{border-top:0}' +
    '.db-mini{width:42px;height:42px;border-radius:10px;background:var(--s2,#EDF1EF) center/cover;flex:none;display:flex;align-items:center;justify-content:center;font-size:18px}' +
    '.db-feed div{font-size:13px;padding:5px 0;border-top:1px solid var(--line)}.db-feed div:first-child{border-top:0}' +
    '</style>' +
    '<div class="db-top"><div><h1>' + saluto + ', Johnny</h1><div class="mut">A che punto siamo · ' + new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' }) + '</div></div><button class="db-new" id="db_new">+ Nuovo</button></div>' +
    '<div class="db-tiles">' +
      tile(nApp, 'Da approvare', 'finiti, aspettano te', '#/approvazioni', nApp ? 'hot' : '') +
      tile(nLav, 'In lavorazione', 'l’agenzia ci sta lavorando', '#/lavorazione', '') +
      tile(fermi.length, 'Fermi', fermi.length ? 'serve un tuo intervento' : 'nessun problema', '#/lavorazione', fermi.length ? 'err' : '') +
      tile(uscite.length, 'In uscita', 'nei prossimi 7 giorni', '#/calendario', '') +
      tile(Co.questo_mese != null ? soldi(Co.questo_mese, Co.cambio) : '–', 'Spesa del mese', 'servizi AI e API', '#/costi', '') +
    '</div>' +
    '<div class="db-grid"><div class="db-camp"><h2>Campagne</h2>' +
      studio.map((r) => '<div class="card"><b>' + e(String(r.titolo || r.richiesta || 'Richiesta').slice(0, 90)) + '</b><div class="db-next">' + (r.stato === 'errore' ? '<div>⚠️ La preparazione delle proposte si è fermata: <a href="#/lavorazione">riprova da In lavorazione</a></div>' : '<div>🧭 Alba e il team studiano la richiesta: tra poco trovi 3 proposte in <a href="#/approvazioni">Da approvare</a></div>') + '</div></div>').join('') +
      (camp.length ? camp.map(campagna).join('') : (studio.length ? '' : '<div class="card"><b>Nessuna campagna in corso.</b><p class="mut">Premi Nuovo, scrivi cosa ti serve e scegli quanti contenuti: la campagna compare qui con il suo avanzamento.</p></div>')) +
    '</div>' +
      '<div class="db-tocca"><h2>Tocca a te</h2><div class="card">' + (tocca.length ? tocca.map(riga).join('') : '<div class="mut">Niente da fare: l’agenzia lavora da sola.</div>') + '</div>' +
      '</div><div class="db-usc"><h2>Prossime uscite</h2><div class="card">' + (uscite.length ? uscite.slice(0, 8).map(uscita).join('') : '<div class="mut">Niente in calendario nei prossimi 7 giorni.</div>') + (uscite.length > 8 ? '<a class="mut" href="#/calendario">altre ' + (uscite.length - 8) + ' nel calendario</a>' : '') + '</div>' +
      '</div><div class="db-att"><h2>Ultime attività</h2><div class="card db-feed">' + (feed.length ? feed.map((r) => { const A = AGENTI[AGID(r.agente)] || AGENTI.regia; return '<div><span class="mut">' + new Date(r.quando).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) + '</span> ' + A.i + ' <b>' + e(A.n) + '</b> ' + e(String(r.messaggio || '').slice(0, 140)) + '</div>'; }).join('') : '<div class="mut">ancora niente</div>') + '</div>' +
    '</div></div>';
  $('#db_new').onclick = () => { location.hash = '#/richiesta'; };
  timer = setTimeout(() => { if ((location.hash || '#/') === '#/') rotta(); }, 30000);
}

// NUOVO: l'unica cosa che Johnny deve fare per far partire un lavoro. Argomento, per chi, che cosa: il resto lo fa l'agenzia.
async function nuovoArgomento() {
  const [Cl, K, Ar, EV] = await Promise.all([chiama('/api/clienti').catch(() => []), chiama('/api/conteggi').catch(() => ({})), chiama('/api/archivio/cartelle').catch(() => []), chiama('/api/gestionale/eventi').catch(() => [])]);
  const MESI_EV = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  const dIT = (d) => { const m = String(d || '').match(/^(\\d{4})-(\\d\\d)-(\\d\\d)/); return m ? Number(m[3]) + ' ' + MESI_EV[Number(m[2]) - 1] : ''; };
  const clienti = Cl.filter((c) => !/profilo instagram/i.test(c.nome || ''));
  const cas = (n, t, link, d) => '<a class="card" href="' + link + '" style="flex:1;min-width:150px;text-decoration:none;color:inherit;margin:0"><div style="font-size:28px;font-weight:700">' + (n || 0) + '</div><b>' + t + '</b><div class="mut">' + d + '</div></a>';
  $('#app').innerHTML = '<h1>Di cosa parliamo?</h1><p class="mut">Dai l’argomento o l’obiettivo e scegli quanti contenuti vuoi. Il come lo decide l’agenzia: studia il tema, sceglie idee e taglio di ogni contenuto e li produce. Tu li rivedi solo quando sono finiti.</p>' +
    '<div class="card"><label>Argomento o obiettivo</label><textarea id="na_t" style="min-height:110px" placeholder="es. promuovere lo shooting di Natale dal 1 al 23 dicembre e far prenotare i posti liberi"></textarea>' +
    '<div class="riga" style="gap:10px;flex-wrap:wrap;align-items:flex-end"><div style="flex:2;min-width:180px"><label>Per chi</label><select id="na_c"><option value="mio">Il mio profilo Instagram</option>' + clienti.map((c) => '<option value="' + c.id + '">' + e(c.nome) + '</option>').join('') + '</select></div>' +
    '</div>' + (EV.length ? '<label style="margin-top:12px">Evento dal gestionale</label><select id="na_e"><option value="">Nessun evento</option>' + EV.map((x) => '<option value="' + e(x.id) + '">' + e((x.titolo || x.concept || x.tipo) + ' · ' + (x.al && x.al !== x.dal ? 'dal ' + dIT(x.dal) + ' al ' + dIT(x.al) : dIT(x.dal)) + (x.luogo ? ' · ' + x.luogo : '') + (x.prenotazioni ? ' · ' + x.prenotazioni + ' prenotazioni' : '')) + '</option>').join('') + '</select><div class="mut" style="margin-top:4px">Date, luogo e prenotazioni li prendo da lì.</div>' : '') +
    '<label style="margin-top:12px">Cosa deve produrre</label><div class="riga" style="gap:8px;flex-wrap:wrap">' +
    [['reel', 'Reel', true], ['carosello', 'Carosello', false], ['post', 'Post', false]].map(([k, t, on]) => '<label class="na_riga" style="display:flex;gap:8px;align-items:center;margin:0;font-weight:400;border:1px solid #0002;border-radius:10px;padding:8px 10px;flex:1;min-width:230px"><input type="checkbox" class="na_k" data-k="' + k + '"' + (on ? ' checked' : '') + ' style="width:auto"><span style="flex:1">' + t + '</span><input type="number" class="na_q" data-k="' + k + '" min="1" max="93" value="1" inputmode="numeric" style="width:64px" aria-label="Quanti ' + t + '"><select class="na_f" data-k="' + k + '" style="width:auto" aria-label="' + t + ': in tutto o al giorno"><option value="tutto">in tutto</option><option value="giorno">al giorno</option></select></label>').join('') +
    '<label style="display:flex;gap:8px;align-items:center;margin:0;font-weight:400;border:1px solid #0002;border-radius:10px;padding:8px 10px;flex:1;min-width:230px"><input type="checkbox" id="na_s" checked style="width:auto"><span style="flex:1">Storie (accompagnano post e caroselli)</span><select id="na_sn" style="width:auto" aria-label="Quante storie per ogni contenuto"><option value="">decide l’agenzia</option>' + [1, 2, 3, 4, 5].map((n) => '<option value="' + n + '">' + n + ' per contenuto</option>').join('') + '</select></label></div>' +
    '<label style="margin-top:12px" for="na_sg">Stile grafico di post, caroselli e storie</label><select id="na_sg"><option value="1">Stile 1 · schede (quello di dicembre)</option><option value="2">Stile 2 · con foto in ogni slide e storia</option><option value="alterna">Alternati: uno stile 1 e uno stile 2</option></select>' +
    '<label style="margin-top:12px">Periodo di uscita (facoltativo; serve se chiedi contenuti «al giorno»)</label><div class="riga" style="gap:8px;flex-wrap:wrap;align-items:center"><span class="mut">dal</span><input type="date" id="na_d1" style="width:auto;flex:1;min-width:140px"><span class="mut">al</span><input type="date" id="na_d2" style="width:auto;flex:1;min-width:140px"></div>' +
    '<div id="na_tot" class="mut" style="margin-top:8px"></div>' +
    '<details style="margin-top:10px"><summary>Ho clip girate da me</summary><p class="mut" style="margin:6px 0">Di norma nei reel del tuo profilo parla l’avatar. Se invece hai girato tu, carica le clip in <a href="#/archivio">Archivio</a> e scegli qui la cartella: il reel si monta da quelle.</p><label>Cartella in Archivio</label><select id="na_p"><option value="">Nessuna: fa tutto l’agenzia</option>' + Ar.map((x) => '<option>' + e(x.percorso) + '</option>').join('') + '</select></details>' +
    '<details style="margin-top:10px"><summary>Ho una copertina o un’immagine di stile per questo lavoro</summary><p class="mut" style="margin:6px 0">Caricala: i post, i caroselli, le storie e i reel che nascono da questa richiesta prendono quello stile (colori, atmosfera, tipo di scritte). Vale solo per questo lavoro.</p><input type="file" id="na_i" accept="image/*"></details>' +
    '<button id="na_go" style="margin-top:14px">🚀 Avvia</button><div id="na_r" style="margin-top:10px"></div></div>' +
    '<div class="riga" style="gap:10px;flex-wrap:wrap;margin-top:14px;align-items:stretch">' + cas(K.lavorazione, 'In lavorazione', '#/lavorazione', 'cosa sta facendo l’agenzia') + cas(K.approvare, 'Da approvare', '#/approvazioni', 'contenuti finiti da guardare') + cas('→', 'Pronti', '#/approvati', 'pubblica, programma o annulla') + '</div>';
  // i conti del lavoro: quanti contenuti in tutto, in quanti giorni, quante storie. Li vede Johnny PRIMA di avviare
  const nomeT = (k, n) => ({ reel: 'reel', carosello: n === 1 ? 'carosello' : 'caroselli', post: 'post' }[k]);
  const conti = () => {
    const d1 = $('#na_d1').value, d2 = $('#na_d2').value, giorni = d1 && d2 && d2 >= d1 ? Math.round((new Date(d2) - new Date(d1)) / 86400e3) + 1 : 0;
    const scelti = [...document.querySelectorAll('.na_k:checked')].map((x) => { const k = x.dataset.k, n = Math.max(1, Math.round(Number(document.querySelector('.na_q[data-k="' + k + '"]').value) || 1)), f = document.querySelector('.na_f[data-k="' + k + '"]').value; return { k, per: n, f, n: f === 'giorno' ? n * giorni : n }; });
    const sn = Number($('#na_sn').value) || 0, feed = scelti.filter((x) => x.k !== 'reel');
    return { d1, d2, giorni, scelti, sn, feed, storie: $('#na_s').checked && feed.length };
  };
  const mostraConti = () => {
    const K = conti(), manca = K.scelti.some((x) => x.f === 'giorno') && !K.giorni, auto = false;
    document.querySelectorAll('.na_riga').forEach((x) => { x.style.display = auto ? 'none' : 'flex'; });
    if (auto) { $('#na_tot').innerHTML = 'La squadra studia l’obiettivo e decide quanti post, caroselli, reel e storie fare' + (K.giorni ? ' nei <b>' + K.giorni + ' giorni</b> del periodo' : ' (senza periodo: due settimane da domani)') + '. Tutti diversi, tutti verso lo stesso obiettivo.'; return; }
    if (!K.scelti.length) { $('#na_tot').innerHTML = ''; return; }
    const tot = K.scelti.map((x) => '<b>' + x.n + ' ' + nomeT(x.k, x.n) + '</b>').join(' + '), nf = K.feed.reduce((a, x) => a + x.n, 0);
    $('#na_tot').innerHTML = manca ? '<span style="color:#c0392b">Hai scelto «al giorno»: indica il periodo (dal… al…).</span>'
      : 'Parte: ' + tot + (K.giorni ? ' in ' + K.giorni + ' giorni' : '') + (K.storie ? (K.sn ? ', con <b>' + (K.sn * nf) + ' storie</b> (' + K.sn + ' per contenuto)' : ', con le storie') : '') + '.' + (K.scelti.some((x) => x.n > 10) ? ' I lavori grandi si dividono in blocchi da 10: li vedi tutti in In lavorazione.' : '');
  };
  // se nell'argomento Johnny scrive il periodo ("dal 1 dicembre al 23 dicembre", "due storie al giorno"), lo leggo e riempio io i campi: lui controlla i conti qui sotto
  const toccati = {};
  const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'], NUM = { un: 1, uno: 1, una: 1, due: 2, tre: 3, quattro: 4, cinque: 5 };
  const evSel = () => EV.find((x) => $('#na_e') && x.id === $('#na_e').value) || null;
  const usaEvento = () => { const E = evSel(); if (!E || toccati.date) { mostraConti(); return; }
    const dom = new Date(Date.now() + 86400e3).toISOString().slice(0, 10), da = E.dal > dom ? E.dal : dom; if (E.al && E.al >= da) { $('#na_d1').value = da; $('#na_d2').value = E.al; } mostraConti(); };
  if ($('#na_e')) $('#na_e').addEventListener('change', () => { toccati.evento = 1; usaEvento(); });
  const leggiTesto = () => {
    const t = $('#na_t').value.toLowerCase();
    // il testo parla di un evento del gestionale? lo scelgo io (Johnny può cambiarlo)
    if ($('#na_e') && !toccati.evento) { const fam = (w) => /^(natal|chris|xmas)/.test(w) ? 'natale' : w.slice(0, 5);
      const pesa = (x) => { const f = new Set(); ((x.titolo + ' ' + x.concept + ' ' + x.tipo).toLowerCase().match(/[a-zàèéìòù]{4,}/g) || []).forEach((w) => { const k = fam(w); if (k === 'natale' ? /natal|christmas|xmas/.test(t) : t.includes(w.slice(0, 5))) f.add(k); }); return f.size; };
      const b = EV.map((x) => [x, pesa(x)]).sort((a, c) => c[1] - a[1])[0]; const v = b && b[1] >= 2 ? b[0].id : '';
      if ($('#na_e').value !== v) { $('#na_e').value = v; usaEvento(); } }
    const m = t.match(/dal(?:l[’'])?\\s*(\\d{1,2})°?\\s*([a-zàèéìòù]+)?\\s+al(?:l[’'])?\\s*(\\d{1,2})°?\\s*([a-zàèéìòù]+)/);
    if (m && !toccati.date) {
      const m2 = MESI.indexOf(m[4]), m1 = m[2] && MESI.indexOf(m[2]) >= 0 ? MESI.indexOf(m[2]) : m2;
      if (m2 >= 0) {
        const oggi = new Date(), iso = (y, mo, d) => y + '-' + String(mo + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
        let y2 = oggi.getFullYear(); if (new Date(y2, m2, Number(m[3]), 23, 59) < oggi) y2++;
        const y1 = m1 > m2 ? y2 - 1 : y2;
        $('#na_d1').value = iso(y1, m1, Number(m[1])); $('#na_d2').value = iso(y2, m2, Number(m[3]));
      }
    }
    const s = t.match(/(\\d+|un|uno|una|due|tre|quattro|cinque)\\s+stor\\w+\\s+(?:al|ogni)\\s+giorno/);
    if (s && !toccati.storie) { const n = Math.min(5, Number(s[1]) || NUM[s[1]] || 0); if (n) { $('#na_s').checked = true; $('#na_sn').value = String(n); } }
    mostraConti();
  };
  $('#na_t').addEventListener('input', leggiTesto);
  ['#na_d1', '#na_d2'].forEach((q) => $(q).addEventListener('change', () => { toccati.date = 1; mostraConti(); }));
  document.querySelectorAll('.na_f').forEach((s) => s.addEventListener('change', () => { toccati.freq = 1; mostraConti(); }));
  $('#na_sn').addEventListener('change', () => { toccati.storie = 1; mostraConti(); });
  document.querySelectorAll('.na_k,.na_q,#na_s').forEach((x) => { x.addEventListener('change', mostraConti); x.addEventListener('input', mostraConti); });
  mostraConti();
  // EVENTI E PROMOZIONI: prima di partire l'agenzia chiede i dati pratici che servono (quelli letti dalla copertina sono già scritti: Johnny controlla e completa)
  let copLetta = null, datiEv = null, stileR = null;
  $('#na_go').onclick = async () => {
    // se nel campo è finita una richiesta già composta (copiata da un lavoro), tengo solo l'argomento vero
    const arg = $('#na_t').value.trim().replace(/^brief\\s*\\n+/i, '').replace(/^per il mio profilo \\d+ \\w+ su /i, '').trim(), c = $('#na_c').value, pc = ($('#na_p').value || '').trim(), conStorie = $('#na_s').checked;
    const K = conti(), auto = false, scelti = auto ? [] : K.scelti;
    if (auto && arg.length >= 3) { // richiesta generica: una sola richiesta, la riunione decide tipo e numero dei contenuti
      const chi = c === 'mio' ? 'Per il mio profilo. ' : 'Cliente: ' + (clienti.find((x) => String(x.id) === c) || {}).nome + '. ';
      const calA = [K.giorni ? 'dal ' + K.d1 + ' al ' + K.d2 : '', conStorie && K.sn ? 'storie ' + K.sn + ' per contenuto' : ''].filter(Boolean);
      var generica = chi + 'DECIDE L’AGENZIA quali contenuti fare e quanti (post, caroselli, reel, storie): io do solo l’obiettivo.' + (pc ? ' (uso clip girate da me, archivio: ' + pc + ')' : '') + '\\nObiettivo: ' + arg + '§DATI§' + (conStorie ? '' : '\\nSENZA STORIE.') + (calA.length ? '\\n[CALENDARIO: ' + calA.join('; ') + ']' : '');
    }
    if (arg.length < 3) { $('#na_r').innerHTML = '<div class="err">Scrivi l’argomento.</div>'; return; }
    if (scelti.some((x) => x.f === 'giorno') && !K.giorni) { $('#na_r').innerHTML = '<div class="err">Hai scelto «al giorno»: indica il periodo di uscita (dal… al…).</div>'; return; }
    if (scelti.some((x) => x.n > 93)) { $('#na_r').innerHTML = '<div class="err">Sono troppi contenuti in una richiesta sola (massimo 93 per tipo): accorcia il periodo o dividi in due richieste.</div>'; return; }
    if (!auto && !scelti.length) { $('#na_r').innerHTML = '<div class="err">' + (conStorie ? 'Le storie nascono insieme a un post o a un carosello: spunta anche uno dei due.' : 'Spunta almeno una cosa da produrre.') + '</div>'; return; }
    const nome = nomeT;
    // il calendario chiesto viaggia con la richiesta: giorni di uscita e storie per contenuto
    const calP = [K.giorni ? 'dal ' + K.d1 + ' al ' + K.d2 : '', ...(K.giorni ? scelti.map((x) => x.k + ' ' + x.per + ' ' + (x.f === 'giorno' ? 'al giorno' : 'in tutto')) : []), K.storie && K.sn ? 'storie ' + K.sn + ' per contenuto' : ''].filter(Boolean);
    const cal = calP.length ? '\\n[CALENDARIO: ' + calP.join('; ') + ']' : '';
    const EVs = evSel(), evB = EVs ? '\\n[EVENTO DAL GESTIONALE: ' + EVs.id + ']' : '';
    const clip = pc ? ' (uso clip girate da me, archivio: ' + pc + ')' : '', feed = scelti.some((x) => x.k !== 'reel'), storie = feed ? (conStorie ? '' : '\\nSENZA STORIE.') : '';
    // il mio profilo: una richiesta per tipo (ognuno ha il suo comparto). Un cliente: una richiesta sola con tutto, la riunione divide il lavoro
    // una richiesta sola con tutto, per i clienti e per il mio profilo: una sola ricerca e una sola riunione, che poi divide il lavoro tra i comparti
    const sgr = feed && c === 'mio' ? '\\n[STILE GRAFICO: ' + ($('#na_sg').value || '1') + ']' : ''; // lo stile 1 o 2 del profilo, scelto qui
    const richieste = [(c === 'mio' ? 'Per il mio profilo: ' : 'Cliente: ' + (clienti.find((x) => String(x.id) === c) || {}).nome + '. ') + scelti.map((x) => x.n + ' ' + nome(x.k, x.n)).join(' + ') + clip + ' su ' + arg + '§DATI§' + storie + cal + sgr];
    $('#na_go').disabled = true; $('#na_r').innerHTML = '<p class="mut">Avvio il lavoro…</p>';
    try {
      let stile = '', letto = null;
      const fi = $('#na_i').files[0];
      if (fi && copLetta && copLetta.f === fi) { letto = copLetta.e; stile = letto.blocco || ''; }
      else if (fi) { // la copertina del lavoro: la rimpicciolisco, l'agenzia la legge e ne ricava lo stile da dare a tutti i contenuti
        $('#na_r').innerHTML = '<p class="mut">Leggo la copertina e ne ricavo lo stile… (circa 20 secondi)</p>';
        const img = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error('non riesco ad aprire questa immagine')); i.src = URL.createObjectURL(fi); });
        const k = Math.min(1, 1400 / Math.max(img.width, img.height)), cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        // invio breve + attesa a piccoli passi: sul telefono una richiesta lunga cade ("Load failed"); se un passo salta, si riprova
        const immagine = cv.toDataURL('image/jpeg', 0.86), pausa = (ms) => new Promise((ok) => setTimeout(ok, ms));
        let av = null;
        for (let t = 0; t < 3 && !av; t++) { try { av = await chiama('/api/stile-immagine', { method: 'POST', body: { immagine } }); } catch (x) { if (t === 2 || !/load failed|failed to fetch|network/i.test(x.message)) throw x; await pausa(1500); } }
        let esito = av.blocco ? av : null;
        for (let t = 0; t < 45 && !esito; t++) { await pausa(2000); try { const s = await chiamaRete('/api/stile-immagine/' + av.id); if (s.stato === 'fatto') esito = s; else if (s.stato === 'errore') throw new Error(s.errore || 'lettura non riuscita'); } catch (x) { if (!/load failed|failed to fetch|network/i.test(x.message)) throw x; } }
        if (!esito) throw new Error('la lettura della copertina sta impiegando troppo: riprova tra un minuto');
        stile = esito.blocco || ''; letto = esito; copLetta = { f: fi, e: esito };
      }
      // è un evento o una promozione? Allora servono i dati veri: li chiedo qui, già riempiti con quelli letti dalla copertina
      if ((EVs || /(evento|shooting|open ?day|inaugurazion|workshop|corso|serata|promo|offert|sconto|prenot|iscri|lancio|black friday|saldi|apertura)/i.test(arg)) && !(datiEv && datiEv.per === arg)) {
        const I0 = (letto && letto.stile && letto.stile.informazioni) || {}, itD = (d) => d ? d.split('-').reverse().join('/') : '';
        // prima il gestionale (dati di Johnny), poi la copertina
        const I = EVs ? { ...I0, evento: I0.evento || [EVs.titolo, EVs.concept].filter(Boolean).join(' – '), date: EVs.al && EVs.al !== EVs.dal ? 'dal ' + dIT(EVs.dal) + ' al ' + dIT(EVs.al) : dIT(EVs.dal) || I0.date, orari: I0.orari || (EVs.ora ? EVs.ora + (EVs.ora_fine ? ' - ' + EVs.ora_fine : '') : ''), luogo: EVs.luogo || I0.luogo } : I0;
        const Cq = c === 'mio' ? Cl.find((x) => /profilo instagram/i.test(x.nome || '')) : Cl.find((x) => String(x.id) === c);
        let FX = {}; try { FX = JSON.parse((Cq && Cq.dati_fissi) || '{}') || {}; } catch (x) { FX = {}; }
        const campi = [['evento', 'Cosa promuoviamo', I.evento || '', 'es. Shooting di Natale in studio'], ['date', 'Date', I.date || (K.giorni ? 'dal ' + itD(K.d1) + ' al ' + itD(K.d2) : ''), 'es. dal 1 al 23 dicembre'], ['orari', 'Orari', I.orari || '', 'es. 10:00 - 19:00'], ['luogo', 'Luogo', I.luogo || FX.luogo || '', 'es. Studio Momento, via…'],
          ['prezzo', 'Prezzo o offerta', I.prezzo || '', 'es. 49 € con 10 foto'], ['prenota', 'Come si prenota', I.contatti || FX.prenota || '', 'es. messaggio in direct o WhatsApp al…'], ['posti', 'Posti disponibili', '', 'es. 4 turni al giorno, ne restano 12'], ['altro', 'Cosa è compreso e altro da sapere', (I.altro || []).join('; '), 'es. set natalizio, 30 minuti, galleria privata']];
        $('#na_r').innerHTML = '<div class="card" style="margin:0"><b>Prima di partire: i dati dell’evento</b><p class="mut" style="margin:6px 0 10px">' + (EVs ? 'Ho preso dal gestionale ' + (EVs.titolo || 'l’evento') + (EVs.prenotazioni ? ' (' + EVs.prenotazioni + ' prenotazioni registrate)' : '') + (letto ? ' e dalla copertina' : '') + ': controlla e completa solo quello che manca.' : letto ? 'Ho già scritto quello che ho letto sulla copertina: controlla e completa.' : (FX.luogo || FX.prenota) ? 'Luogo e prenotazione li ricordo dall’ultima volta: completa il resto.' : 'Servono per non scrivere contenuti vaghi.') + ' Lascia vuoto quello che non vuoi dire: non verrà nominato.</p>' +
          campi.map((f) => '<label style="margin-top:8px">' + f[1] + '</label><input class="na_ev" data-k="' + f[1] + '" value="' + e(f[2]) + '" placeholder="' + e(f[3]) + '">').join('') +
          '<div class="riga" style="gap:8px;margin-top:12px;flex-wrap:wrap"><button id="na_ev_ok" style="width:auto">✅ Conferma e avvia</button><button class="sec" id="na_ev_no" style="width:auto">Avvia senza dati</button></div></div>';
        const parti = (conDati) => { if (conDati) { const val = (k) => ((document.querySelector('.na_ev[data-k="' + k + '"]') || {}).value || '').trim(); // luogo e prenotazione restano al cliente per la prossima volta
            chiama('/api/clienti/' + (c === 'mio' ? 'mio' : c) + '/dati-fissi', { method: 'POST', body: { luogo: val('Luogo'), prenota: val('Come si prenota') } }).catch(() => {}); }
          const v = conDati ? [...document.querySelectorAll('.na_ev')].map((x) => [x.dataset.k, x.value.replace(/[\\[\\]|]/g, ' ').trim()]).filter((x) => x[1]) : [];
          datiEv = { per: arg, testo: v.length ? '\\nDATI DELL’EVENTO confermati da Johnny (sono veri: usali così come sono; quello che qui manca non va nominato né inventato): ' + v.map((x) => x[0] + ': ' + x[1]).join(' | ') + '.' : '' }; $('#na_go').click(); };
        $('#na_ev_ok').onclick = () => parti(true); $('#na_ev_no').onclick = () => parti(false);
        $('#na_go').disabled = false; $('#na_r').scrollIntoView({ behavior: 'smooth', block: 'start' }); return;
      }
      // reel senza stile scritto: lo chiedo a Johnny prima di partire (classico o cinetico)
      if (richieste.some((x) => /\\breel\\b/i.test(x)) && !/stile\\s+(classic|base|cinetic|parole|lista|elenco|catalogo|studio)/i.test(arg) && !(stileR && stileR.per === arg)) {
        $('#na_r').innerHTML = '<div class="card" style="margin:0"><b>Che stile di montaggio per i reel?</b><p class="mut" style="margin:6px 0 10px"><b>Classico</b>: tu a tutto schermo, riquadri con le icone, finestre per i passaggi. <b>Cinetico</b>: le parole grandi che si muovono. <b>Lista</b>: elenco numerato a destra e scheda col telefono per ogni voce (per i reel tipo “le 5 cose”). <b>Studio</b>: sfondo blu, finestra che scrive quello che dici, tu nel riquadro sotto.</p>' +
          '<div class="riga" style="gap:8px;flex-wrap:wrap">' + ['Classico', 'Cinetico', 'Lista', 'Studio'].map((x) => '<button class="na_st" data-v="' + x.toLowerCase() + '" style="width:auto">' + x + '</button>').join('') + '</div></div>';
        document.querySelectorAll('.na_st').forEach((b) => { b.onclick = () => { stileR = { per: arg, v: b.dataset.v }; $('#na_go').click(); }; });
        $('#na_go').disabled = false; $('#na_r').scrollIntoView({ behavior: 'smooth', block: 'start' }); return;
      }
      const stB = stileR && stileR.per === arg ? '\\n[STILE REEL: ' + stileR.v + ']' : '';
      const dati = datiEv && datiEv.per === arg ? datiEv.testo : '';
      const risposte = [];
      for (const [i, testo] of richieste.entries()) {
        $('#na_r').innerHTML = '<p class="mut">Avvio il lavoro' + (richieste.length > 1 ? ' ' + (i + 1) + ' di ' + richieste.length : '') + '…</p>';
        const r = await chiama('/api/capo', { method: 'POST', body: { testo: testo.replace('§DATI§', dati) + evB + (stile ? '\\n' + stile : '') + stB, cliente_id: c === 'mio' ? null : Number(c) } });
        risposte.push(r.risposta || '');
      }
      $('#na_i').value = ''; $('#na_t').value = ''; $('#na_d1').value = ''; $('#na_d2').value = ''; delete toccati.date; delete toccati.freq; delete toccati.storie; delete toccati.evento; copLetta = null; datiEv = null; stileR = null; if ($('#na_e')) $('#na_e').value = '';
      $('#na_r').innerHTML = '<div class="card" style="margin:0"><b>Partito' + (stile ? ', con lo stile della copertina' : '') + '.</b>' + risposte.map((x) => '<p style="margin:6px 0">' + e(x) + '</p>').join('') + '<div style="margin-top:8px"><a class="btn" href="#/">Guarda a che punto è nella Dashboard ▸</a></div></div>';
    } catch (x) { $('#na_r').innerHTML = '<div class="err">' + (/load failed|failed to fetch|network/i.test(x.message) ? 'La connessione è caduta mentre partiva il lavoro. Guarda in <a href="#/lavorazione">In lavorazione</a>: se il lavoro non c’è, premi di nuovo Avvia.' : e(x.message)) + '</div>'; }
    $('#na_go').disabled = false;
  };
}

async function lavorazionePagina() {
  const nulla = () => [];
  const [Re, Po, Av, Pi, Ri] = await Promise.all([chiama('/api/lavori').catch(nulla), chiama('/api/post').catch(nulla), chiama('/api/avatar').catch(nulla), chiama('/api/piani').catch(nulla), chiama('/api/riunioni').catch(nulla)]);
  const FASI_REEL = { piano: ['Preparo il lavoro', 5], ricerca: ['Cerco i reel di riferimento', 15], riferimenti: ['Studio i riferimenti', 30], clip: ['Guardo le tue clip', 45], scheda: ['Preparo la scheda', 55], regia: ['Il Regista scrive il piano', 65], montaggio: ['Montaggio in corso', 85] };
  const FASI_POST = { ricerca: ['Cerco i post della nicchia', 15], studio: ['Studio i riferimenti', 30], foto: ['Scelgo le foto', 45], contenuti: ['Scrivo i testi', 60], impagina: ['Impagino le grafiche', 80], scarica: ['Preparo i file', 92] };
  const FASI_AV = { ricerca: ['Ricerca sul web', 15], virali: ['Studio i reel della nicchia', 30], copioni: ['Nora scrive i copioni', 50], avatar: ['Genero il video con l’avatar', 70], montaggio: ['Passo al montaggio', 88] };
  const voci = [
    ...Ri.filter((x) => ['da_avviare', 'produco'].includes(x.stato)).map((x) => ({ ic: '🚀', t: x.titolo || x.richiesta || 'Proposta approvata', cli: x.cliente, f: 'Proposta approvata: preparo reel, post e storie (1-2 minuti), poi li trovi qui uno per uno', p: x.stato === 'produco' ? 20 : 5, st: x.stato, q: x.aggiornato, link: '#/lavorazione' })),
    ...Ri.filter((x) => ['in_corso', 'errore'].includes(x.stato)).map((x) => ({ ic: '🧭', t: x.titolo || x.richiesta || 'Riunione', cli: x.cliente, f: x.tipo === 'settimanale' ? 'Riunione operativa settimanale' : 'Sofia studia l’argomento, poi Alba sceglie l’idea e fa partire il lavoro', p: 50, st: x.stato, err: x.errore, q: x.aggiornato, link: '#/riunione/' + x.id })),
    ...Re.filter((x) => ['in_corso', 'errore', 'pausa'].includes(x.stato)).map((x) => ({ ic: '🎬', t: '#' + x.id + ' · ' + (x.titolo || (x.prompt || '').slice(0, 80)), cli: (/^Cliente: ([^.·\\n]+)/.exec(x.prompt || '') || [])[1], f: x.stato === 'pausa' ? 'Aspetta un tuo taglio' : (FASI_REEL[x.fase] || [x.fase, 50])[0], p: (FASI_REEL[x.fase] || [0, 50])[1], st: x.stato, err: x.errore, q: x.aggiornato, link: '#/lavoro/' + x.id, rip: '/api/lavori/' + x.id + '/riprova' })),
    ...Re.filter((x) => x.stato === 'pronto' && x.mstato === 'senza_girato').map((x) => ({ ic: '🎬', t: '#' + x.id + ' · ' + (x.titolo || (x.prompt || '').slice(0, 80)), cli: (/^Cliente: ([^.·\\n]+)/.exec(x.prompt || '') || [])[1], f: 'Aspetta le clip', st: 'errore', err: 'Non c’è girato: il montaggio parte quando carichi le clip (apri il lavoro). Se non serve più, aprilo ed eliminalo.', q: x.aggiornato, link: '#/lavoro/' + x.id })),
    ...Po.filter((x) => x.stato === 'attesa').map((x) => ({ ic: '⏸', t: (x.numero || '') + ' ' + (x.tipo === 'post' ? 'post' : 'contenuti') + ' in attesa del campione', cli: x.cliente, f: 'Partono quando approvi i 3 contenuti di prova in Da approvare', p: 0, st: 'attesa', q: x.aggiornato, link: '#/approvazioni' })),
    ...Po.filter((x) => ['in_corso', 'errore'].includes(x.stato)).map((x) => ({ ic: '🗂️', t: x.titolo || (x.tipo === 'post' ? 'Post' : 'Caroselli') + ' · ' + (x.numero || ''), cli: x.cliente, f: (FASI_POST[x.fase] || [x.fase, 50])[0], p: (FASI_POST[x.fase] || [0, 50])[1], st: x.stato, err: x.errore, q: x.aggiornato, link: '#/post/' + x.id, rip: '/api/post/' + x.id + '/riprova' })),
    ...Av.filter((x) => ['in_corso', 'errore', 'attende_avatar'].includes(x.stato)).map((x) => ({ ic: '🎭', t: x.argomento || 'Reel con avatar', cli: 'Profilo di Johnny', f: x.stato === 'attende_avatar' ? 'Aspetta il video dell’avatar' : (FASI_AV[x.fase] || [x.fase, 50])[0], p: (FASI_AV[x.fase] || [0, 50])[1], st: x.stato, err: x.errore, q: x.aggiornato, link: '#/profilo/' + x.id, rip: '/api/avatar/' + x.id + '/riprova' })),
    ...Pi.filter((x) => ['in_corso', 'errore'].includes(x.stato)).map((x) => ({ ic: '📝', t: x.titolo || 'Copioni', cli: x.cliente, f: x.fase === 'strategia' ? 'Nora studia la strategia' : 'Nora scrive i copioni', p: x.fase === 'strategia' ? 25 : 65, st: x.stato, err: x.errore, q: x.aggiornato || x.creato, link: '#/copioni/' + x.id })),
  ];
  const fermi = voci.filter((v) => v.st === 'errore' || v.st === 'pausa'), vivi = voci.filter((v) => v.st !== 'errore' && v.st !== 'pausa');
  const riga = (v) => '<div class="card ap"><div class="riga" style="gap:12px;align-items:flex-start"><div style="font-size:26px">' + v.ic + '</div><div style="flex:1;min-width:0"><a href="' + v.link + '" style="color:inherit;text-decoration:none"><b>' + e(String(v.t).slice(0, 110)) + '</b></a>' +
    '<div class="mut" style="margin:3px 0 8px">' + (v.cli ? e(v.cli) + ' · ' : '') + e(v.f || '') + (v.q ? ' · ' + fa(v.q) : '') + '</div>' +
    (v.st === 'errore' ? '<div class="err" style="margin-bottom:8px">' + e(String(v.err || 'si è fermato').replace(/\\x1b\\[[0-9;]*m/g, '').slice(0, 260)) + '</div>' :
      '<div style="height:6px;border-radius:4px;background:var(--line);overflow:hidden"><div style="height:100%;width:' + v.p + '%;background:var(--teal)"></div></div>') +
    '<div class="riga" style="gap:6px;margin-top:8px;flex-wrap:wrap"><a class="btn sec" href="' + v.link + '">Apri</a>' + (v.st === 'errore' && v.rip ? '<button class="lv_rip" data-u="' + v.rip + '" style="width:auto">🔁 Riprova</button>' : '') + '</div></div></div></div>';
  $('#app').innerHTML = '<h1>In lavorazione <span class="pill">' + voci.length + '</span></h1><p class="mut">Tutto quello che l’agenzia sta facendo adesso. I lavori girano in parallelo.</p>' +
    (fermi.length ? '<h2 class="ap-h">⚠️ Fermi: serve un tuo intervento <span class="pill">' + fermi.length + '</span></h2>' + fermi.map(riga).join('') : '') +
    (vivi.length ? '<h2 class="ap-h">⏳ In corso <span class="pill">' + vivi.length + '</span></h2>' + vivi.map(riga).join('') : '') +
    (!voci.length ? '<div class="card"><b>Niente in lavorazione.</b><p class="mut">Vai su <a href="#/richiesta">Nuovo</a> e dai un argomento: il lavoro compare qui.</p></div>' : '');
  document.querySelectorAll('.lv_rip').forEach((b) => b.onclick = async () => { b.disabled = true; try { await chiama(b.dataset.u, { method: 'POST' }); rotta(); } catch (x) { b.disabled = false; alert(x.message); } });
  if (vivi.length) timer = setTimeout(rotta, 8000);
}

// CONTENUTI APPROVATI: tutto ciò che Johnny ha approvato, pronto da scaricare e consegnare al cliente
async function approvatiPagina() {
  const nulla = () => [];
  const [Re, Po, Co, Pi, Av] = await Promise.all([chiama('/api/lavori').catch(nulla), chiama('/api/post').catch(nulla), chiama('/api/contenuti').catch(nulla), chiama('/api/piani').catch(nulla), chiama('/api/avatar').catch(nulla)]);
  const reel = Re.filter((l) => l.approvato && l.mstato !== 'senza_girato');
  const CODA = reel.some((l) => l.pubblicazione) ? (await chiama('/api/avatar/instagram').catch(() => ({}))).coda || [] : [];
  const post = await Promise.all(Po.filter((x) => x.approvati > 0).slice(0, 20).map((x) => chiama('/api/post/' + x.id).catch(() => null)));
  const testi = Co.filter((c) => ['approvato', 'da_pubblicare', 'pubblicato'].includes(c.stato));
  const copioni = Pi.filter((x) => x.approvato).map((x) => ({ t: x.cliente || 'copioni', link: '#/copioni/' + x.id, q: x.aggiornato }))
    .concat(Av.filter((x) => x.stato === 'fatto').map((x) => ({ t: 'Profilo · ' + (x.argomento || ''), link: '#/profilo/' + x.id, q: x.aggiornato })));
  const cliDi = (l) => { const m = /^Cliente: ([^.·\\n]+)/.exec(l.prompt || ''); return m ? m[1].trim() : (l.avatar ? 'Profilo di Johnny' : ''); };
  const giorno = (q) => q ? new Date(q).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' }) : '';
  const bReel = reel.map((l) => '<div class="card ap" data-cli="' + e(cliDi(l).toLowerCase()) + '"><div class="riga" style="align-items:flex-start;gap:14px">' +
    '<video src="/api/lavori/' + l.id + '/reel.mp4" controls playsinline preload="none" poster="' + (l.copertina ? '/api/lavori/' + l.id + '/copertina.jpg' : '') + '" style="width:130px;aspect-ratio:9/16;border-radius:12px;background:#000;flex:0 0 130px"></video>' +
    '<div style="flex:1;min-width:0"><label style="display:flex;gap:8px;align-items:flex-start;font-weight:700;margin:0"><input type="checkbox" class="pr_sel" data-tipo="reel" data-id="' + l.id + '"' + (() => { const pb = l.pubblicazione ? JSON.parse(l.pubblicazione) : null, q = pb && CODA.find((c) => c.id === pb.ig_id), st = q ? q.stato : (pb ? 'programmato' : ''); return (pb && st !== 'pubblicato' && st !== 'in_elaborazione' && st !== 'errore' ? ' data-prog="1"' : '') + (pb ? ' data-r="1"' : '') + (st === 'in_elaborazione' ? ' data-esce="1"' : ''); })() + ' style="width:auto;margin-top:3px"><span>#' + l.id + ' · ' + e(l.titolo || (l.prompt || '').slice(0, 90)) + '</span></label><div class="mut" style="margin:4px 0 10px">' + e(cliDi(l)) + ' · approvato il ' + giorno(l.approvato) + '</div>' +
    (() => { const pb = l.pubblicazione ? JSON.parse(l.pubblicazione) : null, q = pb && CODA.find((c) => c.id === pb.ig_id), st = q ? q.stato : (pb ? 'programmato' : '');
      return '<div class="pubbl" style="margin-bottom:10px">' + (pb && st !== 'errore' ? '<span class="pill ' + (st === 'pubblicato' ? 'pronto' : 'corso') + '">' + (st === 'pubblicato' ? '✅ pubblicato su Instagram' : st === 'in_elaborazione' ? '⏳ Instagram lo sta pubblicando' : '🗓 programmato per ' + new Date(pb.ig_quando).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })) + '</span>' + (st !== 'pubblicato' && st !== 'in_elaborazione' ? ' <button class="sec an_prog" data-id="' + l.id + '" style="width:auto">✖ Annulla programmazione</button>' : '') + (q && q.permalink ? ' <a href="' + e(q.permalink) + '" target="_blank" rel="noopener">vedi il reel</a>' : '') :
        (st === 'errore' ? '<div class="err">Instagram ha rifiutato la pubblicazione: ' + e((q && q.errore) || '') + '</div>' : '') +
        '<div class="riga" style="gap:8px;flex-wrap:wrap;align-items:center"><button class="pr_ora" data-id="' + l.id + '" data-r="' + (pb ? 1 : '') + '" style="width:auto">🚀 Pubblica subito</button><input type="datetime-local" class="pb_q" data-id="' + l.id + '" data-prop="' + e(l.data_proposta || '') + '" style="width:auto"><button class="sec pr_prog" data-id="' + l.id + '" data-r="' + (pb ? 1 : '') + '" style="width:auto">🗓 Programma</button></div>') + '<div class="err pb_er"></div></div>'; })() +
    '<div class="riga" style="gap:6px;flex-wrap:wrap"><a class="btn" href="/api/lavori/' + l.id + '/reel.mp4?scarica=1">⬇︎ Scarica il reel</a>' + (l.copertina ? '<a class="btn sec" href="/api/lavori/' + l.id + '/copertina.jpg" target="_blank">🖼 Copertina</a>' : '') + '<a class="btn sec" href="#/lavoro/' + l.id + '">Apri</a><button class="rosso pr_del" style="width:auto">🗑 Elimina</button></div></div></div></div>').join('');
  const bPost = post.filter(Boolean).map((P) => {
    const per = {}; (P.slide_file || []).forEach((k) => { const m = k.match(/\\/(\\d+)-(\\d+)\\.png$/); if (m) (per[m[1]] ||= []).push([Number(m[2]), k]); });
    return ((P.contenuti || {}).post || []).filter((x) => x.finale === 'approvato').map((x) => '<div class="card ap" data-cli="' + e(String(P.cliente || '').toLowerCase()) + '"><label style="display:flex;gap:8px;align-items:flex-start;font-weight:700;margin:0"><input type="checkbox" class="pr_sel" data-tipo="post" data-p="' + P.id + '" data-n="' + x.n + '"' + (x.ig_id && !['pubblicato', 'in_elaborazione', 'errore'].includes(x.ig_stato) ? ' data-prog="1"' : '') + (x.ig_id ? ' data-r="1"' : '') + (x.ig_stato === 'in_elaborazione' ? ' data-esce="1"' : '') + (P.instagram && P.instagram.collegato && P.instagram.suo_profilo ? '' : ' data-noig="1"') + ' style="width:auto;margin-top:3px"><span>' + e(x.titolo || 'Post ' + x.n) + '</span></label><div class="mut" style="margin:4px 0 8px">' + e(P.cliente || '') + ' · ' + e(x.tipo || P.tipo || '') + ' · ' + giorno(P.aggiornato) + ' · <a href="#/post/' + P.id + '">apri</a> · <a href="#" class="pr_del" style="color:var(--err,#c0392b)">🗑 elimina</a></div>' +
      giroHTML((per[x.n] || []).filter((z) => z[0] < 100).sort((a, b) => a[0] - b[0]).map(([, k]) => '/api/post/' + P.id + '/slide/' + k.split('/')[1])) +
      ((per[x.n] || []).some((z) => z[0] >= 100) ? '<div class="mut" style="margin-top:8px">Storie del giorno d’uscita' + ((x.ig_storie || []).length ? ': ' + x.ig_storie.length + ' in coda' : ': partono quando pubblichi o programmi il contenuto') + '</div><div style="display:flex;gap:6px;overflow-x:auto">' + (per[x.n] || []).filter((z) => z[0] >= 100).sort((a, b) => a[0] - b[0]).map(([, k]) => '<a href="/api/post/' + P.id + '/slide/' + k.split('/')[1] + '" target="_blank" download><img loading="lazy" src="/api/post/' + P.id + '/slide/' + k.split('/')[1] + '" style="height:150px;border-radius:8px"></a>').join('') + '</div>' : '') +
      '<div class="pubbl" style="margin-top:10px">' + (x.ig_id && x.ig_stato !== 'errore' ? '<span class="pill ' + (x.ig_stato === 'pubblicato' ? 'pronto' : 'corso') + '">' + (x.ig_stato === 'pubblicato' ? '✅ pubblicato su Instagram' : x.ig_stato === 'in_elaborazione' ? '⏳ Instagram lo sta pubblicando' : '🗓 programmato per ' + new Date(x.ig_quando).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })) + '</span>' + (x.ig_stato !== 'pubblicato' && x.ig_stato !== 'in_elaborazione' ? ' <button class="sec an_prog" data-p="' + P.id + '" data-n="' + x.n + '" style="width:auto">✖ Annulla programmazione</button>' : '') + (x.ig_link ? ' <a href="' + e(x.ig_link) + '" target="_blank" rel="noopener">vedi il post</a>' : '') :
        !(P.instagram && P.instagram.collegato && P.instagram.suo_profilo) ? '<span class="mut">Instagram non collegato per questo cliente: collegalo dalla sua scheda, oppure scarica le slide.</span>' :
        (x.ig_stato === 'errore' ? '<div class="err">Instagram ha rifiutato la pubblicazione: ' + e(x.ig_errore || '') + '</div>' : '') +
        '<div class="riga" style="gap:8px;flex-wrap:wrap;align-items:center"><button class="pb_ora" data-p="' + P.id + '" data-n="' + x.n + '" data-r="' + (x.ig_id ? 1 : '') + '" style="width:auto">🚀 Pubblica subito</button><input type="datetime-local" class="pb_q" data-p="' + P.id + '" data-n="' + x.n + '" data-prop="' + e(x.data_proposta || '') + '" style="width:auto"><button class="sec pb_prog" data-p="' + P.id + '" data-n="' + x.n + '" data-r="' + (x.ig_id ? 1 : '') + '" style="width:auto">🗓 Programma</button></div>' +
        (x.data_proposta ? '<div class="mut" style="margin-top:4px">Data proposta dal calendario editoriale: puoi cambiarla.</div>' : '')) + '<div class="err pb_er"></div></div>' +
      (x.caption ? '<details style="margin-top:8px"><summary>Caption e hashtag</summary><div style="white-space:pre-wrap;font-size:14px;margin-top:6px">' + e(x.caption) + (x.hashtag ? '\\n\\n' + e((x.hashtag || []).map((h) => '#' + h).join(' ')) : '') + '</div><button class="sec copia" data-t="' + e(x.caption + (x.hashtag ? '\\n\\n' + (x.hashtag || []).map((h) => '#' + h).join(' ') : '')) + '" style="width:auto;margin-top:6px">📋 Copia</button></details>' : '') + '</div>').join('');
  }).join('');
  const bTesti = testi.map((c) => '<div class="card ap" data-cli="' + e(String(c.cliente || '').toLowerCase()) + '"><b>' + e(c.titolo || c.tipo || 'contenuto') + '</b><div class="mut" style="margin:4px 0 8px">' + e(c.cliente || '') + ' · ' + e(c.tipo || '') + (c.data ? ' · ' + e(c.data) : '') + ' · ' + (c.stato === 'pubblicato' ? 'pubblicato' : 'da pubblicare') + '</div>' +
    '<details><summary>Testo</summary><div style="white-space:pre-wrap;font-size:14px;margin-top:6px">' + e(c.testo || '') + '</div><button class="sec copia" data-t="' + e(c.testo || '') + '" style="width:auto;margin-top:6px">📋 Copia</button></details></div>').join('');
  const bCop = copioni.map((x) => '<a class="card ap" href="' + x.link + '" data-cli="' + e(x.t.toLowerCase()) + '" style="display:block;text-decoration:none;color:inherit"><b>📝 ' + e(x.t) + '</b><div class="mut">' + giorno(x.q) + ' · apri i copioni</div></a>').join('');
  const sez = (ic, t, n, corpo, cat) => n ? '<div class="apsez" data-cat="' + cat + '"><h2 class="ap-h">' + ic + ' ' + t + ' <span class="pill">' + n + '</span></h2>' + corpo + '</div>' : '';
  const nPost = (bPost.match(/class="card ap"/g) || []).length;
  const tot = reel.length + nPost + testi.length + copioni.length;
  $('#app').innerHTML = '<h1>Pronti <span class="pill pronto">' + tot + '</span></h1><p class="mut">Quello che hai approvato. Da qui pubblichi subito, programmi una data, annulli una programmazione o scarichi.</p>' +
    '<div class="riga" style="gap:8px;flex-wrap:wrap;margin:10px 0"><div class="filtri" id="apf"><button class="on" data-f="">Tutto</button><button data-f="reel">🎬 Reel</button><button data-f="post">🗂️ Post e caroselli</button><button data-f="testi">✍️ Testi</button><button data-f="copioni">📝 Copioni</button></div>' +
    '<input id="apq" placeholder="Filtra per cliente…" style="max-width:240px"><button class="rosso" id="an_tutte" style="width:auto" hidden></button></div>' +
    (tot ? '<div class="card" id="pr_bar"><div class="riga" style="gap:8px;flex-wrap:wrap;align-items:center"><button class="sec" id="pr_tutti" style="width:auto">☑ Seleziona tutti</button><b id="pr_n">0 selezionati</b><span style="flex:1"></span>' +
      '<input type="datetime-local" id="pr_q" style="width:auto"><button id="pr_prog" style="width:auto" disabled>🗓 Programma</button><button id="pr_chiara" style="width:auto">📊 Programma come propone Chiara</button><button class="sec" id="pr_ann" style="width:auto" disabled>✖ Annulla programmazione</button><button class="rosso" id="pr_canc" style="width:auto" disabled>🗑 Elimina</button></div>' +
      '<div class="mut" id="pr_nota" style="margin-top:6px">Spunta i contenuti (reel, post, caroselli) e agisci su tutti insieme. Programmando più contenuti, il primo esce alla data scelta e gli altri uno al giorno alla stessa ora. “Come propone Chiara” usa per ognuno la data che lei ha scelto dagli insight del profilo (la vedi già nel campo data di ogni contenuto).</div></div>' : '') +
    (tot ? sez('🎬', 'Reel', reel.length, bReel, 'reel') + sez('🗂️', 'Post e caroselli', nPost, bPost, 'post') + sez('✍️', 'Testi', testi.length, bTesti, 'testi') + sez('📝', 'Copioni', copioni.length, bCop, 'copioni')
      : '<div class="card"><b>Ancora niente di approvato.</b><p class="mut">Quando approvi un contenuto in “Da approvare”, lo ritrovi qui pronto da pubblicare.</p></div>');
  const filtra = () => { const f = (document.querySelector('#apf .on') || {}).dataset.f || '', q = $('#apq').value.trim().toLowerCase();
    document.querySelectorAll('.apsez').forEach((s) => { s.style.display = !f || s.dataset.cat === f ? '' : 'none'; });
    document.querySelectorAll('.card.ap').forEach((c) => { c.style.display = !q || (c.dataset.cli || '').includes(q) ? '' : 'none'; }); };
  document.querySelectorAll('#apf button').forEach((b) => b.onclick = () => { document.querySelectorAll('#apf button').forEach((x) => x.classList.toggle('on', x === b)); filtra(); });
  $('#apq').oninput = filtra;
  document.querySelectorAll('.pb_q').forEach((x) => { let d = x.dataset.prop && !isNaN(new Date(x.dataset.prop)) && new Date(x.dataset.prop) > new Date() ? new Date(x.dataset.prop) : null; if (!d) { d = new Date(); d.setDate(d.getDate() + 1); d.setHours(19, 0, 0, 0); } x.value = new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); });
  const pubblica = async (b, subito) => {
    const n = Number(b.dataset.n), er = b.closest('.pubbl').querySelector('.pb_er'); er.textContent = '';
    const q = document.querySelector('.pb_q[data-p="' + b.dataset.p + '"][data-n="' + n + '"]').value;
    if (!subito && (!q || new Date(q) < new Date())) { er.textContent = 'scegli una data futura'; return; }
    if (!confirm(subito ? 'Pubblicare ADESSO su Instagram? Di solito esce in un minuto, al massimo in 10.' : 'Programmare su Instagram per ' + new Date(q).toLocaleString('it-IT', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) + '?')) return;
    b.disabled = true;
    try { const r = await chiama('/api/post/' + b.dataset.p + '/pubblica', { method: 'POST', body: { n: [n], subito, quando: { [n]: subito ? null : new Date(q).toISOString() }, di_nuovo: !!b.dataset.r } }); const ko = (r.fatti || []).filter((f) => f.errore); if (ko.length) { er.textContent = ko[0].errore; b.disabled = false; } else rotta(); }
    catch (x) { er.textContent = x.message; b.disabled = false; }
  };
  const pubblicaReel = async (b, subito) => {
    const er = b.closest('.pubbl').querySelector('.pb_er'); er.textContent = '';
    const q = document.querySelector('.pb_q[data-id="' + b.dataset.id + '"]').value;
    if (!subito && (!q || new Date(q) < new Date())) { er.textContent = 'scegli una data futura'; return; }
    if (!confirm(subito ? 'Pubblicare ADESSO il reel su Instagram? I reel richiedono qualche minuto di elaborazione.' : 'Programmare il reel su Instagram per ' + new Date(q).toLocaleString('it-IT', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) + '?')) return;
    b.disabled = true;
    try { await chiama('/api/lavori/' + b.dataset.id + '/pubblica', { method: 'POST', body: { subito, quando: subito ? null : new Date(q).toISOString(), di_nuovo: !!b.dataset.r } }); rotta(); } catch (x) { er.textContent = x.message; b.disabled = false; }
  };
  // SELEZIONE: più contenuti insieme → riprogramma, annulla la programmazione o elimina
  const dati = (c) => ({ tipo: c.dataset.tipo, id: c.dataset.id, p: c.dataset.p, n: Number(c.dataset.n), prog: !!c.dataset.prog, r: !!c.dataset.r, esce: !!c.dataset.esce, noig: !!c.dataset.noig });
  const togli = (d) => d.tipo === 'post' ? chiama('/api/post/' + d.p + '/annulla', { method: 'POST', body: { n: [d.n] } }).then((r) => { const ko = (r.fatti || []).find((f) => f.errore); if (ko) throw new Error(ko.errore); }) : chiama('/api/lavori/' + d.id + '/annulla', { method: 'POST', body: {} });
  const programma = async (d, iso) => { if (d.prog) await togli(d); // prima via la vecchia data, così non esce due volte
    if (d.tipo === 'post') { const r = await chiama('/api/post/' + d.p + '/pubblica', { method: 'POST', body: { n: [d.n], subito: false, quando: { [d.n]: iso }, di_nuovo: d.r } }); const ko = (r.fatti || []).find((f) => f.errore); if (ko) throw new Error(ko.errore); }
    else await chiama('/api/lavori/' + d.id + '/pubblica', { method: 'POST', body: { subito: false, quando: iso, di_nuovo: d.r } }); };
  const elimina = async (d) => { if (d.prog) await togli(d);
    if (d.tipo === 'post') await chiama('/api/post/' + d.p + '/finale', { method: 'POST', body: { n: d.n, azione: 'scarta' } }); else await chiama('/api/lavori/' + d.id, { method: 'DELETE' }); };
  const scelti = () => [...document.querySelectorAll('.pr_sel:checked')].map(dati);
  const contaSel = () => { const S = scelti(), n = S.length; if (!$('#pr_bar')) return; $('#pr_n').textContent = n + (n === 1 ? ' selezionato' : ' selezionati'); $('#pr_prog').disabled = !n; $('#pr_canc').disabled = !n; $('#pr_ann').disabled = !S.some((d) => d.prog); };
  const inBlocco = async (b, S, fn, verbo) => { const t = b.textContent; b.disabled = true; let k = 0; const ko = [];
    for (const d of S) { b.textContent = verbo + ' ' + (++k) + ' di ' + S.length + '…'; try { await fn(d, k - 1); } catch (x) { ko.push(x.message); } }
    b.textContent = t; if (ko.length) alert(ko.length + ' non riusciti: ' + [...new Set(ko)].join('; ')); rotta(); };
  document.querySelectorAll('.pr_sel').forEach((c) => c.onchange = contaSel);
  if ($('#pr_bar')) {
    const d0 = new Date(); d0.setDate(d0.getDate() + 1); d0.setHours(19, 0, 0, 0); $('#pr_q').value = new Date(d0.getTime() - d0.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
    $('#pr_tutti').onclick = () => { const V = [...document.querySelectorAll('.pr_sel')].filter((c) => c.offsetParent !== null), tutti = V.every((c) => c.checked); V.forEach((c) => { c.checked = !tutti; }); contaSel(); };
    $('#pr_prog').onclick = () => { const S = scelti().filter((d) => !d.esce), q = $('#pr_q').value, senza = S.filter((d) => d.noig).length, gia = S.filter((d) => d.r && !d.prog).length;
      if (!S.length) return; if (!q || new Date(q) < new Date()) return alert('Scegli una data futura.');
      const quando = (i) => { const x = new Date(q); x.setDate(x.getDate() + i); return x; }, fmt = (x) => x.toLocaleString('it-IT', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
      if (!confirm('Programmo ' + (S.length === 1 ? 'il contenuto' : S.length + ' contenuti') + ' su Instagram' + (S.length === 1 ? ' per ' + fmt(quando(0)) : ': il primo ' + fmt(quando(0)) + ', l’ultimo ' + fmt(quando(S.length - 1)) + ', uno al giorno') + '.' + (gia ? ' ' + gia + ' sono già usciti: verranno pubblicati di nuovo.' : '') + (senza ? ' ' + senza + ' non hanno Instagram collegato e daranno errore.' : '') + ' Confermi?')) return;
      inBlocco($('#pr_prog'), S, (d, i) => programma(d, quando(i).toISOString()), 'Programmo'); };
    // CHIARA: ogni contenuto non ancora programmato esce alla data che lei gli ha assegnato (quella già scritta nel suo campo data)
    $('#pr_chiara').onclick = () => { const tutti = scelti().length ? [...document.querySelectorAll('.pr_sel:checked')] : [...document.querySelectorAll('.pr_sel')].filter((c) => c.offsetParent !== null);
      const S = tutti.map((c) => { const d = dati(c), campo = d.tipo === 'post' ? document.querySelector('.pb_q[data-p="' + d.p + '"][data-n="' + d.n + '"]') : document.querySelector('.pb_q[data-id="' + d.id + '"]'); return { ...d, q: campo && campo.dataset.prop && new Date(campo.dataset.prop) > new Date() ? campo.dataset.prop : null }; }).filter((d) => d.q && !d.prog && !d.r && !d.noig && !d.esce);
      if (!S.length) return alert('Nessun contenuto con una data proposta da Chiara ancora da programmare.');
      const fmt = (x) => new Date(x).toLocaleString('it-IT', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }), ord = [...S].sort((a, b) => new Date(a.q) - new Date(b.q));
      if (!confirm('Programmo ' + (S.length === 1 ? 'il contenuto' : S.length + ' contenuti') + ' su Instagram alle date scelte da Chiara: dal ' + fmt(ord[0].q) + ' al ' + fmt(ord[ord.length - 1].q) + '. Le storie collegate partono con loro. Confermi?')) return;
      inBlocco($('#pr_chiara'), S, (d) => programma(d, new Date(d.q).toISOString()), 'Programmo'); };
    $('#pr_ann').onclick = () => { const S = scelti().filter((d) => d.prog); if (!S.length) return; if (!confirm('Annullo ' + (S.length === 1 ? 'la programmazione' : 'le ' + S.length + ' programmazioni') + '? I contenuti restano qui, pronti da riprogrammare.')) return; inBlocco($('#pr_ann'), S, togli, 'Annullo'); };
    $('#pr_canc').onclick = () => { const S = scelti(); if (!S.length) return; if (!confirm('Elimino ' + (S.length === 1 ? 'questo contenuto' : S.length + ' contenuti') + ' dall’app? Non si può annullare. Le programmazioni vengono tolte; quello che è già su Instagram resta su Instagram.')) return; inBlocco($('#pr_canc'), S, elimina, 'Elimino'); };
    contaSel();
  }
  document.querySelectorAll('.pr_del').forEach((b) => b.onclick = async (ev) => { ev.preventDefault(); const c = b.closest('.card').querySelector('.pr_sel'); if (!c) return;
    if (!confirm('Elimino questo contenuto dall’app? Non si può annullare. Se è già su Instagram, lì resta.')) return; try { await elimina(dati(c)); rotta(); } catch (x) { alert(x.message); } });
  // ANNULLA: toglie dalla coda quello che è programmato e non ancora uscito. Il contenuto resta qui tra gli approvati
  const annulla = (b) => b.dataset.p ? chiama('/api/post/' + b.dataset.p + '/annulla', { method: 'POST', body: { n: [Number(b.dataset.n)] } }).then((r) => { const ko = (r.fatti || []).find((f) => f.errore); if (ko) throw new Error(ko.errore); }) : chiama('/api/lavori/' + b.dataset.id + '/annulla', { method: 'POST', body: {} });
  const AN = [...document.querySelectorAll('.an_prog')];
  AN.forEach((b) => b.onclick = async () => { if (!confirm('Annullo questa programmazione? Il contenuto resta tra gli approvati e puoi riprogrammarlo.')) return; b.disabled = true; try { await annulla(b); rotta(); } catch (x) { b.disabled = false; alert(x.message); } });
  if (AN.length) { const t = $('#an_tutte'); t.hidden = false; t.textContent = '✖ Annulla tutte le programmazioni (' + AN.length + ')';
    t.onclick = async () => { if (!confirm('Annullo ' + (AN.length === 1 ? 'l’unica programmazione' : 'tutte le ' + AN.length + ' programmazioni') + ' su Instagram? Niente uscirà da solo. I contenuti restano tra gli approvati.')) return;
      t.disabled = true; let k = 0, err = 0; for (const b of AN) { t.textContent = 'Annullo ' + (++k) + ' di ' + AN.length + '…'; try { await annulla(b); } catch (_) { err++; } }
      if (err) alert(err + ' non annullate: forse stanno già uscendo. Controlla la lista.'); rotta(); }; }
  document.querySelectorAll('.pr_ora').forEach((b) => b.onclick = () => pubblicaReel(b, true));
  document.querySelectorAll('.pr_prog').forEach((b) => b.onclick = () => pubblicaReel(b, false));
  document.querySelectorAll('.pb_ora').forEach((b) => b.onclick = () => pubblica(b, true));
  document.querySelectorAll('.pb_prog').forEach((b) => b.onclick = () => pubblica(b, false));
  document.querySelectorAll('.copia').forEach((b) => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.t); b.textContent = '✅ Copiato'; } catch (x) { b.textContent = 'Non riesco a copiare'; } });
}

// GUARDARE I CONTENUTI FINITI: il carosello si sfoglia col dito (destra/sinistra) come su Instagram; un tocco lo apre a tutto schermo
function giroHTML(srcs) {
  if (!srcs.length) return '<span class="mut">slide in preparazione…</span>';
  return '<div class="giro"><div class="giro-p">' + srcs.map((s) => '<img loading="lazy" src="' + s + '" alt="">').join('') + '</div>' + (srcs.length > 1 ? '<span class="giro-n">1/' + srcs.length + '</span>' : '') + '</div>' +
    (srcs.length > 1 ? '<div class="giro-d">' + srcs.map((_, k) => '<i' + (k ? '' : ' class="on"') + '></i>').join('') + '</div>' : '');
}
function giroSegna(p) {
  const n = p.children.length, k = Math.min(n - 1, Math.max(0, Math.round(p.scrollLeft / Math.max(1, p.clientWidth))));
  const box = p.closest('.giro') || p.closest('#vedi'); if (!box) return;
  const c = box.querySelector('.giro-n'); if (c) c.textContent = (k + 1) + '/' + n;
  const d = box.nextElementSibling; if (d && d.classList.contains('giro-d')) [...d.children].forEach((x, j) => x.classList.toggle('on', j === k));
  return k;
}
function apriVisore(srcs, da) {
  chiudiVisore();
  const v = document.createElement('div'); v.id = 'vedi';
  v.innerHTML = '<div class="vd-su"><span class="giro-n" style="position:static;background:none;font-size:14px;flex:1">' + (da + 1) + '/' + srcs.length + '</span><button id="vd_x" aria-label="Chiudi">✕ Chiudi</button></div><div class="giro-p">' + srcs.map((s) => '<img src="' + s + '" alt="">').join('') + '</div>' +
    (srcs.length > 1 ? '<button class="vd-fr" data-d="-1" style="left:8px" aria-label="Precedente">‹</button><button class="vd-fr" data-d="1" style="right:8px" aria-label="Successiva">›</button>' : '');
  document.body.appendChild(v); document.body.style.overflow = 'hidden';
  const p = v.querySelector('.giro-p'); p.scrollLeft = da * p.clientWidth;
  v.querySelector('#vd_x').onclick = chiudiVisore;
  v.querySelectorAll('.vd-fr').forEach((b) => b.onclick = () => p.scrollBy({ left: Number(b.dataset.d) * p.clientWidth, behavior: 'smooth' }));
}
function chiudiVisore() { const v = document.getElementById('vedi'); if (v) { v.remove(); document.body.style.overflow = ''; } }
document.addEventListener('scroll', (ev) => { if (ev.target && ev.target.classList && ev.target.classList.contains('giro-p')) giroSegna(ev.target); }, true);
document.addEventListener('click', (ev) => {
  if (ev.target.closest && ev.target.closest('#vedi')) return;
  const img = ev.target.closest && ev.target.closest('.giro-p img, .sl-fila img'); if (!img) return;
  ev.preventDefault();
  const tutte = [...img.closest('.giro-p, .sl-fila').querySelectorAll('img')];
  apriVisore(tutte.map((x) => x.src), tutte.indexOf(img));
});
document.addEventListener('keydown', (ev) => { const v = document.getElementById('vedi'); if (!v) return; const p = v.querySelector('.giro-p');
  if (ev.key === 'Escape') chiudiVisore(); else if (ev.key === 'ArrowRight') p.scrollBy({ left: p.clientWidth, behavior: 'smooth' }); else if (ev.key === 'ArrowLeft') p.scrollBy({ left: -p.clientWidth, behavior: 'smooth' }); });
window.addEventListener('hashchange', chiudiVisore);

async function approvazioni() {
  if (!AGENTI.capo) { const R = await chiama('/api/azienda'); Object.assign(AGENTI, R.squadra); }
  const nulla = () => [];
  const [L, Av, Po, Re, Pi, Ri, Doc] = await Promise.all([chiama('/api/contenuti'), chiama('/api/avatar').catch(nulla), chiama('/api/post').catch(nulla), chiama('/api/lavori').catch(nulla),
    chiama('/api/piani').catch(nulla), chiama('/api/riunioni').catch(nulla), chiama('/api/approvazioni/documenti').catch(nulla)]);
  const reel = Re.filter((l) => l.stato === 'pronto' && !l.approvato && l.mstato !== 'senza_girato'); // senza girato non c'è un reel da guardare
  const [avD, piD, poD, riD] = await Promise.all([
    Promise.all(Av.filter((x) => x.stato === 'da_approvare').map((x) => chiama('/api/avatar/' + x.id).catch(() => null))),
    Promise.all(Pi.filter((x) => x.stato === 'pronto' && !x.approvato).map((x) => chiama('/api/piani/' + x.id).catch(() => null))),
    Promise.all(Po.filter((x) => ['da_approvare', 'attende_canva'].includes(x.stato) || (['da_vedere', 'fatto'].includes(x.stato) && x.da_finale > 0)).map((x) => chiama('/api/post/' + x.id).catch(() => null))),
    Promise.all(Ri.filter((x) => x.stato === 'proposte').map((x) => chiama('/api/riunioni/' + x.id).catch(() => null))),
  ]);
  poD.filter(Boolean).forEach((P) => { POST_AP[P.id] = P; });
  const sez = (ic, t, n, corpo, cat) => n ? '<div class="apsez" data-cat="' + cat + '"><h2 class="ap-h">' + ic + ' ' + t + ' <span class="pill">' + n + '</span></h2>' + corpo + '</div>' : '';
  // 1. reel
  const bReel = reel.map((l) => '<div class="card ap" id="apr' + l.id + '"><div class="riga" style="align-items:flex-start;gap:14px">' +
    '<video src="/api/lavori/' + l.id + '/reel.mp4" controls playsinline preload="none" poster="' + (l.copertina ? '/api/lavori/' + l.id + '/copertina.jpg' : '') + '" style="width:170px;aspect-ratio:9/16;border-radius:12px;background:#000;flex:0 0 170px"></video>' +
    '<div style="flex:1;min-width:0"><b>#' + l.id + ' · ' + e(l.titolo || l.prompt.slice(0, 90)) + '</b><div class="mut" style="margin:4px 0 10px">' + (l.avatar ? '🎭 profilo · ' : '') + 'pronto ' + fa(l.aggiornato) + ' · <a href="#/lavoro/' + l.id + '">dettagli</a></div>' +
    (l.nota_chiara ? '<div class="nota-chiara">📣 <b>Chiara' + (l.voto_chiara ? ' · ' + l.voto_chiara + '/10' : '') + ':</b> ' + e(l.nota_chiara) + '</div>' : '') +
    '<div class="riga" style="gap:6px;flex-wrap:wrap"><button class="ap_reel" data-id="' + l.id + '" style="width:auto">✅ Approva</button><a class="btn sec" href="/api/lavori/' + l.id + '/reel.mp4?scarica=1">⬇︎ Scarica</a>' + btnDel('/api/lavori/' + l.id, 'il reel #' + l.id) + '</div>' +
    '<textarea class="ap_rim" data-id="' + l.id + '" placeholder="Cosa cambio? (es. musica più lenta, togli la clip del forno, finale più lungo…)" style="margin-top:10px;min-height:60px"></textarea>' +
    '<button class="sec ap_rimb" data-id="' + l.id + '" style="width:auto;margin-top:6px">✏️ Rimonta con queste modifiche</button></div></div></div>').join('');
  // 2. copioni del profilo
  const bAv = avD.filter(Boolean).map((A) => A.copioni.filter((c) => c.stato === 'da_approvare').length ? '<div class="card ap"><b>🎭 ' + e(A.argomento) + '</b><div class="mut" style="margin-bottom:8px">copioni per il tuo profilo · <a href="#/profilo/' + A.id + '">apri</a></div>' +
    A.copioni.filter((c) => c.stato === 'da_approvare').map((c) => '<div class="ap-voce"><label style="display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" class="av_ap" data-a="' + A.id + '" data-n="' + c.n + '" checked style="width:auto">' + e(c.titolo || 'Copione ' + c.n) + '</label>' +
      '<textarea class="av_tx" data-a="' + A.id + '" data-n="' + c.n + '" style="min-height:120px">' + e(c.testo || '') + '</textarea>' +
      '<div class="riga" style="gap:8px;margin-top:6px"><input class="av_nota" data-a="' + A.id + '" data-n="' + c.n + '" placeholder="Dì a Nora cosa cambiare: es. aggiungi i costi, togli la parte sul tempo" style="flex:1"><button class="sec av_nora" data-a="' + A.id + '" data-n="' + c.n + '" style="width:auto">✍️ Nora, riscrivilo</button></div></div>').join('') +
    '<label>Clip tue da aggiungere, cartella pCloud (facoltativo)</label><input class="av_pc" data-a="' + A.id + '" placeholder="https://e.pcloud.link/publink/show?code=…">' +
    '<div class="riga" style="gap:6px;margin-top:8px"><button class="av_go" data-a="' + A.id + '" style="width:auto">✅ Approva i selezionati e genera</button>' + btnDel('/api/avatar/' + A.id, '“' + A.argomento + '”') + '</div></div>' : '').join('');
  // 3. copioni dei clienti
  const bPi = piD.filter(Boolean).map((P) => '<div class="card ap"><b>📝 ' + e((P.strategia || {}).titolo_piano || P.cliente) + '</b><div class="mut" style="margin-bottom:8px">' + e(P.cliente) + ' · ' + P.reel.length + ' copioni · <a href="#/copioni/' + P.id + '">apri e modifica</a></div>' +
    P.reel.slice(0, 30).map((r) => '<details class="ap-voce"><summary><b>' + r.numero + '.</b> ' + e((r.copione || r).titolo || r.argomento || '') + '</summary><div style="white-space:pre-wrap;font-size:14px;margin-top:6px">' + e(JSON.stringify(r.copione || r, null, 1).replace(/[{}"\[\]]/g, '').slice(0, 1500)) + '</div></details>').join('') +
    '<div class="riga" style="gap:6px;margin-top:8px"><button class="ap_piano" data-id="' + P.id + '" style="width:auto">✅ Approva i copioni</button>' + btnDel('/api/piani/' + P.id, 'i copioni di ' + P.cliente) + '</div></div>').join('');
  // 4. caroselli
  const tipoPo = (P) => P.tipo === 'post' ? 'post' : P.tipo === 'misto' ? 'post caroselli' : 'caroselli';
  const bPo = poD.filter(Boolean).map((P) => '<div class="apsez" data-cat="' + tipoPo(P) + '">' + ((P) => { const Ct = P.contenuti || {}; const da = P.stato === 'da_approvare';
    if (!da) { // slide impaginate: si guardano qui, si pubblicano dalla pagina del lavoro
      const per = {}; (P.slide_file || []).forEach((k) => { const m = k.match(/\\/(\\d+)-(\\d+)\\.png$/); if (m) (per[m[1]] ||= []).push([Number(m[2]), k]); });
      // slide impaginate: Johnny le GUARDA e decide post per post (approva, chiede modifiche, scarta)
      const daVedere = (Ct.post || []).filter((y) => y.stato === 'approvato' && !y.finale);
      if (!daVedere.length) return '';
      return '<div class="card ap"><b>🎨 ' + e(P.cliente || '') + '</b><div class="mut" style="margin-bottom:8px">guardali e approva quelli che vanno bene · <a href="#/post/' + P.id + '">apri il lavoro</a></div>' +
        (/^CAMPIONE DI STILE/.test(P.brief || '') ? '<div class="card" style="margin:0 0 10px;background:#0e9f9a14"><b>🧪 Questo è il campione</b><div class="mut">Sono i primi 3 contenuti di una serie più lunga. Approva quelli giusti, scarta o fai rifare gli altri scrivendo cosa cambiare: quando li hai decisi tutti, il resto della serie parte da solo con questo stile e con le tue correzioni. Quelli che scarti vengono rifatti con idee nuove. Se li scarti tutti e tre, l’agenzia rifà la ricerca, sceglie un altro stile e ti porta un nuovo campione: non devi rilanciare niente.</div></div>' : '') +
        daVedere.map((x) => { const tutte = per[x.n] || [], ks = tutte.filter((z) => z[0] < 100), stz = tutte.filter((z) => z[0] >= 100).sort((a, b) => a[0] - b[0]); return '<div class="ap-voce"><b>' + x.n + '. ' + e(x.titolo || '') + '</b> <span class="mut">' + (ks.length > 1 ? 'carosello · ' + ks.length + ' slide: scorri col dito' : 'post') + '</span>' +
          giroHTML(ks.sort((a, b) => a[0] - b[0]).map(([, k]) => '/api/post/' + P.id + '/slide/' + k.split('/')[1])) +
          (stz.length ? '<div class="mut" style="margin-top:8px">Storie che lo accompagnano il giorno d’uscita (' + stz.length + '): escono da sole attorno all’ora del post</div><div class="sl-fila">' + stz.map(([, k]) => '<a href="/api/post/' + P.id + '/slide/' + k.split('/')[1] + '" target="_blank"><img loading="lazy" src="/api/post/' + P.id + '/slide/' + k.split('/')[1] + '" style="aspect-ratio:9/16"></a>').join('') + '</div>' : '') +
          '<label style="margin-top:8px">Didascalia (modificabile)</label><textarea class="po_capf" data-p="' + P.id + '" data-n="' + x.n + '" style="min-height:90px;max-width:440px">' + e(x.caption || '') + '</textarea>' +
          '<input class="po_hashf" data-p="' + P.id + '" data-n="' + x.n + '" value="' + e((x.hashtag || []).map((h) => '#' + String(h).replace(/^#/, '')).join(' ')) + '" placeholder="#hashtag" style="max-width:440px;margin-top:4px">' +
          '<button class="sec po_fin" data-p="' + P.id + '" data-n="' + x.n + '" data-a="testo" style="width:auto;margin-top:4px">💾 Salva il testo</button>' +
          '<div class="riga" style="gap:6px;flex-wrap:wrap;margin-top:6px"><button class="po_fin" data-p="' + P.id + '" data-n="' + x.n + '" data-a="approva" style="width:auto">✅ Approva</button><button class="rosso po_fin" data-p="' + P.id + '" data-n="' + x.n + '" data-a="scarta" style="width:auto">🗑 Scarta</button><button class="sec po_man" data-p="' + P.id + '" data-n="' + x.n + '" style="width:auto">🎛 Modifica a mano</button></div><div class="po_ed" id="po_ed_' + P.id + '_' + x.n + '"></div>' +
          '<div class="riga" style="gap:8px;margin-top:6px"><input class="po_nota" data-p="' + P.id + '" data-n="' + x.n + '" placeholder="Cosa cambio? es. titolo più corto, togli la slide 3, colori più caldi" style="flex:1"><button class="sec po_fin" data-p="' + P.id + '" data-n="' + x.n + '" data-a="rifai" style="width:auto">✏️ Rifallo</button></div></div>'; }).join('') +
        '<div class="riga" style="gap:6px;margin-top:8px"><button class="sec po_rifai" data-p="' + P.id + '" style="width:auto">Rifai l’impaginazione</button>' + btnDel('/api/post/' + P.id, 'i caroselli di ' + (P.cliente || '')) + '</div></div>'; }
    return '<div class="card ap"><b>🗂️ Caroselli ' + e(P.cliente || '') + '</b><div class="mut" style="margin-bottom:8px"><a href="#/post/' + P.id + '">apri per modificare le slide</a></div>' +
      (Ct.post || []).filter((x) => x.stato === 'da_approvare' || !x.stato).map((x) => '<div class="ap-voce"><label style="display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" class="po_ap" data-p="' + P.id + '" data-n="' + x.n + '" checked style="width:auto">' + x.n + '. ' + e(x.titolo || '') + '</label>' +
        (x.nota_chiara?.nota ? '<div class="nota-chiara">📣 <b>Chiara' + (x.nota_chiara.voto ? ' · ' + x.nota_chiara.voto + '/10' : '') + ':</b> ' + e(x.nota_chiara.nota) + '</div>' : '') +
        '<ol style="padding-left:18px;margin:6px 0">' + (x.slide || []).map((sl) => '<li><b>' + e(sl.titolo || '') + '</b>' + (sl.testo ? ' — ' + e(sl.testo) : '') + '</li>').join('') + '</ol>' +
        '<textarea class="po_cap" data-p="' + P.id + '" data-n="' + x.n + '" style="min-height:70px">' + e(x.caption || '') + '</textarea></div>').join('') +
      '<div class="riga" style="gap:6px;margin-top:8px"><button class="po_go" data-p="' + P.id + '" style="width:auto">✅ Approva i selezionati</button>' + btnDel('/api/post/' + P.id, 'i caroselli di ' + (P.cliente || '')) + '</div></div>'; })(P) + '</div>').join('');
  // 5. proposte delle riunioni
  const bRi = riD.filter(Boolean).map((R) => '<div class="card ap"><b>🤝 ' + e(R.titolo || R.richiesta || 'Riunione') + '</b><div class="mut" style="margin-bottom:8px">' + e(R.cliente || '') + '</div>' +
    (R.proposte || []).map((pr, k) => '<div class="ap-voce' + (k === R.consigliata ? ' consigliata' : '') + '"><b>' + (k === R.consigliata ? '⭐ ' : '') + e(pr.titolo) + '</b><div style="font-size:14px;margin:4px 0">' + e(pr.sintesi || '') + '</div>' +
      '<div class="mut">' + e(pr.tempi || '') + (pr.costo ? ' · ' + e(pr.costo) : '') + '</div><textarea class="ri_mod" data-r="' + R.id + '" data-i="' + k + '" placeholder="Vuoi cambiare qualcosa prima di approvarla? Scrivilo qui (es. più ironica, niente prezzi, il terzo reel sul dietro le quinte)" style="margin-top:6px;min-height:50px"></textarea><button class="ri_go" data-r="' + R.id + '" data-i="' + k + '" style="width:auto;margin-top:6px">✅ Approva questa e produci</button></div>').join('') + '<div style="margin-top:8px">' + btnDel('/api/riunioni/' + R.id, 'la riunione “' + (R.titolo || R.richiesta || '') + '”') + '</div></div>').join('');
  // 6. documenti degli agenti
  const bDoc = Doc.map((d) => '<details class="card ap"><summary><b>📄 ' + e(d.titolo || 'Documento') + '</b> <span class="mut">' + e((AGENTI[d.agente] || {}).n || d.agente) + (d.cliente ? ' · ' + e(d.cliente) : '') + ' · ' + fa(d.aggiornato) + '</span></summary>' +
    (d.sintesi ? '<p>' + e(d.sintesi) + '</p>' : '') + (d.documento ? '<div class="md" style="max-height:420px;overflow:auto">' + md(d.documento) + '</div>' : '') +
    '<div class="riga" style="gap:6px;margin-top:8px"><button class="doc_ok" data-id="' + d.id + '" style="width:auto">👍 Letto, va bene</button><a class="btn sec" href="#/incarico/' + d.id + '">Apri e chiedi modifiche</a>' + btnDel('/api/incarichi/' + d.id, 'il documento “' + (d.titolo || '') + '”') + '</div></details>').join('');
  // 7. post del calendario (contenuti)
  const gruppi = [['da_pubblicare', '⏰ Da pubblicare adesso'], ['da_approvare', '✅ Post da approvare']];
  const bCont = gruppi.map(([st, t]) => { const g = L.filter((c) => c.stato === st); return g.length ? '<div class="apsez" data-cat="post"><h2 class="ap-h">' + t + ' <span class="pill">' + g.length + '</span></h2>' + g.map((c) => vistaContenuto(c, true)).join('') + '</div>' : ''; }).join('');
  const totale = reel.length + bAv.split('class="ap-voce"').length - 1 + piD.filter(Boolean).length + poD.filter(Boolean).length + riD.filter(Boolean).length + Doc.length + L.filter((c) => ['da_approvare', 'da_pubblicare'].includes(c.stato)).length;
  const prog = L.filter((c) => ['programmato', 'approvato'].includes(c.stato));
  $('#app').innerHTML = '<div class="riga"><h1 style="flex:1">Approvazioni' + (totale ? ' <span class="pill" style="background:var(--warn);color:#fff">' + totale + '</span>' : '') + '</h1>' + (totale ? '<button id="ap_okall" style="width:auto;margin-right:6px">✅ Approva tutto</button><button class="rosso" id="ap_delall" style="width:auto;margin-right:6px">🗑 Elimina tutti</button>' : '') + '<button class="sec" id="notif" style="width:auto">🔔 Notifiche su questo telefono</button></div>' +
    '<div class="riga filtri" id="ap_f" style="flex-wrap:wrap;gap:6px;margin:6px 0 4px">' + [['tutto', 'Tutto'], ['video', '🎬 Video'], ['post', '📱 Post'], ['caroselli', '🗂️ Caroselli'], ['copioni', '✍️ Copioni'], ['altro', '🤝 Proposte e documenti']].map(([k, t]) => '<button class="chip' + (k === (sessionStorage.apf || 'tutto') ? ' att' : '') + '" data-f="' + k + '">' + t + '</button>').join('') +
      '</div><div id="ap_vuoto" class="vuoto" hidden>Niente in questa categoria.</div>' +
    (totale ? '' : '<div class="vuoto">Niente da approvare: quando qualcosa è pronto ti arriva la notifica sul telefono.</div>') +
    sez('🎬', 'Reel da guardare', reel.length, bReel, 'video') + sez('✍️', 'Copioni del tuo profilo', avD.filter(Boolean).length, bAv, 'copioni') + sez('📝', 'Copioni per i clienti', piD.filter(Boolean).length, bPi, 'copioni') +
    (bPo ? '<h2 class="ap-h apsez" data-cat="post caroselli">🗂️ Post e caroselli</h2>' + bPo : '') + bCont + sez('🤝', 'Proposte delle riunioni da scegliere', riD.filter(Boolean).length, bRi, 'altro') + sez('📄', 'Documenti degli agenti da leggere', Doc.length, bDoc, 'altro') +
    (prog.length ? '<div class="apsez" data-cat="post"><h2 class="ap-h">🗓️ In calendario <span class="pill">' + prog.length + '</span></h2><div class="card"><div class="riga" style="gap:10px;flex-wrap:wrap"><span class="mut" style="flex:1;min-width:200px">Testi che hai approvato, in attesa della loro data. Non escono da soli su Instagram: alla data ti arriva solo il promemoria.</span><button class="rosso" id="cn_svuota" style="width:auto">🗑 Cancella tutto il calendario (' + prog.length + ')</button></div></div>' + prog.slice(0, 15).map((c) => vistaContenuto(c, 'prog')).join('') + (prog.length > 15 ? '<p class="mut">…e altri ' + (prog.length - 15) + ' più avanti nel calendario.</p>' : '') + '</div>' : '');
  agganciaContenuti(L, rotta);
  document.querySelectorAll('.cn_del').forEach((b) => b.onclick = async () => { if (!confirm('Cancello questo contenuto dal calendario? Non si può annullare.')) return; b.disabled = true; try { await chiama('/api/contenuti/' + b.dataset.id, { method: 'DELETE' }); rotta(); } catch (x) { b.disabled = false; alert(x.message); } });
  if ($('#cn_svuota')) $('#cn_svuota').onclick = async () => { const b = $('#cn_svuota'); if (!confirm('Cancello TUTTI i ' + prog.length + ' contenuti in calendario (approvati e non ancora pubblicati)? Non si può annullare. I contenuti già pubblicati restano.')) return;
    b.disabled = true; b.textContent = 'Cancello…'; try { await chiama('/api/contenuti/programmati', { method: 'DELETE' }); rotta(); } catch (x) { b.disabled = false; alert(x.message); } };
  // gli elementi da eliminare visibili col filtro scelto (una sola volta ciascuno: un lavoro di caroselli ha un solo pulsante che conta)
  const visibili = () => [...new Set([...document.querySelectorAll('.apsez .ap_del')].filter((b) => [...document.querySelectorAll('.apsez')].every((x) => !x.contains(b) || x.style.display !== 'none')).map((b) => b.dataset.url))];
  const filtra = (f) => { try { sessionStorage.apf = f; } catch (_) {} let n = 0;
    document.querySelectorAll('#ap_f [data-f]').forEach((b) => b.classList.toggle('att', b.dataset.f === f));
    document.querySelectorAll('.apsez').forEach((x) => { const ok = f === 'tutto' || x.dataset.cat.split(' ').includes(f); x.style.display = ok ? '' : 'none'; if (ok && !x.matches('h2')) n++; });
    if ($('#ap_vuoto')) $('#ap_vuoto').hidden = !totale || n > 0;
    const vis = visibili(); if ($('#ap_delall')) { $('#ap_delall').hidden = !vis.length; $('#ap_delall').textContent = '🗑 Elimina tutti' + (f === 'tutto' ? '' : ' questi') + ' (' + vis.length + ')'; } };
  document.querySelectorAll('#ap_f [data-f]').forEach((b) => b.onclick = () => filtra(b.dataset.f));
  filtra((() => { try { return sessionStorage.apf || 'tutto'; } catch (_) { return 'tutto'; } })());
  const azione = async (b, fn) => { b.disabled = true; const t = b.textContent; b.textContent = '…'; try { await fn(); rotta(); } catch (x) { alert(x.message); b.disabled = false; b.textContent = t; } };
  if ($('#notif')) $('#notif').onclick = attivaNotifiche;
  document.querySelectorAll('.ap_del').forEach((b) => b.onclick = () => { if (!confirm('Elimino ' + (b.dataset.nome || 'questo elemento') + '? Non si può annullare.')) return; azione(b, () => chiama(b.dataset.url, { method: 'DELETE' })); });
  // APPROVA TUTTO: tutto quello che vedi (reel, slide e testi di post e caroselli, post del calendario, piani, documenti, copioni avatar).
  // I copioni avatar chiedono una conferma a parte: approvarli fa partire video a pagamento. Fuori solo le proposte: lì si sceglie, non si approva.
  if ($('#ap_okall')) $('#ap_okall').onclick = async () => {
    const b = $('#ap_okall'), vede = (x) => [...document.querySelectorAll('.apsez')].every((z) => !z.contains(x) || z.style.display !== 'none');
    const F = [];
    document.querySelectorAll('.ap_reel').forEach((x) => { if (vede(x)) F.push(() => chiama('/api/lavori/' + x.dataset.id + '/approva', { method: 'POST', body: {} })); });
    document.querySelectorAll('.po_fin[data-a="approva"]').forEach((x) => { if (vede(x)) F.push(() => chiama('/api/post/' + x.dataset.p + '/finale', { method: 'POST', body: { n: Number(x.dataset.n), azione: 'approva' } })); });
    document.querySelectorAll('.po_go').forEach((x) => { if (!vede(x)) return; const pid = x.dataset.p, n = [...document.querySelectorAll('.po_ap[data-p="' + pid + '"]')].map((y) => Number(y.dataset.n)), modifiche = {};
      document.querySelectorAll('.po_cap[data-p="' + pid + '"]').forEach((y) => { modifiche[y.dataset.n] = { caption: y.value }; }); if (n.length) F.push(() => chiama('/api/post/' + pid + '/approva', { method: 'POST', body: { n, modifiche } })); });
    document.querySelectorAll('.ap_piano').forEach((x) => { if (vede(x)) F.push(() => chiama('/api/piani/' + x.dataset.id + '/approva', { method: 'POST', body: {} })); });
    document.querySelectorAll('.doc_ok').forEach((x) => { if (vede(x)) F.push(() => chiama('/api/incarichi/' + x.dataset.id + '/visto', { method: 'POST', body: {} })); });
    document.querySelectorAll('.apsez [data-ok]').forEach((x) => { if (vede(x)) F.push(() => chiama('/api/contenuti/' + x.dataset.ok, { method: 'POST', body: { azione: 'approva' } })); });
    // copioni avatar: entrano anche loro, ma con una conferma a parte perché fanno partire video HeyGen a pagamento
    const AV = []; let nAv = 0;
    document.querySelectorAll('.av_go').forEach((x) => { if (!vede(x)) return; const a = x.dataset.a, n = [...document.querySelectorAll('.av_ap[data-a="' + a + '"]:checked')].map((y) => Number(y.dataset.n)), modifiche = {};
      document.querySelectorAll('.av_tx[data-a="' + a + '"]').forEach((y) => { modifiche[y.dataset.n] = y.value; }); if (!n.length) return; nAv += n.length;
      AV.push(() => chiama('/api/avatar/' + a + '/approva', { method: 'POST', body: { n, modifiche, cartella: (document.querySelector('.av_pc[data-a="' + a + '"]') || {}).value || '' } })); });
    const fuori = [...document.querySelectorAll('.ri_go')].filter(vede).length ? 1 : 0;
    if (!F.length && !AV.length) return alert(fuori ? 'Qui ci sono solo proposte da scegliere: quale delle proposte fare lo decidi tu, una per riunione.' : 'Niente da approvare.');
    if (F.length && !confirm('Approvo ' + (F.length === 1 ? 'l’unico elemento' : 'tutti i ' + F.length + ' elementi') + ' che vedi' + ((sessionStorage.apf || 'tutto') === 'tutto' ? '' : ' in questo filtro') + '?' + (fuori ? ' Le proposte delle riunioni restano da scegliere a mano.' : '') + ' Appena approvi, Chiara programma l’uscita su Instagram alla data che sceglie lei dagli insight: la trovi (e la puoi cambiare o annullare) in Pronti.')) return;
    if (AV.length && confirm('Approvo anche ' + (nAv === 1 ? 'il copione avatar selezionato' : 'i ' + nAv + ' copioni avatar selezionati') + '? ATTENZIONE: fa partire ' + (nAv === 1 ? 'un video' : nAv + ' video') + ' HeyGen, che consumano i tuoi crediti. Annulla per lasciarli fuori.')) F.push(...AV);
    if (!F.length) return;
    b.disabled = true; let k = 0, err = 0; for (const f of F) { b.textContent = 'Approvo ' + (++k) + ' di ' + F.length + '…'; try { await f(); } catch (_) { err++; } }
    if (err) alert(err + ' elementi non approvati: riprova'); rotta(); };
  if ($('#ap_delall')) $('#ap_delall').onclick = async () => { const b = $('#ap_delall'), L = visibili(); if (!L.length) return;
    if (!confirm((L.length === 1 ? 'Elimino l’unico elemento da approvare che vedi' : 'Elimino tutti i ' + L.length + ' elementi da approvare che vedi') + ((sessionStorage.apf || 'tutto') === 'tutto' ? '' : ' in questo filtro') + '? Non si può annullare.')) return;
    b.disabled = true; let k = 0, err = 0; for (const u of L) { b.textContent = 'Elimino ' + (++k) + ' di ' + L.length + '…'; try { await chiama(u, { method: 'DELETE' }); } catch (_) { err++; } }
    if (err) alert(err + ' elementi non eliminati: riprova'); rotta(); };
  document.querySelectorAll('.ap_reel').forEach((b) => b.onclick = () => azione(b, () => chiama('/api/lavori/' + b.dataset.id + '/approva', { method: 'POST', body: {} })));
  document.querySelectorAll('.ap_rimb').forEach((b) => b.onclick = () => { const t = document.querySelector('.ap_rim[data-id="' + b.dataset.id + '"]').value.trim(); if (!t) return alert('Scrivi cosa vuoi cambiare'); azione(b, () => chiama('/api/lavori/' + b.dataset.id + '/rimonta', { method: 'POST', body: { testo: t } })); });
  document.querySelectorAll('.av_nora').forEach((b) => b.onclick = async () => {
    const nota = document.querySelector('.av_nota[data-a="' + b.dataset.a + '"][data-n="' + b.dataset.n + '"]').value.trim(); if (!nota) return;
    b.disabled = true; b.textContent = 'Nora sta riscrivendo…';
    try { await chiama('/api/avatar/' + b.dataset.a + '/nora', { method: 'POST', body: { n: Number(b.dataset.n), nota } }); rotta(); } catch (x) { b.disabled = false; b.textContent = '✍️ Nora, riscrivilo'; alert(x.message); }
  });
  document.querySelectorAll('.av_go').forEach((b) => b.onclick = () => { const a = b.dataset.a; const n = [...document.querySelectorAll('.av_ap[data-a="' + a + '"]:checked')].map((x) => Number(x.dataset.n));
    const modifiche = {}; document.querySelectorAll('.av_tx[data-a="' + a + '"]').forEach((x) => { modifiche[x.dataset.n] = x.value; });
    if (!n.length) return alert('Seleziona almeno un copione'); azione(b, () => chiama('/api/avatar/' + a + '/approva', { method: 'POST', body: { n, modifiche, cartella: document.querySelector('.av_pc[data-a="' + a + '"]').value || '' } })); });
  document.querySelectorAll('.ap_piano').forEach((b) => b.onclick = () => azione(b, () => chiama('/api/piani/' + b.dataset.id + '/approva', { method: 'POST', body: {} })));
  document.querySelectorAll('.po_go').forEach((b) => b.onclick = () => { const pid = b.dataset.p; const n = [...document.querySelectorAll('.po_ap[data-p="' + pid + '"]:checked')].map((x) => Number(x.dataset.n));
    const modifiche = {}; document.querySelectorAll('.po_cap[data-p="' + pid + '"]').forEach((x) => { modifiche[x.dataset.n] = { caption: x.value }; });
    if (!n.length) return alert('Seleziona almeno un carosello'); azione(b, () => chiama('/api/post/' + pid + '/approva', { method: 'POST', body: { n, modifiche } })); });
  document.querySelectorAll('.po_fin').forEach((b) => b.onclick = async () => {
    const corpo = { n: Number(b.dataset.n), azione: b.dataset.a };
    const capf = document.querySelector('.po_capf[data-p="' + b.dataset.p + '"][data-n="' + b.dataset.n + '"]'), hasf = document.querySelector('.po_hashf[data-p="' + b.dataset.p + '"][data-n="' + b.dataset.n + '"]');
    if (capf) corpo.caption = capf.value; if (hasf) corpo.hashtag = hasf.value.split(/[\\s,]+/).filter(Boolean);
    if (b.dataset.a === 'rifai') { corpo.nota = document.querySelector('.po_nota[data-p="' + b.dataset.p + '"][data-n="' + b.dataset.n + '"]').value.trim(); if (!corpo.nota) return; b.textContent = 'Lo riscrivo…'; }
    b.disabled = true;
    try { await chiama('/api/post/' + b.dataset.p + '/finale', { method: 'POST', body: corpo }); if (b.dataset.a === 'testo') { b.disabled = false; b.textContent = '✓ Testo salvato'; return; } rotta(); } catch (x) { b.disabled = false; alert(x.message); }
  });
  document.querySelectorAll('.po_man').forEach((b) => b.onclick = () => editorPostAMano(Number(b.dataset.p), Number(b.dataset.n)));
  document.querySelectorAll('.po_rifai').forEach((b) => b.onclick = () => azione(b, () => chiama('/api/post/' + b.dataset.p + '/riprova', { method: 'POST', body: {} })));
  // approvata la proposta si va subito in In lavorazione, dove la produzione si vede partire
  document.querySelectorAll('.ri_go').forEach((b) => b.onclick = async () => { b.disabled = true; b.textContent = '…'; try { await chiama('/api/riunioni/' + b.dataset.r + '/scegli', { method: 'POST', body: { indice: Number(b.dataset.i), modifica: ((document.querySelector('.ri_mod[data-r="' + b.dataset.r + '"][data-i="' + b.dataset.i + '"]') || {}).value || '').trim() } }); location.hash = '#/lavorazione'; } catch (x) { alert(x.message); b.disabled = false; b.textContent = '✅ Approva questa e produci'; } });
  document.querySelectorAll('.doc_ok').forEach((b) => b.onclick = () => azione(b, () => chiama('/api/incarichi/' + b.dataset.id + '/visto', { method: 'POST', body: {} })));
}

// ARCHIVIO: le cartelle dell'agenzia su Cloudflare (clienti → progetti, musica, grafiche…). Si carica da qui, anche file da diversi GB.
const pesoTesto = (b) => !b ? 'vuota' : b > 1073741824 ? (b / 1073741824).toFixed(1).replace('.', ',') + ' GB' : b > 1048576 ? Math.round(b / 1048576) + ' MB' : Math.max(1, Math.round((b || 0) / 1024)) + ' KB';
const btnDel = (url, nome) => '<button class="rosso ap_del" data-url="' + url + '" data-nome="' + e(nome || '') + '" style="width:auto">🗑 Elimina</button>';
const ICONA_FILE = { cartella: '📁', video: '🎬', immagine: '🖼️', musica: '🎵', altro: '📄' };
async function archivioPagina(cart) {
  const A = await chiama('/api/archivio?cartella=' + encodeURIComponent(cart || ''));
  const c = A.cartella, pezzi = c ? c.split('/') : [];
  const link = (q) => '#/archivio/' + encodeURIComponent(q);
  const briciole = '<div class="riga" style="gap:4px;flex-wrap:wrap;font-weight:600"><a href="#/archivio">Archivio</a>' + pezzi.map((x, k) => ' / <a href="' + link(pezzi.slice(0, k + 1).join('/')) + '">' + e(x) + '</a>').join('') + '</div>';
  const cartelle = A.voci.filter((v) => v.tipo === 'cartella'), file = A.voci.filter((v) => v.tipo !== 'cartella');
  const progetto = c.startsWith('Clienti/') && pezzi.length >= 2 && (file.some((f) => f.tipo === 'video' || f.tipo === 'immagine') || cartelle.some((x) => x.file));
  const base = !c && !A.voci.length ? '<div class="card">Archivio vuoto. <button class="sec" id="ar_base" style="width:auto;margin-left:8px">Crea le cartelle base</button><div class="mut" style="margin-top:6px">Clienti, Musica (con le sottocartelle per umore), Grafiche. Dentro Clienti metti una cartella per cliente con il suo <b>logo</b> e una sottocartella per ogni lavoro (es. Torretta → Caffè, Panettoni).</div></div>' : '';
  const anteprima = (f) => f.tipo === 'immagine' && !/\\.(dng|cr2|cr3|nef|arw|raf|orf|rw2|heic|heif|tiff?)$/i.test(f.nome) ? '<img loading="lazy" src="/api/archivio/file?p=' + encodeURIComponent(f.percorso) + '">' : '<span>' + ICONA_FILE[f.tipo] + '</span>';
  $('#app').innerHTML = '<div class="riga"><h1 style="flex:1">Archivio</h1><span class="mut">' + A.totale.file + ' file · ' + String(A.totale.gb).replace('.', ',') + ' GB · ' + (A.totale.euro_mese ? '≈ € ' + A.totale.euro_mese.toFixed(2).replace('.', ',') + ' al mese' : 'gratis fino a 10 GB') + '</span></div>' +
    (A.collegato ? '' : '<div class="card" style="border-color:var(--warn)">⚠︎ Cloudflare R2 non è ancora attivo: puoi creare le cartelle, ma per caricare i file attiva R2 nella dashboard di Cloudflare (R2 → Attiva).</div>') +
    briciole + base +
    '<div class="riga" style="gap:8px;margin:12px 0;flex-wrap:wrap"><input id="ar_nome" placeholder="Nuova cartella' + (c ? ' dentro ' + e(pezzi[pezzi.length - 1]) : '') + '" style="flex:1;min-width:180px"><button class="sec" id="ar_crea" style="width:auto">📁 Crea cartella</button>' +
    (c ? '<label class="btn" style="margin:0">⬆︎ Carica file<input type="file" id="ar_file" multiple hidden></label><label class="btn sec" style="margin:0">⬆︎ Carica una cartella intera<input type="file" id="ar_dir" webkitdirectory multiple hidden></label>' : '') +
    (progetto ? '<button id="ar_reel" style="width:auto">🎬 Fai un reel con queste clip</button>' : '') + '</div>' +
    (c ? '<details class="card" id="ar_imp_box"' + (location.hash.includes('importa') ? ' open' : '') + '><summary><b>⇩ Importa da pCloud in questa cartella</b> <span class="mut">· la copia la fa GitHub, non usa la tua connessione</span></summary>' +
      '<div class="riga" style="gap:8px;margin-top:10px;flex-wrap:wrap"><input id="ar_imp" placeholder="https://e.pcloud.link/publink/show?code=…" style="flex:1;min-width:220px"><button id="ar_imp_go" style="width:auto">Importa</button></div>' +
      '<div class="aiuto">Le sottocartelle di pCloud restano come sono. I file già presenti si saltano. Puoi chiudere l\u2019app: ti ritrovi tutto qui.</div><div id="ar_imp_er" class="err"></div></details><div id="ar_imps"></div>' : '') +
    (/^Clienti\\/[^/]+\\/Copertine$/.test(c) ? '<div class="card" id="ar_stile"><b>🎨 Stile delle copertine di ' + e(pezzi[1]) + '</b><div class="mut" id="ar_stile_t" style="margin:6px 0 10px">Carica qui 3-6 copertine di esempio (jpg o png), poi premi il pulsante: i reel di questo cliente avranno copertine in questo stile.</div><button id="ar_stile_go" style="width:auto">Impara lo stile da questi esempi</button></div>' : '') +
    (/^Clienti\\/[^/]+$/.test(c) && !cartelle.some((x) => x.nome === 'Copertine') ? '<div class="aiuto" style="margin:8px 0">Per le copertine dei reel di ' + e(pezzi[1]) + ' crea la cartella <b>Copertine</b> e mettici gli esempi che ti piacciono. Il logo va qui, con nome che inizia per “logo”.</div>' : '') +
    (c ? '<div id="ar_drop" class="ar-drop">Trascina qui i file o le cartelle intere (clip, foto, musica, grafiche): le sottocartelle restano come sono</div><div id="ar_prog"></div>' : '') +
    (cartelle.length ? '<div class="ar-griglia">' + cartelle.map((v) => '<a class="ar-car" href="' + link(v.percorso) + '"><span>📁</span><b>' + e(v.nome) + '</b><small class="mut">' + v.file + (v.file ? ' file · ' + pesoTesto(v.dimensione) : ' file') + '</small></a>').join('') + '</div>' : '') +
    (file.length ? '<div class="ar-griglia">' + file.map((f) => '<div class="ar-file"><a href="/api/archivio/file?p=' + encodeURIComponent(f.percorso) + '" target="_blank" class="ar-ant">' + anteprima(f) + '</a><b title="' + e(f.nome) + '">' + e(f.nome) + '</b><small class="mut">' + pesoTesto(f.dimensione) + (/^logo/i.test(f.nome) ? ' · logo del cliente' : '') + '</small>' +
      '<button class="sec ar_del" data-p="' + e(f.percorso) + '" style="width:auto;padding:4px 10px;font-size:12px">Elimina</button></div>').join('') + '</div>' : (c && !cartelle.length ? '<div class="vuoto">Cartella vuota: carica i file qui sopra.</div>' : '')) +
    (c ? '<div style="margin-top:22px"><button class="rosso ar_del" data-p="' + e(c) + '" data-cartella="1" style="width:auto">Elimina questa cartella</button></div>' : '');
  const crea = async (q) => { await chiama('/api/archivio/cartella', { method: 'POST', body: { percorso: q } }); };
  if ($('#ar_stile')) {
    chiama('/api/archivio/stile-copertina?cliente=' + encodeURIComponent(pezzi[1])).then((r) => { if (r.ricetta) $('#ar_stile_t').innerHTML = '<b>Stile attuale</b> (da ' + (r.ricetta.esempi || '?') + ' esempi): ' + e(r.ricetta.descrizione || '') + '<br>Se cambi gli esempi, premi di nuovo il pulsante.'; }).catch(() => {});
    $('#ar_stile_go').onclick = async () => { const b = $('#ar_stile_go'); b.disabled = true; b.textContent = 'Studio gli esempi…';
      try { const r = await chiama('/api/archivio/stile-copertina', { method: 'POST', body: { cartella: c } }); $('#ar_stile_t').innerHTML = '<b>Stile salvato:</b> ' + e(r.ricetta.descrizione || '') + '<br>Dal prossimo reel di ' + e(r.cliente) + ' la copertina sarà così.'; b.textContent = 'Impara di nuovo'; }
      catch (x) { $('#ar_stile_t').textContent = x.message; b.textContent = 'Impara lo stile da questi esempi'; } b.disabled = false; };
  }
  // importazioni da pCloud in corso in questa cartella: avanzamento che si aggiorna da solo
  const mostraImp = async () => {
    const box = $('#ar_imps'); if (!box || !c) return;
    const L = await chiama('/api/archivio/importazioni?cartella=' + encodeURIComponent(c)).catch(() => []);
    box.innerHTML = L.filter((x) => x.stato !== 'annullata' || x.fatti + x.saltati < x.file).slice(0, 4).map((x) => { const perc = x.totale ? Math.round(x.copiati / x.totale * 100) : 0;
      const st = x.stato === 'fatto' ? '✓ copiati ' + (x.fatti + x.saltati) + ' file' + (x.saltati ? ' (' + x.saltati + ' c’erano già)' : '') : x.stato === 'errore' ? '⚠︎ ' + x.errori + ' file non copiati' : x.stato === 'annullata' ? '⏸ fermata: copiati ' + (x.fatti + x.saltati) + ' di ' + x.file + ' file' : x.stato === 'da_fare' ? '⏳ GitHub sta partendo…' : '⇩ ' + x.fatti + ' di ' + (x.file - x.saltati) + ' file · ' + pesoTesto(x.copiati) + ' di ' + pesoTesto(x.totale);
      return '<div class="card" style="margin-top:8px"><div class="riga"><b style="flex:1">pCloud → ' + e(x.cartella) + '</b><span class="mut">' + st + '</span></div>' +
        (x.stato === 'fatto' ? '' : '<span class="ar-bar" style="display:block;margin-top:6px"><i style="width:' + perc + '%"></i></span>') +
        (x.stato === 'errore' || x.stato === 'annullata' || x.stato === 'in_corso' && Date.now() - new Date(x.aggiornato) > 15 * 60e3 ? '<button class="sec imp_rip" data-id="' + x.id + '" style="width:auto;margin-top:8px">' + (x.stato === 'annullata' ? 'Riprendi da dove si è fermata' : 'Riprova i mancanti') + '</button>' : '') +
        (['in_corso', 'da_fare'].includes(x.stato) ? '<button class="sec imp_ann" data-id="' + x.id + '" style="width:auto;margin-top:8px;margin-left:6px">Ferma</button>' : '') + '</div>'; }).join('');
    box.querySelectorAll('.imp_rip').forEach((b) => b.onclick = async () => { await chiama('/api/archivio/importa/' + b.dataset.id + '/riprova', { method: 'POST', body: {} }); mostraImp(); });
    box.querySelectorAll('.imp_ann').forEach((b) => b.onclick = async () => { if (!confirm('Fermo l’importazione? I file già copiati restano.')) return; await chiama('/api/archivio/importa/' + b.dataset.id + '/annulla', { method: 'POST', body: {} }); mostraImp(); });
    const attiva = L.some((x) => ['in_corso', 'da_fare'].includes(x.stato));
    if (attiva) setTimeout(() => { if ($('#ar_imps') && location.hash === h0) mostraImp().then(() => { if (!L.some((x) => ['in_corso', 'da_fare'].includes(x.stato))) rotta(); }); }, 8000);
    else if (L[0] && L[0].stato === 'fatto' && mostraImp.prima === 'attiva') rotta();
    mostraImp.prima = attiva ? 'attiva' : '';
  };
  const h0 = location.hash;
  mostraImp();
  if ($('#ar_imp_go')) $('#ar_imp_go').onclick = async () => {
    const b = $('#ar_imp_go'); b.disabled = true; b.textContent = 'Leggo la cartella…'; $('#ar_imp_er').textContent = '';
    try { const r = await chiama('/api/archivio/importa', { method: 'POST', body: { link: $('#ar_imp').value, cartella: c } });
      $('#ar_imp').value = ''; $('#ar_imp_er').textContent = '';
      b.textContent = r.file - r.saltati ? 'Partita: ' + (r.file - r.saltati) + ' file, ' + String(r.gb).replace('.', ',') + ' GB' : 'C’era già tutto';
      if (!r.partito) $('#ar_imp_er').textContent = 'GitHub non è partito: controlla il token GitHub in Impostazioni.';
      mostraImp(); setTimeout(() => { b.disabled = false; b.textContent = 'Importa'; }, 4000);
    } catch (x) { $('#ar_imp_er').textContent = x.message; b.disabled = false; b.textContent = 'Importa'; } };
  // se il campo è vuoto chiede il nome (prima il pulsante non faceva nulla); funziona anche con Invio
  $('#ar_crea').onclick = async () => {
    const b = $('#ar_crea'); let n = $('#ar_nome').value.trim();
    if (!n) n = (prompt('Nome della nuova cartella' + (c ? ' dentro “' + pezzi[pezzi.length - 1] + '”' : '') + ':') || '').trim();
    if (!n) { $('#ar_nome').focus(); return; }
    b.disabled = true; b.textContent = 'Creo…';
    try { await crea((c ? c + '/' : '') + n); rotta(); } catch (x) { alert(x.message); b.disabled = false; b.textContent = '📁 Crea cartella'; } };
  $('#ar_nome').onkeydown = (ev) => { if (ev.key === 'Enter') $('#ar_crea').click(); };
  if ($('#ar_base')) $('#ar_base').onclick = async () => { for (const q of ['Clienti', 'Musica/Allegra', 'Musica/Emozionante', 'Musica/Natalizia', 'Musica/Latina', 'Musica/Chill', 'Grafiche']) await crea(q); rotta(); };
  if ($('#ar_reel')) $('#ar_reel').onclick = () => { ARCH_PREFILL = c; PREFILL = 'Reel per ' + pezzi[1] + ' · ' + pezzi.slice(2).join(' ') + ': '; location.hash = '#/nuovo'; };
  document.querySelectorAll('.ar_del').forEach((b) => b.onclick = async () => {
    const cart = !!b.dataset.cartella;
    if (!confirm(cart ? 'Elimino la cartella “' + b.dataset.p + '” con TUTTO quello che contiene? Non si può annullare.' : 'Elimino “' + b.dataset.p.split('/').pop() + '”? Non si può annullare.')) return;
    try { await chiama('/api/archivio?p=' + encodeURIComponent(b.dataset.p), { method: 'DELETE' }); location.hash = cart ? link(pezzi.slice(0, -1).join('/')) : location.hash; if (!cart) rotta(); } catch (x) { alert(x.message); }
  });
  // caricamento veloce: 2 file alla volta, ogni file grande a pezzi da 50 MB inviati 4 in parallelo (8 flussi insieme
  // per sfruttare tutta la banda); le cartelle trascinate o scelte mantengono le sottocartelle
  const carica = async (lista) => {
    const box = $('#ar_prog');
    const voci = [...lista].filter((x) => x.f.size > 0 && !/^\\./.test(x.f.name));
    if (!voci.length) return;
    const totale = voci.reduce((t, x) => t + x.f.size, 0); let inviati = 0, t0 = Date.now(), fatti = 0, errori = 0;
    box.innerHTML = '<div class="card" style="margin-top:10px"><div class="riga"><b style="flex:1" id="ag_t">0 di ' + voci.length + ' file</b><span id="ag_v" class="mut"></span></div><span class="ar-bar" style="display:block;margin-top:6px"><i id="ag_b"></i></span>' +
      '<div class="mut" style="margin-top:6px">Tieni aperta questa pagina finché finisce (puoi usare il telefono per altro). Se si interrompe, ricarica gli stessi file: quelli già caricati si saltano.</div></div><div id="ag_l"></div>';
    const generale = () => { const sec = (Date.now() - t0) / 1000, mbs = inviati / 1048576 / Math.max(1, sec), resta = (totale - inviati) / 1048576 / Math.max(0.1, mbs);
      $('#ag_b').style.width = Math.round(inviati / totale * 100) + '%'; $('#ag_t').textContent = fatti + ' di ' + voci.length + ' file · ' + pesoTesto(inviati) + ' di ' + pesoTesto(totale);
      $('#ag_v').textContent = mbs.toFixed(1).replace('.', ',') + ' MB/s · ' + (resta > 3600 ? Math.round(resta / 360) / 10 + ' h' : Math.ceil(resta / 60) + ' min') + ' alla fine'; };
    // file già presenti (stesso nome e peso) in ogni cartella di destinazione: si saltano, così ricaricando la stessa cartella riparte solo da quelli mancanti
    const gia = {}; const giaIn = (q) => gia[q] || (gia[q] = chiama('/api/archivio?cartella=' + encodeURIComponent(q)).then((A) => new Set(A.voci.filter((v) => v.tipo !== 'cartella').map((v) => v.nome + '|' + v.dimensione))).catch(() => new Set()));
    const invia = (metodo, u, blob, avanz) => new Promise((ok, ko) => { const x = new XMLHttpRequest(); x.open(metodo, u); x.setRequestHeader('content-type', blob.type || 'application/octet-stream');
      // guardiano: se per 45 secondi non passa niente (connessione appesa, telefono in standby) chiude e si riprova,
      // invece di restare fermi per sempre sull'ultimo pezzo
      let prima = 0, ultimo = Date.now(), finito = false;
      const guardia = setInterval(() => { if (!finito && Date.now() - ultimo > 45000) { finito = true; clearInterval(guardia); x.abort(); avanz(-prima); ko(new Error('connessione ferma, riprovo')); } }, 5000);
      const chiudi = () => { finito = true; clearInterval(guardia); };
      x.upload.onprogress = (ev) => { ultimo = Date.now(); avanz(ev.loaded - prima); prima = ev.loaded; };
      x.onload = () => { if (finito) return; chiudi(); let d = {}; try { d = JSON.parse(x.responseText); } catch (_) {} if (x.status < 300) ok(d); else { avanz(-prima); ko(new Error(d.errore || 'HTTP ' + x.status)); } };
      x.onerror = () => { if (finito) return; chiudi(); avanz(-prima); ko(new Error('rete')); }; x.send(blob); });
    const riprova = async (fn) => { for (let t = 0; ; t++) { try { return await fn(); } catch (x) { if (t >= 6) throw x; await new Promise((r) => setTimeout(r, 1500 * (t + 1))); } } };
    const riga = (nome) => { const d = document.createElement('div'); d.className = 'ar-riga'; d.innerHTML = '<span>' + e(nome) + '</span><span class="ar-bar"><i></i></span><small>…</small>'; $('#ag_l').prepend(d); return d; };
    const uno = async ({ f, rel }) => {
      const dest = c + '/' + rel, nomeF = rel.split('/').pop();
      if ((await giaIn(dest.slice(0, dest.lastIndexOf('/')))).has(nomeF + '|' + f.size)) { inviati += f.size; fatti++; generale(); return; } // già caricato
      const d = riga(rel), bar = d.querySelector('i'), tx = d.querySelector('small'); let mio = 0;
      const avanz = (n) => { mio += n; inviati += n; bar.style.width = Math.round(mio / f.size * 100) + '%'; tx.textContent = Math.round(mio / f.size * 100) + '%'; generale(); };
      try {
        if (f.size <= 60 * 1048576) await riprova(() => invia('PUT', '/api/archivio/carica?p=' + encodeURIComponent(dest), f, avanz));
        else {
          const I = await riprova(() => chiama('/api/archivio/carica/inizio', { method: 'POST', body: { percorso: dest, mime: f.type } }));
          const passo = I.parte_mb * 1048576, n = Math.ceil(f.size / passo), parti = new Array(n); let prossimo = 0;
          try {
            await Promise.all([0, 1, 2, 3].map(async () => { while (prossimo < n) { const k = prossimo++;
              parti[k] = await riprova(() => invia('PUT', '/api/archivio/carica/parte?p=' + encodeURIComponent(I.percorso) + '&u=' + encodeURIComponent(I.upload) + '&n=' + (k + 1), f.slice(k * passo, (k + 1) * passo), avanz)); } }));
            await riprova(() => chiama('/api/archivio/carica/fine', { method: 'POST', body: { percorso: I.percorso, upload: I.upload, parti, mime: f.type } }));
          } catch (x) { chiama('/api/archivio/carica/annulla', { method: 'POST', body: { percorso: I.percorso, upload: I.upload } }).catch(() => {}); throw x; }
        }
        tx.textContent = '✓'; d.remove();
      } catch (x) { tx.textContent = '⚠︎ ' + x.message; bar.style.background = 'var(--warn)'; errori++; inviati -= mio; }
      fatti++; generale();
    };
    // i file piccoli (foto, musica) prima, così compaiono subito; poi i video grandi
    const coda = voci.sort((a, b) => a.f.size - b.f.size);
    const lancia = () => { const k = coda.shift(); return k ? uno(k).then(lancia) : null; };
    const avvia = Date.now(); try { navigator.wakeLock?.request('screen').catch(() => {}); } catch (_) {}
    await Promise.all([lancia(), lancia(), coda.length > 6 ? lancia() : null]);
    $('#ag_t').textContent = (errori ? '⚠︎ ' + errori + ' file non caricati (riprova con gli stessi file)' : '✓ Caricati ' + voci.length + ' file') + ' · ' + pesoTesto(totale) + ' in ' + Math.max(1, Math.round((Date.now() - avvia) / 60000)) + ' min';
    if (!errori) setTimeout(rotta, 1200);
  };
  // file scelti, cartella scelta (con sottocartelle) o trascinati (anche cartelle intere)
  const daInput = (files) => [...files].map((f) => ({ f, rel: (f.webkitRelativePath || f.name) }));
  if ($('#ar_file')) $('#ar_file').onchange = (ev) => carica(daInput(ev.target.files));
  if ($('#ar_dir')) $('#ar_dir').onchange = (ev) => carica(daInput(ev.target.files));
  const leggi = async (ent, base, out) => {
    if (ent.isFile) { out.push({ f: await new Promise((ok, ko) => ent.file(ok, ko)), rel: base + ent.name }); return; }
    const r = ent.createReader(); let blocco;
    do { blocco = await new Promise((ok, ko) => r.readEntries(ok, ko)); for (const x of blocco) await leggi(x, base + ent.name + '/', out); } while (blocco.length);
  };
  const dz = $('#ar_drop');
  if (dz) { dz.ondragover = (ev) => { ev.preventDefault(); dz.classList.add('su'); }; dz.ondragleave = () => dz.classList.remove('su');
    dz.ondrop = async (ev) => { ev.preventDefault(); dz.classList.remove('su');
      const items = [...(ev.dataTransfer.items || [])].map((i) => i.webkitGetAsEntry && i.webkitGetAsEntry()).filter(Boolean);
      if (!items.length) return carica(daInput(ev.dataTransfer.files));
      const out = []; for (const it of items) await leggi(it, '', out); carica(out); };
    dz.onclick = () => $('#ar_file').click(); }
}

// CALENDARIO "Cosa esce": a sinistra i contenuti, a destra questa settimana e la prossima; si trascinano sui giorni
const ST_CAL = { approvato: ['approvato', 'pronto'], da_approvare: ['da approvare', 'errore'], programmato: ['programmato', 'in_corso'], pubblicato: ['pubblicato', 'pronto'], in_lavorazione: ['in lavorazione', ''], pausa: ['in pausa', ''], errore: ['errore', 'errore'], da_pubblicare: ['da pubblicare', 'errore'] };
async function calendarioPagina() {
  const C = await chiama('/api/calendario');
  const V = C.voci.map((v) => ({ ...v, k: v.tipo === 'post' ? (v.formato || 'carosello') : v.tipo }));
  const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  const GG = ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'];
  const oggi = new Date(C.oggi + 'T12:00:00');
  if (!window._palMese) { const prima = V.filter((v) => v.data && v.data >= C.oggi).map((v) => v.data).sort()[0]; window._palMese = (prima || C.oggi).slice(0, 7); }
  if (!window._palSpenti) window._palSpenti = {};
  const [an, me] = window._palMese.split('-').map(Number);
  const primo = new Date(an, me - 1, 1, 12), inizio = new Date(primo); inizio.setDate(1 - ((primo.getDay() + 6) % 7));
  const nel = V.filter((v) => v.data && v.data.startsWith(window._palMese));
  const conta = (k) => nel.filter((v) => v.k === k).reduce((a, v) => a + (k === 'storie' ? (Number(String(v.titolo).match(/^\\d+/)?.[0]) || 1) : 1), 0);
  const TIPI = [['reel', 'Reel'], ['carosello', 'Caroselli'], ['post', 'Post'], ['storie', 'Storie']];
  const ORD = { reel: 2, carosello: 1, post: 0, storie: 3 };
  const pallino = (s) => s === 'programmato' || s === 'approvato' || s === 'pubblicato' ? 'ok' : s === 'da_approvare' || s === 'da_pubblicare' ? 'att' : s === 'errore' ? 'er' : '';
  const titoloPulito = (v) => v.k === 'storie' ? String(v.titolo).replace(/·.*$/, '').trim() : v.titolo;
  const riga = (v) => '<a class="pal-r t-' + v.k + '" href="' + v.link + '" draggable="' + (!v.fisso) + '" data-k="' + v.tipo + ':' + v.rif + ':' + v.n + '" title="' + e((TIPI.find((t) => t[0] === v.k) || [0, v.k])[1] + ' · ' + v.titolo + (ST_CAL[v.stato] ? ' · ' + ST_CAL[v.stato][0] : '')) + '">' +
    (v.k === 'storie' ? '' : '<i>' + (v.ora || '—') + '</i><u aria-hidden="true">' + ({ reel: '▶', carosello: '▦', post: '■' }[v.k] || '') + '</u>') + '<span>' + e(titoloPulito(v)) + '</span>' + (v.k === 'storie' ? '' : '<em class="' + pallino(v.stato) + '"></em>') + '</a>';
  const giorni = Array.from({ length: 42 }, (_, i) => { const d = new Date(inizio); d.setDate(inizio.getDate() + i); return d; });
  const righe = Math.ceil((((primo.getDay() + 6) % 7) + new Date(an, me, 0).getDate()) / 7);
  const cella = (d) => { const q = iso(d), fuori = d.getMonth() !== me - 1;
    const del = V.filter((v) => v.data === q && !window._palSpenti[v.k]).sort((x, y) => String(x.ora || '99').localeCompare(String(y.ora || '99')) || ORD[x.k] - ORD[y.k]);
    return '<div class="pal-g' + (fuori ? ' fuori' : '') + (q === C.oggi ? ' oggi' : '') + (q < C.oggi ? ' passato' : '') + (del.length ? '' : ' vuoto') + '" data-d="' + q + '">' +
      '<div class="pal-n"><b data-gg="' + GG[(d.getDay() + 6) % 7] + '">' + d.getDate() + '</b></div>' + del.map(riga).join('') + '</div>'; };
  const senza = V.filter((v) => !v.data && v.tipo !== 'storie' && ['approvato', 'da_approvare', 'in_lavorazione', 'pausa'].includes(v.stato));
  $('#app').innerHTML = '<div class="pal">' +
    '<div class="pal-top"><h1 class="pal-mese">' + MESI[me - 1].charAt(0).toUpperCase() + MESI[me - 1].slice(1) + ' ' + an + '<small>' + (nel.length ? 'Il piano del tuo profilo: trascina un contenuto su un altro giorno per spostarlo.' : 'Nessun contenuto in questo mese.') + '</small></h1>' +
      '<div class="pal-nav"><button id="pal_p" aria-label="Mese prima">‹</button><button id="pal_o">Oggi</button><button id="pal_s" aria-label="Mese dopo">›</button></div></div>' +
    '<div class="pal-tipi">' + TIPI.map(([k, n]) => '<button class="pal-tipo' + (window._palSpenti[k] ? ' spento' : '') + '" data-t="' + k + '" aria-pressed="' + !window._palSpenti[k] + '"><span class="pal-seg s-' + k + '"></span>' + n + ' <b>' + conta(k) + '</b></button>').join('') + '</div>' +
    '<div class="pal-grid" style="margin-top:14px">' + GG.map((g) => '<div class="pal-gs">' + g + '</div>').join('') + giorni.slice(0, righe * 7).map(cella).join('') + '</div>' +
    '<div class="pal-leg"><span><em style="background:#22A55B"></em>pronto o programmato</span><span><em style="background:#FF6B1A"></em>da approvare</span><span><em style="background:#C9C2B6"></em>in lavorazione</span><span><em style="background:#E5484D"></em>errore</span></div>' +
    (senza.length ? '<details class="pal-senza"><summary>Senza giorno · ' + senza.length + '</summary><div class="pal-lista">' + senza.map(riga).join('') + '</div></details>' : '') +
    '</div><div id="cal_sc" class="cal-scegli" hidden></div>';
  const vai = (dm) => { const d = new Date(an, me - 1 + dm, 1); window._palMese = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); calendarioPagina(); };
  $('#pal_p').onclick = () => vai(-1); $('#pal_s').onclick = () => vai(1); $('#pal_o').onclick = () => { window._palMese = C.oggi.slice(0, 7); calendarioPagina(); };
  document.querySelectorAll('.pal-tipo').forEach((b) => b.onclick = () => { window._palSpenti[b.dataset.t] = !window._palSpenti[b.dataset.t]; calendarioPagina(); });
  const metti = async (k, data) => { const [tipo, rif, n] = k.split(':'); try { await chiama('/api/calendario', { method: 'POST', body: { tipo, rif: Number(rif), n: Number(n), data } }); calendarioPagina(); } catch (x) { alert(x.message); } };
  document.querySelectorAll('.pal-r[draggable="true"]').forEach((el) => { el.ondragstart = (ev) => { ev.dataTransfer.setData('text/plain', el.dataset.k); el.classList.add('trascino'); }; el.ondragend = () => el.classList.remove('trascino'); });
  document.querySelectorAll('.pal-g').forEach((g) => { g.ondragover = (ev) => { ev.preventDefault(); g.classList.add('su'); }; g.ondragleave = () => g.classList.remove('su');
    g.ondrop = (ev) => { ev.preventDefault(); g.classList.remove('su'); const k = ev.dataTransfer.getData('text/plain'); if (k) metti(k, g.dataset.d); }; });
  // dal telefono: tieni premuto un contenuto per scegliere il giorno
  document.querySelectorAll('.pal-r[draggable="true"]').forEach((el) => { let t; el.addEventListener('touchstart', () => { t = setTimeout(() => {
    const box = $('#cal_sc'), base = new Date(C.oggi + 'T12:00:00');
    box.innerHTML = '<div class="card"><b>In che giorno esce?</b><div class="riga" style="gap:6px;margin-top:10px;flex-wrap:wrap">' + Array.from({ length: 31 }, (_, i) => { const d = new Date(base); d.setDate(base.getDate() + i); return d; }).map((d) => '<button class="sec" style="width:auto" data-d="' + iso(d) + '">' + GG[(d.getDay() + 6) % 7] + ' ' + d.getDate() + '</button>').join('') + '</div><div style="margin-top:10px"><button class="sec" id="cal_no" style="width:auto">Annulla</button></div></div>';
    box.hidden = false; box.querySelectorAll('[data-d]').forEach((b) => b.onclick = () => metti(el.dataset.k, b.dataset.d)); $('#cal_no').onclick = () => { box.hidden = true; }; }, 550); }, { passive: true });
    el.addEventListener('touchend', () => clearTimeout(t)); el.addEventListener('touchmove', () => clearTimeout(t), { passive: true }); });
}

async function clientiPagina() {
  const [L, G] = await Promise.all([chiama('/api/clienti'), chiama('/api/gestionale/clienti')]);
  const liberi = G.filter((g) => !L.some((c) => c.gest_id === g.id));
  $('#app').innerHTML = '<h1>Clienti</h1><p class="mut">Ogni cliente ha la sua scheda (scritta da Bianca): tutti gli agenti la leggono prima di lavorare. Vale per qualsiasi nicchia.</p>' +
    (L.map((c) => '<a class="card lav" href="#/cliente/' + c.id + '"><div class="riga"><b style="flex:1">' + e(c.nome) + '</b>' + (c.ha_scheda ? '<span class="pill pronto">scheda ok</span>' : '<span class="pill errore">senza scheda</span>') + (c.ha_domande ? '<span class="pill corso">🪪 Bianca ha delle domande</span>' : '') + (c.gest_id ? '<span class="pill">gestionale</span>' : '') + '</div><div class="mut">' + e(c.nicchia || '') + '</div></a>').join('') || '<p class="mut">Nessun cliente ancora.</p>') +
    '<h2>Nuovo cliente</h2><div class="card">' + (liberi.length ? '<label>Dal gestionale</label><select id="n_g"><option value="">— nuovo —</option>' + liberi.map((g) => '<option value="' + g.id + '">' + e(g.nome) + ' · ' + e(g.servizi || '') + '</option>').join('') + '</select>' : '') +
    '<label>Nome</label><input id="n_n"><label>Nicchia / settore</label><input id="n_s" placeholder="Es. B&B nel Cilento, pizzeria, negozio di abbigliamento…">' +
    '<label>Tutto quello che sai (Bianca ci scrive la scheda)</label><textarea id="n_i" placeholder="Cosa fa, cosa vende, prezzi, chi sono i clienti, tono, sito e profili social, cose da non dire, cosa vuole ottenere…"></textarea>' +
    '<label style="font-weight:400;display:flex;gap:8px"><input type="checkbox" id="n_sp" style="width:auto"> è già la scheda completa: salvala così com’è, senza farla riscrivere a Bianca</label>' +
    '<label style="font-weight:400;display:flex;gap:8px"><input type="checkbox" id="n_cg" style="width:auto" checked> crealo anche nel gestionale se non c’è</label>' +
    '<div style="margin-top:12px"><button id="n_go">Crea</button></div><div id="n_er" class="err"></div></div>';
  if ($('#n_g')) $('#n_g').onchange = () => { const g = liberi.find((x) => x.id === $('#n_g').value); if (g) $('#n_n').value = g.nome; };
  $('#n_go').onclick = async () => {
    try { const r = await chiama('/api/clienti', { method: 'POST', body: { nome: $('#n_n').value, nicchia: $('#n_s').value, info: $('#n_i').value, scheda_pronta: $('#n_sp').checked, gest_id: $('#n_g') ? $('#n_g').value || null : null, crea_nel_gestionale: $('#n_cg').checked } }); location.hash = '#/cliente/' + r.id; }
    catch (x) { $('#n_er').textContent = x.message; }
  };
}

async function clientePagina(id) {
  const C = await chiama('/api/clienti/' + id);
  if (!AGENTI.capo) { const R = await chiama('/api/azienda'); Object.assign(AGENTI, R.squadra); }
  const scrive = !C.scheda && (C.incarichi || []).some((I) => I.agente === 'brand' && !['fatto', 'errore', 'annullato', 'scartato'].includes(I.stato));
  $('#app').innerHTML = '<div class="riga"><a class="mut" href="#/clienti">← Clienti</a><span style="flex:1"></span><button class="rosso" id="c_del">Elimina</button></div><h1>' + e(C.nome) + '</h1><div class="mut">' + e(C.nicchia || '') + (C.gest_id ? ' · collegato al gestionale' : '') + '</div>' +
    '<h2>Scheda cliente</h2><div class="card">' + (C.scheda ? md(C.scheda) : (scrive ? '<p><b>🪪 Bianca sta scrivendo la scheda…</b></p><p class="mut">Ci mette 1-2 minuti: questa pagina si aggiorna da sola. Non devi salvare nulla.</p>' : '<p class="mut">Non ancora scritta. Rispondi alle domande di Bianca qui sotto, oppure incollala in “Modifica la scheda a mano” e premi Salva.</p>')) + '</div>' +
    '<div id="c_dom"></div>' +
    '<h2>📣 Linea editoriale (Chiara)</h2><div class="card" id="c_linea">' + (C.linea ? (() => { const L = JSON.parse(C.linea); return '<div class="kv"><b>Obiettivo</b><span>' + e(L.obiettivo || '') + '</span><b>Pubblico</b><span>' + e(L.pubblico || '') + '</span><b>Voce</b><span>' + e(L.voce || '') + '</span><b>Pilastri</b><span>' + e((L.pilastri || []).join(' · ')) + '</span><b>Da evitare</b><span>' + e((L.cosa_evitare || []).join(' · ')) + '</span><b>Mix del mese</b><span>' + e(Object.entries(L.mix_mese || {}).map(([k, v]) => v + ' ' + k.replace(/_/g, ' ')).join(', ')) + '</span><b>Stile visivo</b><span>' + e(L.stile_visivo || '') + '</span>' + ((L.da_chiedere || []).length ? '<b>Mi serve sapere</b><span>' + e(L.da_chiedere.join(' · ')) + '</span>' : '') + '</div>'; })() : '<p class="mut">Chiara la scrive al primo lavoro social per questo cliente, oppure adesso.</p>') +
      '<button class="sec" id="c_lin" style="width:auto;margin-top:10px">' + (C.linea ? 'Chiara, riscrivila' : 'Chiara, scrivila adesso') + '</button></div>' +
    '<h2>📸 Instagram del cliente</h2><div class="card">' + (C.ig_user_id ? '<p style="margin-top:0">Collegato: <b>@' + e(C.ig_username || C.ig_user_id) + '</b>. I suoi post e caroselli approvati si possono programmare su questo account.</p><button class="sec" id="c_igno" style="width:auto">Scollega</button>' : '<p class="mut" style="margin-top:0">Nessun account collegato. Cerco gli account Instagram già aggiunti all’agenzia su Meta.</p><button class="sec" id="c_igc" style="width:auto">Cerca gli account</button>') + '<div id="c_igl" style="margin-top:10px"></div><div id="c_iger" class="err"></div></div>' +
    '<h2>🖼 Immagine di stile per i post</h2><div class="card"><p class="mut" style="margin-top:0">Carica un’immagine che mostra lo stile che vuoi (anche fatta con un altro strumento). Chiara la guarda e ne ricava le regole grafiche: da lì in poi post e caroselli di questo cliente seguono quello stile.</p><div id="c_st"></div>' +
    '<div class="riga" style="gap:10px;flex-wrap:wrap;align-items:center;margin-top:10px"><input type="file" id="c_sf" accept="image/*" style="flex:1;min-width:200px"><label style="display:flex;gap:6px;align-items:center;margin:0;font-weight:400"><input type="checkbox" id="c_sc" style="width:auto"> prendi anche i colori dall’immagine</label><button id="c_sgo" style="width:auto">Carica e analizza</button></div><div id="c_sr" class="mut" style="margin-top:6px"></div></div>' +
    '<h2>🎨 Colori del cliente</h2><div class="card"><p class="mut" style="margin-top:0">Valgono per tutti i suoi caroselli, post e reel. Cambia lo stile grafico, i colori restano questi.' + (C.colori ? (C.colori.fissati === 'johnny' ? ' Li hai scelti tu.' : ' Li ha fissati l’agenzia dalla nicchia: cambiali se il cliente ha colori di marca.') : ' Non ancora fissati: al primo contenuto l’agenzia sceglie una palette adatta alla nicchia.') + '</p>' +
      '<div class="riga" style="gap:14px;flex-wrap:wrap;align-items:end"><div><label>Accento</label><input type="color" id="c_ca" value="' + e(C.colori?.accento || '#0E9F9A') + '" style="width:70px;height:44px;padding:2px"></div><div><label>Fondo chiaro</label><input type="color" id="c_cc" value="' + e(C.colori?.chiaro || '#F6F4EF') + '" style="width:70px;height:44px;padding:2px"></div><div><label>Scuro</label><input type="color" id="c_cs" value="' + e(C.colori?.scuro || '#16181A') + '" style="width:70px;height:44px;padding:2px"></div>' +
      '<button id="c_csal" style="width:auto">Salva i colori di marca</button></div>' +
      '<label style="margin-top:14px">Oppure una palette dell’archivio</label><div class="riga" style="gap:8px"><select id="c_cp" style="flex:1"><option value="">— scegli —</option>' + (C.palette_archivio || []).map((x) => '<option value="' + e(x.k) + '"' + (C.colori?.nome === x.k ? ' selected' : '') + '>' + e(x.k.replace(/_/g, ' ')) + ' · ' + e(x.mood) + '</option>').join('') + '</select><button class="sec" id="c_cpal" style="width:auto">Usa questa</button><button class="sec" id="c_cno" style="width:auto">Azzera</button></div><div id="c_cer" class="err"></div></div>' +
    '<details class="card"' + (C.scheda || scrive ? '' : ' open') + '><summary><b>✏️ Modifica la scheda a mano</b></summary><textarea id="c_sc" style="min-height:260px">' + e(C.scheda || '') + '</textarea><button id="c_salva" style="margin-top:8px">Salva</button></details>' +
    '<div class="card"><b>🪪 Fai aggiornare la scheda a Bianca</b> <button class="sec" id="c_fd" style="width:auto;float:right">Fatti fare le domande</button><textarea id="c_in" placeholder="Nuove informazioni, regole, cose da evitare…" style="margin-top:8px"></textarea><button class="sec" id="c_br" style="margin-top:8px">Manda a Bianca</button></div>' +
    '<label>Note per tutti gli agenti</label><textarea id="c_no" style="min-height:60px">' + e(C.note || '') + '</textarea><button class="sec" id="c_nos" style="margin-top:8px">Salva note</button>' +
    '<h2>Incarichi</h2>' + (C.incarichi.map((I) => '<a class="card lav" href="#/incarico/' + I.id + '">' + (AGENTI[I.agente]?.i || '') + ' <b>#' + I.id + ' · ' + e(I.titolo) + '</b> <span class="pill">' + (ST_INC[I.stato] || I.stato) + '</span></a>').join('') || '<p class="mut">Nessuno.</p>') +
    '<h2>Contenuti</h2>' + (C.contenuti.map((c) => '<div class="card"><span class="pill">' + e(c.tipo) + '</span> <b>' + e(c.titolo || '') + '</b> <span class="mut">' + e(c.data || '') + ' · ' + e(c.stato.replace('_', ' ')) + '</span></div>').join('') || '<p class="mut">Nessuno.</p>');
  $('#c_lin').onclick = async () => { const b = $('#c_lin'); b.disabled = true; b.textContent = 'Chiara ci sta lavorando…'; try { await chiama('/api/clienti/' + id + '/linea', { method: 'POST', body: {} }); rotta(); } catch (x) { alert(x.message); b.disabled = false; } };
  // IMMAGINE DI STILE: mostra quella in uso e le regole ricavate; carica una nuova (rimpicciolita nel browser prima dell'invio)
  const mostraStile = (st) => { $('#c_st').innerHTML = st && st.descrizione ? '<div class="riga" style="gap:14px;align-items:flex-start;flex-wrap:wrap"><img src="/api/clienti/' + id + '/stile-immagine?t=' + Date.now() + '" style="width:130px;border-radius:10px" alt="immagine di stile">' +
    '<div style="flex:1;min-width:220px"><b>Stile in uso</b><p style="margin:4px 0">' + e(st.descrizione) + '</p>' + ((st.direttive || []).length ? '<details><summary>Le regole che seguono i post (' + st.direttive.length + ')</summary><ul style="margin:6px 0 0 18px">' + st.direttive.map((x) => '<li>' + e(x) + '</li>').join('') + '</ul></details>' : '') +
    '<p class="mut" style="margin:6px 0">' + (st.tema ? 'Tema grafico: ' + e(st.tema) + '. ' : '') + (st.usa_colori ? 'Colori presi dall’immagine.' : 'Colori del cliente invariati.') + '</p>' +
    (st.palette ? '<div class="riga" style="gap:6px">' + ['chiaro', 'scuro', 'accento', 'secondario'].filter((k) => st.palette[k]).map((k) => '<span title="' + k + ' ' + st.palette[k] + '" style="width:26px;height:26px;border-radius:6px;border:1px solid #0002;background:' + st.palette[k] + '"></span>').join('') + '</div>' : '') +
    '<button class="sec" id="c_sx" style="width:auto;margin-top:8px">Togli questo stile</button></div></div>' : '<p class="mut" style="margin:0">Nessuna immagine caricata: i post usano lo stile scelto dall’agenzia.</p>';
    if ($('#c_sx')) $('#c_sx').onclick = async () => { if (!confirm('Tolgo l’immagine di stile? I post tornano allo stile scelto dall’agenzia. I colori del cliente non cambiano.')) return; try { await chiama('/api/clienti/' + id + '/stile-immagine', { method: 'DELETE' }); mostraStile(null); } catch (x) { alert(x.message); } }; };
  mostraStile(C.stile_post ? JSON.parse(C.stile_post) : null);
  $('#c_sgo').onclick = async () => { const f = $('#c_sf').files[0], R = $('#c_sr'), b = $('#c_sgo'); if (!f) { R.textContent = 'Scegli prima un’immagine.'; return; }
    b.disabled = true; R.textContent = 'Preparo l’immagine…';
    try {
      const img = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error('non riesco ad aprire questa immagine')); i.src = URL.createObjectURL(f); });
      const k = Math.min(1, 1400 / Math.max(img.width, img.height)), cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      R.textContent = 'Chiara guarda l’immagine e scrive le regole… (circa 20 secondi)';
      const r = await chiama('/api/clienti/' + id + '/stile-immagine', { method: 'POST', body: { immagine: cv.toDataURL('image/jpeg', 0.86), usa_colori: $('#c_sc').checked } });
      mostraStile(r.stile); R.textContent = 'Fatto: i prossimi post di questo cliente seguono questo stile.'; $('#c_sf').value = '';
    } catch (x) { R.textContent = 'Non riuscito: ' + x.message; }
    b.disabled = false; };
  // Bianca fa le domande prima di scrivere la scheda
  const DOM = C.domande ? JSON.parse(C.domande) : null;
  const mostraDomande = (D) => {
    $('#c_dom').innerHTML = '<h2>🪪 Bianca ha qualche domanda</h2><div class="card"><p class="mut" style="margin-top:0">Rispondi a quelle che sai, anche in due parole: così la scheda esce pulita e completa. Quelle che lasci vuote Bianca le segna come “da chiedere”.</p>' +
      (D.domande || []).map((x) => '<label>' + x.id + '. ' + e(x.domanda) + '</label><textarea class="c_dr" data-i="' + x.id + '" style="min-height:54px" placeholder="' + e(x.esempio ? 'Es. ' + x.esempio : '') + '"></textarea>').join('') +
      '<label>Altro da aggiungere (facoltativo)</label><textarea id="c_dx" style="min-height:54px"></textarea>' +
      '<div class="riga" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button id="c_dgo" style="width:auto">Scrivi la scheda</button><button class="sec" id="c_dno" style="width:auto">Salta le domande</button></div><div id="c_der" class="err"></div></div>';
    const manda = async (vuote) => {
      const risposte = {}; if (!vuote) document.querySelectorAll('.c_dr').forEach((x) => { if (x.value.trim()) risposte[x.dataset.i] = x.value.trim(); });
      $('#c_dgo').disabled = true;
      try { await chiama('/api/clienti/' + id + '/risposte', { method: 'POST', body: { risposte, extra: $('#c_dx').value } }); rotta(); } catch (x) { $('#c_der').textContent = x.message; $('#c_dgo').disabled = false; }
    };
    $('#c_dgo').onclick = () => manda(false); $('#c_dno').onclick = () => manda(true);
  };
  const chiediDomande = async (corpo) => {
    $('#c_dom').innerHTML = '<div class="card"><b>🪪 Bianca sta preparando le domande…</b><p class="mut">Qualche secondo.</p></div>';
    try { mostraDomande(await chiama('/api/clienti/' + id + '/domande', { method: 'POST', body: corpo || {} })); } catch (x) { $('#c_dom').innerHTML = '<div class="card err">' + e(x.message) + '</div>'; }
  };
  if (DOM && DOM.stato === 'pronte' && !scrive) mostraDomande(DOM);
  else if (DOM && DOM.stato === 'da_fare' && !scrive) chiediDomande();
  $('#c_fd').onclick = () => { chiediDomande({ rifai: true, info: $('#c_in').value }); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  $('#c_salva').onclick = async () => { $('#c_salva').disabled = true; try { await chiama('/api/clienti/' + id, { method: 'PUT', body: { scheda: $('#c_sc').value } }); MEMO.clear(); rotta(); } catch (x) { $('#c_salva').disabled = false; alert(x.message); } };
  if (scrive) timer = setTimeout(() => { MEMO.clear(); rotta(); }, 6000);
  const salvaIg = async (ig) => { try { await chiama('/api/clienti/' + id, { method: 'PUT', body: { ig } }); rotta(); } catch (x) { $('#c_iger').textContent = x.message; } };
  if ($('#c_igno')) $('#c_igno').onclick = () => salvaIg(null);
  if ($('#c_igc')) $('#c_igc').onclick = async () => {
    $('#c_igc').disabled = true; $('#c_iger').textContent = '';
    try {
      const R = await chiama('/api/instagram/conti');
      const K = (R.conti || []).filter((x) => x.ig_user_id && !x.errore);
      const senza = (R.conti || []).filter((x) => x.errore).map((x) => x.ig_user_id + ' (' + x.errore + ')');
      $('#c_igl').innerHTML = (K.map((x) => '<div class="riga" style="gap:10px;margin:6px 0"><b style="flex:1">@' + e(x.username || '') + '</b><span class="mut">' + e(x.predefinito ? 'il tuo profilo' : (x.pagina || '')) + '</span><button class="c_igs" data-i="' + e(x.ig_user_id) + '" style="width:auto">Collega</button></div>').join('') || '<p class="mut">Nessun account trovato.</p>') +
        (senza.length ? '<p class="err">Account con token non valido: ' + e(senza.join(', ')) + '</p>' : '') +
        '<p class="mut">Non vedi l’account giusto? Va aggiunto su Meta (Genera i token d’accesso → Aggiungi account) e il suo token salvato su Cloudflare nel modulo momento-instagram come secret IG_TOKEN_ seguito dal numero dell’account.</p>';
      document.querySelectorAll('.c_igs').forEach((b) => { b.onclick = () => salvaIg({ ig_user_id: b.dataset.i }); });
    } catch (x) { $('#c_iger').textContent = x.message; }
    $('#c_igc').disabled = false;
  };
  const salvaColori = async (colori) => { try { await chiama('/api/clienti/' + id, { method: 'PUT', body: { colori } }); rotta(); } catch (x) { $('#c_cer').textContent = x.message; } };
  $('#c_csal').onclick = () => salvaColori({ accento: $('#c_ca').value, chiaro: $('#c_cc').value, scuro: $('#c_cs').value });
  $('#c_cpal').onclick = () => { if ($('#c_cp').value) salvaColori({ palette: $('#c_cp').value }); };
  $('#c_cno').onclick = () => salvaColori(null);
  $('#c_cp').onchange = () => { const x = (C.palette_archivio || []).find((y) => y.k === $('#c_cp').value); if (x) { $('#c_ca').value = x.c.accento; $('#c_cc').value = x.c.chiaro; $('#c_cs').value = x.c.scuro; } };
  $('#c_nos').onclick = async () => { await chiama('/api/clienti/' + id, { method: 'PUT', body: { note: $('#c_no').value } }); $('#c_nos').textContent = 'Salvate ✓'; };
  $('#c_br').onclick = async () => { const r = await chiama('/api/clienti/' + id + '/scheda', { method: 'POST', body: { info: $('#c_in').value } }); location.hash = '#/incarico/' + r.id; };
  $('#c_del').onclick = async () => { if (!confirm('Eliminare il cliente dall’agenzia? (nel gestionale resta)')) return; await chiama('/api/clienti/' + id, { method: 'DELETE' }); location.hash = '#/clienti'; };
}

async function chatPagina(canale) {
  if (!AGENTI.capo) { const R = await chiama('/api/azienda'); Object.assign(AGENTI, R.squadra); }
  const A = AGENTI[canale];
  const M = await chiama('/api/chat/' + canale);
  const es = canale === 'gestionale' ? ['Segnami uno shooting il 12 da Torretta alle 9', 'Nuovo cliente Pizzeria Da Gino, referente Gino Rossi, 333 1234567', 'Cosa abbiamo in calendario questa settimana?'] : ['Fammi un preventivo per Da Gino: 8 reel e 2 shooting foto', 'Chi ci deve ancora pagare?', 'Registra un’uscita di 49 € per Canva, oggi'];
  $('#app').innerHTML = (canale === 'capo' ? '<div class="riga"><a class="mut" href="#/agenzia">← Agenzia</a><span style="flex:1"></span><button class="sec" id="ch_pul">Nuova chat</button></div>' : SCHEDE_G('#/chat/' + canale) + '<div class="riga"><span style="flex:1"></span><button class="sec" id="ch_pul">Nuova chat</button></div>') + '<h1>' + A.i + ' ' + e(A.n) + ' · ' + e(A.r) + '</h1><div class="mut">' + e(A.d) + '</div>' +
    '<div id="ch_m" class="card" style="max-height:55vh;overflow:auto">' + (M.map((x) => '<div style="margin:8px 0;' + (x.ruolo === 'user' ? 'text-align:right' : '') + '"><span style="display:inline-block;padding:8px 12px;border-radius:12px;white-space:pre-wrap;text-align:left;background:' + (x.ruolo === 'user' ? 'var(--teal);color:#fff' : '#f1eee8') + '">' + e(x.testo) + '</span></div>').join('') || '<div class="mut">Scrivigli cosa fare, per esempio:<ul>' + es.map((x) => '<li>' + e(x) + '</li>').join('') + '</ul></div>') + '</div>' +
    '<div class="riga"><textarea id="ch_t" style="flex:1;min-height:60px" placeholder="Scrivi a ' + e(A.n) + '…"></textarea><button id="ch_go">Invia</button></div><div id="ch_er" class="err"></div>';
  const box = $('#ch_m'); box.scrollTop = box.scrollHeight;
  $('#ch_go').onclick = async () => {
    const t = $('#ch_t').value.trim(); if (!t) return;
    $('#ch_go').disabled = true;
    box.innerHTML += '<div style="text-align:right;margin:8px 0"><span style="display:inline-block;padding:8px 12px;border-radius:12px;background:var(--teal);color:#fff;white-space:pre-wrap;text-align:left">' + e(t) + '</span></div><div class="mut" id="ch_w">' + e(A.n) + ' sta lavorando sul gestionale…</div>';
    box.scrollTop = box.scrollHeight; $('#ch_t').value = '';
    try { await chiama('/api/chat/' + canale, { method: 'POST', body: { testo: t } }); rotta(); }
    catch (x) { $('#ch_er').textContent = x.message; $('#ch_go').disabled = false; }
  };
  $('#ch_pul').onclick = async () => { await chiama('/api/chat/' + canale, { method: 'DELETE' }); rotta(); };
}

// notifiche push: su iPhone funzionano solo con l'app aggiunta alla schermata Home (Condividi → Aggiungi a Home)
async function attivaNotifiche() {
  const iOS = /iPhone|iPad/.test(navigator.userAgent), installata = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return alert(iOS && !installata ? 'Su iPhone: tocca Condividi ▸ "Aggiungi alla schermata Home", apri l\\'agenzia dall\\'icona Momento AI e premi di nuovo questo bottone.' : 'Questo browser non supporta le notifiche.');
  try {
    const { chiave } = await chiama('/api/notifiche/chiave');
    if (!chiave) return alert('Le notifiche non sono ancora configurate sul server.');
    if ((await Notification.requestPermission()) !== 'granted') return alert('Permesso negato: riattiva le notifiche per Momento AI nelle impostazioni del telefono.');
    const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    await navigator.serviceWorker.ready;
    const k = Uint8Array.from(atob(chiave.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((chiave.length + 3) % 4)), (c) => c.charCodeAt(0));
    const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: k });
    await chiama('/api/notifiche/iscrivi', { method: 'POST', body: { endpoint: sub.endpoint, dispositivo: navigator.userAgent.slice(0, 120) } });
    await chiama('/api/notifiche/prova', { method: 'POST', body: {} });
    alert('Fatto: ti è arrivata una notifica di prova. Da ora ti avviso quando qualcosa aspetta la tua approvazione.');
  } catch (x) { alert('Non riesco ad attivarle: ' + x.message); }
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});

async function rotta(ev) {
  clearTimeout(timer);
  VELOCE = !!(ev && ev.type === 'hashchange'); // solo quando sei tu a cambiare pagina
  const h = location.hash || '#/';
  // l'accesso si ricontrolla al massimo una volta al minuto: una richiesta in meno a ogni pagina e a ogni aggiornamento
  if (!window._dentro || Date.now() - window._dentro > 60000) {
    const s = await fetch('/api/stato').then((r) => r.json());
    if (!s.dentro) { window._dentro = 0; return accesso(); }
    window._dentro = Date.now();
  }
  menu(true);
  try {
    if (h.startsWith('#/lavoro/')) await dettaglio(h.split('/')[2]);
    else if (h === '#/nuovo') nuovo();
    else if (h === '#/impostazioni') await impostazioni();
    else if (h === '#/lavori') await lista();
    else if (h === '#/reel') await lista();
    else if (h.startsWith('#/agente/')) await agentePagina(h.split('/')[2]);
    else if (h.startsWith('#/incarico/')) await incarico(h.split('/')[2]);
    else if (h === '#/approvazioni') await approvazioni();
    else if (h === '#/approvati') await approvatiPagina();
    else if (h === '#/lavorazione') await lavorazionePagina();
    else if (h === '#/calendario') await calendarioPagina();
    else if (h === '#/archivio' || h.startsWith('#/archivio/')) await archivioPagina(decodeURIComponent(h.slice(11)));
    else if (h === '#/riunioni') await riunioniPagina();
    else if (h === '#/profilo') await profiloPagina();
    else if (h.startsWith('#/profilo/')) await profiloDettaglio(h.split('/')[2]);
    else if (h.startsWith('#/riunione/')) await riunionePagina(h.split('/')[2]);
    else if (h === '#/clienti') await clientiPagina();
    else if (h.startsWith('#/cliente/')) await clientePagina(h.split('/')[2]);
    else if (h === '#/gestionale') gestionalePagina();
    else if (h === '#/post') await postLista();
    else if (h === '#/post/nuovo') await postNuovo();
    else if (h.startsWith('#/post/')) await postDettaglio(h.split('/')[2]);
    else if (h.startsWith('#/chat/')) await chatPagina(h.split('/')[2]);
    else if (h.startsWith('#/costi')) await costiPagina(Number(h.split('/')[2]) || 30);
    else if (h === '#/copioni') await piani();
    else if (h === '#/copioni/nuovo') nuovoPiano();
    else if (h.startsWith('#/copioni/')) await piano(h.split('/')[2]);
    else if (h === '#/agenzia') await azienda();
    else if (h === '#/richiesta') await nuovoArgomento();
    else await dashboard();
  } catch (x) { if (x.message !== 'accesso') $('#app').innerHTML = '<div class="card err">' + e(x.message) + '</div>'; }
  VELOCE = false;
}
addEventListener('hashchange', rotta);
rotta();
</script></body></html>`;
