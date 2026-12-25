(()=>{const header=document.querySelector('header.top');if(!header)return;const nav=header.querySelector('nav');if(!nav)return;nav.className='arcade-nav';nav.id='arcade-main-nav';nav.setAttribute('aria-label','Main navigation');nav.querySelectorAll('a').forEach(a=>{a.className='arcade-nav-link';a.innerHTML=a.textContent.trim();});const toggle=document.createElement('button');toggle.type='button';toggle.className='arcade-nav-toggle';toggle.setAttribute('aria-controls',nav.id);toggle.setAttribute('aria-expanded','true');toggle.innerHTML='<span class="arcade-nav-toggle-label">MENU</span><span class="arcade-nav-chevron" aria-hidden="true">⌄</span>';nav.parentNode.insertBefore(toggle,nav);const style=document.createElement('style');style.textContent=`header.top{position:relative;display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:9px 10px;border:1px solid #65452f;border-radius:18px;background:linear-gradient(110deg,#291b12ef,#17100def);box-shadow:0 10px 28px #0005,inset 0 1px #ffffff0c;backdrop-filter:blur(12px)}header.top:after{content:"";position:absolute;left:14px;right:14px;bottom:-1px;height:1px;background:linear-gradient(90deg,transparent,#ffad55aa,#e8794266,transparent);pointer-events:none}header.top .brand{display:flex;align-items:center;flex:1 1 auto;min-width:0;gap:9px;color:#fff4e8;font-weight:950;font-size:13px;letter-spacing:.12em;text-decoration:none}header.top .brand em,header.top .brand span{color:#ffad55;font-style:normal}header.top .arcade-nav-toggle{display:none;align-items:center;justify-content:center;gap:9px;min-height:40px;padding:8px 13px;border:1px solid #80512f;border-radius:11px;background:#302014;color:#ffdfbd;font-size:11px;font-weight:900;letter-spacing:.12em;cursor:pointer;transition:background .16s,border-color .16s,transform .16s}header.top .arcade-nav-toggle:hover{background:#49301c;border-color:#c1844d;transform:translateY(-1px)}header.top .arcade-nav{display:flex;align-items:center;justify-content:flex-end;gap:5px;min-width:0;padding:4px;border:1px solid #513824;border-radius:14px;background:#100c09a8}header.top .arcade-nav-link{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:8px 12px;border:1px solid transparent;border-radius:10px;color:#c7ad98;text-decoration:none;font-size:12px;font-weight:800;letter-spacing:.025em;white-space:nowrap;transition:color .16s,background .16s,border-color .16s,transform .16s,box-shadow .16s}header.top .arcade-nav-link:hover{color:#fff0dc;border-color:#95643b;background:linear-gradient(135deg,#49301d,#302014);transform:translateY(-2px);box-shadow:0 5px 13px #0004}header.top .arcade-nav-link[aria-current=page]{color:#fff0dc;border-color:#986238;background:linear-gradient(135deg,#68401f,#3b2415);box-shadow:0 3px 12px #e8794226,inset 0 1px #ffffff18}header.top .arcade-nav-link:focus-visible,header.top .arcade-nav-toggle:focus-visible{outline:2px solid #ffc27e;outline-offset:3px}@media(max-width:620px){header.top{gap:8px;padding:8px;border-radius:15px}header.top .brand{font-size:11px;gap:7px}header.top .owl-logo{width:34px;height:34px}header.top .owl-zoom-trigger{width:38px;height:38px}header.top .arcade-nav-toggle{display:inline-flex}header.top .arcade-nav{display:none;flex:1 1 100%;width:100%;justify-content:stretch;flex-wrap:wrap;gap:4px;padding:4px}header.top.nav-open .arcade-nav{display:flex}header.top .arcade-nav-link{flex:1 1 calc(50% - 4px);min-height:42px;padding:8px 10px;font-size:12px}header.top .arcade-nav-chevron{display:inline-block;transition:transform .18s}header.top.nav-open .arcade-nav-chevron{transform:rotate(180deg)}header.top .status{margin-left:auto}}@media(max-width:360px){header.top .brand{font-size:10px;letter-spacing:.08em}header.top .arcade-nav-link{font-size:11px}}@media(prefers-reduced-motion:reduce){header.top .arcade-nav-link,header.top .arcade-nav-toggle,header.top .arcade-nav-chevron{transition:none}}`;document.head.appendChild(style);
/* Shared Scorched Owl page design system */
const polish=document.createElement('style');
polish.textContent=`
:root{--owl-ink:#100c09;--owl-panel:#21170f;--owl-panel-hi:#2b1c12;--owl-line:#76502e;--owl-ember:#ffad55;--owl-muted:#c7ad98}
body{background-image:radial-gradient(ellipse at 50% -16%,#6b391d 0,transparent 47%),radial-gradient(ellipse at 100% 42%,#3a2418 0,transparent 38%),linear-gradient(180deg,#120d09,#0d0a08 76%);background-attachment:fixed}
main.wrap{padding-top:16px;padding-bottom:max(38px,env(safe-area-inset-bottom))}
header.top{margin-bottom:clamp(22px,4vw,34px)}
.hero{position:relative;isolation:isolate;margin:0 0 22px;padding:clamp(20px,4vw,30px) clamp(18px,4vw,30px);overflow:hidden;border:1px solid #68462f;border-radius:22px;background:linear-gradient(115deg,#2c1c12ed,#1a110ceF 72%);box-shadow:0 16px 38px #0005,inset 0 1px #ffffff10}
.hero:before{content:"";position:absolute;z-index:-1;right:-70px;top:-115px;width:270px;height:270px;border-radius:50%;background:radial-gradient(circle,#e8794230 0,transparent 68%);pointer-events:none}
.hero:after{content:"";position:absolute;left:22px;right:22px;bottom:0;height:1px;background:linear-gradient(90deg,transparent,#ffad5588,transparent)}
.hero .eyebrow{font-size:10px;letter-spacing:.2em;font-weight:950;color:#ffbd78}
.hero h1{margin:8px 0 10px;font-size:clamp(36px,7vw,58px);line-height:1.02;letter-spacing:-.055em;font-weight:950;background:linear-gradient(100deg,#fff4e8 0%,#ffd09a 54%,#e87942 100%);color:transparent;background-clip:text}
.hero p{max-width:62ch;margin:0;color:#d1b9a3;font-size:clamp(14px,2vw,16px);line-height:1.65}
.panel{border:1px solid #67462f!important;border-radius:22px!important;background:linear-gradient(145deg,#251910f5,#17100cf7)!important;box-shadow:0 18px 48px #0007,inset 0 1px #ffffff0c!important}
.gamehead{align-items:center}
.gamehead h2{letter-spacing:-.035em}
.turnbar{min-height:54px}
.turnbar strong,.turnbar .turn{font-size:15px;font-weight:900;letter-spacing:.01em}
.turnbar .pill,.turnbar .turn-pill,.mode-pill{border:1px solid #956238;background:linear-gradient(135deg,#52331b,#2b1b11);color:#ffd3a5;box-shadow:inset 0 1px #ffffff12}
.message,.hint{border-radius:13px;line-height:1.55}
.message{border:1px solid #76502e;background:linear-gradient(110deg,#302014,#1c130d);color:#f1d5b8;padding:12px 14px}
.rules{margin:16px 0 0;border:1px solid #60432d;border-radius:16px;background:linear-gradient(120deg,#21160f,#17100c);overflow:hidden}
.rules>summary{padding:15px 17px;color:#ffd09a;font-weight:850;cursor:pointer;list-style:none}
.rules>summary::-webkit-details-marker{display:none}
.rules>summary:after{content:"＋";float:right;color:#ffbd78;font-size:18px;line-height:1}
.rules[open]>summary:after{content:"−"}
.rules>ul,.rules>div{padding:0 20px 17px;color:#c7ad98;line-height:1.65}
.rules li+li{margin-top:8px}
button{transition:transform .15s ease,border-color .15s ease,background .15s ease,box-shadow .15s ease}
button:not(:disabled):hover{border-color:#bd8050;box-shadow:0 5px 16px #0004}
button:not(:disabled):active{transform:translateY(1px) scale(.985)}
button:disabled{filter:saturate(.55)}
input{accent-color:#ffad55}
.status{display:inline-flex;align-items:center;min-height:30px;padding:5px 10px;border:1px solid #68472f;border-radius:99px;background:#17100dcc;color:#d8b99e;font-size:10px;font-weight:900;letter-spacing:.08em;white-space:nowrap}
.footer{padding-top:18px;border-top:1px solid #76502e55}
@media(max-width:620px){
 .hero{margin-bottom:14px;border-radius:18px;padding:19px 17px}
 .panel{border-radius:18px!important}
 .turnbar{gap:8px}
 .rules>summary{padding:14px}
}
@media(prefers-reduced-motion:reduce){button{transition:none}}
`;
document.head.appendChild(polish);const mobile=()=>matchMedia('(max-width:620px)').matches;function setOpen(open){header.classList.toggle('nav-open',open);toggle.setAttribute('aria-expanded',String(open));toggle.querySelector('.arcade-nav-toggle-label').textContent=open?'CLOSE':'MENU';}setOpen(!mobile());toggle.addEventListener('click',()=>setOpen(toggle.getAttribute('aria-expanded')!=='true'));window.addEventListener('resize',()=>{if(!mobile())setOpen(true);else if(!toggle.matches(':focus'))setOpen(false);});nav.addEventListener('click',e=>{if(e.target.closest('a')&&mobile())setOpen(false);});})();