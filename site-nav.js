(()=>{const adBootstrap=document.createElement('script');adBootstrap.src='adsense.js';adBootstrap.async=true;document.head.appendChild(adBootstrap);const header=document.querySelector('header.top');if(!header)return;const nav=header.querySelector('nav');if(!nav)return;nav.className='arcade-nav';nav.id='arcade-main-nav';nav.setAttribute('aria-label','Main navigation');const page=(location.pathname.split('/').pop()||'index.html').toLowerCase();const link=(href,label)=>'<a class="arcade-nav-link" href="'+href+'"'+((page===href||(href==='./'&&(page===''||page==='index.html')))?' aria-current="page"':'')+'>'+label+'</a>';nav.innerHTML=link('./','Home')+'<details class="arcade-nav-group '+(['pong.html','goldshunt.html','hive.html'].includes(page)?'has-current':'')+'"><summary>2 Player <span aria-hidden="true">⌄</span></summary><div class="arcade-nav-menu">'+link('pong.html','Pong')+link('goldshunt.html','GoldShunt')+link('hive.html','Hexwild')+'</div></details><details class="arcade-nav-group" '+(['letter-magnets.html','snake-coins.html'].includes(page)?'open':'')+'><summary>Casual Games <span aria-hidden="true">⌄</span></summary><div class="arcade-nav-menu">'+link('letter-magnets.html','Letter Magnets')+link('snake-coins.html','Snaky Dragons')+'</div></details>';const style=document.createElement('style');style.textContent=`header.top{position:relative;display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:9px 10px;border:1px solid #65452f;border-radius:18px;background:linear-gradient(110deg,#291b12ef,#17100def);box-shadow:0 10px 28px #0005,inset 0 1px #ffffff0c;backdrop-filter:blur(12px)}header.top:after{content:"";position:absolute;left:14px;right:14px;bottom:-1px;height:1px;background:linear-gradient(90deg,transparent,#ffad55aa,#e8794266,transparent);pointer-events:none}header.top .brand{display:flex;align-items:center;flex:1 1 auto;min-width:0;gap:9px;color:#fff4e8;font-weight:950;font-size:13px;letter-spacing:.12em;text-decoration:none}header.top .brand em,header.top .brand span{color:#ffad55;font-style:normal}header.top .arcade-nav-toggle{display:none;align-items:center;justify-content:center;gap:9px;min-height:40px;padding:8px 13px;border:1px solid #80512f;border-radius:11px;background:#302014;color:#ffdfbd;font-size:11px;font-weight:900;letter-spacing:.12em;cursor:pointer;transition:background .16s,border-color .16s,transform .16s}header.top .arcade-nav-toggle:hover{background:#49301c;border-color:#c1844d;transform:translateY(-1px)}header.top .arcade-nav{display:flex;align-items:center;justify-content:flex-end;gap:5px;min-width:0;padding:4px;border:1px solid #513824;border-radius:14px;background:#100c09a8}header.top .arcade-nav-link{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:8px 12px;border:1px solid transparent;border-radius:10px;color:#c7ad98;text-decoration:none;font-size:12px;font-weight:800;letter-spacing:.025em;white-space:nowrap;transition:color .16s,background .16s,border-color .16s,transform .16s,box-shadow .16s}header.top .arcade-nav-link:hover{color:#fff0dc;border-color:#95643b;background:linear-gradient(135deg,#49301d,#302014);transform:translateY(-2px);box-shadow:0 5px 13px #0004}header.top .arcade-nav-link[aria-current=page]{color:#fff0dc;border-color:#986238;background:linear-gradient(135deg,#68401f,#3b2415);box-shadow:0 3px 12px #e8794226,inset 0 1px #ffffff18}header.top .arcade-nav-link:focus-visible,header.top .arcade-nav-toggle:focus-visible{outline:2px solid #ffc27e;outline-offset:3px}header.top .arcade-nav-group{position:relative;display:flex;align-items:center}header.top .arcade-nav-group>summary{display:flex;align-items:center;gap:7px;min-height:40px;padding:8px 12px;border:1px solid transparent;border-radius:10px;color:#ffd09a;font-size:12px;font-weight:850;white-space:nowrap;cursor:pointer;list-style:none}header.top .arcade-nav-group>summary::-webkit-details-marker{display:none}header.top .arcade-nav-group>summary:hover,header.top .arcade-nav-group[open]>summary,header.top .arcade-nav-group.has-current>summary{border-color:#76502e;background:#392417;color:#fff0dc}header.top .arcade-nav-menu{position:absolute;z-index:80;top:calc(100% + 7px);left:0;display:grid;min-width:158px;gap:3px;padding:6px;border:1px solid #76502e;border-radius:12px;background:#1b120c;box-shadow:0 12px 28px #0009}header.top .arcade-nav-menu .arcade-nav-link{justify-content:flex-start;min-height:38px}header.top .arcade-nav-group[open] .arcade-nav-menu{animation:owl-rise .14s ease both}@media(max-width:620px){header.top .arcade-nav-group{flex:0 0 auto}header.top .arcade-nav-group>summary{width:100%;justify-content:center;min-height:42px;padding:8px 10px}header.top .arcade-nav-menu{left:0;right:0;min-width:0}header.top .arcade-nav-group .arcade-nav-link{width:100%;flex:auto}header.top{gap:8px;padding:8px;border-radius:15px}header.top .brand{font-size:11px;gap:7px}header.top .owl-logo{width:48px;height:48px}header.top .owl-zoom-trigger{width:38px;height:38px}header.top .arcade-nav-toggle{display:inline-flex}header.top .arcade-nav{display:none;flex:1 1 100%;width:100%;justify-content:stretch;flex-wrap:wrap;gap:4px;padding:4px}header.top.nav-open .arcade-nav{display:flex}header.top .arcade-nav-link{flex:1 1 calc(50% - 4px);min-height:42px;padding:8px 10px;font-size:12px}header.top .arcade-nav-chevron{display:inline-block;transition:transform .18s}header.top.nav-open .arcade-nav-chevron{transform:rotate(180deg)}header.top .status{margin-left:auto}}@media(max-width:360px){header.top .brand{font-size:10px;letter-spacing:.08em}header.top .arcade-nav-link{font-size:11px}}@media(prefers-reduced-motion:reduce){header.top .arcade-nav-link,header.top .arcade-nav-toggle,header.top .arcade-nav-chevron,header.top .arcade-nav-group[open] .arcade-nav-menu{transition:none;animation:none}}`;document.head.appendChild(style);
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
document.head.appendChild(polish);
/* Modern interaction, motion and responsive refinements */
const refinement=document.createElement('style');
refinement.textContent=`
:root{scroll-behavior:smooth;scroll-padding-top:88px}
@media(prefers-reduced-motion:reduce){:root{scroll-behavior:auto}}
@view-transition{navigation:auto}
::view-transition-old(root){animation:owl-page-out .16s ease both}
::view-transition-new(root){animation:owl-page-in .24s cubic-bezier(.2,.75,.25,1) both}
@keyframes owl-page-in{from{opacity:.7;transform:translateY(5px)}to{opacity:1;transform:none}}
@keyframes owl-page-out{to{opacity:.88}}
@keyframes owl-rise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
@media(prefers-reduced-motion:reduce){::view-transition-old(root),::view-transition-new(root){animation:none}}
header.top{position:sticky;top:8px;z-index:30;backdrop-filter:blur(18px) saturate(1.25);-webkit-backdrop-filter:blur(18px) saturate(1.25)}
.hero{animation:owl-rise .42s cubic-bezier(.2,.75,.25,1) both}
.panel{animation:owl-rise .48s .05s cubic-bezier(.2,.75,.25,1) both}
.game-card{will-change:transform}
.game-card:focus-visible{outline:3px solid #ffc27e;outline-offset:4px;transform:translateY(-3px);border-color:#d18c50}
.game-card .play span{display:inline-block;transition:transform .18s ease}
.game-card:hover .play span,.game-card:focus-visible .play span{transform:translate(3px,-2px)}
.hero:before{animation:owl-glow 8s ease-in-out infinite alternate}
@keyframes owl-glow{from{transform:translate3d(-8px,5px,0) scale(.94);opacity:.65}to{transform:translate3d(12px,-8px,0) scale(1.08);opacity:1}}
.panel button:not(:disabled),.room-ui button:not(:disabled){position:relative;overflow:hidden}
.panel button:not(:disabled):focus-visible,.room-ui button:not(:disabled):focus-visible{outline:3px solid #ffc27e;outline-offset:3px}
.primary,.room-ui-primary{box-shadow:0 5px 16px #e8794228,inset 0 1px #ffffff55}
.primary:hover:not(:disabled),.room-ui-primary:hover:not(:disabled){filter:brightness(1.08);box-shadow:0 8px 22px #e8794240,inset 0 1px #ffffff66}
.arena{box-shadow:inset 0 0 40px #0008,0 12px 30px #0005;transition:border-color .2s,box-shadow .2s}
.arena:focus-within,.arena:hover{border-color:#9b673e;box-shadow:inset 0 0 40px #0008,0 0 0 3px #ffad5510,0 12px 30px #0006}
.paddle,.ball{will-change:top,left}
.score-card,.score{transition:transform .2s ease}
.score-card:hover{transform:translateY(-2px)}
.board-wrap,.board-shell{border-radius:16px}
.cell,.hex{transition:background-color .16s ease,border-color .16s ease,box-shadow .16s ease,transform .16s ease}
.cell.target,.hex.legal{box-shadow:inset 0 0 0 2px #ffbd78,0 0 14px #ffad5530;animation:owl-target 1.8s ease-in-out infinite alternate}
@keyframes owl-target{from{box-shadow:inset 0 0 0 1px #ffbd78aa,0 0 7px #ffad551a}to{box-shadow:inset 0 0 0 2px #ffd09a,0 0 16px #ffad5550}}
.cell.selected,.hex.selected{border-color:#ffd09a!important;box-shadow:inset 0 0 0 2px #ffbd78,0 0 18px #ffad5550!important;transform:scale(1.025)}
.rock,.animal-icon,.stack{transition:transform .16s ease,filter .16s ease}
.supply,.reserve{transition:border-color .18s,background .18s,box-shadow .18s}
.supply:focus-within,.reserve:focus-within{border-color:#a87547;box-shadow:0 0 0 3px #ffad5510}
.selected-info,.action-guide{box-shadow:inset 0 1px #ffffff10,0 8px 20px #0003}
.action-guide{border-color:#9a673e;background:linear-gradient(110deg,#432a17,#24170f)}
.rules{transition:border-color .18s,box-shadow .18s}
.rules[open]{border-color:#9a673e;box-shadow:0 10px 24px #0004}
.room-ui,.room-ui-option{transition:border-color .18s,background .18s,box-shadow .18s}
.room-ui[open]{border-color:#a87547;box-shadow:0 10px 26px #0005}
.room-ui-option:focus-within{border-color:#a87547;background:#20150e}
.room-ui input:focus,.field input:focus{border-color:#ffbd78;box-shadow:0 0 0 3px #ffad5518}
.message{transition:background .18s,border-color .18s}
@media(max-width:620px){
 header.top{top:5px}
 .panel{padding:clamp(12px,3vw,18px)}
 .hero{box-shadow:0 12px 28px #0005}
 .game-card{min-height:220px}
}
@media(hover:none){
 .game-card:hover{transform:none}
 .game-card:active{transform:scale(.99)}
 button:not(:disabled):hover{box-shadow:none}
}
@media(prefers-reduced-motion:reduce){
 .hero,.panel{animation:none}
 .hero:before{animation:none}
 .cell.target,.hex.legal{animation:none}
 .game-card,.game-card .play span,.arena,.paddle,.ball,.cell,.hex,.rock,.animal-icon,.stack,.supply,.reserve,.rules,.room-ui,.room-ui-option,.message{transition:none}
}
`;
document.head.appendChild(refinement);const brandMotion=document.createElement('style');brandMotion.textContent="\n/* Larger animated Scorched Owl brand mark */\nheader.top .owl-zoom-trigger{width:62px;height:44px;overflow:hidden;border-radius:9px}\nheader.top .owl-logo{width:58px;height:39px;object-fit:cover;object-position:top center;animation:scorched-owl-ember 4.8s ease-in-out infinite;transform-origin:center}\nheader.top .owl-zoom-trigger:hover .owl-logo{animation-play-state:paused;transform:scale(1.07)}\n@keyframes scorched-owl-ember{0%,100%{filter:drop-shadow(0 0 7px #ed6b2560) drop-shadow(0 0 2px #ff9a3b30);transform:scale(1)}50%{filter:drop-shadow(0 0 13px #ff7625c9) drop-shadow(0 0 25px #e94a1680);transform:scale(1.035)}}\n@media(max-width:620px){header.top .owl-zoom-trigger{width:52px;height:37px}header.top .owl-logo{width:48px;height:32px}}\n@media(prefers-reduced-motion:reduce){header.top .owl-logo{animation:none}}\n";document.head.appendChild(brandMotion);/* Direction-aware navigation: tuck away while scrolling down, return on upward
   movement only while it can sit above (rather than over) the playable area. */
header.classList.remove('nav-hidden');
header.classList.add('nav-scroll-visible');
const navMotion=document.createElement('style');
navMotion.textContent=`header.top{position:sticky!important;top:8px!important;z-index:50;transform:translateY(0);opacity:1;transition:transform .2s ease,opacity .18s ease;will-change:transform}
header.top.nav-hidden{transform:translateY(calc(-100% - 16px));opacity:0;pointer-events:none!important}
header.top .arcade-nav-toggle{display:none!important}
@media(max-width:620px){
 header.top{top:5px!important;flex-wrap:wrap}
 header.top .arcade-nav{display:flex!important;flex:1 1 100%;width:100%;justify-content:flex-start;flex-wrap:nowrap;overflow:visible;gap:5px}
 header.top .arcade-nav-link{display:inline-flex!important;flex:0 0 auto;min-height:42px;padding:8px 10px;font-size:12px;pointer-events:auto!important}
}
@media(prefers-reduced-motion:reduce){header.top{transition:none!important}}
`;
document.head.appendChild(navMotion);
let lastScrollY=window.scrollY||0;
let scrollTicking=false;
const gameplayTarget=()=>document.querySelector('#arena,.arena,#pong,.board-wrap,.board-shell,.board');
const updateNavOnScroll=()=>{
 const y=Math.max(0,window.scrollY||0);
 const delta=y-lastScrollY;
 if(Math.abs(delta)>=4){
   if(delta>0){header.classList.add('nav-hidden');}
   else{
     const game=gameplayTarget();
     const gameTop=game?game.getBoundingClientRect().top:Infinity;
     const navHeight=header.getBoundingClientRect().height;
     if(!game||gameTop>=navHeight+12)header.classList.remove('nav-hidden');
     else header.classList.add('nav-hidden');
   }
   lastScrollY=y;
 }
 scrollTicking=false;
};
window.addEventListener('scroll',()=>{if(!scrollTicking){scrollTicking=true;window.requestAnimationFrame(updateNavOnScroll);}},{passive:true});
window.addEventListener('resize',()=>{if(!gameplayTarget()||gameplayTarget().getBoundingClientRect().top>=header.getBoundingClientRect().height+12)header.classList.remove('nav-hidden');},{passive:true});

/* Subtle animated charcoal flecks in the site's ember-orange accents. */
const coalEmbers=document.createElement('style');
coalEmbers.textContent=`
@keyframes owl-coal-shift{
  0%,100%{background-position:0 0,0 0,center}
  35%{background-position:8px -5px,-6px 7px,center}
  70%{background-position:-5px 6px,7px -4px,center}
}
@keyframes owl-coal-flicker{
  0%,100%{filter:brightness(1) drop-shadow(0 0 0 #0000)}
  42%{filter:brightness(.985) drop-shadow(0 0 1px #09060455)}
  48%{filter:brightness(1.035) drop-shadow(0 0 3px #ff8b3740)}
  53%{filter:brightness(.99) drop-shadow(0 0 1px #09060466)}
}
.hero h1{
  background-image:
    radial-gradient(circle at 17% 28%,#17100c 0 1.4px,transparent 2.8px),
    radial-gradient(circle at 73% 66%,#21150e 0 1px,transparent 2.5px),
    linear-gradient(100deg,#fff4e8 0%,#ffd09a 54%,#e87942 100%);
  background-size:150px 105px,190px 130px,100% 100%;
  animation:owl-coal-shift 7s steps(5,end) infinite,owl-coal-flicker 5.2s ease-in-out infinite;
}
.primary,.room-ui-primary{
  background-image:
    radial-gradient(circle at 16% 32%,#24150d99 0 1.2px,transparent 2.5px),
    radial-gradient(circle at 68% 72%,#21140d88 0 1px,transparent 2.2px),
    linear-gradient(135deg,#ffb45f,#e46b35);
  background-size:130px 95px,175px 125px,100% 100%;
  animation:owl-coal-shift 6.5s steps(4,end) infinite,owl-coal-flicker 4.8s ease-in-out infinite;
}
.status,.turnbar .pill,.turnbar .turn-pill,.mode-pill,.online-orb,.owl-mark{
  background-image:
    radial-gradient(circle at 21% 30%,#09070588 0 1px,transparent 2px),
    radial-gradient(circle at 76% 68%,#09070577 0 1.1px,transparent 2.2px);
  background-size:115px 82px,155px 108px;
  animation:owl-coal-shift 8s steps(5,end) infinite,owl-coal-flicker 5.5s ease-in-out infinite;
}
.hero .eyebrow,.eyebrow,.option-kicker,.brand span:last-child{
  text-shadow:0 0 7px #e8794240,0 0 1px #100a06;
  animation:owl-coal-flicker 5.8s ease-in-out infinite;
}
@media(max-width:620px){
  /* Keep the playable area high on the screen on compact phones. */
  body:has(#arena) .wrap{padding-top:8px}
  body:has(#arena) .top{margin-bottom:12px}
  body:has(#arena) .hero{margin-bottom:10px}
  body:has(#arena) .scores{margin:6px 0}
  body:has(#arena) #pong{padding:10px}
}
@media(prefers-reduced-motion:reduce){
  .hero h1,.primary,.room-ui-primary,.status,.turnbar .pill,.turnbar .turn-pill,
  .mode-pill,.online-orb,.owl-mark,.hero .eyebrow,.eyebrow,.option-kicker,.brand span:last-child{
    animation:none!important;filter:none!important
  }
}
`;
document.head.appendChild(coalEmbers);

})();
