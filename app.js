// ============================================================
//  2인 역극 게임 · 화면 (GitHub Pages)
//  서버: Supabase (로그인, 데이터베이스, 실시간, 게임 서버 함수 "game")
// ============================================================
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const CFG = {
  url: 'https://mgiqasndrazqywomygoz.supabase.co',
  key: 'sb_publishable_ecncCOL7UcGsv_-_29r1HQ_fhS-VxJi',
  site: 'https://rsskyyr.github.io/rsskyyr/',
};
const sb = createClient(CFG.url, CFG.key);
/* 비밀번호 복구 메일의 링크로 들어왔는지 (supabase-js 가 주소의 토큰을 읽고 지우기 전에 확인해 둔다) */
const URL0 = location.hash + '&' + location.search.slice(1);
let recovering = /(^|[#&?])type=recovery(&|$)/.test(URL0);
let linkErr = /(^|[#&?])error_code=([^&]+)/.exec(URL0)?.[2] || /(^|[#&?])error=([^&]+)/.exec(URL0)?.[2] || null;
const isAuthHash = (h) => /(access_token|refresh_token|error_code|error|type)=/.test(h);

/* ── 공용 도우미 ── */
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const bold = (h) => h.replace(/\*\*(.+?)\*\*/g, '<b class="em">$1</b>');          // 대본의 **강조**
const bf = (s) => bold(esc(s));
const plain = (s) => String(s ?? '').replace(/\*\*/g, '');
const fmt = (s) => bold(esc(s)).replace(/\(([^)]*)\)/g, '<span class="act">($1)</span>').replace(/\n/g, '<br>');
const bat = (n) => { const c = String(n).trim().slice(-1).charCodeAt(0); return c >= 0xAC00 && c <= 0xD7A3 ? (c - 0xAC00) % 28 : 0; };
const j = (n, a, b) => n + (bat(n) ? a : b);
const later = (f, ms) => setTimeout(f, ms);
const hhmm = (iso) => { const d = new Date(iso); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
let skew = 0;                                   // 서버 시각 - 내 기기 시각 (연출 박자 맞추기)
const snow = () => Date.now() + skew;
function toast(msg, err) { const t = $('toast'); t.textContent = msg; t.className = 'toast' + (err ? ' err' : ''); t.hidden = false; clearTimeout(toast.t); toast.t = later(() => (t.hidden = true), 3800); }
const ERR = {
  login_required: '로그인이 필요합니다.', admin_only: '관리자만 할 수 있습니다.', not_member: '이 방의 참가자가 아닙니다.', locked: '지금은 역극을 쓸 수 없습니다.', room_full: '이미 두 사람이 모두 참가한 방입니다.',
  invite_not_found: '초대 코드를 찾을 수 없습니다.', share_undecided: '공개 여부를 먼저 정해 주세요.', already_sealed: '이미 선언을 봉인했습니다.',
  not_talker: '이 대화는 상대가 맡았습니다.', busy_try_again: '잠시 후 다시 시도해 주세요.', waiting_partner: '상대가 아직 들어오지 않았습니다.',
  'Invalid login credentials': '이메일 또는 비밀번호가 맞지 않습니다.', 'Email not confirmed': '이메일 인증을 먼저 완료해 주세요. 받은 편지함을 확인해 주세요.',
  'User already registered': '이미 가입된 이메일입니다. 로그인해 주세요.',
  'New password should be different from the old password.': '지금 쓰던 비밀번호와 다른 비밀번호를 정해 주세요.',
  'Password should be at least 6 characters.': '비밀번호는 6자 이상이어야 합니다.',
  'Auth session missing!': '복구 링크가 만료되었습니다. 비밀번호 찾기를 다시 해 주세요.',
};
const ERR_RX = [[/only request this after (\d+) seconds?/i, (m) => `보안을 위해 ${m[1]}초 뒤에 다시 시도해 주세요.`], [/rate limit/i, () => '메일을 너무 자주 보냈습니다. 잠시 후 다시 시도해 주세요.']];
ERR.no_resume = ''; ERR.not_ended = '끝난 이야기에서만 다시 할 수 있습니다.'; ERR.no_snapshot = '이 챕터의 저장본이 없습니다.';
const errMsg = (e) => { if (ERR[e] || ERR[String(e).replace(/^.*?: /, '')]) return ERR[e] || ERR[String(e).replace(/^.*?: /, '')]; for (const [rx, f] of ERR_RX) { const m = rx.exec(String(e)); if (m) return f(m); } return '문제가 생겼습니다: ' + e; };

/* ── 그림, 장면, 소리 (시안과 동일) ── */
const rnd = (a, b) => a + Math.random() * (b - a);
const ILL={
 platform:`<svg viewBox="0 0 320 140" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="pfs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0e14"/><stop offset="1" stop-color="#1a1714"/></linearGradient><radialGradient id="pfl"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".55"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></radialGradient></defs><rect width="320" height="140" fill="url(#pfs)"/><rect x="150" y="58" width="190" height="46" rx="6" fill="#16191d"/><g fill="#e9c88f" opacity=".75"><rect x="160" y="66" width="22" height="14" rx="2"/><rect x="190" y="66" width="22" height="14" rx="2"/><rect x="220" y="66" width="22" height="14" rx="2"/><rect x="250" y="66" width="22" height="14" rx="2" opacity=".4"/><rect x="280" y="66" width="22" height="14" rx="2"/><rect x="310" y="66" width="22" height="14" rx="2"/></g><rect x="150" y="98" width="190" height="4" fill="#0b0c0e"/><path d="M0 104 L320 104 L320 140 L0 140 Z" fill="#221d18"/><path d="M0 104 L320 104" stroke="#c9b48a" stroke-width="1.5" opacity=".5"/><g opacity=".35" fill="#ffd9a0"><ellipse cx="60" cy="112" rx="34" ry="3"/><ellipse cx="130" cy="112" rx="30" ry="3"/></g><g><circle cx="60" cy="40" r="34" fill="url(#pfl)"/><rect x="58" y="40" width="4" height="64" fill="#2c2a28"/><rect x="52" y="36" width="16" height="6" rx="2" fill="#3a3632"/><circle cx="60" cy="43" r="3" fill="#ffe6b8"/></g><g><circle cx="130" cy="44" r="28" fill="url(#pfl)"/><rect x="128" y="44" width="4" height="60" fill="#2c2a28"/><rect x="123" y="40" width="14" height="6" rx="2" fill="#3a3632"/><circle cx="130" cy="47" r="2.5" fill="#ffe6b8"/></g><g><rect x="93" y="14" width="2" height="16" fill="#2c2a28"/><circle cx="94" cy="38" r="11" fill="#e9dfc9" stroke="#3a3632" stroke-width="2"/><line x1="94" y1="38" x2="94" y2="30" stroke="#1a1714" stroke-width="1.6"/><line x1="94" y1="38" x2="96.5" y2="40" stroke="#1a1714" stroke-width="1.6"/></g><g fill="#0d0c0b"><path d="M84 104 v-18 a5 5 0 0 1 10 0 v18 z"/><circle cx="89" cy="80" r="4"/><path d="M108 104 v-16 a5 5 0 0 1 10 0 v16 z"/><circle cx="113" cy="82" r="4"/></g><g stroke="#c9d3dc" stroke-opacity=".22" stroke-width=".8"><line x1="104" y1="17" x2="101" y2="29"/><line x1="208" y1="8" x2="205" y2="20"/><line x1="171" y1="40" x2="168" y2="52"/><line x1="19" y1="56" x2="16" y2="68"/><line x1="12" y1="48" x2="9" y2="60"/><line x1="22" y1="10" x2="19" y2="22"/><line x1="136" y1="91" x2="133" y2="103"/><line x1="40" y1="25" x2="37" y2="37"/><line x1="201" y1="104" x2="198" y2="116"/><line x1="185" y1="44" x2="182" y2="56"/><line x1="312" y1="5" x2="309" y2="17"/><line x1="275" y1="32" x2="272" y2="44"/><line x1="46" y1="13" x2="43" y2="25"/><line x1="99" y1="90" x2="96" y2="102"/><line x1="58" y1="64" x2="55" y2="76"/><line x1="204" y1="41" x2="201" y2="53"/><line x1="175" y1="7" x2="172" y2="19"/><line x1="19" y1="23" x2="16" y2="35"/><line x1="218" y1="47" x2="215" y2="59"/><line x1="101" y1="64" x2="98" y2="76"/><line x1="145" y1="33" x2="142" y2="45"/><line x1="254" y1="77" x2="251" y2="89"/><line x1="78" y1="63" x2="75" y2="75"/><line x1="168" y1="96" x2="165" y2="108"/><line x1="233" y1="32" x2="230" y2="44"/><line x1="314" y1="13" x2="311" y2="25"/><line x1="134" y1="83" x2="131" y2="95"/><line x1="49" y1="54" x2="46" y2="66"/><line x1="13" y1="74" x2="10" y2="86"/><line x1="245" y1="63" x2="242" y2="75"/><line x1="280" y1="35" x2="277" y2="47"/><line x1="222" y1="65" x2="219" y2="77"/><line x1="186" y1="50" x2="183" y2="62"/><line x1="269" y1="104" x2="266" y2="116"/><line x1="152" y1="73" x2="149" y2="85"/><line x1="19" y1="77" x2="16" y2="89"/><line x1="207" y1="109" x2="204" y2="121"/><line x1="263" y1="31" x2="260" y2="43"/><line x1="123" y1="74" x2="120" y2="86"/><line x1="7" y1="51" x2="4" y2="63"/><line x1="54" y1="13" x2="51" y2="25"/><line x1="19" y1="85" x2="16" y2="97"/><line x1="41" y1="27" x2="38" y2="39"/><line x1="125" y1="96" x2="122" y2="108"/><line x1="26" y1="49" x2="23" y2="61"/><line x1="176" y1="97" x2="173" y2="109"/><line x1="262" y1="95" x2="259" y2="107"/><line x1="89" y1="46" x2="86" y2="58"/><line x1="115" y1="97" x2="112" y2="109"/><line x1="306" y1="17" x2="303" y2="29"/><line x1="56" y1="26" x2="53" y2="38"/><line x1="75" y1="53" x2="72" y2="65"/><line x1="189" y1="29" x2="186" y2="41"/><line x1="1" y1="46" x2="-2" y2="58"/><line x1="118" y1="62" x2="115" y2="74"/><line x1="305" y1="76" x2="302" y2="88"/><line x1="165" y1="68" x2="162" y2="80"/><line x1="216" y1="6" x2="213" y2="18"/><line x1="288" y1="86" x2="285" y2="98"/><line x1="280" y1="88" x2="277" y2="100"/><line x1="126" y1="44" x2="123" y2="56"/><line x1="33" y1="70" x2="30" y2="82"/><line x1="20" y1="7" x2="17" y2="19"/><line x1="67" y1="18" x2="64" y2="30"/><line x1="109" y1="6" x2="106" y2="18"/><line x1="0" y1="17" x2="-3" y2="29"/><line x1="32" y1="40" x2="29" y2="52"/><line x1="8" y1="96" x2="5" y2="108"/><line x1="197" y1="16" x2="194" y2="28"/><line x1="81" y1="38" x2="78" y2="50"/><line x1="117" y1="14" x2="114" y2="26"/><line x1="272" y1="109" x2="269" y2="121"/><line x1="149" y1="53" x2="146" y2="65"/><line x1="27" y1="11" x2="24" y2="23"/><line x1="110" y1="29" x2="107" y2="41"/><line x1="265" y1="18" x2="262" y2="30"/><line x1="7" y1="105" x2="4" y2="117"/><line x1="169" y1="16" x2="166" y2="28"/><line x1="174" y1="3" x2="171" y2="15"/><line x1="169" y1="108" x2="166" y2="120"/><line x1="276" y1="77" x2="273" y2="89"/><line x1="84" y1="40" x2="81" y2="52"/><line x1="53" y1="85" x2="50" y2="97"/><line x1="170" y1="86" x2="167" y2="98"/><line x1="105" y1="25" x2="102" y2="37"/><line x1="260" y1="108" x2="257" y2="120"/><line x1="273" y1="89" x2="270" y2="101"/><line x1="262" y1="81" x2="259" y2="93"/><line x1="73" y1="57" x2="70" y2="69"/><line x1="114" y1="3" x2="111" y2="15"/></g><rect width="320" height="140" fill="#000" opacity=".12"/></svg>`,
 key:`<svg viewBox="0 0 320 140"><rect width="320" height="140" fill="#14110e"/><ellipse cx="160" cy="112" rx="120" ry="10" fill="#000" opacity=".5"/><circle cx="96" cy="70" r="26" fill="none" stroke="#8a6a42" stroke-width="10"/><circle cx="96" cy="70" r="26" fill="none" stroke="#c9a46e" stroke-width="2" opacity=".6"/><rect x="120" y="64" width="130" height="12" rx="3" fill="#7a5c38"/><rect x="214" y="76" width="10" height="20" fill="#7a5c38"/><rect x="232" y="76" width="10" height="14" fill="#7a5c38"/><text x="96" y="76" text-anchor="middle" font-family="serif" font-size="16" fill="#e8d3a8">07</text><g fill="#6b4a2a" opacity=".55"><circle cx="150" cy="68" r="3"/><circle cx="190" cy="73" r="2"/><circle cx="110" cy="50" r="3"/></g></svg>`,
 letter:`<svg viewBox="0 0 320 140"><rect width="320" height="140" fill="#14110e"/><g transform="rotate(-4 160 70)"><rect x="70" y="22" width="180" height="100" rx="3" fill="#d9ccb0"/><path d="M70 22 L160 82 L250 22" fill="none" stroke="#a8977a" stroke-width="2"/><circle cx="160" cy="82" r="12" fill="#7a2a22"/><path d="M90 104 h60 M90 112 h80" stroke="#6b5d48" stroke-width="2"/></g></svg>`,
 window:`<svg viewBox="0 0 320 140"><rect width="320" height="140" fill="#0d1218"/><g fill="#ffd79a"><circle cx="40" cy="96" r="3" opacity=".8"/><circle cx="120" cy="96" r="3" opacity=".8"/><circle cx="200" cy="96" r="3" opacity=".8"/><circle cx="280" cy="96" r="3" opacity=".8"/></g><g stroke="#3a3a3a" stroke-width="3"><path d="M40 98 V130 M120 98 V130 M200 98 V130 M280 98 V130"/></g><path d="M196 90 L204 102 M202 88 L198 100" stroke="#e8eef5" stroke-width="1.2"/><rect x="2" y="2" width="316" height="136" fill="none" stroke="#3b2f25" stroke-width="6" rx="8"/></svg>`
};


const SC={l:'',r:''};
{for(let i=0;i<26;i++){const x=170+i*18+rnd(-6,6),y=rnd(150,215);SC.l+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rnd(1.6,4.2).toFixed(1)}" fill="${Math.random()<.7?'#ffd79a':'#e8eef5'}" opacity="${rnd(.35,.95).toFixed(2)}"/>`;if(i%7===0)SC.l+=`<rect x="${x.toFixed(0)}" y="${(y+6).toFixed(0)}" width="${rnd(30,90).toFixed(0)}" height="40" fill="#0b0d10"/>`}
 for(let i=0;i<70;i++){const x=rnd(170,680),y=rnd(40,230);SC.r+=`<line x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${(x-6).toFixed(0)}" y2="${(y+22).toFixed(0)}"/>`}}
function sceneSVG(dark){const on=dark?0:1;return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1218"/><stop offset=".7" stop-color="#161a1f"/><stop offset="1" stop-color="#231c16"/></linearGradient><radialGradient id="lampg"><stop offset="0" stop-color="#ffdca0" stop-opacity=".55"/><stop offset="1" stop-color="#ffdca0" stop-opacity="0"/></radialGradient><radialGradient id="vig" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".8"/></radialGradient><linearGradient id="cur" x1="0" x2="1"><stop offset="0" stop-color="#1c1511"/><stop offset=".35" stop-color="#33271f"/><stop offset=".6" stop-color="#1e1712"/><stop offset="1" stop-color="#2c2119"/></linearGradient><linearGradient id="tbl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2c21"/><stop offset=".12" stop-color="#241a13"/><stop offset="1" stop-color="#120d0a"/></linearGradient><filter id="bl"><feGaussianBlur stdDeviation="2.4"/></filter><clipPath id="win"><rect x="170" y="44" width="460" height="188" rx="16"/></clipPath></defs><rect width="800" height="360" fill="#15110e"/><rect width="800" height="30" fill="#0e0b09"/><g clip-path="url(#win)"><rect x="170" y="44" width="460" height="188" fill="url(#sky)"/><g filter="url(#bl)">${SC.l}</g><g stroke="#c9d3dc" stroke-opacity=".18" stroke-width="1">${SC.r}</g></g><rect x="170" y="44" width="460" height="188" rx="16" fill="none" stroke="#3b2f25" stroke-width="10"/><path d="M96 30 Q150 30 196 32 Q176 140 196 268 L96 268 Z" fill="url(#cur)"/><path d="M704 30 Q650 30 604 32 Q624 140 604 268 L704 268 Z" fill="url(#cur)"/><rect x="0" y="30" width="100" height="330" fill="#1a1410"/><rect x="700" y="30" width="100" height="330" fill="#1a1410"/><g opacity="${on}"><circle cx="560" cy="200" r="170" fill="url(#lampg)"/><circle cx="56" cy="120" r="60" fill="url(#lampg)" opacity=".6"/><circle cx="56" cy="120" r="7" fill="#ffe6b8" opacity=".8"/><ellipse cx="560" cy="257" rx="80" ry="7" fill="#ffd89a" opacity=".12"/></g><rect x="190" y="254" width="420" height="106" fill="url(#tbl)"/><rect x="190" y="252" width="420" height="4" fill="#5b4532" opacity=".8"/><path d="M528 196 L592 196 L606 236 L514 236 Z" fill="${dark?'#3a3128':'#efdcb6'}"/><rect x="556" y="236" width="8" height="14" fill="#8a6a42"/><ellipse cx="560" cy="252" rx="22" ry="5" fill="#6b5035"/><rect x="250" y="236" width="14" height="18" rx="3" fill="#4a4038"/><rect x="268" y="239" width="12" height="15" rx="3" fill="#3c342d"/><path d="M0 262 Q0 236 30 236 L150 236 Q170 236 170 262 L170 360 L0 360 Z" fill="#1f1813"/><path d="M630 262 Q630 236 660 236 L780 236 Q800 236 800 262 L800 360 L630 360 Z" fill="#1f1813"/><path d="M30 238 L150 238" stroke="#4a382a" stroke-width="2"/><path d="M660 238 L780 238" stroke="#4a382a" stroke-width="2"/><rect width="800" height="360" fill="#05070a" opacity="${dark?.5:0}"/><rect width="800" height="360" fill="url(#vig)"/></svg>`}

const sceneURL = (d) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sceneSVG(d));
/* ── 자료 파일 (assets 폴더) ──
   assets/manifest.json 에 시나리오별로 { scene: {장면: 파일}, img: {그림: 파일}, audio: {소리: 파일} } 을 적는다.
   파일이 지정된 자리는 그 파일을, 없으면 기본 그림·합성음을 쓴다. 같은 이름으로 다시 올리면 교체된다. */
let MAN = {};
async function loadManifest() { try { const r = await fetch('assets/manifest.json', { cache: 'no-store' }); if (r.ok) MAN = await r.json(); } catch (_) { MAN = {}; } }
const AS = () => MAN[R.room?.scenario_id] || {};
const assetURL = (f) => 'assets/' + f + (MAN.v ? '?v=' + encodeURIComponent(MAN.v) : '');
const DARK = {};                                   // 장면 사진의 어두운(불 꺼진) 버전은 자동으로 만든다
function darkOf(url) {
  if (DARK[url]) return DARK[url] === 'wait' ? null : DARK[url]; DARK[url] = 'wait';
  const im = new Image(); im.onload = () => { try { const c = document.createElement('canvas'), k = Math.min(1, 1920 / im.width); c.width = im.width * k; c.height = im.height * k; const g = c.getContext('2d'); g.filter = 'brightness(.42) saturate(.8)'; g.drawImage(im, 0, 0, c.width, c.height); DARK[url] = c.toDataURL('image/jpeg', 0.85); } catch (_) { DARK[url] = url; } if (R.sceneKey) setScene(R.sceneKey); }; im.onerror = () => { DARK[url] = url; }; im.src = url; return null;
}
/* 장면 키(night, dark 등) → 그림 주소. 파일이 없으면 기본 그림 */
function sceneSrc(key) {
  key = key || R.sceneKey || 'night'; const sc = AS().scene || {};
  if (sc[key]) return assetURL(sc[key]);
  if (key === 'dark') { const base = sc.night || Object.values(sc)[0]; if (base) return darkOf(assetURL(base)) || sceneURL(true); }
  return sceneURL(key === 'dark');
}
const sceneFile = (key) => { const sc = AS().scene || {}; key = key || R.sceneKey || 'night'; return !!(sc[key] || (key === 'dark' && Object.keys(sc).length)); };
const AU={ctx:null,master:null,layers:{},scene:[],on:false};
function auCtx(){if(AU.ctx)return AU.ctx;try{const C=window.AudioContext||window.webkitAudioContext;AU.ctx=new C();AU.master=AU.ctx.createGain();AU.master.gain.value=0;AU.master.connect(AU.ctx.destination);AU.bgBus=AU.ctx.createGain();AU.fxBus=AU.ctx.createGain();AU.bgBus.gain.value=AU.vol?.bg??1;AU.fxBus.gain.value=AU.vol?.fx??1;AU.bgBus.connect(AU.master);AU.fxBus.connect(AU.master)}catch(err){}return AU.ctx}
function noise(sec,type){const c=AU.ctx,b=c.createBuffer(1,Math.floor(c.sampleRate*sec),c.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;if(type==='brown'){l=(l+.02*w)/1.02;d[i]=l*3.5}else d[i]=w}return b}
function loopSrc(buf){const s=AU.ctx.createBufferSource();s.buffer=buf;s.loop=true;return s}
/* 환경음·배경음 레이어 (임시 합성음. 실제 음원은 같은 자리에 끼워 넣는다) */
const LAYERS={
 rain(out){const c=AU.ctx;const a=loopSrc(noise(3,'brown')),fa=c.createBiquadFilter();fa.type='lowpass';fa.frequency.value=600;a.connect(fa).connect(out);
  const b=loopSrc(noise(3)),fb=c.createBiquadFilter();fb.type='bandpass';fb.frequency.value=2800;const gb=c.createGain();gb.gain.value=.06;b.connect(fb).connect(gb).connect(out);a.start();b.start()},
 wheels(out){const c=AU.ctx,len=2.4,buf=c.createBuffer(1,Math.floor(c.sampleRate*len),c.sampleRate),d=buf.getChannelData(0);
  [0,.32,1.2,1.52].forEach((t,k)=>{const st=Math.floor(t*c.sampleRate),amp=k%2?.55:.8;for(let i=0;i<c.sampleRate*.12;i++){const env=Math.exp(-i/(c.sampleRate*.025));d[st+i]+=(Math.random()*2-1)*env*amp}});
  const s=loopSrc(buf),f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=900;s.connect(f).connect(out);s.start()},
 hum(out){const c=AU.ctx;[48,96].forEach((fq,i)=>{const o=c.createOscillator();o.type='sine';o.frequency.value=fq;const g=c.createGain();g.gain.value=i?.12:.3;o.connect(g).connect(out);o.start()})},
 drone(out){const c=AU.ctx,g=c.createGain();g.gain.value=.4;const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=.08;lg.gain.value=.25;lfo.connect(lg).connect(g.gain);lfo.start();
  [61,64.3,122.5].forEach((fq,i)=>{const o=c.createOscillator();o.type=i===2?'triangle':'sine';o.frequency.value=fq;const og=c.createGain();og.gain.value=i===2?.08:.35;o.connect(og).connect(g);o.start()});g.connect(out)},
 bright(out){const c=AU.ctx;[523.25,659.25,783.99,1046.5].forEach((fq,i)=>{const o=c.createOscillator();o.type='sine';o.frequency.value=fq;const g=c.createGain();g.gain.value=.05;const l=c.createOscillator(),lg=c.createGain();l.frequency.value=.15+i*.07;lg.gain.value=.04;l.connect(lg).connect(g.gain);l.start();o.connect(g).connect(out);o.start()})}
};
/* ── 「마지막 일몰」 임시 음악 (합성음). 실제 음원을 올리면 같은 이름 자리에서 파일이 대신 재생된다 ── */
const mtof=(m)=>440*Math.pow(2,(m-69)/12);
function note(out,fq,at,dur,vol,type='sine',bright=2400){const c=AU.ctx,o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();o.type=type;o.frequency.value=fq;f.type='lowpass';f.frequency.value=bright;
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+.012);g.gain.exponentialRampToValueAtTime(.0001,at+dur);o.connect(f).connect(g).connect(out);o.start(at);o.stop(at+dur+.05)}
/* 박자 반복기: 레이어가 꺼져 있어도 조용히 돌며, 소리를 켜면 그 자리에서 이어진다 */
function seq(out,stepSec,fn){const c=AU.ctx;let t=c.currentTime+.1,i=0;const tick=()=>{if(!AU.ctx)return;while(t<c.currentTime+.6){if(out.gain.value>.002)fn(t,i);t+=stepSec;i++}};tick();setInterval(tick,200)}
Object.assign(LAYERS,{
 piano(out){const g=AU.ctx.createGain();g.gain.value=1;g.connect(out);const prog=[[57,64,69,72],[53,60,65,69],[48,55,64,67],[55,62,67,71]];
  seq(out,.62,(t,i)=>{const ch=prog[Math.floor(i/8)%4],k=i%8;if(k%2===0||k===5)note(g,mtof(ch[[0,1,2,3,2,1,3,2][k]]),t,2.6,.16,'triangle',1800);if(k===0)note(g,mtof(ch[0]-12),t,4,.12,'sine',900)})},
 radio(out){const c=AU.ctx,s=loopSrc(noise(2)),f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=1600;f.Q.value=.7;const g=c.createGain();g.gain.value=.35;const l=c.createOscillator(),lg=c.createGain();l.frequency.value=.3;lg.gain.value=.2;l.connect(lg).connect(g.gain);l.start();s.connect(f).connect(g).connect(out);s.start()},
 pulse(out){seq(out,.5,(t,i)=>{const v=i%2?.32:.5;note(out,52,t,.32,v,'sine',300);note(out,38,t,.4,v*.6,'sine',200)});const o=AU.ctx.createOscillator(),g=AU.ctx.createGain();o.frequency.value=55;g.gain.value=.08;o.connect(g).connect(out);o.start()},
 crowd(out){const c=AU.ctx,s=loopSrc(noise(4,'brown')),f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=480;f.Q.value=.6;const g=c.createGain();g.gain.value=.9;const l=c.createOscillator(),lg=c.createGain();l.frequency.value=.21;lg.gain.value=.35;l.connect(lg).connect(g.gain);l.start();s.connect(f).connect(g).connect(out);s.start()},
 engine(out){const c=AU.ctx,s=loopSrc(noise(3,'brown')),f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=220;s.connect(f).connect(out);s.start();[41,82.5].forEach((fq,i)=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=fq;const lf=c.createBiquadFilter();lf.type='lowpass';lf.frequency.value=160;const g=c.createGain();g.gain.value=i?.04:.09;o.connect(lf).connect(g).connect(out);o.start()})},
 wind(out){/* 잔잔한 바람: 낮은 대역, 느리고 작은 오르내림 */const c=AU.ctx,s=loopSrc(noise(6,'brown')),f=c.createBiquadFilter(),lp=c.createBiquadFilter();f.type='bandpass';f.Q.value=.6;f.frequency.value=380;lp.type='lowpass';lp.frequency.value=900;const l=c.createOscillator(),lg=c.createGain();l.frequency.value=.035;lg.gain.value=110;l.connect(lg).connect(f.frequency);l.start();const a=c.createOscillator(),ag=c.createGain(),g=c.createGain();g.gain.value=.55;a.frequency.value=.05;ag.gain.value=.18;a.connect(ag).connect(g.gain);a.start();s.connect(f).connect(lp).connect(g).connect(out);s.start()},
 strings(out){const c=AU.ctx,f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=1100;const g=c.createGain();g.gain.value=.05;f.connect(g).connect(out);[45,52,57,60,64].forEach((m,i)=>[-6,6].forEach((d)=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=mtof(m);o.detune.value=d;o.connect(f);o.start()}));const l=c.createOscillator(),lg=c.createGain();l.frequency.value=.09;lg.gain.value=.025;l.connect(lg).connect(g.gain);l.start()},
 guitar(out){const prog=[[52,59,64,67,71],[48,55,64,67,72],[50,57,62,66,69],[47,55,62,67,71]];seq(out,.42,(t,i)=>{const ch=prog[Math.floor(i/8)%4],k=i%8;note(out,mtof(ch[[0,2,3,4,3,2,1,2][k]]),t,1.6,k===0?.2:.12,'triangle',2600)})},
 oldsong(out){const c=AU.ctx,f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=1400;f.Q.value=.5;const g=c.createGain();g.gain.value=1.4;f.connect(g).connect(out);
  const mel=[64,67,69,67,64,62,60,62,64,67,64,62,60,null,null,null,67,69,72,71,69,67,64,62,64,null,62,60,null,null,null,null],bass=[48,43,45,41];
  seq(out,.36,(t,i)=>{const m=mel[i%32];if(m)note(f,mtof(m),t,.9,.16,'square',1900);if(i%8===0)note(f,mtof(bass[Math.floor(i/8)%4]),t,2.6,.18,'triangle',700);if(i%2===1)note(f,mtof(bass[Math.floor(i/8)%4]+16),t,.3,.05,'triangle',1500)});
  const s=loopSrc(noise(2)),hf=c.createBiquadFilter();hf.type='highpass';hf.frequency.value=3000;const hg=c.createGain();hg.gain.value=.025;s.connect(hf).connect(hg).connect(out);s.start()},
 machine(out){const c=AU.ctx;[60,120,180].forEach((fq,i)=>{const o=c.createOscillator();o.type='square';o.frequency.value=fq;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=400;const g=c.createGain();g.gain.value=[.05,.025,.012][i];o.connect(f).connect(g).connect(out);o.start()});const o=c.createOscillator(),g=c.createGain();o.frequency.value=3150;g.gain.value=.004;o.connect(g).connect(out);o.start()},
 drums(out){seq(out,.3,(t,i)=>{const k=i%16;if(k===0||k===6||k===8||k===11){note(out,62,t,.5,.6,'sine',400);note(out,40,t,.6,.5,'sine',200)}if(k===4||k===12){const c=AU.ctx,s=c.createBufferSource();s.buffer=noise(.3);const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=900;const g=c.createGain();g.gain.setValueAtTime(.35,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);s.connect(f).connect(g).connect(out);s.start(t);s.stop(t+.3)}})},
 lounge(out){const prog=[[62,65,69,72],[67,71,74,77],[60,64,67,71],[57,60,64,67]];seq(out,.48,(t,i)=>{const ch=prog[Math.floor(i/8)%4],k=i%8;if(k===0)ch.forEach((m)=>note(out,mtof(m),t,3.4,.06,'sine',1600));if(k===0||k===3||k===6)note(out,mtof(ch[0]-24),t,1.2,.18,'triangle',500);if(k===2||k===5||k===7)note(out,mtof(ch[(k+i)%4]+12),t,.6,.05,'sine',3000)})},
});

/* ── 음원 재생기 ──
   한 번(once) / 반복(loop). 반복은 끝과 시작을 xfade 초만큼 겹쳐 잇는다. tail = 곡 끝의 공백(초)을 잘라 낸다.
   mp3 앞뒤에 붙는 아주 짧은 빈 소리는 자동으로 잘라 반복 때 '틱' 끊김이 없게 한다.
   at(서버 시각)을 주면 그때부터 흐른 만큼 건너뛰고 재생한다 → 두 사람 화면과 새로고침 뒤에도 같은 자리 */
const BUF={};
async function loadBuf(url){if(BUF[url])return BUF[url];const r=await fetch(url);if(!r.ok)throw 0;const b=await AU.ctx.decodeAudioData(await r.arrayBuffer());
 const d=b.getChannelData(0),th=.0003,mx=Math.floor(b.sampleRate*.3);let h=0,e=d.length;while(h<mx&&Math.abs(d[h])<th)h++;while(d.length-e<mx&&e>1&&Math.abs(d[e-1])<th)e--;
 return BUF[url]={buf:b,head:h/b.sampleRate,end:e/b.sampleRate}}
function player(id,out,meta){const P={id,out,meta,srcs:[],timers:[],playing:false,token:0};
 P.start=async(offset,loop)=>{const tk=++P.token;P.stop(0);P.playing=true;P.loop=loop;let B;try{B=await loadBuf(meta.url)}catch(e){P.fail=true;return}
  if(tk!==P.token||!P.playing)return;const c=AU.ctx,x=Math.max(.005,meta.xfade??3),head=B.head,end=Math.max(head+1,B.end-(meta.tail||0)),len=end-head;
  if(meta.startedAt==null)meta.startedAt=c.currentTime-(offset||0);
  const seg=(when,from,first)=>{if(tk!==P.token)return;const s=c.createBufferSource(),g=c.createGain();s.buffer=B.buf;s.connect(g).connect(out);
   const dur=len-from,fi=first?Math.min(.05,x):x;g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(1,when+fi);
   if(loop){g.gain.setValueAtTime(1,when+dur-x);g.gain.linearRampToValueAtTime(0,when+dur)}else{/* 한 번만: 끝에서 서서히 (manifest fadeOut 초, 기본 1.5초) */const full=meta.fadeOut||Math.min(1.5,dur*.2),fo=Math.min(full,dur),lv=fo<full?fo/full:1;g.gain.setValueAtTime(lv,Math.max(when+fi,when+dur-fo));g.gain.linearRampToValueAtTime(0,when+dur)}
   s.start(when,head+from,dur);P.srcs.push(s);s.onended=()=>{P.srcs=P.srcs.filter(z=>z!==s);if(!loop&&!P.srcs.length)P.done=true};
   if(loop){const nxt=when+dur-x;P.timers.push(setTimeout(()=>seg(nxt,0,false),Math.max(0,(nxt-c.currentTime-1.5)*1000)))}};
  let off=Math.max(0,offset||0);P.done=false;
  if(loop)off=off%len;else if(off>=len-.5){P.done=true;return}
  seg(c.currentTime+.02,off,true)};
 P.stop=(at)=>{P.playing=false;P.timers.forEach(clearTimeout);P.timers=[];const t=at||AU.ctx.currentTime;P.srcs.forEach(s=>{try{s.stop(t)}catch(e){}});P.srcs=[]};
 return P}
/* 레이어: 소리 → 먹먹하게(저역 통과) → 볼륨 → 배경 버스 */
AU.meta={};
function layer(id){if(AU.layers[id])return AU.layers[id];const c=AU.ctx,g=c.createGain(),f=c.createBiquadFilter();g.gain.value=0;f.type='lowpass';f.frequency.value=20000;f.Q.value=.5;f.connect(g).connect(AU.bgBus);
 const fm=AU.fileOf&&AU.fileOf(id),al=AU.aliasOf&&AU.aliasOf(id),syn=LAYERS[al||id],m=AU.meta[id]={f,active:false};
 if(fm)m.player=player(id,f,fm);else if(syn)syn(f);
 return AU.layers[id]=g}
function auScene(list,fade,at){list=list||[];AU.scene=list;AU.sceneFade=fade;AU.sceneAt=at;if(!AU.ctx||!AU.on)return;const c=AU.ctx,t=c.currentTime,tc=(f,d)=>f!=null?Math.max(.01,f/3):d;   /* fade(초): 넘어가는 시간. 소리마다 x.fade 로 따로 */
 Object.keys(AU.layers).forEach(id=>{if(list.some(x=>x.id===id))return;const m=AU.meta[id];AU.layers[id].gain.setTargetAtTime(0,t,tc(fade,1.2));
  if(m&&m.active){m.active=false;if(m.player)m.player.stop(t+tc(fade,1.2)*6)}});
 const offOf=(x)=>{const a=x.at??at;return a!=null&&AU.snow?Math.max(0,(AU.snow()-a)/1000):0};
 list.forEach(x=>{const g=layer(x.id),m=AU.meta[x.id],was=m.active;m.active=true;
  if(m.player&&(!was||(!m.player.playing&&!m.player.done)))m.player.start(offOf(x),!x.once);
  else if(m.player&&was&&m.player.playing&&m.player.loop!==!x.once&&!x.once){/* 한 번 → 반복으로 바뀌면 이어서 반복 */m.player.start(m.player.meta.startedAt!=null?c.currentTime-m.player.meta.startedAt:0,true)}
  g.gain.setTargetAtTime(x.v,t,tc(x.fade??fade,1.4));
  m.f.frequency.cancelScheduledValues(t);m.f.frequency.setTargetAtTime(x.muffle||20000,t,tc(x.fade??fade,.6))})}
/* 플레이어 볼륨: 배경(음악+환경음) / 효과음. 대본 볼륨에 곱하는 비율 0~1 */
function auVol(bg,fx){AU.vol={bg,fx};if(!AU.ctx)return;const t=AU.ctx.currentTime;AU.bgBus.gain.setTargetAtTime(bg,t,.08);AU.fxBus.gain.setTargetAtTime(fx,t,.08)}
/* 효과음: 여러 개가 겹쳐도 서로 끊기지 않는다 */
/* 파일 효과음 (예: 비밀 창의 종소리). 처음 소리를 켤 때 미리 받아 둔다 */
const SFXF={secret:{f:'sfx/secret.mp3',v:.9}};
function sfxPreload(){if(!AU.ctx||!AU.assetURL)return;Object.values(SFXF).forEach(x=>loadBuf(AU.assetURL(x.f)).catch(()=>{}))}
function sfx(name){if(!AU.ctx||!AU.on)return;
 if(SFXF[name]&&AU.assetURL){const x=SFXF[name];loadBuf(AU.assetURL(x.f)).then(B=>{const s=AU.ctx.createBufferSource(),g=AU.ctx.createGain();g.gain.value=x.v;s.buffer=B.buf;s.connect(g).connect(AU.fxBus);s.start()}).catch(()=>{});return}
 const c=AU.ctx,t=c.currentTime,out=c.createGain();out.connect(AU.fxBus);
 const burst=(dur,ftype,f0,f1,vol,at=0)=>{const s=c.createBufferSource();s.buffer=noise(dur+.05);const f=c.createBiquadFilter();f.type=ftype;f.frequency.setValueAtTime(f0,t+at);f.frequency.exponentialRampToValueAtTime(f1,t+at+dur);const g=c.createGain();g.gain.setValueAtTime(vol,t+at);g.gain.exponentialRampToValueAtTime(.001,t+at+dur);s.connect(f).connect(g).connect(out);s.start(t+at);s.stop(t+at+dur+.05)};
 const tone=(fq,dur,vol,type='sine',at=0,f1)=>{const o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(fq,t+at);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+at+dur);const g=c.createGain();g.gain.setValueAtTime(.0001,t+at);g.gain.exponentialRampToValueAtTime(vol,t+at+.01);g.gain.exponentialRampToValueAtTime(.0001,t+at+dur);o.connect(g).connect(out);o.start(t+at);o.stop(t+at+dur+.05)};
 if(name==='crash'){burst(1.2,'lowpass',1200,70,.38);tone(70,1,.3,'sine',0,34);burst(.4,'bandpass',2200,800,.08,.05)}
 if(name==='chime'){tone(880,2.2,.18);tone(1318.5,1.8,.09,'sine',.02);tone(1760,1.2,.04,'sine',.04)}
 if(name==='card'){burst(.12,'highpass',2500,6000,.35);burst(.1,'highpass',3000,7000,.25,.16)}
 if(name==='type'){burst(.025,'highpass',3500,5000,.12)}
 if(name==='type2'){burst(.022,'highpass',3500,5000,.06)}
 if(name==='bell'){tone(98,6,.32);tone(196.5,5,.1,'sine',.01);tone(293,4,.05,'sine',.02);tone(392.6,3,.035,'sine',.03)}
 if(name==='fade'){tone(73,4,.18,'sine',0,55);burst(3,'lowpass',500,80,.08)}
 if(name==='page'){burst(.35,'bandpass',900,2400,.07);burst(.3,'bandpass',1100,2600,.05,.28);tone(1175,.9,.035,'sine',.35)}
 /* 전환 효과음 (작고 짧게) */
 if(name==='cue'){[[587,.04],[880,.02]].forEach(([fq,v],i)=>{const o=c.createOscillator(),g=c.createGain();o.frequency.value=fq;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+1+i*.2);g.gain.exponentialRampToValueAtTime(.0001,t+2.8);o.connect(g).connect(out);o.start(t);o.stop(t+2.9)})}
 if(name==='stat'){tone(523,.45,.05,'sine');tone(659,.4,.03,'sine',.06)}
 if(name==='sys'){tone(660,.5,.07,'sine');tone(990,.4,.035,'sine',.03)}
 if(name==='explore'){tone(523,.35,.07,'triangle');tone(784,.5,.06,'triangle',.12)}
 if(name==='chapter'){tone(55,3.2,.5,'sine',0,45);tone(110,2.6,.12,'sine');burst(2.4,'lowpass',400,60,.25)}
 if(name==='story'){tone(82,2.8,.22,'sine');tone(164.8,2.4,.05,'sine',.2);burst(1.8,'bandpass',900,300,.05,.1)}
 if(name==='inv'){burst(.18,'bandpass',1200,2600,.18);burst(.14,'bandpass',1500,3000,.12,.12)}
 if(name==='gain'){tone(784,.25,.09,'triangle');tone(1175,.45,.08,'triangle',.11)}
 if(name==='up'){tone(523,.18,.08,'sine');tone(784,.3,.08,'sine',.08)}
 if(name==='down'){tone(330,.35,.12,'triangle',0,220);burst(.12,'lowpass',600,150,.15)}
 if(name==='seal'){tone(140,.4,.35,'sine',0,70);burst(.08,'lowpass',900,200,.4)}
 if(name==='crack'){burst(.35,'highpass',2000,600,.35);tone(90,.5,.3,'sine',0,50)}
 if(name==='step'){burst(.07,'lowpass',500,150,.35);burst(.07,'lowpass',500,150,.3,.28)}
 if(name==='cross'){tone(415,.45,.07,'sawtooth');tone(440,.45,.06,'sawtooth')}
 if(name==='lock'){burst(.04,'bandpass',1800,1200,.18);tone(300,.08,.06,'square')}
 if(name==='unlock'){burst(.04,'bandpass',2200,3000,.15);tone(880,.12,.04,'sine',.03)}
 if(name==='tab'){burst(.02,'highpass',4000,6000,.12)}
 if(name==='open'){burst(.25,'bandpass',600,1800,.08);tone(440,.2,.03,'sine',.05)}
 if(name==='badge'){tone(1318,.25,.05,'sine');tone(1760,.3,.03,'sine',.06)}
 if(name==='rp'){tone(1046,.14,.035,'sine')}
 if(name==='send'){burst(.05,'bandpass',2500,1500,.1)}
 if(name==='npc'){tone(392,.3,.06,'triangle');tone(494,.3,.04,'triangle',.1)}
 if(name==='note'){tone(880,.2,.03,'sine')}
 if(name==='pick'){tone(587,.2,.06,'triangle')}
 if(name==='act'){tone(330,.6,.08,'sine');tone(495,.6,.05,'sine',.08);burst(.3,'bandpass',800,2000,.05)}
 if(name==='result'){tone(220,1.2,.1,'sine');tone(330,1,.06,'sine',.1);tone(440,.9,.04,'sine',.2)}
 if(name==='join'){tone(523,.3,.06,'sine');tone(659,.4,.06,'sine',.12)}
 if(name==='leave'){tone(659,.3,.05,'sine');tone(523,.4,.05,'sine',.12)}
 if(name==='start'){tone(262,1.4,.12,'sine');tone(392,1.3,.08,'sine',.15);tone(523,1.2,.06,'sine',.3)}
 if(name==='ending'){tone(196,6,.16,'sine');tone(294,5.6,.1,'sine',.4);tone(392,5.2,.08,'sine',.8);tone(587,4.8,.05,'sine',1.2);tone(784,4,.03,'sine',1.6)}
}

/* manifest audio: "bgm1": "lastsunset/bgm1.mp3" 또는 { "file": ..., "tail": 끝 공백(초), "xfade": 반복 때 겹치는 길이(초) } */
AU.fileOf = (id) => { const f = (AS().audio || {})[id]; if (!f) return null; const o = typeof f === 'string' ? { file: f } : f; return String(o.file).startsWith('synth:') ? null : { url: assetURL(o.file), tail: o.tail || 0, xfade: o.xfade ?? 3, fadeOut: o.fadeOut || 0, lrc: o.lrc ? assetURL(o.lrc) : null }; };
AU.snow = () => snow(); AU.assetURL = (f) => assetURL(f); window.__AU = AU;   // (시험용으로 소리 상태를 들여다볼 수 있게)
AU.aliasOf = (id) => { const f = (AS().audio || {})[id]; const v = typeof f === 'string' ? f : f?.file; return v && String(v).startsWith('synth:') ? String(v).slice(6) : null; };   // 음원이 오기 전 임시 합성음
function sound(on) { if (on && !auCtx()) return; AU.on = on && !!AU.ctx; if (!AU.ctx) return; AU.ctx.resume && AU.ctx.resume(); AU.master.gain.setTargetAtTime(on ? 0.8 : 0, AU.ctx.currentTime, 0.5); if (on) { sfxPreload(); auScene(AU.scene, AU.sceneFade, AU.sceneAt); } }
let sndOn = (() => { try { return localStorage.getItem('snd') !== 'off'; } catch (_) { return true; } })();

/* ── 테마 ── */
function setTheme(mode, slow) { const r = document.documentElement; const cur = r.dataset.th === 'light' ? 'light' : 'dark'; if (slow && cur !== (mode === 'light' ? 'light' : 'dark')) { const ms = typeof slow === 'number' ? slow : 2500; r.style.setProperty('--thdur', ms / 1000 + 's'); r.classList.add('thfade'); clearTimeout(setTheme.t); setTheme.t = later(() => r.classList.remove('thfade'), ms + 300); } if (mode === 'light') r.dataset.th = 'light'; else delete r.dataset.th; }

/* ============================================================
   계정
   ============================================================ */
let me = null, profile = null;
async function loadProfile() {
  const { data } = await sb.from('profiles').select('id,nickname,is_admin').eq('id', me.id).single();
  profile = data || { nickname: '', is_admin: false };
}
sb.auth.onAuthStateChange((ev, session) => {
  const was = me?.id; me = session?.user || null;
  if (ev === 'PASSWORD_RECOVERY') { recovering = true; route(); return; }
  if (me?.id !== was) { profile = null; route(); }
});

/* ── 화면 전환 (주소의 # 뒤 부분으로 구분) ── */
function show(id) { for (const v of ['v-auth', 'v-rooms', 'v-join', 'v-game']) $(v).hidden = v !== id; document.body.classList.toggle('lobby', id !== 'v-game'); }
let pendingHash = null;
async function route() {
  let h = location.hash.replace(/^#\/?/, '');
  if (isAuthHash(h)) { h = h.split(/[#&]/)[0]; if (isAuthHash(h)) h = ''; history.replaceState(null, '', location.pathname + (h ? '#/' + h : '')); }   // 메일 링크의 토큰 부분은 주소에서 지운다
  if (me && recovering) { leaveGame(); show('v-auth'); setTheme('dark'); authPane('reset'); return; }
  if (!me) { if (h && !h.startsWith('auth')) pendingHash = '#/' + h; leaveGame(); show('v-auth'); setTheme('dark'); if (recovering) { recovering = false; linkErr = null; authPane('forgot', '복구 링크가 만료되었거나 이미 사용되었습니다. 메일을 다시 받아 주세요.', true); } else if (linkErr) { linkErr = null; authPane('login', '메일 링크가 만료되었거나 이미 사용되었습니다. 비밀번호 복구 링크였다면 [비밀번호를 잊었어요]로 다시 받아 주세요.', true); } return; }
  if (!profile) await loadProfile();
  if (pendingHash) { const p = pendingHash; pendingHash = null; if (location.hash !== p) { location.hash = p; return; } }
  const [a, b] = h.split('/');
  if (a === 'join' && b) { leaveGame(); show('v-join'); setTheme('dark'); return joinView(b); }
  if (a === 'room' && b) { show('v-game'); return enterGame(b); }
  leaveGame(); show('v-rooms'); setTheme('dark'); roomsView();
}
addEventListener('hashchange', route);

/* ── 로그인 / 가입 ── */
let authMode = 'login';
document.querySelector('#v-auth .seg').addEventListener('click', (e) => {
  const b = e.target.closest('[data-am]'); if (!b) return; authMode = b.dataset.am;
  document.querySelectorAll('#v-auth .seg button').forEach((x) => x.setAttribute('aria-selected', x === b));
  $('a-nick-w').hidden = authMode !== 'signup'; $('a-forgot').hidden = authMode === 'signup'; $('a-go').textContent = authMode === 'signup' ? '가입하기' : '로그인';
  $('a-pw').autocomplete = authMode === 'signup' ? 'new-password' : 'current-password'; $('a-msg').textContent = '';
});
$('authform').addEventListener('submit', async (e) => {
  e.preventDefault(); const msg = $('a-msg'); msg.className = 'fmsg'; msg.textContent = '잠시만요…';
  const email = $('a-email').value.trim(), password = $('a-pw').value;
  if (authMode === 'signup') {
    const nickname = $('a-nick').value.trim();
    if (!nickname) { msg.className = 'fmsg err'; msg.textContent = '닉네임을 입력해 주세요.'; return; }
    const { data, error } = await sb.auth.signUp({ email, password, options: { data: { nickname }, emailRedirectTo: CFG.site + (pendingHash || '') } });
    if (error) { msg.className = 'fmsg err'; msg.textContent = errMsg(error.message); return; }
    if (!data.session) msg.textContent = `${email} 로 인증 메일을 보냈습니다. 메일의 링크를 누르면 가입이 완료됩니다.`;
  } else {
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) { msg.className = 'fmsg err'; msg.textContent = errMsg(error.message); return; }
    msg.textContent = '';
  }
});
/* ── 비밀번호 찾기 ──
   로그인 화면 [비밀번호를 잊었어요] → 이메일 → 복구 메일 → 메일 링크로 사이트가 열리면(PASSWORD_RECOVERY) 새 비밀번호 창 → 저장 후 내 방 목록 */
function authPane(which, note, isErr) {
  $('authform').hidden = which !== 'login'; $('forgotform').hidden = which !== 'forgot'; $('resetform').hidden = which !== 'reset';
  document.querySelector('#v-auth .seg').hidden = which !== 'login';
  if (which === 'forgot') { $('f-email').value = $('f-email').value || $('a-email').value.trim(); const m = $('f-msg'); m.className = 'fmsg' + (isErr ? ' err' : ''); m.textContent = note || ''; $('f-go').disabled = false; }
  if (which === 'reset') { $('n-pw').value = ''; $('n-pw2').value = ''; $('n-msg').textContent = ''; $('n-go').disabled = false; $('n-who').textContent = me?.email ? `${me.email} 계정의 새 비밀번호를 정해 주세요.` : '새 비밀번호를 정해 주세요.'; }
  if (which === 'login') { const m = $('a-msg'); m.className = 'fmsg' + (isErr ? ' err' : ''); m.textContent = note || ''; }
}
$('a-forgot').addEventListener('click', () => authPane('forgot'));
$('f-back').addEventListener('click', () => authPane('login'));
$('forgotform').addEventListener('submit', async (e) => {
  e.preventDefault(); const msg = $('f-msg'), email = $('f-email').value.trim(); msg.className = 'fmsg'; msg.textContent = '잠시만요…'; $('f-go').disabled = true;
  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: CFG.site });
  $('f-go').disabled = false;
  if (error) { msg.className = 'fmsg err'; msg.textContent = errMsg(error.message); return; }
  msg.textContent = `${email} 로 비밀번호 재설정 메일을 보냈습니다. 가입된 이메일이면 곧 도착합니다. 메일의 링크를 누르면 새 비밀번호를 정할 수 있습니다. (메일이 안 보이면 스팸함도 확인해 주세요.)`;
});
$('resetform').addEventListener('submit', async (e) => {
  e.preventDefault(); const msg = $('n-msg'), pw = $('n-pw').value, pw2 = $('n-pw2').value; msg.className = 'fmsg';
  if (pw !== pw2) { msg.className = 'fmsg err'; msg.textContent = '두 비밀번호가 서로 다릅니다.'; return; }
  msg.textContent = '저장하는 중…'; $('n-go').disabled = true;
  const { error } = await sb.auth.updateUser({ password: pw });
  $('n-go').disabled = false;
  if (error) { msg.className = 'fmsg err'; msg.textContent = errMsg(error.message); return; }
  recovering = false; authPane('login'); toast('새 비밀번호를 저장했습니다.'); location.hash = ''; route();
});

async function logout() { leaveGame(); recovering = false; await sb.auth.signOut(); document.querySelector('#v-auth [data-am=login]').click(); authPane('login'); location.hash = ''; }
$('r-logout').addEventListener('click', logout);

/* ============================================================
   내 방 목록
   ============================================================ */
let myRooms = [];
async function roomsView() {
  $('r-me').textContent = `${profile?.nickname || ''} 님${profile?.is_admin ? ' · 관리자' : ''}`;
  $('r-list').innerHTML = '<p class="rempty">불러오는 중…</p>';
  const { data, error } = await sb.rpc('my_rooms');
  if (error) { $('r-list').innerHTML = `<p class="rempty">${esc(errMsg(error.message))}</p>`; return; }
  myRooms = data || []; drawRooms();
}
const openGroups = new Set();
function drawRooms() {
  const q = $('r-q').value.trim().toLowerCase();
  const hit = (r) => !q || [r.partner_nickname, r.partner_char, r.my_char, r.scenario_title].some((x) => String(x || '').toLowerCase().includes(q));
  const who = (r) => (r.auto ? `${esc(r.my_char)} & ${esc(r.partner_char)} · 관리자 혼자` : r.partner_nickname ? `with ${esc(r.partner_nickname)} · ${esc(r.my_char)} & ${esc(r.partner_char)}` : `${esc(r.my_char)}`);
  const stOf = (r) => (r.status === 'waiting' ? '상대를 기다리는 중' : r.status === 'ready' ? '시작 전' : r.status === 'ended' ? `엔딩 · <b>${esc(r.ending_name || '')}</b>` : `<b>${esc(r.chapter || '진행 중')}</b>`);
  const del = (r) => (profile?.is_admin ? `<button class="btn del" data-del="${r.room_id}" data-t="${esc(r.scenario_title)}">삭제</button>` : '');
  const card = (r) => {
    const link = r.invite_code ? `${CFG.site}#/join/${r.invite_code}` : '';
    return `<div class="rcard"><div><h3>${esc(r.scenario_title)}${r.auto ? ' <span class="runtag test">테스트</span>' : ''}</h3><div class="rmeta">${who(r)}</div><div class="rmeta">${stOf(r)} · ${new Date(r.updated_at).toLocaleDateString('ko-KR')}</div></div>
      <div class="racts"><a class="btn p" href="#/room/${r.room_id}">${r.status === 'ended' ? '기록 보기' : '들어가기'}</a>${del(r)}</div>
      ${link ? `<div class="inv-link">초대 링크<code>${esc(link)}</code><button class="btn sm" data-copy="${esc(link)}">복사</button></div>` : ''}</div>`;
  };
  /* 다시 한 방 묶기: 처음 방(root)이 같은 방들을 한 장의 카드로. 표지는 진행 중인 회차(없으면 가장 최근 회차) */
  const group = (rs) => {
    const runs = [...rs].sort((a, b) => (b.run || 1) - (a.run || 1)), head = runs.find((r) => r.status !== 'ended') || runs[0], key = head.root_id || head.room_id, open = openGroups.has(key);
    const got = new Set(rs.filter((r) => r.status === 'ended' && r.ending_name).map((r) => r.ending_name)).size, tot = Math.max(0, ...rs.map((r) => r.ending_total || 0));
    const tag = head.status === 'ended' ? `${head.run || 1}회차 · 엔딩` : `${head.run || 1}회차 진행 중`;
    const row = (r) => `<div class="rrun"><span><b>${r.run || 1}회차</b> · ${r.status === 'ended' ? `엔딩 「${esc(r.ending_name || '')}」` : `${esc(r.chapter || '')} · 진행 중`}</span><span class="racts"><a class="btn sm${r.status === 'ended' ? '' : ' p'}" href="#/room/${r.room_id}">${r.status === 'ended' ? '기록 보기' : '들어가기'}</a>${del(r)}</span></div>`;
    return `<div class="rcard rgroup"><div><h3>${esc(head.scenario_title)}${head.auto ? ' <span class="runtag test">테스트</span>' : ''} <span class="runtag${head.status === 'ended' ? '' : ' live'}">${tag}</span></h3><div class="rmeta">${who(head)}</div>
        <div class="rmeta">${stOf(head)} · ${new Date(head.updated_at).toLocaleDateString('ko-KR')}</div>
        <button class="rtog" data-grp="${esc(key)}" aria-expanded="${open}">지난 회차 ${rs.length - 1}개${tot ? ` · 모은 엔딩 ${got} / ${tot}` : ''} <span aria-hidden="true">${open ? '▴' : '▾'}</span></button></div>
      <div class="racts"><a class="btn p" href="#/room/${head.room_id}">${head.status === 'ended' ? '기록 보기' : '들어가기'}</a></div>
      ${open ? `<div class="rruns">${runs.map(row).join('')}</div>` : ''}</div>`;
  };
  const by = new Map(); for (const r of myRooms) { const k = r.root_id || r.room_id; if (!by.has(k)) by.set(k, []); by.get(k).push(r); }
  const items = [...by.values()].filter((rs) => rs.some(hit)).map((rs) => ({ rs, live: rs.some((r) => r.status !== 'ended'), at: Math.max(...rs.map((r) => +new Date(r.updated_at))) })).sort((a, b) => b.at - a.at);
  const draw = (x) => (x.rs.length > 1 ? group(x.rs) : card(x.rs[0]));
  const live = items.filter((x) => x.live), done = items.filter((x) => !x.live);
  $('r-list').innerHTML = !items.length ? `<p class="rempty">${q ? '찾는 방이 없습니다.' : '아직 참가한 방이 없습니다. [새 방 만들기]로 시작해 보세요.'}</p>`
    : (live.length ? `<div class="rsec">진행 중</div>${live.map(draw).join('')}` : '') + (done.length ? `<div class="rsec">끝난 이야기</div>${done.map(draw).join('')}` : '');
}
$('r-q').addEventListener('input', drawRooms);
$('r-list').addEventListener('click', async (e) => {
  const gt = e.target.closest('[data-grp]'); if (gt) { const k = gt.dataset.grp; if (openGroups.has(k)) openGroups.delete(k); else openGroups.add(k); drawRooms(); return; }
  const c = e.target.closest('[data-copy]');
  if (c) { try { await navigator.clipboard.writeText(c.dataset.copy); toast('초대 링크를 복사했습니다. 상대에게 보내 주세요.'); } catch (_) { toast('복사하지 못했습니다. 링크를 길게 눌러 직접 복사해 주세요.', 1); } return; }
  const d = e.target.closest('[data-del]');
  if (d) confirmBox(`<h2>방 삭제</h2><p class="sit">「${d.dataset.t}」 방을 삭제할까요? <b>상대방의 기록도 함께 사라지며 되돌릴 수 없습니다.</b><br>기록을 남기려면 먼저 방에 들어가 ⚙ → 플레이 기록에서 복사해 두세요.</p>`, '삭제', async () => {
    const { error } = await sb.rpc('admin_delete_room', { p_room: d.dataset.del });
    if (error) toast(errMsg(error.message), 1); else { toast('삭제했습니다.'); roomsView(); }
  });
});
function confirmBox(html, okLabel, onOk) {
  $('cfmb').innerHTML = html + `<div class="mrow"><button class="btn" data-cf="no">취소</button><button class="btn p" data-cf="ok">${esc(okLabel)}</button></div>`; $('cfm').hidden = false;
  $('cfm').onclick = (e) => { const b = e.target.closest('[data-cf]'); if (!b && e.target !== $('cfm')) return; $('cfm').hidden = true; if (b?.dataset.cf === 'ok') onOk(); };
}

/* ── 새 방 만들기 ── */
$('r-new').addEventListener('click', async () => {
  const { data: cat } = await sb.from('scenario_catalog').select('id,title,summary').order('title');
  if (!cat?.length) { toast('설치된 시나리오가 없습니다.', 1); return; }
  $('cfmb').innerHTML = `<h2>새 방 만들기</h2><form class="fm" id="nr"><label>시나리오<select id="nr-s">${cat.map((c) => `<option value="${esc(c.id)}">${esc(c.title)}</option>`).join('')}</select></label>
    <p class="muted" id="nr-sum" style="margin:-6px 0 0">${esc(cat[0].summary)}</p>
    <label>이 방에서 쓸 캐릭터 이름<input id="nr-c" maxlength="20" required></label>
    ${profile?.is_admin ? `<label class="nrauto"><input type="checkbox" id="nr-auto"><span><b>자동 진행 (테스트)</b><small>관리자 혼자 두 자리를 맡고, 게임이 알아서 진행돼요. 채팅은 흐름 확인용 임시 문장이에요.</small></span></label>
    <label id="nr-bl" hidden>두 번째 자리 이름<input id="nr-b" maxlength="20"></label>` : ''}
    <div class="mrow"><button class="btn" type="button" data-cf="no">취소</button><button class="btn p" type="submit">만들기</button></div></form>`;
  $('cfm').hidden = false; $('cfm').onclick = (e) => { if (e.target.closest('[data-cf=no]') || e.target === $('cfm')) $('cfm').hidden = true; };
  if ($('nr-auto')) $('nr-auto').onchange = () => { const on = $('nr-auto').checked; $('nr-bl').hidden = !on; $('nr-b').required = on; if (on && !$('nr-b').value) $('nr-b').value = '상대'; };
  $('nr-s').onchange = () => { $('nr-sum').textContent = cat.find((c) => c.id === $('nr-s').value)?.summary || ''; };
  $('nr').onsubmit = async (e) => {
    e.preventDefault();
    if ($('nr-auto')?.checked) {
      const { data: rid, error: ae } = await sb.rpc('create_auto_room', { p_scenario: $('nr-s').value, p_name_a: $('nr-c').value.trim(), p_name_b: $('nr-b').value.trim() });
      if (ae) { toast(errMsg(ae.message), 1); return; }
      $('cfm').hidden = true; location.hash = '#/room/' + rid; return;
    }
    const { data, error } = await sb.rpc('create_room', { p_scenario: $('nr-s').value, p_char_name: $('nr-c').value.trim() });
    if (error) { toast(errMsg(error.message), 1); return; }
    $('cfm').hidden = true; const r = data[0];
    const link = `${CFG.site}#/join/${r.invite_code}`;
    confirmBox(`<h2>방을 만들었습니다</h2><p class="sit">아래 초대 링크를 상대에게 보내 주세요. 상대가 들어오면 함께 시작할 수 있습니다.</p><div class="inv-link" style="display:flex;gap:8px;align-items:center;background:var(--bg);border-radius:10px;padding:10px"><code style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(link)}</code></div>`, '복사하고 들어가기', async () => {
      try { await navigator.clipboard.writeText(link); toast('초대 링크를 복사했습니다.'); } catch (_) { /* 방 안 제목 화면에도 링크가 있음 */ }
      location.hash = '#/room/' + r.room_id;
    });
  };
});

/* ============================================================
   초대 수락
   ============================================================ */
async function joinView(code) {
  const c = $('j-card'); c.innerHTML = '<p class="rempty">초대 정보를 불러오는 중…</p>';
  const { data, error } = await sb.rpc('preview_invite', { p_code: code });
  const p = data?.[0];
  if (error || !p) { c.innerHTML = `<h1 class="site-title sm">초대를 찾을 수 없습니다</h1><p class="sit">링크가 정확한지 확인해 주세요.</p><a class="btn" href="#/">내 방 목록으로</a>`; return; }
  if (p.already_member) { const { data: rid } = await sb.rpc('join_room', { p_code: code, p_char_name: '-' }); location.hash = '#/room/' + rid; return; }
  if (p.is_full) { c.innerHTML = `<h1 class="site-title sm">${esc(p.scenario_title)}</h1><p class="sit">이미 두 사람이 모두 참가한 방입니다.</p><a class="btn" href="#/">내 방 목록으로</a>`; return; }
  c.innerHTML = `<button class="tback" onclick="location.hash='#/'">← 내 방 목록</button><h1 class="site-title sm">${esc(p.scenario_title)}</h1>
    <p class="site-sub">${esc(p.host_nickname)} 님(${esc(p.host_char)})이 초대했습니다</p>
    <form class="fm" id="jf"><label>이 방에서 쓸 캐릭터 이름<input id="j-c" maxlength="20" required></label><button class="btn p wide" type="submit">참가하기</button><p class="fmsg" id="j-msg"></p></form>`;
  $('jf').onsubmit = async (e) => {
    e.preventDefault();
    const { data: rid, error: je } = await sb.rpc('join_room', { p_code: code, p_char_name: $('j-c').value.trim() });
    if (je) { $('j-msg').className = 'fmsg err'; $('j-msg').textContent = errMsg(je.message); return; }
    location.hash = '#/room/' + rid;
  };
}

/* ============================================================
   게임 화면
   ============================================================ */
const R = { id: null, room: null, members: {}, seat: null, auto: false, privs: {}, pub: {}, players: { A: {}, B: {} }, priv: {}, events: [], shown: new Map(), ch: null, timers: [] };
const S = () => R.room?.public_state || {};
const P = (w) => ({ id: w, name: R.members[w]?.char_name || (w === 'A' ? 'A' : 'B'), img: R.members[w]?.char_img || null });
const other = () => (R.seat === 'A' ? 'B' : 'A');
const av = (p) => p.img ? `<img class="av" src="${esc(p.img)}" alt="">` : `<span class="av ${p.id}">${esc((p.name.trim()[0]) || '?')}</span>`;
const IC = {
  sit: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/></svg>',
  sudden: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
  cue: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4"/></svg>',
  explore: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
  force: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>' };
const LOCK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const lockLine = `<div class="lockline">${LOCK}이 카드를 마칠 때까지 두 사람 모두 역극이 잠깁니다</div>`;

/* 연출 시간 (서버 엔진과 같은 값) */
const T = { curtain: 4400, sysChar: 45, sysGap: 1000, storySent: 3500, storyPara: 4500, storyTail: 5300, cardFrame: 600, cardImg: 1300, cardNoImg: 300, cardChar: 45, cardGain: 900, reveal: 4400,
  npcChar: 45, npcGap: 1400, pickGap: 700, chap: 7000, storyImg: 1600, mile: 1800, epiPart: 2600,
  rvSeal: 2600, rvLabel: 1200, rvChar: 40, rvGap: 1600, rvHold: 2600, rsChar: 30, rsHold: 3600,
  endBlack: 4200, epiChar: 70, epiGap: 1300, endTitle: 12700, lwSeal: 1400, lwFlip: 900, lwChar: 45, lwHold: 6000, lwFade: 2500, credits: 17600 };
/* 이야기 일정 (서버 엔진과 같은 계산) */
function storyPlan(paras) {
  const blocks = [], sn = [];
  for (const it of paras || []) {
    if (typeof it === 'string') { const last = blocks[blocks.length - 1]; if (last && !last.img) last.paras.push(it); else blocks.push({ img: null, cap: '', paras: [it] }); }
    else blocks.push({ img: it.img || null, cap: it.cap || '', paras: [...(it.paras || [])] });
  }
  let t = 0, first = true;
  blocks.forEach((b, bi) => {
    const prev = bi ? blocks[bi - 1].img : null;
    if ((b.img || null) !== (prev || null)) t += T.storyImg;
    b.paras.forEach((p, pi) => sentsB(p).forEach((s, si) => { if (first) first = false; else t += si === 0 ? T.storyPara : T.storySent; sn.push({ b: bi, p: pi, s, at: t }); }));
  });
  if (blocks.length && blocks[blocks.length - 1].img) t += T.storyImg / 2;
  return { blocks, sn, total: t + T.storyTail };
}
const illHtml = (id) => { const f = (AS().img || {})[id]; if (f) return `<img src="${esc(assetURL(f))}" alt="">`; return ILL[id] || (/^https?:/.test(String(id)) ? `<img src="${esc(id)}" alt="">` : ''); };
const hasIll = (id) => !!(id && ((AS().img || {})[id] || ILL[id]));
const sents = (p) => String(p).match(/[^.?!…]+[.?!…]+["”’]?\s*|[^.?!…]+$/g) || [p];
/* 문장 단위로 나눠도 **강조**가 문장을 넘어가면 각 문장에서 닫고 다시 연다 */
const sentsB = (p) => { let on = false; return sents(p).map((x) => { let y = (on ? '**' : '') + x; if (((x.match(/\*\*/g) || []).length) % 2) on = !on; if (on) y += '**'; return y; }); };

async function act(type, extra = {}, quiet, seat) {
  const { data, error } = await sb.functions.invoke('game', { body: { room: R.id, action: { type, ...extra }, ...(R.auto ? { seat: seat || R.seat } : {}) } });
  if (error) { let code = error.message; try { code = (await error.context.json()).error || code; } catch (_) { /* 응답 해석 실패 */ } if (!quiet) toast(errMsg(code), 1); return null; }
  if (data?.error) { if (!quiet) toast(errMsg(data.error), 1); return null; }
  return data;
}

function leaveGame() {
  if (R.ch) { sb.removeChannel(R.ch); R.ch = null; } R.pres = undefined; R.wasLk = undefined; R.mvRound = undefined;
  clearTimeout(R.autoT); if ($('autobar')) $('autobar').hidden = true;
  R.timers.forEach(clearTimeout); R.timers = []; R.id = null; R.room = null; endOff(); $('summ').hidden = true; R.cineTok = (R.cineTok || 0) + 1; $('cine').hidden = true; $('cine').className = ''; document.body.classList.remove('cine');
  $('ts').hidden = true; $('readbar').hidden = true; $('lyr').hidden = true; $('lyr').classList.remove('on'); document.body.classList.remove('lyr-on'); document.body.classList.remove('reading', 'scrolled', 'hidetop');
  if (AU.ctx) auScene([]);
}

async function enterGame(id) {
  if (R.id === id) return;
  leaveGame(); R.id = id; R.seat = null; R.auto = false; R.autoPause = false; R.autoMv = {}; R.auInit = false; R.events = []; R.shown = new Map(); $('log').innerHTML = ''; R.prev = null; R.nowsit = null; R.newTabs = {}; $('nowsit').hidden = true;
  try { R.seen = JSON.parse(localStorage.getItem('seen:' + id) || 'null'); } catch (_) { R.seen = null; }
  const ok = await loadAll(true); if (!ok) return;
  subscribe();
  if (R.auto) autoKick();
  titleScreen();
  if (S().resume && R.room?.status === 'playing') act('resume', {}, true).then(() => { if (R.id === id) loadAll(false); });   // '챕터 골라 다시 하기'로 만든 방: 저장된 챕터부터 시작 (상대가 먼저 보냈으면 조용히 넘어감)
}

async function loadAll(first) {
  const id = R.id;
  const [room, mem, evs, pubs, priv] = await Promise.all([
    sb.from('rooms').select('*').eq('id', id).single(),
    sb.from('room_members').select('seat,user_id,char_name,char_img').eq('room_id', id),
    sb.from('events').select('*').eq('room_id', id).order('seq'),
    sb.from('player_public').select('seat,data').eq('room_id', id),
    sb.from('player_private').select('seat,data').eq('room_id', id),
  ]);
  if (room.error) { if (!first) return false; leaveGame(); show('v-join'); setTheme('dark'); $('j-card').innerHTML = `<h1 class="site-title sm">들어갈 수 없는 방입니다</h1><p class="sit">이 방의 참가자가 아닙니다. 초대받았다면 상대에게 받은 <b>초대 링크</b>로 들어와 주세요.<br><small class="muted">초대 링크는 주소 끝이 <code>/join/</code>으로 끝납니다.</small></p><a class="btn" href="#/">내 방 목록으로</a>`; return false; }
  R.room = room.data; R.members = {}; for (const m of mem.data || []) R.members[m.seat] = m;
  if (!R.room.scenario_title) { try { const c = await sb.from('scenario_catalog').select('id,title').eq('id', R.room.scenario_id); R.room.scenario_title = (c.data || [])[0]?.title || ''; } catch (_) {} }   // 시작 전 제목 화면에도 시나리오 이름을
  const mine = Object.keys(R.members).filter((s) => R.members[s].user_id === me.id).sort();
  R.auto = mine.length > 1;                                    // 자동 진행(테스트) 방: 관리자 한 계정이 두 자리를 모두 맡는다
  if (!(R.auto && mine.includes(R.seat))) R.seat = mine[0];
  for (const p of pubs.data || []) R.players[p.seat] = p.data || {};
  R.privs = {}; for (const p of priv.data || []) R.privs[p.seat] = p.data || {};
  R.priv = R.privs[R.seat] || {};
  if (first) R.events = evs.data || [];
  else for (const e of evs.data || []) upsertEvent(e, true);
  if (first) { $('log').innerHTML = ''; R.events.forEach((e) => place(e, true)); }
  drawAll();
  return true;
}

function subscribe() {
  const id = R.id;
  const ch = sb.channel('room-' + id, { config: { presence: { key: me.id }, broadcast: { self: false } } });
  ch.on('postgres_changes', { event: '*', schema: 'public', table: 'events', filter: `room_id=eq.${id}` }, (p) => {
    if (p.eventType === 'INSERT') { const ca = Date.parse(p.new.created_at); if (ca) skew = Math.round(skew * 0.7 + (ca - Date.now()) * 0.3); }
    upsertEvent(p.new);
  })
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'rooms', filter: `id=eq.${id}` }, (p) => { R.room = { ...R.room, ...p.new }; drawAll(); if (!$('ts').hidden) titleScreen(); })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'player_public', filter: `room_id=eq.${id}` }, (p) => { R.players[p.new.seat] = p.new.data || {}; renderParty(); })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'player_private', filter: `room_id=eq.${id}` }, (p) => { if (p.new.user_id === me.id) { R.privs[p.new.seat] = p.new.data || {}; if (!R.auto || p.new.seat === R.seat) { R.priv = p.new.data || {}; renderParty(); counts(); if (open) refreshSheet(); } } })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'room_members', filter: `room_id=eq.${id}` }, async () => { await loadAll(false); if (!$('ts').hidden) titleScreen(); })
    .on('broadcast', { event: 'typing' }, (m) => { if (m.payload?.seat !== R.seat) { R.typing = true; drawTyp(); clearTimeout(R.typT); R.typT = later(() => { R.typing = false; drawTyp(); }, 4000); } })
    .on('presence', { event: 'sync' }, () => { const n = R.auto ? 2 : Object.keys(ch.presenceState()).length; if (R.pres !== undefined && n !== R.pres) sfx(n > R.pres ? 'join' : 'leave'); R.pres = n; $('connn').textContent = `${Math.min(n, 2)}/2`; $('conn').classList.toggle('off', n < 2); if (!$('ts').hidden) titleScreen(); })
    .subscribe(async (status) => { if (status === 'SUBSCRIBED') { await ch.track({ seat: R.seat }); } });
  R.ch = ch;
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && R.id) loadAll(false); });

function upsertEvent(e, quiet) {
  const i = R.events.findIndex((x) => x.id === e.id);
  if (i >= 0) { const old = R.events[i]; const same = JSON.stringify(old.payload) === JSON.stringify(e.payload) && old.edited_at === e.edited_at;
    R.events[i] = { ...e, _editing: old._editing }; if (same) return;            // 바뀌지 않은 기록은 다시 그리지 않는다 (진행 중인 연출 보호)
    const n = R.shown.get(e.id); if (n) n.innerHTML = html(R.events[i]); return; }
  R.events.push(e); R.events.sort((a, b) => a.seq - b.seq); place(e, quiet);
}

/* ── 기록 그리기 ── */
function html(e) {
  const p = e.payload || {};
  switch (e.kind) {
    case 'chapter': return `<div class="chapm">${esc(p.t)}</div>`;
    case 'sys': if (p.kind === 'remind') return '';
      if (p.kind === 'cue') return S().cue?.id === p.cue ? '' : `<div class="cuerec${p.final ? ' final' : ''}">${IC.cue}<span><b>${esc(p.lab)}</b>${p.gap ? `<span class="gaptag">${esc(p.gap)}</span>` : ''} — ${bf(p.t)} <small>(두 사람 확인)</small></span></div>`;
      if (p.band) return '';                                   // 탐색 시작: 기록 카드 없이 아래 띠만
      return `<div class="sys k-${p.kind || 'sit'}${p.final ? ' final' : ''}"><div class="sh">${IC[p.kind] || IC.sit}${esc(p.lab)}${p.gap ? `<span class="gaptag">${esc(p.gap)}</span>` : ''}</div><p data-tw>${bf(p.t)}</p>${p.kind === 'cue' ? cueRow(e) : ''}${p.goinv && S().explore && S().mode === 'explore' ? `<div class="cuerow">${!S().explore.done?.[R.seat] ? '<button class="cuebtn go" data-goinv>조사하러 가기</button>' : ''}<span>${xpTxt()}</span></div>` : ''}</div>`;
    case 'note': return `<div class="note2">${esc(p.t)}</div>`;
    case 'npc': return `<div class="npc"><div class="nn">${esc(p.who)}</div><p>${fmt(p.t)}</p></div>`;
    case 'pick': return `<div class="pick"><b>${esc(P(e.actor).name)}</b>${esc(p.t)}<small>대화 선택</small></div>`;
    case 'rp': {
      const w = e.actor, pp = P(w), mine = w === R.seat;
      if (e._editing) return `<div class="rp ${w}">${av(pp)}<div class="edit"><div class="nm">${esc(pp.name)}<time>수정 중</time></div><textarea data-etxt="${e.id}">${esc(p.t)}</textarea><div class="mrow"><button class="btn" data-ecancel="${e.id}">취소</button><button class="btn p" data-esave="${e.id}">저장</button></div></div></div>`;
      return `<div class="rp ${w}">${av(pp)}<div><div class="nm">${esc(pp.name)}<time>${hhmm(e.created_at)}</time>${e.edited_at ? '<span class="ed">(수정됨)</span>' : ''}${mine ? `<button class="edb" data-edit="${e.id}">수정</button>` : ''}</div><p>${fmt(p.t)}</p></div></div>`;
    }
    case 'inv': return invHtml(p, e.id);
    case 'reveal': return `<div class="reveal"><div class="cl">동시 행동 공개</div><div class="cards">${[['A', p.a], ['B', p.b]].map(([w, x]) => `<div class="card dc ${w}"><b class="dcl">${esc(x.label)}</b><hr><p>${fmt(x.t || '(말없이 선택했다.)')}</p><div class="by">${av(P(w))}<span class="nm ${w}">${esc(P(w).name)}</span></div></div>`).join('')}</div></div>`;
    case 'replay': { const mine = e.actor === R.seat;   // '챕터 골라 다시 하기' 알림 (원래 방에 남는 한 줄)
      return `<div class="replayc"><span>${IC.cue}${mine ? '' : `${esc(P(e.actor).name)} 님이 `}<b>${esc(p.t || '')}</b>부터 <b>${p.run}회차</b>를 시작했어요</span><a class="btn sm p" href="#/room/${esc(p.room)}">${mine ? `${p.run}회차로 가기` : '함께 가기'}</a></div>`; }
    case 'result': return `<div class="res"><div class="cl">행동 결과</div><p>${bf(p.t)}</p><ul>${(p.cost || []).map((c) => `<li><span>대가</span>${esc(c)}</li>`).join('')}${(p.fxt || []).map((c) => `<li><span>상태</span>${esc(c)}</li>`).join('')}${(p.unlock || []).map((c) => `<li><span>해금</span>${esc(c)}</li>`).join('')}</ul></div>`;
    case 'story': { let k = 0; return `<div class="story"><div class="sl">${esc(p.lab)}</div>${storyPlan(p.paras).blocks.map((b) => `${b.img ? `<figure class="sfig"><button class="ill" data-sill="${esc(b.img)}" data-cap="${esc(b.cap)}" aria-label="그림 크게 보기">${illHtml(b.img)}</button>${b.cap ? `<figcaption>${esc(b.cap)}</figcaption>` : ''}</figure>` : ''}${b.paras.map((x) => `<p class="${k++ ? '' : 'first'}">${bf(x)}</p>`).join('')}`).join('')}<div class="orn">◆</div></div>`; }
    case 'end': return `<div class="endcard"><small>엔딩 ${p.i} / ${(p.list || []).length}</small><h3>${esc(p.n)}</h3><ul class="endl">${(p.list || []).map((x) => `<li class="${x.id === p.eid ? 'on' : ''}">${x.id === p.eid ? esc(x.n) + ' · 도달' : '???'}<span>${x.id === p.eid ? '' : '힌트 · '}${esc(x.h)}</span></li>`).join('')}</ul><button class="btn sm" data-sum>결산 보기</button></div>`;
    case 'ending': return p.epi ? `<div class="story epil"><div class="sl">에필로그 · ${esc(p.n)}</div>${p.epi.map((x) => (typeof x === 'string' ? `<p>${bf(x)}</p>` : `<div class="elab">${esc(x.lab)}</div>`)).join('')}<div class="orn">◆</div></div>` : '';
    case 'gain': return gainHtml(p);
    case 'song': return `<div class="songc"><div class="sh"><span class="nt">♪</span><small>${esc(p.lab || '노래')}</small><b class="stt"></b></div><div class="ly"></div></div>`;
    case 'whisper': return '';
    case 'milestone': return `<div class="mile"><small>${esc(p.lab)} 획득</small><b>${esc(p.piece || '')}</b><span class="mdots">${Array.from({ length: p.total || p.n }, (_, i) => `<i class="${i < p.n ? 'on' : ''}"></i>`).join('')}</span><em>${p.n} / ${p.total || p.n}</em></div>`;
    case 'lastword': return `<div class="reveal lwrec"><div class="cl">마지막 한 마디</div><div class="cards">${[['A', p.a], ['B', p.b]].map(([w, x]) => `<div class="card ${w}">${av(P(w))}<div class="nm ${w}">${esc(P(w).name)}</div><p>${fmt(x)}</p></div>`).join('')}</div></div>`;
    default: return '';
  }
}
function invHtml(p, id, opt = {}) {
  const priv = p.priv && !p.revealed && !p.share;
  const by = p.w ? `<div class="iwho ${p.w}">${av(P(p.w))}${p.with ? av(P(p.with)) : ''}<b>${p.with ? `${esc(P(p.w).name)} · ${esc(j(P(p.with).name, '이', '가'))} 함께 조사` : `${esc(j(P(p.w).name, '이', '가'))} 조사`}</b></div>` : '';
  return `<div class="inv ${priv ? 'p' : ''}${p.with ? ' both' : ''}">${by}<div class="ihd"><div><small>${IC.explore}조사 결과</small><h4>${esc(p.n)}</h4></div></div>${hasIll(p.img) ? `<button class="ill" data-ill="${id ?? ''}" aria-label="자료 크게 보기">${illHtml(p.img)}</button>` : ''}<div class="ibody"><p>${bf(p.t)}</p>${p.gain ? `<div class="gain">+ ${esc(p.gain)}</div>` : ''}</div>${priv ? `<div class="ifoot"><span class="ptag">${p.secret ? '나만 보기 · 아직 말하지 않기' : '나에게만 표시됩니다'}</span></div>` : p.forced ? '<div class="ifoot"><span class="pub">강제 공개됨</span></div>' : ''}</div>`;
}
/* 얻고 잃은 것: 로그의 공용 시스템 카드 (다리 조각은 ●●○ 표시까지) */
const GLAB = (p) => ({ piece: `${p.lab} 획득`, item: '소지품 획득', clue: '단서 획득', lose: '소지품 잃음' }[p.k] || '획득');
function gainHtml(p) {
  const dots = p.k === 'piece' && p.total ? `<span class="mdots">${Array.from({ length: p.total }, (_, i) => `<i class="${i < p.cnt ? 'on' : ''}"></i>`).join('')}</span><em>${p.cnt}/${p.total}</em>` : '';
  const who = p.who && p.k !== 'piece' && p.k !== 'clue' ? `<span class="wb ${p.who}">${esc(P(p.who).name)}</span>` : '';
  return `<div class="gainc k-${p.k}"><small>${esc(GLAB(p))}</small><b>${esc(p.n || '')}</b>${dots}${who}</div>`;
}
const gainTxt = (p) => `[${GLAB(p)}] ${p.n || ''}${p.k === 'piece' && p.total ? ` (${p.cnt}/${p.total})` : ''}${p.who && p.k !== 'piece' && p.k !== 'clue' ? ' — ' + P(p.who).name : ''}`;
function cueRow(e) {
  const c = S().cue;
  if (!c || c.id !== e.payload.cue) return `<div class="cuerow">두 사람 모두 확인했습니다</div>`;
  const n = (c.ok?.A ? 1 : 0) + (c.ok?.B ? 1 : 0);
  return `<div class="cuerow"><span>확인 ${n}/2 · 아래 예고 띠의 [예고 보기]에서 진행할 수 있습니다</span></div>`;
}

/* 기록 한 줄 배치: 서버가 정한 시각(showAt)에 맞춰 나타나고, 지난 연출은 바로 완성된 모습으로 */
function place(e, quiet) {
  const showAt = e.payload?.showAt || Date.parse(e.created_at) || 0;
  const wait = showAt - snow();
  if (e.kind === 'snd') { const go = () => { if (!R.inSeq) auScene(e.payload.audio, e.payload.afade, e.payload.showAt); }; if (quiet) go(); else R.timers.push(later(go, Math.max(0, wait))); return; }   // 소리만 바꾸는 기록 (로그에 안 남음)
  if (e.kind === 'whisper') { if (e.visible_to === me.id && (!R.auto || e.payload?.to === R.seat) && !quiet && wait > -4000) R.timers.push(later(() => whisper(e.payload.t), Math.max(0, wait))); return; }
  const hid = hidOwner(e);
  const put = () => {
    if (!R.id || R.shown.has(e.id)) return;
    const near = nearBottom();
    const d = document.createElement('div'); d.dataset.id = e.id; d.innerHTML = html(e);
    if (hid) { d.className = 'hidrec'; d.dataset.own = hid; d.insertAdjacentHTML('afterbegin', `<div class="hband">🔒 ${esc(P(hid).name)}만 알던 것</div>`); }
    const next = [...$('log').children].find((x) => +x.dataset.seq > e.seq); d.dataset.seq = e.seq;
    if (next) $('log').insertBefore(d, next); else $('log').append(d);
    R.shown.set(e.id, d);
    if (hid) { markDup(); return; }                     // 숨겨진 기록: 게임이 끝난 뒤 '기록 읽기'에서만
    if (e.kind === 'sys' && e.payload?.kind !== 'cue' && e.payload?.kind !== 'stat') setNow(e.payload);
    if (e.kind === 'chapter') R.themeAt = e.seq;
    if (e.kind === 'rp') drawInvRp();
    if (e.kind === 'replay' && e.actor !== R.seat && snow() - showAt < 20000) replayNotice(e);   // 원래 방에 있던 상대에게 바로 알림
    animate(e, d, showAt);
    if (!d.innerHTML.trim()) return;                    // 화면에 안 보이는 기록(진행 중인 예고)은 새 기록 수에 넣지 않는다
    if (e.actor === R.seat && e.kind === 'rp' || near) toBottom(); else if (!quiet) { R.unread = (R.unread || 0) + 1; badge(); }
  };
  if (wait > 0 && !quiet) R.timers.push(later(put, wait)); else if (wait > 0) R.timers.push(later(put, wait)); else put();
}
/* 숨겨진 기록인가: 한 사람에게만 보이던 기록(끝난 뒤 공개용 사본 포함) → 그 사람 자리 */
function hidOwner(e) {
  if (!e.visible_to) return null;
  if (e.payload?.to) return e.payload.to;
  return Object.keys(R.members).find((s) => R.members[s].user_id === e.visible_to) || '?';
}
/* 공개된 카드와 같은 사본은 숨긴다 */
function markDup() {
  const pub = new Set(R.events.filter((x) => x.kind === 'inv' && !x.visible_to).map((x) => x.payload?.id));
  for (const [id, n] of R.shown) { if (!n.classList.contains('hidrec')) continue; const e = R.events.find((x) => x.id === id); n.classList.toggle('dup', !!(e && e.kind === 'inv' && pub.has(e.payload?.id))); }
}
const hidCount = () => [...R.shown.values()].filter((n) => n.classList.contains('hidrec') && !n.classList.contains('dup') && n.innerHTML.trim()).length;
/* 끝난 방: 서버가 숨겨진 기록까지 내어 주므로 한 번 더 받아 온다 */
async function loadHidden() {
  if (R.room?.status !== 'ended') return 0;
  const r = await sb.from('events').select('*').eq('room_id', R.id).order('seq');
  for (const e of r.data || []) if (!R.events.some((x) => x.id === e.id)) upsertEvent(e, true);
  markDup(); return hidCount();
}
function setHid(on) { document.body.classList.toggle('showhid', !!on); const b = $('readhid'); if (b) { b.classList.toggle('on', !!on); b.textContent = on ? '숨겨진 기록 보기 ✓' : '숨겨진 기록 보기'; } }
async function openReading(showHid) {
  document.body.classList.add('reading'); $('readbar').hidden = false; scrollTo({ top: 0 }); $('logwrap').scrollTop = 0;
  const n = await loadHidden(); $('readhid').hidden = !n; setHid(n && showHid !== false);
}
/* 나에게만 잠깐: 화면 아래에 속삭이듯 한 줄. 기록에는 남지 않는다 */
function whisper(t) {
  const w = $('whisp'); w.textContent = t; w.hidden = false; w.classList.remove('on'); sfx('fade');
  requestAnimationFrame(() => requestAnimationFrame(() => w.classList.add('on')));
  clearTimeout(R.whT); R.whT = later(() => { w.classList.remove('on'); later(() => { if (!w.classList.contains('on')) w.hidden = true; }, 1200); }, 2600 + String(t).length * 70);
}
function animate(e, d, showAt) {
  const p = e.payload || {}, el = snow() - showAt;
  const fresh = el < 1500;
  if (fresh) { const k = { note: 'note', npc: 'npc', pick: 'pick', result: 'result' }[e.kind]; if (k) sfx(k); if (e.kind === 'rp' && e.actor !== R.seat) sfx('rp'); }
  if (e.kind === 'npc') typeIn(d.querySelector('.npc p'), el, T.npcChar);
  if (e.kind === 'note') typeIn(d.querySelector('.note2'), el, 30, false);
  if (e.kind === 'result') typeIn(d.querySelector('.res p'), el, 24);
  if (p.audio && e.kind !== 'ending' && !R.inSeq) auScene(p.audio, p.afade, p.showAt);   // 음악·환경음 바뀌는 시점: 그 기록이 화면에 나오는 순간
  if (e.kind === 'chapter') { setScene(p.scene || 'night'); runChapter(e, el); }
  if (e.kind === 'ending' && p.epi) runEnding(e, el);
  if (e.kind === 'lastword') runLastword(e, el);
  if ((e.kind === 'gain' || e.kind === 'milestone') && fresh) sfx('gain');
  if (e.kind === 'ending' && !p.epi) { if (el < T.curtain - 600) curtain({ top: `엔딩 ${p.i} / ${p.total}`, small: 'ENDING', big: p.n }, T.curtain - el); if (p.audio) auScene(p.audio, p.afade); if (p.theme) later(() => setTheme(p.theme, true), Math.max(0, 4000 - el)); setScene('night'); }
  if (e.kind === 'story') { if (p.scene) setScene(p.scene); runStory(e, el, d.querySelector('.story')); }
  if (e.kind === 'song') runSong(e, el, d.querySelector('.songc'));
  if (e.kind === 'sys') { const tw = d.querySelector('[data-tw]'); if (tw) typeIn(tw, el, T.sysChar); if (fresh) sfx(p.sfx || ({ explore: 'explore', cue: 'cue', stat: 'stat' }[p.kind] || 'sys')); }   // 돌발: 화면 번쩍임 없이 소리만
  if (e.kind === 'chapter' && p.theme) setTheme(p.theme, el < 3000 ? 6000 : 0);   // 밝은 장(4장)은 6초에 걸쳐 천천히 밝아진다
  if (e.kind === 'reveal') runReveal(e, el);
  if (e.kind === 'inv' && p.reveal) { if (fresh) sfx('inv'); playCard(d, el); }
  if (e.kind === 'inv' && !p.reveal && el < 1500 && p.revealed) sfx('card');
}
/* 이야기: 문장마다 정해진 시간 안에 타자기로 쳐진다 (두 화면 같은 박자) */
function playStory(box, el) {
  const seq = []; let off = 0, first = true;
  box.querySelectorAll('p').forEach((p) => p.querySelectorAll('.sn').forEach((sn, si) => { if (first) first = false; else off += si === 0 ? T.storyPara : T.storySent; seq.push({ p, sn, at: off }); }));
  seq.forEach((x, i) => { x.slot = (seq[i + 1]?.at ?? x.at + T.storySent) - x.at; });
  const orn = box.querySelector('.orn'), ornAt = off + T.storySent, t0 = snow() - el;
  if (el >= ornAt) return;
  box.classList.add('anim');
  for (const x of seq) {
    const full = x.sn.textContent, per = Math.max(18, Math.min(70, x.slot * 0.75 / Math.max(1, full.length)));
    const show = () => { x.p.classList.add('on'); x.sn.classList.add('on'); };
    if (el >= x.at + full.length * per) { show(); continue; }
    x.sn.textContent = '';
    const go = () => { show(); x.sn.textContent = full; typeIn(x.sn, Math.max(0, snow() - t0 - x.at), per, 'soft'); toBottom(); };
    if (el >= x.at) go(); else R.timers.push(later(go, x.at - el));
  }
  R.timers.push(later(() => { orn.classList.add('on'); }, ornAt - el));
  R.timers.push(later(() => box.classList.remove('anim'), ornAt - el + 1600));
}
function playCard(d, el) {
  const card = d.querySelector('.inv'), p = card.querySelector('.ibody p'), ill = card.querySelector('.ill'), gain = card.querySelector('.gain');
  const full = p.textContent, imgAt = T.cardFrame, txtAt = T.cardFrame + (ill ? T.cardImg : T.cardNoImg), end = txtAt + full.length * T.cardChar;
  if (el >= end) return;
  card.classList.add('rv'); p.style.minHeight = p.offsetHeight + 'px';
  if (ill && el < imgAt) { ill.classList.add('rvh'); R.timers.push(later(() => ill.classList.remove('rvh'), imgAt - el)); }
  if (gain) { gain.classList.add('rvh'); R.timers.push(later(() => { gain.classList.remove('rvh'); sfx('gain'); }, end - el)); }
  let i = Math.max(0, Math.floor((el - txtAt) / T.cardChar)); p.textContent = full.slice(0, i);
  R.timers.push(later(() => { p.classList.add('twc'); const t = setInterval(() => { i++; p.textContent = full.slice(0, i); if (i % 3 === 0) sfx('type'); if (i >= full.length) { clearInterval(t); p.classList.remove('twc'); toBottom(); } }, T.cardChar); }, Math.max(0, txtAt - el)));
}
/* 타자기: 지난 시간(el)만큼은 이미 쳐진 상태에서 이어 친다. 끝나면 원래 서식으로 되돌린다 */
function typeIn(node, el = 0, per = T.sysChar, snd = true) {
  if (!node) return; const full = node.textContent, html0 = node.innerHTML; let i = Math.max(0, Math.floor(el / per)); if (i >= full.length) return;
  if (el < 0) { node.style.minHeight = node.offsetHeight + 'px'; node.textContent = ''; node.innerHTML = ''; R.timers.push(later(() => { node.innerHTML = html0; node.style.minHeight = ''; typeIn(node, 0, per, snd); }, -el)); return; }
  const step = Math.max(1, Math.round(16 / per)), tick = per * step;
  node.style.minHeight = node.offsetHeight + 'px'; node.classList.add('twc'); node.textContent = full.slice(0, i); let k = 0;
  const t = setInterval(() => { i += step; node.textContent = full.slice(0, i); if (snd && ++k % Math.max(1, Math.round((snd === 'soft' ? 90 : 60) / tick)) === 0) sfx(snd === 'soft' ? 'type2' : 'type');
    if (i >= full.length) { clearInterval(t); node.innerHTML = html0; node.classList.remove('twc'); node.style.minHeight = ''; } }, tick);
}
/* 위쪽 바의 현 상황 요약 */
function setNow(p) { if (!p?.t) return; R.nowsit = p; const n = $('nowsit'); n.innerHTML = `<span class="nt" tabindex="0"><b>${esc(p.lab || '상황')}</b>${esc(plain(p.t))}</span>`; n.hidden = false; }
function curtain(o, dur) {
  const c = $('curtain'); $('cimg').src = sceneSrc(o.dark ? 'dark' : 'night'); $('ct').textContent = o.top || ''; $('cs').textContent = o.small || ''; $('cb').textContent = o.big || ''; $('chint').textContent = '';
  c.className = ''; void c.offsetWidth; c.classList.add('on'); later(() => c.classList.add('img'), 700);
  later(() => { c.classList.remove('img'); c.classList.remove('on'); }, Math.max(1200, dur));
}
function setScene(key) { if (typeof key === 'boolean') key = key ? 'dark' : 'night'; R.sceneKey = key || 'night'; const src = sceneSrc(R.sceneKey);
  $('scene').innerHTML = sceneFile(R.sceneKey) ? `<img src="${esc(src)}" alt="">` : sceneSVG(R.sceneKey === 'dark'); $('bgimg').src = src; tbScene(src); }
/* 윗바 배경의 장면 그림: 바뀌면 천천히 겹쳐 바뀐다 */
function tbScene(url) { const w = $('tbbg'); if (!w || w.dataset.u === url) return; w.dataset.u = url; const im = new Image(); im.alt = ''; im.src = url; w.append(im); requestAnimationFrame(() => requestAnimationFrame(() => im.classList.add('on'))); later(() => { [...w.querySelectorAll('img')].slice(0, -1).forEach((x) => x.remove()); }, 2200); }

/* ── 스크롤과 새 기록 배지 ── */
const lastEl = () => $('log').lastElementChild;
/* 넓은 화면에서는 기록 판 안에서만 스크롤하고, 좁은 화면에서는 페이지 전체가 스크롤한다 */
const wideNow = () => matchMedia('(min-width:1100px)').matches;
const viewBottom = () => (wideNow() ? $('logwrap').getBoundingClientRect().bottom : innerHeight - $('dock').offsetHeight);
const nearBottom = () => { const l = lastEl(); if (!l) return true; return l.getBoundingClientRect().top <= viewBottom() + 80; };
function toBottom() { R.unread = 0; badge(); requestAnimationFrame(() => requestAnimationFrame(() => { const l = lastEl(); if (!l) return; const dy = l.getBoundingClientRect().bottom - viewBottom() + 14;
  if (wideNow()) { const w = $('logwrap'); w.scrollTo({ top: Math.max(0, w.scrollTop + dy), behavior: 'instant' }); } else scrollTo({ top: Math.max(0, scrollY + dy), behavior: 'instant' }); })); }
$('logwrap').addEventListener('scroll', () => { if (R.unread) { const l = lastEl(); if (l && l.getBoundingClientRect().bottom <= viewBottom() + 20) { R.unread = 0; badge(); } } }, { passive: true });
function badge() { const b = $('unread'); if (!R.unread) { b.hidden = true; return; } $('unn').textContent = R.unread;
  if (wideNow()) { const r = $('logwrap').getBoundingClientRect(); b.style.bottom = (innerHeight - r.bottom + 12) + 'px'; b.style.right = (innerWidth - r.right + 16) + 'px'; } else { b.style.bottom = ($('dock').offsetHeight + 10) + 'px'; b.style.right = ''; }
  b.hidden = false; }
$('unread').addEventListener('click', toBottom);
let lastY = scrollY;
addEventListener('scroll', () => {
  if (R.unread) { const l = lastEl(); if (l && l.getBoundingClientRect().bottom <= viewBottom() + 20) { R.unread = 0; badge(); } }
  const y = scrollY, d = y - lastY; if (Math.abs(d) < 6) return; lastY = y;
  const keep = open || !$('gm').hidden || !$('pop').hidden || !matchMedia('(max-width:600px)').matches;
  document.body.classList.toggle('hidetop', d > 0 && y > 240 && !keep);
}, { passive: true });
new IntersectionObserver((es) => { for (const x of es) document.body.classList.toggle('scrolled', !x.isIntersecting); }, { rootMargin: '-120px 0px 0px 0px' }).observe($('scene'));
new ResizeObserver(() => { const h = $('tbar').offsetHeight; document.documentElement.style.setProperty('--th', h + 'px'); document.documentElement.style.scrollPaddingTop = (h + $('pbar').offsetHeight + 12) + 'px'; badge(); }).observe(document.body);

/* ── 상태 표시 전체 갱신 ── */
function drawAll() {
  if (!R.room) return;
  const st = S();
  $('title').innerHTML = esc(st.title || R.room.scenario_title || '') + ((st.run || 1) > 1 ? ` <span class="runtag">${st.run}회차</span>` : ''); $('subt').textContent = st.subtitle || '';
  drawBgm(); drawProg();
  $('chap').textContent = st.chapter || ''; $('when').textContent = st.places && st.place ? `${st.places[st.place]?.n || ''} · ${st.clock || ''}` : '';
  if (st.theme && !R.inSeq && !document.documentElement.classList.contains('thfade')) setTheme(st.ending ? (endTheme() || st.theme) : shownTheme() || st.theme);
  if (!$('scene').innerHTML || R.sceneKey !== (st.scene || 'night')) setScene(st.scene || 'night');
  if (st.audio && !R.inSeq && !R.auInit) { R.auInit = true; auScene(st.audio, null, st.audioAt); }   // 처음 들어올 때만. 이후는 기록이 나오는 순간에 바뀐다
  drawLw();
  renderParty(); counts(); drawMode(); drawCue(); drawAct(); drawLock(); drawAuto();
  for (const [id, n] of R.shown) { const e = R.events.find((x) => x.id === id); if (e && (e.payload?.kind === 'cue' || e.payload?.goinv)) n.innerHTML = html(e); }
  if (open) refreshSheet();
}
/* ============================================================
   관리자 자동 진행(구경) 모드: 한 계정이 A·B 두 자리를 맡아 알아서 진행한다.
   채팅은 흐름 확인용 임시 문장. 연출(음악·등장 효과)은 그대로 기다린다.
   ============================================================ */
const AUTO_GAP = { normal: 2200, fast: 450 };
let autoSpeed = (() => { try { return localStorage.getItem('autoSpeed') === 'fast' ? 'fast' : 'normal'; } catch (_) { return 'normal'; } })();
const pick = (a) => a[Math.floor(Math.random() * a.length)];
/* 이 자리가 지금 해야 할 일 (없으면 null). 연출 대기 여부와 상관없이 '할 일'만 본다 */
function autoNeed(s) {
  const st = S(), nm = P(s).name || s, pv = R.privs[s] || {};
  if (R.room?.status !== 'playing') return null;
  if (st.cue && !st.cue.ok?.[s]) return ['cue_ok', {}];
  if (st.mode === 'explore' && st.explore && !st.explore.done?.[s]) {
    const c = (pv.cards || []).find((x) => x.priv && x.share == null); if (c) return ['share', { card: c.id, yes: Math.random() < 0.5 }];
    const done = pv.done || [], left = st.explore.left?.[s] ?? 0;
    const ts = (st.explore.targets || []).filter((t) => (!t.who || t.who === s) && !done.includes(t.id));
    const must = ts.filter((t) => t.must), free = ts.filter((t) => !t.must);
    if (must.length) return ['investigate', { target: pick(must).id }];
    if (free.length && left > 0) return ['investigate', { target: pick(free).id }];
    return ['explore_end', {}];
  }
  if (st.mode === 'dialog' && st.talk) return st.talk.talker === s && (st.talk.opts || []).length ? ['talk', { opt: Math.floor(Math.random() * st.talk.opts.length) }] : null;
  if (st.mode === 'decision' && st.decl) {
    if (st.decl.sealed?.[s]) return null;
    const ks = Object.keys(st.decl.opts?.[s] || st.decl.options || {}); return ks.length ? ['declare', { choice: pick(ks), text: `(자동) ${nm}의 선언` }] : null;
  }
  if (st.mode === 'move' && st.move) {
    if (st.move.view?.picked?.[s]) return null;
    const r = st.move.view?.round ?? 0, ok = (st.unlocked || []).filter((x) => (st.known || []).includes(x) && x !== st.place);
    if (!ok.length) return null; if (!R.autoMv[r] || !ok.includes(R.autoMv[r])) R.autoMv[r] = pick(ok);   // 두 사람이 같은 곳을 고르게 (엇갈림 반복 방지)
    return ['move_pick', { place: R.autoMv[r] }];
  }
  if (st.mode === 'lastword' && st.lw) return st.lw.sealed?.[s] ? null : ['lastword', { text: `(자동) ${nm}의 마지막 한 마디` }];
  if (st.gate && st.mode !== 'after') {
    const n = st.gate[s === 'A' ? 'a' : 'b'] || 0; if (n >= st.gate.need) return null;
    const k = R.events.filter((e) => e.kind === 'rp' && e.actor === s).length + 1; return ['rp', { text: `(자동) ${nm}의 대사 ${k}` }];
  }
  return null;
}
/* 연출이 끝났는가: 서버가 정한 잠금 시각과 노래 구간, 엔딩 글이 다 나온 뒤에만 움직인다 */
function autoReady(kind) {
  const st = S(), t = snow();
  if (kind === 'lastword') { const en = endEv(); return !!en && t >= (en.payload.showAt || 0) + endTimes(en.payload.epi || []).lwAt + 1500; }
  if (t < Math.max(st.lockUntil || 0, st.cursor || 0) + (autoSpeed === 'fast' ? 300 : 1200)) return false;   // 앞선 글이 다 나오고 한 박자 뒤
  if (kind === 'rp' && st.gate && t < (st.gate.from || 0)) return false;
  return true;
}
let autoBusy = false;
function autoKick() { clearTimeout(R.autoT); if (!R.auto || !R.id) return; R.autoT = later(autoTick, AUTO_GAP[autoSpeed]); }
async function autoTick() {
  if (!R.auto || !R.id) return;
  if (R.room?.status === 'ended') { drawAuto(); return; }
  if (!R.autoPause && !autoBusy) {
    const order = R.autoLast === 'A' ? ['B', 'A'] : ['A', 'B'];
    for (const s of order) {
      const n = autoNeed(s); if (!n || !autoReady(n[0])) continue;
      autoBusy = true; R.autoLast = s;
      const r = await act(n[0], n[1], true, s);
      autoBusy = false;
      if (r && n[0] === 'investigate' && r.reply?.card && s === R.seat) { R.doneLocal = [...(R.doneLocal || []), n[1].target]; R.leftOverride = r.reply.left; }
      break;
    }
  }
  drawAuto(); autoKick();
}
function drawAuto() {
  let b = $('autobar');
  if (!R.auto || !R.id) { if (b) b.hidden = true; return; }
  if (!b) { b = document.createElement('div'); b.id = 'autobar'; document.body.append(b); b.addEventListener('click', autoClick); }
  const ended = R.room?.status === 'ended', seatBtn = (s) => { const need = R.autoPause && s !== R.seat && autoNeed(s); return `<button class="ab${s === R.seat ? ' on' : ''}" data-av="${s}">${esc(P(s).name || s)}<small>로 보기</small>${need ? '<i class="abdot" title="할 일이 있어요"></i>' : ''}</button>`; };
  b.innerHTML = `<span class="abt">테스트 · 자동 진행</span>${seatBtn('A')}${seatBtn('B')}${ended ? '<span class="abs">엔딩까지 끝났어요</span>' : `<button class="ab" data-ap>${R.autoPause ? '▶ 계속' : '❚❚ 일시정지'}</button><button class="ab" data-asp>속도 · ${autoSpeed === 'fast' ? '빠르게' : '보통'}</button>`}`;
  b.hidden = false;
}
function autoClick(e) {
  const v = e.target.closest('[data-av]'); if (v) { autoView(v.dataset.av); return; }
  if (e.target.closest('[data-ap]')) { R.autoPause = !R.autoPause; toast(R.autoPause ? '멈췄어요. 지금 보는 자리의 선택은 직접 고를 수 있어요.' : '다시 자동으로 진행해요.'); drawAuto(); autoKick(); return; }
  if (e.target.closest('[data-asp]')) { autoSpeed = autoSpeed === 'fast' ? 'normal' : 'fast'; try { localStorage.setItem('autoSpeed', autoSpeed); } catch (_) { /* 저장 불가 */ } drawAuto(); autoKick(); }
}
/* 보는 자리 바꾸기: 그 자리에게 보이는 상태로 화면을 다시 그린다 */
function autoView(s) {
  if (s === R.seat || !R.members[s]) return;
  R.seat = s; R.priv = R.privs[s] || {}; R.exploreSent = false; R.leftOverride = null; R.doneLocal = [];
  for (const id of ['invm', 'cuem']) $(id).hidden = true;
  const a = $('act'); a.innerHTML = ''; a.hidden = true; delete a.dataset.dstep;
  R.lwShown = null; if ($('lwbox')) $('lwbox').innerHTML = '';
  $('log').innerHTML = ''; R.shown = new Map(); R.events.forEach((e) => place(e, true));
  drawAll(); sfx('tab');
}
const AUN = { rain: '빗소리', wheels: '열차 바퀴', hum: '객차 진동', drone: '저음 앰비언트', bright: '새벽 화음', piano: '피아노', radio: '라디오 잡음', pulse: '낮은 박동', crowd: '군중 소음', engine: '엔진 소리', wind: '바람', strings: '현악', guitar: '기타', oldsong: '오래된 노래', machine: '기계음', drums: '드럼', lounge: '라운지' };
function drawBgm() { const a = S().audio || [], b = $('bgm'); b.classList.toggle('off', !sndOn); const au = AS().audio || {}; $('bgmn').textContent = !sndOn ? '배경음 꺼짐' : a.length ? a.map((x) => { const e = au[x.id], f = typeof e === 'string' ? e : e?.file; if (e?.title) return e.title; if (f && String(f).startsWith('synth:')) return '임시 ' + (AUN[String(f).slice(6)] || ''); return f ? String(f).split('/').pop().replace(/\.[a-z0-9]+$/i, '') : AUN[x.id] || x.id; }).join(' · ') : '조용함'; }
/* 배경음 버튼: 켜기/끄기와 볼륨(배경 · 효과음). 볼륨은 대본 볼륨에 곱하는 비율, 이 기기에만 저장 */
const VOL = (() => { try { const v = JSON.parse(localStorage.getItem('vol') || '{}'); return { bg: v.bg ?? 1, fx: v.fx ?? 1 }; } catch (_) { return { bg: 1, fx: 1 }; } })();
AU.vol = { ...VOL };
function drawVol() { $('volbg').value = Math.round(VOL.bg * 100); $('volfx').value = Math.round(VOL.fx * 100); $('volbgn').textContent = `${Math.round(VOL.bg * 100)}%`; $('volfxn').textContent = `${Math.round(VOL.fx * 100)}%`; $('volon').textContent = sndOn ? '소리 끄기' : '소리 켜기'; $('volon').classList.toggle('off', !sndOn); }
function saveVol() { try { localStorage.setItem('vol', JSON.stringify(VOL)); } catch (_) { /* 저장 불가 */ } auVol(VOL.bg, VOL.fx); drawVol(); }
$('bgm').addEventListener('click', (ev) => { ev.stopPropagation(); const v = $('volp'); v.hidden = !v.hidden; if (!v.hidden) { drawVol(); sfx('tab'); } });
$('volp').addEventListener('click', (ev) => ev.stopPropagation());
document.addEventListener('click', () => { $('volp').hidden = true; });
$('volon').addEventListener('click', () => { sndOn = !sndOn; try { localStorage.setItem('snd', sndOn ? 'on' : 'off'); } catch (_) { /* 저장 불가 */ } sound(sndOn); drawBgm(); drawVol(); if (sndOn) later(() => sfx('tab'), 80); });
$('volbg').addEventListener('input', (ev) => { VOL.bg = ev.target.value / 100; saveVol(); });
$('volfx').addEventListener('input', (ev) => { VOL.fx = ev.target.value / 100; saveVol(); });
$('volfx').addEventListener('change', () => sfx('tab'));
function drawProg() {
  const st = S(), ch = st.chapters || [], el = $('prog'); if (!ch.length) { el.innerHTML = ''; return; }
  const ended = R.room?.status === 'ended', step = st.step ?? 0, total = st.nsteps || step + 1;
  const segs = ch.map((c, i) => { const a = c.at, b = ch[i + 1]?.at ?? total; const f = ended || step >= b ? 1 : step <= a ? 0 : (step - a) / (b - a); return { f, on: !ended && step >= a && step < b }; });
  const roman = (n) => ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][n] || String(n + 1);
  let k = 0; const labOf = (c) => { const t = String(c.t || ''); if (/^PROLOGUE/i.test(t)) return 'P'; if (/^(INTERLUDE|막간)/i.test(t)) return '◇'; const m = t.match(/^CHAPTER\s+([IVX]+|\d+)/i); k++; return m ? m[1] : roman(k - 1); };
  const labs = ch.map(labOf);
  const cn = Object.values(st.counts || {}).map((c) => `<div class="cnt"><span>${esc(c.lab)}</span><span class="mdots">${Array.from({ length: c.total || c.n }, (_, i) => `<i class="${i < c.n ? 'on' : ''}"></i>`).join('')}</span><em>${c.n}/${c.total || c.n}</em></div>`).join('');
  el.innerHTML = `${cn}<div class="pl">챕터 진행도</div><div class="pb">${segs.map((x, i) => `<span class="${x.on ? 'on' : ''}${labs[i] === '◇' ? ' itl' : ''}" title="${esc(ch[i].t || '')}">${labs[i]}</span><i><u style="width:${Math.round(x.f * 100)}%"></u></i>`).join('')}<span class="${ended ? 'on' : ''}">END</span></div><div class="pn2">${esc(ended ? '엔딩 · ' + (R.room.ending_name || '') : st.chapter || '')}</div>`;
}
function shownTheme() { const ch = R.events.filter((x) => x.kind === 'chapter' && R.shown.has(x.id)); const c = ch[ch.length - 1]; return c ? (c.payload?.theme || null) : null; }
function endTheme() { const e = [...R.events].reverse().find((x) => x.kind === 'ending'); return e?.payload?.theme || null; }

const MN = { free: '자유 역극', explore: '탐색', dialog: 'NPC 대화', decision: '동시 행동 선언', move: '이동', lastword: '마지막 한 마디', after: '후일담' };
const xpTxt = () => { const x = S().explore; if (!x) return ''; const mine = x.done?.[R.seat] || R.exploreSent; const n = (x.done?.A || (R.seat === 'A' && mine) ? 1 : 0) + (x.done?.B || (R.seat === 'B' && mine) ? 1 : 0); return `남은 조사 ${myLeft()}회 · 탐색 완료 ${n}/2명`; };
function drawMode() {
  const st = S(), m = st.mode || 'free';
  if (m !== 'explore') { R.leftOverride = null; R.doneLocal = []; R.exploreSent = false; }
  $('mchip').textContent = MN[m] || '자유 역극'; $('mchip').className = 'chip ' + m;
  const b = $('mbtn');
  if (m === 'explore') { $('minfo').textContent = xpTxt(); b.hidden = !!st.explore?.done?.[R.seat] || !!R.exploreSent; b.textContent = '조사하러 가기'; }
  else if (m === 'dialog') { $('minfo').textContent = `${j(P(st.talk?.talker).name, '이', '가')} 대화를 맡았습니다`; b.hidden = true; }
  else { $('minfo').textContent = ''; b.hidden = true; }
}
function drawLock() {
  clearTimeout(R.lockT); const st = S(), t = $('txt'), until = st.lockUntil || 0;
  const cardLock = ['dialog', 'decision', 'move', 'lastword'].includes(st.mode);
  const timeLock = until > snow();
  const notStarted = !['playing', 'ended'].includes(R.room?.status);
  const cueLock = !!st.cue?.lock;
  $('comp').hidden = cardLock;
  const lk = timeLock || notStarted || cueLock;
  if (R.wasLk !== undefined && R.wasLk !== lk && !notStarted) sfx(lk ? 'lock' : 'unlock'); R.wasLk = lk;
  t.disabled = lk; $('comp').querySelector('.send').disabled = lk; $('comp').classList.toggle('locked', lk);
  t.placeholder = notStarted ? '게임이 시작되면 쓸 수 있습니다' : cueLock && !timeLock ? '탐색을 준비 중입니다 · 예고를 확인하면 이어집니다' : timeLock ? '이야기가 진행 중입니다' : FINE.matches ? '역극을 작성하세요… (괄호)는 행동 지문 · Enter 보내기, Shift+Enter 줄바꿈' : '역극을 작성하세요… (괄호)는 행동 지문';
  drawInvRp();
  if (timeLock) R.lockT = later(drawLock, until - snow() + 50);
}

/* ── 예고 띠와 팝업 ── */
function drawCue() {
  const c = S().cue, bar = $('cuebar');
  if (!c) { bar.hidden = true; $('modebar').hidden = false; $('cuem').hidden = true; R.cueO = false; badge(); return; }
  { const ev = R.events.find((e) => e.kind === 'sys' && e.payload?.cue === c.id), at = ev?.payload?.showAt || 0;   // 예고 띠는 예고 글이 화면에 나온 뒤에 (앞선 이야기·연출이 끝난 뒤)
    if (!ev || snow() < at) { bar.hidden = true; $('modebar').hidden = false; $('cuem').hidden = true; clearTimeout(R.cueT); R.cueT = later(drawCue, ev ? Math.max(200, at - snow() + 60) : 600); return; } }
  const n = (c.ok?.A ? 1 : 0) + (c.ok?.B ? 1 : 0), mine = !!c.ok?.[R.seat];
  const fin = R.cueBand !== c.id; R.cueBand = c.id;
  bar.hidden = false; $('modebar').hidden = true; bar.className = 'cuebar' + (c.final ? ' final' : '') + (mine ? '' : ' glow') + (fin || bar.dataset.fin === c.id ? ' fin' : ''); if (fin) { bar.dataset.fin = c.id; later(() => { if (bar.dataset.fin === c.id) bar.dataset.fin = ''; }, 2000); }
  if (c.final && R.cueO === false && c.ok?.[other()] && !mine) toast(`${j(P(other()).name, '이', '가')} 끝을 맞이할 준비를 마쳤습니다`);
  R.cueO = !!c.ok?.[other()];
  if (c.final) { bar.innerHTML = `<div class="fl">마지막 예고<i></i><span class="cn">확인 ${n}/2</span><span class="typ" hidden></span></div><div class="ft"><p>${bf(c.t)}</p><button class="cuebtn go" id="cueopen">예고 보기</button></div>`; drawTyp(); if (!$('cuem').hidden) cuePop(); badge(); return; }
  bar.innerHTML = `<div class="cb1">${IC.cue}<span>${esc(c.lab)}</span><span class="gaptag">${esc(c.gap)}</span><span class="cn">· 확인 ${n}/2</span><span class="typ" hidden></span></div><div class="cb2"><span class="ctx2">${bf(c.t)}</span><button class="cuebtn go" id="cueopen">예고 보기</button></div>`;
  drawTyp(); if (!$('cuem').hidden) cuePop(); badge();
}
function cuePop() {
  const c = S().cue; if (!c) return; if ($('cuem').hidden) sfx('open'); const n = (c.ok?.A ? 1 : 0) + (c.ok?.B ? 1 : 0), mine = !!c.ok?.[R.seat];
  $('cuem').classList.toggle('final', !!c.final);
  if (c.final) { $('cuemb').innerHTML = `<div class="fk">마지막 예고</div><h2 class="fh">${esc(c.lab.replace(/^마지막 예고 · /, ''))}</h2><p class="cmt">${bf(c.t)}</p><p class="fw">이 예고를 확인하면 이야기가 끝납니다.<br><b>두 사람 모두 확인하면 엔딩이 시작되며, 되돌릴 수 없습니다.</b><br><small>확인 ${n}/2</small></p><div class="mrow"><button class="btn" data-cclose>아직 아니에요</button><button class="btn p" data-cgo ${mine ? 'disabled' : ''}>${mine ? `상대를 기다리는 중 (${n}/2)` : '끝을 맞이하기'}</button></div>`; $('cuem').hidden = false; return; }
  $('cuemb').innerHTML = `<h2 class="cmh">${IC.cue}${esc(c.lab)}<span class="gaptag">${esc(c.gap)}</span></h2><p class="cmt">${bf(c.t)}</p><p class="muted" style="margin:0 0 14px">확인 ${n}/2 · 역극이 충분하면 눌러 주세요</p><div class="mrow"><button class="btn" data-cclose>닫기</button><button class="btn p" data-cgo ${mine ? 'disabled' : ''}>${mine ? `상대를 기다리는 중 (${n}/2)` : '다음 상황 진행'}</button></div>`;
  $('cuem').hidden = false;
}
$('cuebar').addEventListener('click', (e) => { if (e.target.closest('#cueopen')) cuePop(); });
$('cuem').addEventListener('click', async (e) => { if (e.target.closest('[data-cclose]') || e.target === $('cuem')) { $('cuem').hidden = true; return; } if (e.target.closest('[data-cgo]')) { e.target.closest('[data-cgo]').disabled = true; sfx('pick'); await act('cue_ok'); } });

/* ── 고정 카드: 대화, 선언, 이동 ── */
let pickPlace = null;
function drawAct() {
  const st = S(), a = $('act');
  const setA = (h, g) => { if (a.hidden) sfx('act'); a.innerHTML = h; a.className = 'actc ' + (g || ''); a.hidden = false; };
  if (st.mode === 'dialog' && st.talk) {
    clearTimeout(R.actT); const speaking = (st.lockUntil || 0) > snow();
    if (speaking) { R.actT = later(drawAct, st.lockUntil - snow() + 60); setA(`<h3>${esc(st.talk.npc)}와의 대화</h3><p class="hint">${j(st.talk.npc, '이', '가')} 말하는 중<i class="dots"></i></p>${lockLine}`, ''); }
    else if (st.talk.talker === R.seat) setA(`<h3>${esc(st.talk.npc)}와의 대화</h3><p class="hint">당신이 대화를 맡았습니다. 대화 내용은 ${esc(P(other()).name)}에게도 실시간으로 보입니다.</p><div class="tch">${(st.talk.opts || []).map((o, i) => `<button data-o="${i}" class="${o.reveal ? 'pb' : ''}">${esc(o.label)}</button>`).join('')}</div>${lockLine}`, 'glow');
    else setA(`<h3>${esc(st.talk.npc)}와의 대화</h3><p class="hint">${j(P(st.talk.talker).name, '이', '가')} 대화를 맡았습니다. 지켜보세요.</p>${lockLine}`, '');
  } else if (st.mode === 'decision' && st.decl) {
    const sealed = st.decl.sealed || {};
    const pst = (w) => `<div class="pst ${sealed[w] ? 'ok' : ''}">${av(P(w))}<div><b>${esc(P(w).name)}</b><span>${sealed[w] ? (w === R.seat ? '봉인 완료' : '봉인 완료 · 공개 전까지 보이지 않음') : (w === R.seat ? '작성 중' : '고민 중<i class="dots"></i>')}</span></div></div>`;
    const status = `<div class="who2">${pst(R.seat)}${pst(other())}</div>`;
    if (sealed[R.seat]) setA(`<h3>${LOCK}동시 행동 선언</h3><p class="hint">선언을 봉인했습니다. 상대의 선언을 기다립니다.</p>${status}${lockLine}`, '');
    else if (!a.querySelector('#dsub') || a.dataset.dstep !== String(st.decl.step)) { setA(`<h3>${LOCK}동시 행동 선언</h3><p class="hint">상대는 당신이 무엇을 고르는지 볼 수 없습니다.</p><div class="opts">${Object.entries(st.decl.opts?.[R.seat] || st.decl.options || {}).map(([k, v]) => `<label><input type="radio" name="o" value="${esc(k)}"><span>${esc(typeof v === 'string' ? v : v.t)}${v.d ? `<small>${esc(v.d)}</small>` : ''}${v.c ? `<em class="oc">${esc(v.c)}</em>` : ''}</span></label>`).join('')}</div><textarea id="dtxt" placeholder="대사나 행동을 자유롭게 적어 주세요. 공개 전까지 상대에게 보이지 않습니다."></textarea><div id="dstat">${status}</div><div class="mrow"><button class="btn p" id="dsub" type="button" disabled>봉인하고 제출</button></div>${lockLine}`, 'glow'); a.dataset.dstep = String(st.decl.step); }
    else $('dstat').innerHTML = status;
  } else if (st.mode === 'move' && st.move) {
    const v = st.move.view || {}, picked = v.picked?.[R.seat], last = v.last || {};
    if ((v.round || 1) > 1 && R.mvRound !== v.round) { R.mvRound = v.round; sfx('cross'); }
    const lastO = last[other()];
    const cars = (st.mapOrder || []).map((id) => { const s = carState(id), nm = s === 'unknown' ? '???' : st.places[id]?.n, lab = { here: '현재 위치', unknown: '알 수 없음', locked: '잠김', open: (st.visited || []).includes(id) ? '가 본 곳' : '갈 수 있음' }[s];
      const pins = [pickPlace === id && !picked ? '<span class="A">나</span>' : '', lastO === id ? `<span class="B">${esc(P(other()).name[0])}</span>` : ''].join('');
      return `<div class="car ${s} ${pickPlace === id && !picked ? 'pick' : ''}" ${s === 'open' && !picked ? `data-car="${id}" role="button" tabindex="0"` : ''}>${pins ? `<div class="pins">${pins}</div>` : ''}<b>${esc(nm)}</b><small>${lab}</small></div>`; }).join('');
    setA(`<h3>어디로 갈까</h3><p class="hint">${(v.round || 1) > 1 ? `선택이 엇갈렸습니다. ${esc(P(other()).name)}의 직전 선택이 지도에 표시됩니다. 다시 골라 주세요.` : '갈 곳을 고르고 확인을 누르세요. 확인하기 전까지 상대는 당신의 선택을 볼 수 없습니다.'}</p><div class="map">${cars}</div><div class="mvbar"><span>${picked ? '선택을 확정했습니다. 상대를 기다립니다.' : pickPlace ? `선택: ${esc(st.places[pickPlace]?.n)}` : '아직 고르지 않았습니다'}</span><span class="mrow">${lastO && !picked ? '<button class="btn" id="follow">따라가기</button>' : ''}<button class="btn p" id="mvok" ${pickPlace && !picked ? '' : 'disabled'}>확인</button></span></div>${lockLine}`, picked ? '' : 'glow teal');
  } else { a.hidden = true; a.innerHTML = ''; pickPlace = null; }
}
function carState(id) { const st = S(); if (id === st.place) return 'here'; if (!(st.known || []).includes(id)) return 'unknown'; if (!(st.unlocked || []).includes(id) || !st.places?.[id]?.d) return 'locked'; return 'open'; }
$('act').addEventListener('change', (e) => { if (e.target.name === 'o') $('dsub').disabled = false; });
$('act').addEventListener('click', async (e) => {
  const o = e.target.closest('[data-o]'); if (o) { sfx('pick'); $('act').querySelectorAll('[data-o]').forEach((b) => (b.disabled = true)); await act('talk', { opt: +o.dataset.o }); return; }
  if (e.target.closest('#dsub')) { const c = $('act').querySelector('input[name=o]:checked'); if (!c) return; e.target.disabled = true; const r = await act('declare', { choice: c.value, text: $('dtxt').value }); if (!r) e.target.disabled = false; else sfx('seal'); return; }
  const car = e.target.closest('[data-car]'); if (car) { pickPlace = car.dataset.car; sfx('tab'); drawAct(); return; }
  if (e.target.closest('#follow')) { pickPlace = S().move?.view?.last?.[other()] || null; drawAct(); return; }
  if (e.target.closest('#mvok') && pickPlace) { e.target.disabled = true; const r = await act('move_pick', { place: pickPlace }); if (!r) e.target.disabled = false; else sfx('step'); }
});

/* ── 조사 팝업 ── */
let invCur = null;
$('mbtn').addEventListener('click', () => { if (S().mode === 'explore') openInv(); });
const myLeft = () => Math.min(S().explore?.left?.[R.seat] ?? 0, R.leftOverride ?? 99);
function openInv() { if (S().mode !== 'explore' || S().explore?.done?.[R.seat] || R.exploreSent) return; renderInv(); $('invm').classList.add('xp'); $('invm').hidden = false; drawInvRp(); sfx('open'); }
/* 조사 창 아래 역극 줄: 최근 역극 3줄 + 입력. 창을 닫지 않고 대화할 수 있다 */
function drawInvRp() {
  const m = $('invm'); if (!m || m.hidden || !m.classList.contains('xp')) return;
  const rps = R.events.filter((x) => x.kind === 'rp' && R.shown.has(x.id)).slice(-3);
  $('invrpl').innerHTML = rps.length ? rps.map((x) => `<p class="ln ${x.actor}"><b class="nm ${x.actor}">${esc(P(x.actor).name)}</b>${fmt(x.payload?.t)}</p>`).join('') : '<p class="ln none">아직 역극이 없습니다. 조사하며 바로 이야기를 나눌 수 있어요.</p>';
  const lk = (S().lockUntil || 0) > snow() || !!S().cue?.lock; $('invrpt').disabled = lk; $('invrpf').querySelector('button').disabled = lk;
}
$('invrpf').addEventListener('submit', async (e) => {
  e.preventDefault(); const t = $('invrpt'), v = t.value.trim(); if (!v || t.disabled) return;
  t.disabled = true; const r = await act('rp', { text: v }); t.disabled = false;
  if (r) { t.value = ''; sfx('send'); } t.focus();
});
$('invrpt').addEventListener('keydown', (e) => { if (e.key !== 'Enter' || e.isComposing || e.keyCode === 229) return; if (!e.shiftKey) { e.preventDefault(); $('invrpf').requestSubmit(); } });
const myTargets = () => (S().explore?.targets || []).filter((t) => !t.who || t.who === R.seat);
const mustLeft = () => { const done = [...(R.priv.done || []), ...(R.doneLocal || [])]; return myTargets().filter((t) => t.must && !done.includes(t.id)).length; };
function renderInv(card) {
  const b = $('invbody'), x = S().explore || {}, left = myLeft(), done = [...(R.priv.done || []), ...(R.doneLocal || [])], must = mustLeft();
  invCur = card || null;
  if (card) {
    const ask = card.priv && card.share == null && !card.secret;
    const foot = ask ? `<div class="ask"><p>나에게만 제공되는 정보입니다.<br>상대에게 공개할까요?</p><div class="mrow"><button class="btn" data-no>아니오</button><button class="btn p" data-yes>예</button></div></div>`
      : `${card.secret ? '<p class="muted" style="margin:0 0 12px">아직 당신만 알고 있는 사실입니다. 아직은 말하지 마세요.</p>' : card.priv ? `<p class="muted" style="margin:0 0 12px">${card.share ? '공개하기로 했습니다. 탐색이 끝나면 상대에게도 이 카드가 보입니다.' : '숨기기로 했습니다. 이 정보는 나에게만 표시됩니다.'}</p>` : ''}<div class="mrow">${left || mustLeft() ? '<button class="btn" data-ilist>다른 곳 조사하기</button>' : ''}<button class="btn p" data-iclose>닫기</button></div>`;
    b.innerHTML = invHtml({ ...card, priv: card.priv && !card.share }, null) + foot; return;
  }
  b.innerHTML = `<p class="sit">남은 조사 ${left}회${must ? ` · <b>꼭 조사할 곳 ${must}곳</b> (횟수를 쓰지 않아요)` : ''} · 조사 결과는 두 사람의 탐색이 모두 끝나면 기록에 함께 공개됩니다.</p><ul class="ilist">${myTargets().map((t) => { const dn = done.includes(t.id); return `<li><button class="tbtn${t.must ? ' must' : ''}${t.who ? ' only' : ''}" data-t="${esc(t.id)}" ${dn || (!left && !t.must) ? 'disabled' : ''}><span>${esc(t.n)}${t.who ? '<em class="onlyt">당신에게만 공개된 곳</em>' : ''}</span><small>${dn ? '조사 완료' : t.must ? '꼭 조사 · 횟수 안 씀' : ''}</small></button></li>`; }).join('')}</ul><div class="mrow"><button class="btn" data-iend ${must ? 'disabled title="꼭 조사할 곳을 먼저 조사해 주세요"' : ''}>조사 끝내기</button><button class="btn p" data-iclose>닫기</button></div>`;
}
$('invbody').addEventListener('click', async (e) => {
  if (e.target.closest('[data-cardclose]')) { $('invm').hidden = true; $('invm').classList.remove('xp'); return; }
  const t = e.target.closest('[data-t]'); if (t && !t.disabled) { t.disabled = true; const r = await act('investigate', { target: t.dataset.t }); if (r?.reply?.card) { R.leftOverride = r.reply.left; R.doneLocal = [...(R.doneLocal || []), t.dataset.t]; if (r.reply.card.secret) { renderInv(r.reply.card); secretScene(r.reply.card); return; } sfx('inv'); if (r.reply.card.gain) later(() => sfx('gain'), 500); renderInv(r.reply.card); } else renderInv(); return; }
  if (e.target.closest('[data-yes]') || e.target.closest('[data-no]')) { const yes = !!e.target.closest('[data-yes]'); sfx('tab'); const r = await act('share', { card: invCur.id, yes }); if (r?.reply?.card) renderInv(r.reply.card); return; }
  if (e.target.closest('[data-ilist]')) { renderInv(); return; }
  if (e.target.closest('[data-iclose]') || e.target.closest('[data-iend]')) {
    if (invCur?.priv && invCur.share == null) return;
    $('invm').hidden = true; $('invm').classList.remove('xp'); invCur = null;
    if (mustLeft()) return;
    if (!myLeft() || e.target.closest('[data-iend]')) { R.exploreSent = true; const ok = await act('explore_end'); if (!ok) R.exploreSent = false; drawMode(); }
    return;
  }
  if (e.target.closest('.ill') && invCur) showIll(invCur);
});
/* 비밀을 받는 순간: 화면이 어두워지며, 아직 말하지 않겠다는 약속을 받는다 */
function secretScene(c) {
  const m = $('secm'), q = $('sect'); $('secn').textContent = c.n || ''; q.textContent = plain(c.t); q.style.visibility = 'hidden'; m.hidden = false; m.classList.remove('on');
  later(() => sfx('secret'), 350); requestAnimationFrame(() => requestAnimationFrame(() => m.classList.add('on')));   // 길고 차분한 종소리
  later(() => { q.style.visibility = ''; typeIn(q, 0, 45, 'soft'); }, 1400);
}
$('secok').addEventListener('click', () => { sfx('seal'); const m = $('secm'); m.classList.remove('on'); later(() => (m.hidden = true), 900); });
function showIll(c) { $('lbi').innerHTML = illHtml(c.img); $('lbt').textContent = plain(c.t); $('lb').hidden = false; }
$('lbc').addEventListener('click', () => ($('lb').hidden = true));

/* ── 프로필 미니, 상태 ── */
function renderParty() {
  const bars = (p) => { const max = S().stats?.max || 4; return `<span class="mb"><i style="--w:${(p.hp ?? max) / max * 100}%"></i><i class="m" style="--w:${(p.mp ?? max) / max * 100}%"></i></span>`; };
  const mini = (w) => { const pub = R.players[w] || {}, mine = w === R.seat, hidden = mine && (R.priv.st || []).length, shown = (pub.st || []).length;
    return `<button class="mini ${w}" data-mini="${w}" aria-label="${esc(P(w).name)} 상태 보기">${av(P(w))}${hidden || shown ? `<span class="dot ${hidden ? 'p' : ''}"></span>` : ''}${mine || S().stats?.public !== false ? bars(pub) : ''}</button>`; };
  $('party').innerHTML = R.seat ? mini(R.seat) + mini(other()) : '';
  $('meav').innerHTML = R.seat ? av(P(R.seat)) : '';
  renderSide();
}
/* 왼쪽 패널의 캐릭터 상태 카드. 수치가 바뀌면 그 줄이 빛나며 떨린다 */
function renderSide() {
  if (!R.seat) { $('party2').innerHTML = ''; return; }
  const max = S().stats?.max || 4, started = !!S().title;
  const cur = {}; for (const w of ['A', 'B']) { const pub = R.players[w] || {}; cur[w] = { hp: pub.hp ?? max, mp: pub.mp ?? max, st: (pub.st || []).length + (w === R.seat ? (R.priv.st || []).length : 0) }; }
  const row = (w, k, lab, cls) => `<div class="srow ${cls}" data-s="${w}-${k}"><span>${lab}</span><b><i style="width:${cur[w][k] / max * 100}%"></i></b><em>${cur[w][k]}/${max}</em></div>`;
  const card = (w) => { const pub = R.players[w] || {}, mine = w === R.seat, showBars = mine || S().stats?.public !== false;
    const st = [...(pub.st || []), ...(mine ? (R.priv.st || []).map((x) => ({ ...x, priv: true })) : [])];
    return `<div class="sc ${w}"><div class="scl">${mine ? `<button class="scav" data-prof title="캐릭터 수정" aria-label="캐릭터 수정">${av(P(w))}<i aria-hidden="true">✎</i></button>` : av(P(w))}<div class="scn ${w}">${esc(P(w).name)}${mine ? '<small>나</small>' : ''}</div></div><div class="scr"><div class="sst" data-s="${w}-st">${st.map((x) => `<span class="stk ${x.priv ? 'p' : ''}" tabindex="0" data-tip="${esc(x.d || '')}${x.priv ? '\n(나에게만 표시)' : ''}">${esc(x.n)}</span>`).join('')}</div>${!started ? '<span class="shid">게임 시작 전</span>' : showBars ? row(w, 'hp', '체력', '') + row(w, 'mp', '정신력', 'm') : '<span class="shid">상태 비공개</span>'}</div></div>`; };
  $('party2').innerHTML = card(R.seat) + card(other());
  if (R.prev && started) for (const w of ['A', 'B']) for (const k of ['hp', 'mp', 'st']) { const a = R.prev[w]?.[k], b = cur[w][k]; if (a === undefined || a === b) continue;
    const up = k === 'st' ? false : b > a; sfx(up ? 'up' : 'down');
    document.querySelectorAll(`[data-s="${w}-${k}"]`).forEach((el) => { el.classList.add('bump', up ? 'up' : 'down'); later(() => el.classList.remove('bump', 'up', 'down'), 1900); });
    $('party').querySelectorAll(`[data-mini="${w}"]`).forEach((el) => { el.classList.add('bump', up ? 'up' : 'down'); later(() => el.classList.remove('bump', 'up', 'down'), 1900); }); }
  if (started) R.prev = cur;
}
$('party2').addEventListener('click', (e) => { if (e.target.closest('[data-prof]')) openProf(); });
$('party').addEventListener('click', (e) => {
  const b = e.target.closest('[data-mini]'); if (!b) return; e.stopPropagation();
  const w = b.dataset.mini, pub = R.players[w] || {}, mine = w === R.seat, max = S().stats?.max || 4, pop = $('pop');
  const st = [...(pub.st || []), ...(mine ? (R.priv.st || []).map((s) => ({ ...s, priv: true })) : [])];
  if (!pop.hidden && pop.dataset.w === w) { pop.hidden = true; return; } pop.dataset.w = w;
  pop.innerHTML = `<div class="nm ${w}">${esc(P(w).name)}${mine ? ' <time>나</time>' : ''}</div><div class="pbars"><span>체력</span><i style="--w:${(pub.hp ?? max) / max * 100}%"></i><span>정신력</span><i class="m" style="--w:${(pub.mp ?? max) / max * 100}%"></i></div>${st.length ? st.map((s) => `<div class="pst2 ${s.priv ? 'p' : ''}"><b>${esc(s.n)}</b> <small>${esc(s.kind)} 상태</small><div>${esc(s.d)}</div>${s.priv ? '<span class="pv">나에게만 표시됩니다</span>' : ''}</div>`).join('') : '<div class="pst2">특별한 상태 없음</div>'}${mine ? '<button class="btn sm" data-prof style="margin-top:8px">캐릭터 수정</button>' : ''}`;
  const r = b.getBoundingClientRect(); pop.style.left = Math.max(8, Math.min(r.right - 290, innerWidth - 298)) + 'px'; pop.style.top = (r.bottom + 6) + 'px'; pop.hidden = false;
});
$('pop').addEventListener('click', (e) => { if (e.target.closest('[data-prof]')) { $('pop').hidden = true; openProf(); } });

/* ── 메뉴 시트 ── */
let open = null;
function pressTabs() { document.querySelectorAll('.tabs button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tab === open)); }
function sheet(tab) { sfx('tab'); if (open === tab) { open = null; $('sheet').hidden = true; pressTabs(); return; } open = tab; $('sheet').hidden = false; pressTabs(); refreshSheet(); markSeen(tab); }
function counts() { $('ni').textContent = (R.priv.items || []).length; $('nc').textContent = (S().clues || []).length + (R.priv.clues || []).length + (S().world || []).length; badges(); }
/* 새 소지품·단서·지도 변화에 빨간 점. 탭을 열어 보면 꺼진다 (기기마다 기억) */
const sigs = () => { const st = S(); return { items: String((R.priv.items || []).length), clues: $('nc').textContent, map: `${(st.known || []).length}/${(st.unlocked || []).length}` }; };
const saveSeen = () => { try { localStorage.setItem('seen:' + R.id, JSON.stringify(R.seen)); } catch (_) { /* 저장 불가 */ } };
function markSeen(tab) { if (!R.seen || !['items', 'clues', 'map'].includes(tab)) return; R.seen[tab] = sigs()[tab]; saveSeen(); badges(); }
function badges() {
  if (!R.id || !S().title) return; const s = sigs();
  if (!R.seen) { R.seen = s; saveSeen(); }
  for (const t of ['items', 'clues', 'map']) { if (open === t && R.seen[t] !== s[t]) { R.seen[t] = s[t]; saveSeen(); }
    const nw = R.seen[t] !== s[t], b = document.querySelector(`.tabs [data-tab="${t}"]`); if (!b) continue;
    if (nw && !b.classList.contains('new')) sfx('badge'); b.classList.toggle('new', nw); }
}
/* 넓은 화면에서는 탭과 펼침 내용을 왼쪽 패널로 옮긴다 */
const WIDE = matchMedia('(min-width:1100px)');
function placeTabs() { const tabs = document.querySelector('.tabs'), sh = $('sheet'); if (WIDE.matches) $('sidetabs').append(tabs, sh); else { document.querySelector('.tabrow').prepend(tabs); $('pbar').append(sh); } }
WIDE.addEventListener('change', placeTabs); placeTabs();
function refreshSheet() {
  const sh = $('sheet'), st = S(), tab = open; if (!tab) return;
  if (tab === 'items') { const it = R.priv.items || []; sh.innerHTML = `<h3>소지품</h3>${it.length ? `<ul>${it.map((i) => `<li class="${i.priv ? 'p' : ''}"><button class="itb" data-card="${esc(i.ref)}" data-tip="${esc(itemDesc(i))}">${esc(i.n)}${i.priv ? '<span class="ptag">나에게만 표시됩니다</span>' : ''}</button></li>`).join('')}</ul><p class="muted" style="margin-top:10px">항목을 누르면 조사했을 때의 기록을 다시 볼 수 있습니다.</p>` : '<p class="muted">아직 가진 것이 없다.</p>'}`; }
  if (tab === 'clues') { const pl = st.places?.[st.place] || {};
    const cl = [...(st.clues || []).map((c) => ({ c })), ...(R.priv.clues || []).map((c) => ({ c, p: 1 })), ...(st.world || []).map((c) => ({ c, w: 1 }))];
    R.clueTips = cl.map(clueTip);
    sh.innerHTML = `<h3>${esc(pl.n || '')}</h3><p class="muted" style="margin:0 0 14px">${esc(pl.d || '')}</p><div class="sec">단서 목록</div>${cl.length ? `<ul class="clul">${cl.map((x, k) => { const [kw, ...rest] = plain(x.c).split(' — '); const body = rest.join(' — ');
      return `<li class="clu${x.p ? ' p' : ''}${x.w ? ' w' : ''}" tabindex="0" data-tip="1" data-clue="${k}"><b>${esc(body ? kw : (x.w ? '남은 결과' : '단서'))}</b><span>${esc(body || kw)}</span>${x.p ? '<span class="ptag">나에게만 표시됩니다</span>' : ''}</li>`; }).join('')}</ul>` : '<p class="muted">아직 기록한 단서가 없다.</p>'}`; }
  if (tab === 'map') { sh.innerHTML = `<h3>지도</h3><div class="map">${(st.mapOrder || []).map((id) => { const s = carState(id); return `<div class="car ${s}"><b>${esc(s === 'unknown' ? '???' : st.places[id]?.n)}</b><small>${{ here: '현재 위치', unknown: '알 수 없음', locked: '잠김', open: (st.visited || []).includes(id) ? '가 본 곳' : '갈 수 있음' }[s]}</small></div>`; }).join('')}</div><p class="muted">이동은 시스템이 제안할 때만 할 수 있습니다.</p>`; }
  if (tab === 'arch') { sh.innerHTML = `<h3>플레이 기록</h3><p class="muted">두 사람 모두 언제든 다시 볼 수 있습니다.</p><textarea readonly id="txtout"></textarea><div class="mrow" style="margin-top:8px"><button class="btn" id="cp">TXT로 복사</button></div>`; $('txtout').value = toTxt(); }
}
/* 단서 말풍선: 전체 문장 + 어디서 얻었는지 + 그때의 조사 결과 */
function clueTip(x) {
  const [kw, ...rest] = String(x.c).split(' — '), body = rest.join(' — ');
  const ev = R.events.find((e) => e.kind === 'inv' && e.payload?.clue === x.c && R.shown.has(e.id)), src = ev?.payload || (R.priv.cards || []).find((c) => c.clue === x.c);
  const who = src?.w ? (src.with ? `${esc(P(src.w).name)} · ${esc(j(P(src.with).name, '이', '가'))} 함께 조사` : `${esc(j(P(src.w).name, '이', '가'))} 조사`) : '';
  return `<div class="tk">${bf(body ? kw : x.c)}</div>${body ? `<p>${bf(body)}</p>` : ''}`
    + (src ? `<div class="ts">${IC.explore}${esc(src.n)}${who ? ` — ${who}` : ''}</div><p class="tt">${bf(src.t)}</p>` : x.w ? '<div class="ts">이야기 흐름으로 정해진 사실</div>' : '<div class="ts">이야기 속에서 알게 된 것</div>')
    + (x.p ? '<div class="tp">나에게만 표시됩니다</div>' : '');
}
function itemDesc(i) { const c = (R.priv.cards || []).find((x) => x.item === i.ref); const t = plain(i.d || c?.t || ''); return t.length > 90 ? t.slice(0, 88) + '…' : t; }
function toTxt() {
  const pubInv = new Set(R.events.filter((x) => x.kind === 'inv' && !x.visible_to).map((x) => x.payload?.id));
  return R.events.filter((e) => e.kind !== 'whisper' && e.kind !== 'snd' && e.payload?.kind !== 'remind' && !(e.visible_to && e.kind === 'inv' && pubInv.has(e.payload?.id))).map((e) => { const p = e.payload || {}, t = `[${hhmm(e.created_at)}] ${e.visible_to ? `[🔒 ${P(hidOwner(e)).name}만 알던 것] ` : ''}`, nm = (w) => P(w).name; switch (e.kind) {
    case 'chapter': return `\n===== ${p.t} =====`; case 'story': return `── ${p.lab} ──\n${storyPlan(p.paras).blocks.map((b) => (b.img ? `[그림${b.cap ? ': ' + b.cap : ''}]\n` : '') + b.paras.join('\n\n')).join('\n\n')}`;
    case 'sys': return `${t}[SYSTEM — ${p.lab}${p.gap ? ' · ' + p.gap : ''}]\n${p.t}`; case 'note': return `${t}${p.t}`; case 'npc': return `${t}[${p.who}]\n${p.t}`;
    case 'pick': return `${t}[${nm(e.actor)} — 대화 선택] ${p.t}`; case 'rp': return `${t}[${nm(e.actor)}]${e.edited_at ? ' (수정됨)' : ''}\n${p.t}`;
    case 'inv': return `${t}[${nm(p.w)} — 조사: ${p.n}]\n${p.t}${p.gain ? '\n+ ' + p.gain : ''}`;
    case 'reveal': return `${t}[SYSTEM — 동시 행동 공개]\n${nm('A')}: ${p.a.label}\n${p.a.t}\n${nm('B')}: ${p.b.label}\n${p.b.t}`;
    case 'replay': return `${t}[다시 하기] ${p.t || ''}부터 ${p.run}회차 시작`;
    case 'result': return `${t}[SYSTEM — 행동 결과]\n${p.t}\n${(p.cost || []).map((c) => '대가: ' + c).join('\n')}${(p.fxt || []).map((c) => '\n상태: ' + c).join('')}\n${(p.unlock || []).map((c) => '해금: ' + c).join('\n')}`;
    case 'ending': return p.epi ? `── 에필로그 · ${p.n} ──\n${p.epi.map((x) => (typeof x === 'string' ? x : x.lab)).join('\n\n')}` : '';
    case 'milestone': return `${t}[${p.lab} 획득] ${p.piece} (${p.n}/${p.total})`;
    case 'gain': return `${t}${gainTxt(p)}`;
    case 'song': { const L = LRC[p.id]; return `${t}[♪ ${p.lab || '노래'}${L?.title ? ' — ' + L.title : ''}]${L?.lines?.length ? '\n' + L.lines.filter((x) => x.s).map((x) => x.s).join('\n') : ''}`; }
    case 'lastword': return `${t}[SYSTEM — 마지막 한 마디]\n${nm('A')}: ${p.a}\n${nm('B')}: ${p.b}`;
    case 'end': return `${t}[ENDING ${p.i}] ${p.n}`; default: return ''; } }).filter(Boolean).join('\n\n').replace(/\*\*/g, '');
}
document.querySelector('.tabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) sheet(b.dataset.tab); });
$('sheet').addEventListener('click', (e) => {
  const cb = e.target.closest('[data-card]'); if (cb) { e.stopPropagation(); hideTip();
    const it = (R.priv.items || []).find((x) => x.ref === cb.dataset.card), c = (R.priv.cards || []).find((x) => x.item === cb.dataset.card) || (it ? { n: it.n, t: it.d || '조사로 얻은 물건이 아니라, 이야기 속에서 받은 물건입니다.', w: R.seat } : null);
    if (c) { invCur = null; $('invm').classList.remove('xp'); $('invbody').innerHTML = invHtml({ ...c, priv: c.priv && !c.revealed && !c.share }, null) + '<div class="mrow"><button class="btn p" data-cardclose>닫기</button></div>'; $('invm').hidden = false; sfx('open'); } return; }
  if (e.target.id === 'cp') navigator.clipboard.writeText(toTxt()).then(() => (e.target.textContent = '복사했습니다'), () => { $('txtout').select(); e.target.textContent = '위 내용을 직접 복사해 주세요'; });
});
document.addEventListener('click', (e) => {
  if (!e.target.isConnected) return;
  if (!e.target.closest('#pop')) $('pop').hidden = true;
  if (!$('gm').hidden && !e.target.closest('#gm') && !e.target.closest('#gear')) { $('gm').hidden = true; $('gear').setAttribute('aria-expanded', 'false'); }
  if (open && !WIDE.matches && !e.target.closest('#pbar') && !e.target.closest('#gm')) { open = null; $('sheet').hidden = true; pressTabs(); }
});
$('gear').addEventListener('click', () => { const g = $('gm'); g.hidden = !g.hidden; sfx('tab'); $('gear').setAttribute('aria-expanded', String(!g.hidden)); $('sndbtn').textContent = '소리 · 볼륨'; });
$('gm').addEventListener('click', (e) => {
  const b = e.target.closest('[data-g]'); if (!b) return; const g = b.dataset.g;
  if (g === 'rooms') { $('gm').hidden = true; location.hash = '#/'; }
  if (g === 'arch') { $('gm').hidden = true; if (open !== 'arch') sheet('arch'); }
  if (g === 'snd') { $('gm').hidden = true; $('gear').setAttribute('aria-expanded', 'false'); setTimeout(() => { $('volp').hidden = false; drawVol(); }, 0); return; }   // 메뉴에서도 볼륨 창을 연다 (폰에서는 배경음 버튼이 숨어 있다)
  if (g === 'logout') logout();
});

/* ── 역극 보내기, 수정, 작성 중 표시 ── */
$('comp').addEventListener('submit', async (e) => {
  e.preventDefault(); const t = $('txt'), v = t.value.trim(); if (!v || t.disabled) return;
  t.disabled = true; const r = await act('rp', { text: v }); t.disabled = false;
  if (r) { t.value = ''; grow(); sfx('send'); } t.focus(); drawLock();
});
const FINE = matchMedia('(pointer:fine)');
$('comp').querySelector('.crow').textContent = FINE.matches ? 'Enter로 전송 · Shift+Enter 줄바꿈 · (괄호) 안은 행동 지문으로 표시됩니다' : '(괄호) 안은 행동 지문으로 표시됩니다';
$('txt').addEventListener('keydown', (e) => { if (e.key !== 'Enter' || e.isComposing || e.keyCode === 229) return; if (e.ctrlKey || e.metaKey || (!e.shiftKey && FINE.matches)) { e.preventDefault(); $('comp').requestSubmit(); } });   // Enter 보내기 · Shift+Enter 줄바꿈
const grow = () => { const t = $('txt'); t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 220) + 'px'; };
let typSent = 0;
$('txt').addEventListener('input', () => { grow(); if (R.ch && Date.now() - typSent > 2500) { typSent = Date.now(); R.ch.send({ type: 'broadcast', event: 'typing', payload: { seat: R.seat } }); } });
$('txt').addEventListener('focus', () => { $('comp').classList.add('open'); later(badge, 50); });
$('txt').addEventListener('blur', () => later(() => { if (document.activeElement !== $('txt') && !$('txt').value.trim()) { $('comp').classList.remove('open'); $('txt').style.height = ''; badge(); } }, 150));
const typHtml = () => `<span class="tn">${esc(P(other()).name)}</span> 작성 중<span class="tdots"><b></b><b></b><b></b></span>`;
function drawTyp() { document.querySelectorAll('.dock .typ').forEach((t) => { t.innerHTML = typHtml(); t.hidden = !R.typing || ['dialog', 'decision', 'move', 'lastword'].includes(S().mode); }); }
$('log').addEventListener('click', async (e) => {
  const find = (k) => R.events.find((x) => x.id === +e.target.closest(`[data-${k}]`).dataset[k]);
  if (e.target.closest('[data-edit]')) { const x = find('edit'); x._editing = true; R.shown.get(x.id).innerHTML = html(x); return; }
  if (e.target.closest('[data-ecancel]')) { const x = find('ecancel'); x._editing = false; R.shown.get(x.id).innerHTML = html(x); return; }
  if (e.target.closest('[data-esave]')) { const x = find('esave'); const v = $('log').querySelector(`[data-etxt="${x.id}"]`).value.trim(); x._editing = false;
    if (v && v !== x.payload.t) { const { error } = await sb.rpc('edit_roleplay', { p_event: x.id, p_text: v }); if (error) toast(errMsg(error.message), 1); else { x.payload.t = v; x.edited_at = new Date().toISOString(); } }
    R.shown.get(x.id).innerHTML = html(x); return; }
  if (e.target.closest('[data-ill]')) { const x = find('ill'); if (x) showIll(x.payload); return; }
  if (e.target.closest('[data-goinv]')) openInv();
  const sil = e.target.closest('[data-sill]'); if (sil) { $('lbi').innerHTML = illHtml(sil.dataset.sill); $('lbt').textContent = sil.dataset.cap || ''; $('lb').hidden = false; }
  if (e.target.closest('[data-sum]')) openSummary();
});

/* ── 캐릭터 수정 (이름, 사진) ── */
let draftImg = null;
function openProf() { draftImg = null; $('pname').value = P(R.seat).name; $('pprev').innerHTML = av(P(R.seat)); $('pfile').value = ''; $('pm').hidden = false; }
$('meav').addEventListener('click', openProf);
$('pfile').addEventListener('change', (e) => { const f = e.target.files[0]; if (!f) return; const img = new Image(); img.onload = () => {
  const c = document.createElement('canvas'), s = 256, k = Math.max(s / img.width, s / img.height); c.width = c.height = s;
  c.getContext('2d').drawImage(img, (s - img.width * k) / 2, (s - img.height * k) / 2, img.width * k, img.height * k);
  c.toBlob((b) => { draftImg = b; $('pprev').innerHTML = `<img class="av" src="${URL.createObjectURL(b)}" alt="">`; }, 'image/jpeg', 0.85);
}; img.src = URL.createObjectURL(f); });
$('pclose').addEventListener('click', () => ($('pm').hidden = true));
$('psave').addEventListener('click', async () => {
  const name = $('pname').value.trim(); if (!name) return; let url = null;
  if (draftImg) { const path = `${me.id}/${R.id}.jpg`; const { error } = await sb.storage.from('avatars').upload(path, draftImg, { upsert: true, contentType: 'image/jpeg' });
    if (error) { toast('사진을 올리지 못했습니다.', 1); return; } url = sb.storage.from('avatars').getPublicUrl(path).data.publicUrl + '?v=' + Date.now(); }
  const { error } = await sb.rpc('update_character', { p_room: R.id, p_char_name: name, p_char_img: url });
  if (error) { toast(errMsg(error.message), 1); return; }
  $('pm').hidden = true; await loadAll(false); $('log').innerHTML = ''; R.shown = new Map(); R.events.forEach((e) => place(e, true)); if (!$('ts').hidden) titleScreen();
});

/* ============================================================
   영화식 연출 (챕터 시작 · 챕터 이야기 · 동시 행동 공개)
   검은 띠가 내려오고 UI가 잠시 사라진다. 모든 박자는 서버가 정한 시각(showAt) 기준
   ============================================================ */
function cineOn(cls) {
  const c = $('cine'); R.cineTok = (R.cineTok || 0) + 1; c.hidden = false; c.className = cls || '';
  document.body.classList.add('cine'); requestAnimationFrame(() => requestAnimationFrame(() => c.classList.add('on'))); return R.cineTok;
}
function cineOff(tok) {
  later(() => { if (tok !== R.cineTok) return; const c = $('cine'); c.classList.remove('on', 'slit', 'slit2'); document.body.classList.remove('cine'); $('cstage').classList.remove('on');
    later(() => { if (tok === R.cineTok) { c.hidden = true; $('cstage').innerHTML = ''; } }, 2300); toBottom(); }, 250);
}
const atS = (s0, ms, f) => R.timers.push(later(f, Math.max(0, s0 + ms - snow())));
const cset = (h, cls) => { const s = $('cstage'); s.className = 'cstage ' + (cls || ''); s.innerHTML = h; requestAnimationFrame(() => requestAnimationFrame(() => s.classList.add('on'))); return s; };

/* 챕터 시작: 장면 그림이 밝아지며 CHAPTER, 이름(흐림 → 선명), 장소·시각 */
function runChapter(e, el) {
  const p = e.payload, s0 = p.showAt || Date.parse(e.created_at);
  if (el >= T.chap - 400) return;
  const tok = cineOn('');
  const st = cset(`<div class="cbg"><img src="${esc(sceneSrc(p.scene || 'night'))}" alt=""></div><div class="ctit"><small>${esc(p.small || '')}</small><h2>${esc(p.big || p.t || '')}</h2><div class="cwhere">${esc(p.where || p.top || '')}</div></div>`, 'chap');
  if (el < 1500) sfx('chapter');
  atS(s0, 300, () => st.classList.add('s1'));
  atS(s0, 900, () => st.classList.add('s2'));
  atS(s0, 1500, () => st.classList.add('s3'));
  atS(s0, 2600, () => st.classList.add('s4'));
  atS(s0, T.chap - 1100, () => { if (tok === R.cineTok) st.classList.remove('on'); });
  atS(s0, T.chap - 250, () => cineOff(tok));
}

/* 챕터 이야기: 무대에서 타자기로. 그림 덩어리는 위에 그림, 아래에 글. 끝나면 로그에 지금 모양 그대로 */
function runStory(e, el, box) {
  const p = e.payload, s0 = p.showAt || Date.parse(e.created_at), plan = storyPlan(p.paras);
  if (el >= plan.total - 600) return;
  if (p.stage === false) return logStory(box, el, plan);
  box?.classList.add('hold');
  const tok = cineOn('');
  const st = cset(`<div class="slab2">${esc(p.lab || '')}</div><div class="simgw" id="simgw"></div><div class="stx" id="stx"></div>`, 'stry');
  if (el < 1500) sfx('story');
  const imgw = st.querySelector('#simgw'), stx = st.querySelector('#stx'); let pEl = null, curP = -1;
  const setBlock = (b, fade) => {
    if (b.img) { const d = document.createElement('figure'); d.className = 'simg'; d.innerHTML = `${illHtml(b.img)}${b.cap ? `<figcaption>${esc(b.cap)}</figcaption>` : ''}`; imgw.append(d); st.classList.add('hasimg');
      requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('on'))); later(() => [...imgw.children].slice(0, -1).forEach((x) => x.remove()), 1700); }
    else { [...imgw.children].forEach((x) => x.classList.remove('on')); st.classList.remove('hasimg'); later(() => { if (!st.classList.contains('hasimg')) imgw.innerHTML = ''; }, 1700); }
    curP = -1; pEl = null;
    if (fade) { stx.classList.add('out'); later(() => { stx.innerHTML = ''; stx.classList.remove('out'); }, 600); } else stx.innerHTML = '';
  };
  plan.blocks.forEach((b, bi) => {
    const first = plan.sn.find((x) => x.b === bi); if (!first) return;
    const prev = bi ? plan.blocks[bi - 1].img : null, change = (b.img || null) !== (prev || null);
    const sw = first.at - (change ? T.storyImg : 0);
    atS(s0, Math.max(0, sw), () => setBlock(b, sw < first.at && bi > 0));
  });
  plan.sn.forEach((x, i) => {
    const slot = (plan.sn[i + 1]?.at ?? x.at + T.storySent) - x.at, per = Math.max(18, Math.min(70, slot * 0.75 / Math.max(1, x.s.length)));
    atS(s0, x.at, () => {
      if (x.p !== curP || !pEl || !pEl.isConnected) { pEl = document.createElement('p'); stx.append(pEl); curP = x.p; }
      const sp = document.createElement('span'); sp.innerHTML = bf(x.s); pEl.append(sp); typeIn(sp, snow() - s0 - x.at, per, 'soft');
    });
  });
  atS(s0, plan.total - 1100, () => { if (tok === R.cineTok) st.classList.remove('on'); });
  atS(s0, plan.total - 300, () => { box?.classList.remove('hold'); cineOff(tok); });
}

/* 노래: 가사 파일(.lrc)을 읽어 화면 아래 자막 띠에 한 줄씩, 로그의 노래 카드에는 차곡차곡 쌓는다.
   시각은 노래가 시작된 서버 시각 기준이라 두 화면이 같고, 소리를 꺼도 자막은 나온다 */
const LRC = {};
async function loadLrc(id) {
  if (LRC[id]) return LRC[id];
  const f = AU.fileOf(id), url = f?.lrc || (f?.url ? f.url.replace(/\.mp3(\?|$)/i, '.lrc$1') : null);
  let txt = ''; try { if (url) { const r = await fetch(url); if (r.ok) txt = await r.text(); } } catch (_) { /* 가사 없음 */ }
  const out = { title: '', lines: [] };
  for (const raw of txt.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    { const m = raw.match(/^\[ti(?::([^\]]*))?\]\s*(.*)$/i); if (m) { out.title = (m[1] || m[2] || '').trim(); continue; } }   // [ti] 제목  또는  [ti:제목]
    const tags = [...raw.matchAll(/\[(\d{1,2}):(\d{1,2}(?:[.:]\d{1,3})?)\]/g)]; if (!tags.length) continue;
    const text = raw.replace(/\[[^\]]*\]/g, '').trim();
    for (const m of tags) out.lines.push({ t: (+m[1]) * 60 + parseFloat(m[2].replace(':', '.')), s: text });
  }
  out.lines.sort((a, b) => a.t - b.t);
  return (LRC[id] = out);
}
function runSong(e, el, card) {
  if (!card) return;
  const s0 = snow() - el;
  loadLrc(e.payload.id).then((L) => {
    if (L.title) card.querySelector('.stt').textContent = L.title;
    const ly = card.querySelector('.ly'), band = $('lyr');
    const add = (x) => { const p = document.createElement('p'); p.textContent = x.s || '\u00a0'; ly.append(p); };
    const dur = (e.payload.dur || 0) * 1000 || ((L.lines[L.lines.length - 1]?.t || 0) * 1000 + 6000), now0 = snow() - s0;
    if (now0 < dur && L.lines.length) { band.textContent = '\u00a0'; band.hidden = false; document.body.classList.add('lyr-on');
      R.timers.push(later(() => { band.classList.remove('on'); later(() => { band.hidden = true; document.body.classList.remove('lyr-on'); }, 700); }, dur - now0)); }
    L.lines.forEach((x, i) => {
      const at = x.t * 1000, now = snow() - s0;
      if (now >= at) { add(x); if (x.s && (!L.lines[i + 1] || L.lines[i + 1].t * 1000 > now) && now < dur) { band.textContent = x.s; band.classList.add('on'); } return; }
      R.timers.push(later(() => {
        add(x); if (nearBottom()) toBottom();
        if (!x.s) { band.classList.remove('on'); return; }
        band.classList.remove('on'); later(() => { band.textContent = x.s; band.classList.add('on'); }, band.textContent.trim() ? 260 : 0);
        const next = L.lines[i + 1], hold = Math.min(9000, next ? (next.t - x.t) * 1000 - 150 : 6000);
        clearTimeout(R.lyrT); R.lyrT = later(() => band.classList.remove('on'), hold);
      }, at - now));
    });
  });
}

/* 챕터 중간의 짧은 이야기: 무대 없이 로그 안에서 같은 박자로 타자기 */
function logStory(box, el, plan) {
  if (!box) return;
  const ps = [...box.querySelectorAll(':scope > p')], figs = [...box.querySelectorAll('.sfig')], orn = box.querySelector('.orn');
  const base = []; let k = 0; plan.blocks.forEach((b) => { base.push(k); k += b.paras.length; });
  const s0 = snow() - el; box.classList.add('lanim');
  ps.forEach((x) => { x.textContent = ''; }); figs.forEach((f) => f.classList.add('rvh')); if (orn) orn.classList.add('rvh');
  plan.blocks.forEach((b, bi) => { const f = b.img ? figs[plan.blocks.slice(0, bi).filter((y) => y.img).length] : null; const first = plan.sn.find((x) => x.b === bi);
    if (f && first) R.timers.push(later(() => f.classList.remove('rvh'), Math.max(0, first.at - T.storyImg - el))); });
  plan.sn.forEach((x, i) => {
    const pe = ps[base[x.b] + x.p]; if (!pe) return;
    const slot = (plan.sn[i + 1]?.at ?? x.at + T.storySent) - x.at, per = Math.max(18, Math.min(70, slot * 0.75 / Math.max(1, x.s.length)));
    const go = () => { const sp = document.createElement('span'); sp.innerHTML = (pe.textContent ? ' ' : '') + bf(x.s); pe.append(sp); typeIn(sp, Math.max(0, snow() - s0 - x.at), per, 'soft'); if (nearBottom()) toBottom(); };
    if (el >= x.at) go(); else R.timers.push(later(go, x.at - el));
  });
  R.timers.push(later(() => { if (orn) orn.classList.remove('rvh'); box.classList.remove('lanim'); }, Math.max(0, plan.total - 1200 - el)));
}

/* 동시 행동 공개: 좁은 틈에서 먼저 봉인한 사람부터 한 사람씩 (선택지 + 자막), 이어서 행동 결과 */
function runReveal(e, el) {
  const p = e.payload, s0 = p.showAt || Date.parse(e.created_at), X = { A: p.a, B: p.b };
  const order = p.first ? [p.first, p.first === 'A' ? 'B' : 'A'] : ['A', 'B'];
  let t = T.rvSeal; const sch = order.map((w) => { const lab = t, txt = t + T.rvLabel, end = txt + String(X[w].t || '').length * T.rvChar; t = end + T.rvGap; return { w, lab, txt }; });
  const cardsOut = t, resAt = t + T.rvHold, resEv = () => R.events.find((x) => x.kind === 'result' && x.seq > e.seq);
  const r0 = resEv(); if (r0 && el >= resAt + T.rsChar * String(r0.payload.t).length + T.rsHold - 400) return;
  if (!r0 && el >= resAt + 8000) return;
  const tok = cineOn('slit');
  cset(`<div class="rv2"><div class="k">동시 행동 공개</div><div class="lwseal"><span class="sealmark">◆</span><span class="sealmark">◆</span>두 사람의 선언이 모두 봉인되었습니다</div></div>`);
  if (el < 1200) sfx('seal');
  atS(s0, Math.max(0, sch[0].lab - 1400), () => {
    const st = cset(`<div class="rv2"><div class="k">동시 행동 공개</div><div class="fcards">${order.map((w) => `<div class="fcard" data-w="${w}"><div class="fin"><div class="fback"><span>◆</span></div><div class="ffront"><div class="rvl">${esc(X[w].label)}</div><hr><p>${fmt(X[w].t || '(말없이 선택했다.)')}</p><div class="by">${av(P(w))}<b class="nm ${w}">${esc(P(w).name)}</b></div></div></div></div>`).join('')}</div></div>`);
    sch.forEach((x) => {
      const node = st.querySelector(`.fcard[data-w="${x.w}"]`), q = node.querySelector('p');
      const full = q.innerHTML; q.style.visibility = 'hidden';
      if (snow() - s0 >= x.lab + 900) node.classList.add('on', 'nf');
      atS(s0, x.lab, () => { node.classList.add('on'); if (snow() - s0 < x.lab + 600) sfx('card'); });
      atS(s0, x.txt, () => { q.innerHTML = full; q.style.visibility = ''; typeIn(q, snow() - s0 - x.txt, T.rvChar, 'soft'); });
    });
    atS(s0, resAt - 1900, () => { if (tok === R.cineTok) st.classList.add('slow'); st.classList.remove('on'); });   // 다 펼친 뒤 잠시 머물다 천천히 사라진다
  });
  atS(s0, resAt, () => {
    const r = resEv(); if (!r) { cineOff(tok); return; }
    const rt = String(r.payload.t), endAt = resAt + rt.length * T.rsChar + T.rsHold;
    $('cine').classList.add('slit2');
    const st = cset(`<div class="rv2"><div class="k">행동 결과</div><p class="rvres">${bf(rt)}</p></div>`);
    if (snow() - s0 < resAt + 800) sfx('result');
    typeIn(st.querySelector('.rvres'), snow() - s0 - resAt, T.rsChar, 'soft');
    atS(s0, endAt - 1000, () => { if (tok === R.cineTok) st.classList.remove('on'); });
    atS(s0, endAt - 250, () => cineOff(tok));
  });
}

/* ============================================================
   엔딩 연출: 암전 → 엔딩 글 → 엔딩 이름 → 마지막 한 마디 → 크레딧 → 결산
   (모든 단계가 서버가 정한 시각(showAt) 기준이라 두 화면이 같은 박자로 본다)
   ============================================================ */
const endEv = () => [...R.events].reverse().find((x) => x.kind === 'ending' && x.payload?.epi);
const lwEv = () => [...R.events].reverse().find((x) => x.kind === 'lastword');
function endOn() { $('endseq').hidden = false; document.body.classList.add('endseq'); requestAnimationFrame(() => $('endseq').classList.add('on')); }
function endOff() { const q = $('endseq'); if (!q) return; q.classList.remove('on'); document.body.classList.remove('endseq'); $('estage').className = 'estage'; $('estage').innerHTML = ''; $('credits').classList.remove('on'); q.hidden = true; R.endPhase = null; R.inSeq = false; }
const stageSet = (h) => { const s = $('estage'); s.classList.remove('on'); s.innerHTML = h; requestAnimationFrame(() => requestAnimationFrame(() => s.classList.add('on'))); return s; };
function endTimes(epi) { let t = T.endBlack; const at = epi.map((x) => { const a = t; t += typeof x === 'string' ? x.length * T.epiChar + T.epiGap : T.epiPart; return a; }); return { at, epiEnd: t, titleAt: t + 3100, lwAt: t + T.endTitle }; }
async function runEnding(e, el) {
  const p = e.payload, s0 = p.showAt || Date.parse(e.created_at), rid = R.id, tm = endTimes(p.epi);
  if (el >= tm.lwAt) return;
  const U = (ms) => new Promise((r) => R.timers.push(later(r, Math.max(0, s0 + ms - snow()))));
  const live = () => R.id === rid;
  R.inSeq = true; R.endPhase = 'seq'; endOn(); auScene([{ id: 'wind', v: 0.04, fade: 4 }], 3);   // 암전: 음악이 물러나고 잔잔한 바람만
  if (snow() - s0 < tm.epiEnd + 1500) {
    await U(T.endBlack); if (!live()) return;
    const box = stageSet('<div class="epi"></div>').firstChild;
    for (let i = 0; i < p.epi.length; i++) {
      if (typeof p.epi[i] !== 'string') {                     // 시점 바꾸기: 앞의 글이 사라지고 이름표가 뜬다
        const lab = p.epi[i].lab;
        if (snow() - s0 >= tm.at[i] + 700) { box.innerHTML = `<div class="elab">${esc(lab)}</div>`; continue; }
        await U(tm.at[i]); if (!live()) return; box.classList.add('out');
        await U(tm.at[i] + 700); if (!live()) return; box.innerHTML = `<div class="elab">${esc(lab)}</div>`; box.classList.remove('out'); continue;
      }
      const txt = String(p.epi[i]), endAt = tm.at[i] + txt.length * T.epiChar;
      const q = document.createElement('p'); q.innerHTML = bf(txt);
      if (snow() - s0 >= endAt) { box.append(q); continue; }
      await U(tm.at[i]); if (!live()) return; box.append(q); typeIn(q, snow() - s0 - tm.at[i], T.epiChar, 'soft');
    }
    await U(tm.epiEnd + 1500); if (!live()) return; $('estage').classList.remove('on');
  }
  await U(tm.titleAt); if (!live()) return;
  const st = stageSet(`<div class="etitle"><small>ENDING ${p.i} / ${p.total}</small><h2>${esc(p.n)}</h2></div>`), et = st.firstChild;
  later(() => et.classList.add('on'), 300);
  await U(tm.titleAt + 1900); if (!live()) return;
  et.classList.add('on2'); if (p.theme) setTheme(p.theme, 4000);   // 엔딩 제목: 효과음 없이 음악만 if (p.audio) { R.inSeq = false; auScene(p.audio.map((x) => ({ ...x, at: null }))); R.inSeq = true; }   // 엔딩 곡은 에필로그 제목과 함께 처음부터
  await U(tm.lwAt - 1600); if (!live()) return; $('estage').classList.remove('on');
  await U(tm.lwAt); if (!live()) return;
  R.inSeq = false; R.endPhase = null; drawLw();
}
/* 마지막 한 마디 입력: 위아래 띠가 다가와 좁은 틈만 남는다 (다시 접속해도 이 화면으로 돌아온다) */
function drawLw() {
  const st = S();
  if (st.mode !== 'lastword') { if (R.endPhase === 'lw') later(() => { if (R.endPhase === 'lw' && S().mode !== 'lastword') endOff(); }, 1500); return; }
  if (R.endPhase === 'seq' || R.endPhase === 'reveal') return;
  { const en = endEv(); if (!en || !R.shown.has(en.id)) return;                       // 엔딩 연출이 시작되기 전(앞의 공개 연출 중)에는 띄우지 않는다
    if (R.endPhase !== 'lw' && snow() < (en.payload.showAt || 0) + endTimes(en.payload.epi || []).lwAt - 100) return; }
  const sealed = st.lw?.sealed || {}, mine = !!sealed[R.seat];
  if (R.endPhase !== 'lw') { R.endPhase = 'lw'; endOn(); $('endseq').classList.add('slit'); const en = endEv(); if (en?.payload?.theme) setTheme(en.payload.theme); if (en?.payload?.audio) auScene(en.payload.audio);
    stageSet(`<div class="lw2"><div class="k">마지막 한 마디</div><div id="lwbox"></div><div class="lwo" id="lwo"></div></div>`); R.lwShown = null; }
  const box = $('lwbox'); if (!box) return;
  if (mine && R.lwShown !== 'sealed') { R.lwShown = 'sealed'; const cur = $('lwt');
    const sealHtml = '<div class="lwseal"><span class="sealmark">◆</span>봉인했습니다 · 상대의 한 마디를 기다립니다</div>';
    if (cur) { cur.classList.add('sealing'); $('lwact')?.remove(); later(() => { if ($('lwbox')) $('lwbox').innerHTML = sealHtml; }, 1200); } else box.innerHTML = sealHtml; }
  else if (!mine && R.lwShown !== 'input') { R.lwShown = 'input';
    box.innerHTML = '<input id="lwt" class="lwline" maxlength="120" autocomplete="off" placeholder="이 밤의 끝에서, 한 줄만"><div class="lwact" id="lwact"><span class="lwerr" id="lwe"></span><span class="lwh">상대가 볼 수 없게 봉인되고, 두 사람이 모두 적으면 함께 공개됩니다</span><button class="btn sm" id="lws" type="button">봉인하기</button></div>';
    const send = async () => { const v = $('lwt').value.trim(); if (!v) { $('lwe').textContent = '한 줄을 적어 주세요'; return; } $('lws').disabled = true; $('lwt').readOnly = true; const r = await act('lastword', { text: v }); if (!r) { $('lws').disabled = false; $('lwt').readOnly = false; } else sfx('seal'); };
    $('lwt').addEventListener('input', () => ($('lwe').textContent = ''));
    $('lwt').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); send(); } });
    $('lws').addEventListener('click', send); later(() => $('lwt')?.focus(), 400); }
  $('lwo').textContent = sealed[other()] ? `${j(P(other()).name, '이', '가')} 봉인했습니다` : '';
}
/* 공개: 틈이 조금 넓어지고, 영화 자막처럼 한 사람씩 */
async function runLastword(e, el) {
  const p = e.payload, s0 = p.showAt || Date.parse(e.created_at), rid = R.id;
  const la = String(p.a).length, lb = String(p.b).length;
  const flipAt = T.lwSeal, typeAt = flipAt + T.lwFlip, holdEnd = typeAt + Math.max(la, lb) * T.lwChar + T.lwHold, credAt = holdEnd + T.lwFade, sumAt = credAt + T.credits;
  const per = Math.min(T.lwChar, (Math.max(la, lb) * T.lwChar + 1300) / Math.max(1, la + lb)), bAt = typeAt + la * per + 900;
  if (el >= sumAt) return;
  const U = (ms) => new Promise((r) => R.timers.push(later(r, Math.max(0, s0 + ms - snow()))));
  const live = () => R.id === rid;
  R.endPhase = 'reveal'; endOn(); const q = $('endseq'); q.classList.add('slit', 'slit2');
  const en = endEv(); if (en?.payload?.theme) setTheme(en.payload.theme);
  if (snow() - s0 < holdEnd) {
    if (snow() - s0 < flipAt) { stageSet('<div class="lw2"><div class="k">마지막 한 마디</div><div class="lwseal"><span class="sealmark">◆</span><span class="sealmark">◆</span>두 사람의 한 마디가 모두 봉인되었습니다</div></div>'); await U(flipAt); if (!live()) return; }
    const sub = (w, x) => `<div class="subt2" data-w="${w}"><p>${fmt(x)}</p><div class="by">${av(P(w))}<b class="nm ${w}">${esc(P(w).name)}</b></div></div>`;
    stageSet(`<div class="lw2 rv pair">${sub('A', p.a)}${sub('B', p.b)}</div>`);
    const [A, B] = [...$('estage').querySelectorAll('.subt2')]; B.classList.add('wait');
    if (snow() - s0 < typeAt) { sfx('page'); await U(typeAt); if (!live()) return; }
    A.classList.add('on'); typeIn(A.querySelector('p'), snow() - s0 - typeAt, per, 'soft');
    if (snow() - s0 < bAt) { await U(bAt); if (!live()) return; }
    B.classList.remove('wait'); B.classList.add('on'); if (snow() - s0 < bAt + 600) sfx('page'); typeIn(B.querySelector('p'), snow() - s0 - bAt, per, 'soft');
    await U(holdEnd); if (!live()) return; $('estage').classList.add('slow'); $('estage').classList.remove('on'); later(() => $('estage').classList.remove('slow'), T.lwFade + 400);
  }
  q.classList.remove('slit', 'slit2');
  if (snow() - s0 < sumAt - 2000) {
    await U(credAt); if (!live()) return;
    const st = S(), date = new Date(en?.created_at || Date.now()).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' });
    const roll = $('roll');
    roll.innerHTML = `<p class="t">${esc(st.title || '')}</p>${st.subtitle ? `<p class="s">${esc(st.subtitle)}</p>` : ''}<div class="k">등장인물</div><div class="v">${esc(P('A').name)}</div><div class="v">${esc(P('B').name)}</div><div class="k">엔딩</div><div class="v">${esc(en?.payload?.n || '')}</div><div class="k">플레이</div><div class="v">${esc(date)}</div><div class="end">Scenario Table</div>`;
    const done = Math.max(0, snow() - s0 - credAt);
    roll.classList.remove('go'); roll.style.transitionDuration = Math.max(1, 16500 - done) / 1000 + 's'; void roll.offsetWidth;
    $('credits').classList.add('on'); later(() => roll.classList.add('go'), 300);
  }
  await U(sumAt); if (!live()) return;
  /* 결산 카드가 뒤에서 떠오르고, 검은 띠가 물러난다 */
  $('credits').classList.remove('on'); setTheme(en?.payload?.theme || S().theme || 'dark'); auScene(S().audio || []); openSummary(true);
  q.classList.remove('on'); later(() => { if (R.endPhase === 'reveal') endOff(); }, 2300);
}

/* 다리 조각 같은 '모으는 것'을 얻으면 화면 가운데 크게 */
function mileFlash(p, el) {
  const f = $('mflash'); f.innerHTML = `<small>${esc(p.lab)} 획득</small><b>${esc(p.piece || '')}</b><em>${p.n} / ${p.total || p.n}</em>`;
  f.hidden = false; f.classList.remove('on'); if (el < 800) sfx('gain');
  requestAnimationFrame(() => requestAnimationFrame(() => f.classList.add('on')));
  later(() => { f.classList.remove('on'); later(() => (f.hidden = true), 700); }, Math.max(600, T.mile - 700 - el));
}
/* ── 결산 ── */
function summary() {
  const st = S(), en = endEv(), lw = lwEv(), max = st.stats?.max || 4;
  const t0 = Date.parse(R.events[0]?.created_at || R.room?.created_at), t1 = Date.parse(en?.created_at || Date.now());
  const mins = Math.max(1, Math.round((t1 - t0) / 60000));
  const ends = (en?.payload?.list || []).map((x) => ({ ...x, on: x.id === en?.payload?.id }));
  return {
    title: st.title || R.room?.scenario_title || '', sub: st.subtitle || '', n: en?.payload?.n || R.room?.ending_name || '', i: en?.payload?.i, total: en?.payload?.total || ends.length,
    date: new Date(t1).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' }),
    time: mins >= 60 ? `${Math.floor(mins / 60)}시간 ${mins % 60}분` : `${mins}분`,
    clues: (st.clues || []).length + (R.priv.clues || []).length,
    picks: R.events.filter((x) => x.kind === 'reveal').map((x) => ({ A: x.payload.a?.label, B: x.payload.b?.label })),
    words: lw ? { A: lw.payload.a, B: lw.payload.b } : null, ends, max,
    who: ['A', 'B'].map((w) => { const pub = R.players[w] || {}; return { w, name: P(w).name, img: P(w).img, hp: pub.hp ?? max, mp: pub.mp ?? max, st: (pub.st || []).map((x) => x.n) }; }),
  };
}
/* 결산 화면: 저장 이미지와 같은 '게임 결과 화면' 모양. 배경에 장면 그림을 블러로 */
/* 마지막 한 마디 줄 나누기 (결산·저장 이미지 공용)
   1) 한 줄에 들어가면 한 줄  2) 글자를 조금씩 줄여(최소 minK배) 한 줄에 맞춰 봄
   3) 그래도 길면 문장·쉼표가 끝나는 자리에서, 줄 길이가 비슷하게 나눔 (긴 덩어리만 낱말 사이에서) */
const SOFT_END = /([은는이가을를도에서고면며게지요다어아야만와과로의께데나랑며죠네자해]|[.,!?…"”’」』)])$/;   // 여기서 끊기면 자연스러운 끝말
function fitLines(str, measure, maxW, base, minK = 0.82) {
  const t = String(str || '').replace(/\s+/g, ' ').trim(); if (!t) return { size: base, lines: [''] };
  for (let k = 1; k >= minK - 1e-9; k -= 0.02) if (measure(t, base * k) <= maxW) return { size: Math.round(base * k * 10) / 10, lines: [t] };
  const size = Math.round(base * minK * 10) / 10, w = (x) => measure(x.trim(), size);
  // 덩어리: 문장·쉼표 단위. 줄보다 긴 덩어리만 낱말로 쪼개고, 덩어리의 마지막 낱말에 end 표시
  const units = (t.match(/[^.,!?…]+[.,!?…]+["”’」』)]*\s*|[^.,!?…]+$/g) || [t]).flatMap((u) => {
    if (w(u) <= maxW) return [{ s: u, end: true }]; const ws = u.match(/\S+\s*/g) || [u]; return ws.map((x, i) => ({ s: x, end: i === ws.length - 1 })); });
  const n = units.length, join = (a, b) => units.slice(a, b).map((x) => x.s).join(''), tot = w(join(0, n));
  // 끊는 자리 감점: 덩어리 중간 0.35, 말이 덜 끝난 자리(「한 / 번도」) +0.6, 앞 덩어리 끝과 새 덩어리 앞부분이 한 줄에 섞이면 +0.5, 줄 하나 늘 때마다 0.3
  const brk = (a, b) => { if (b === n) return 0; let c = 0; if (!units[b - 1].end) { c += 0.35; if (!SOFT_END.test(units[b - 1].s.trim())) c += 0.6; if (units.slice(a, b - 1).some((x) => x.end)) c += 0.5; } return c; };
  let pick = null;
  for (let L = 2; L <= n; L++) {
    const avg = tot / L, best = Array.from({ length: L + 1 }, () => Array(n + 1).fill(null)); best[0][0] = { c: 0, cut: [] };
    for (let l = 1; l <= L; l++) for (let b = 1; b <= n; b++) for (let a = l - 1; a < b; a++) {
      const prev = best[l - 1][a]; if (!prev) continue; const lw = w(join(a, b)); if (lw > maxW) continue;
      const c = prev.c + ((avg - lw) / avg) ** 2 + brk(a, b);
      if (!best[l][b] || c < best[l][b].c) best[l][b] = { c, cut: [...prev.cut, b] };
    }
    const r = best[L][n]; if (!r) continue;
    const c = r.c + (pick ? 0.3 * (L - pick.L0) : 0);
    if (!pick) pick = { L0: L, c, cut: r.cut, until: L + 1 }; else if (c < pick.c) Object.assign(pick, { c, cut: r.cut });
    if (L >= pick.until) break;                        // 가장 적은 줄 수와 그보다 한 줄 많은 경우까지만 견줘 봄
  }
  if (pick) { let a = 0; return { size, lines: pick.cut.map((b) => { const x = join(a, b).trim(); a = b; return x; }) }; }
  return { size, lines: [t] };
}
let fitCv; const domMeasure = (font) => { fitCv = fitCv || document.createElement('canvas').getContext('2d'); return (x, sz) => { fitCv.font = font.replace(/[\d.]+px/, sz + 'px'); return fitCv.measureText(x).width; }; };
function fitWords() {   // 결산 화면의 마지막 한 마디: 두 사람 같은 글자 크기 (더 작아진 쪽에 맞춤)
  const ps = [...document.querySelectorAll('#scard .swords .qs p[data-raw]')]; if (!ps.length) return;
  ps.forEach((p) => (p.style.fontSize = ''));
  const cs = getComputedStyle(ps[0]), base = parseFloat(cs.fontSize), ms = domMeasure(`${cs.fontWeight} ${base}px ${cs.fontFamily}`);
  const ws = ps.map((p) => p.clientWidth - 2); if (ws.some((x) => x <= 0)) return;
  const size = Math.min(...ps.map((p, k) => fitLines(p.dataset.raw, ms, ws[k], base).size));
  ps.forEach((p, k) => { const r = fitLines(p.dataset.raw, ms, ws[k], size, 1); p.style.fontSize = size + 'px'; p.innerHTML = r.lines.map((l) => `<span class="ln1">${fmt(l)}</span>`).join(''); });
}
addEventListener('resize', () => { if (!$('summ').hidden) fitWords(); });
function openSummary(fromSeq) {
  const d = summary(); if (!d.n) return;
  const bar = (v, m, c) => `<span class="sb ${c}"><i style="width:${v / m * 100}%"></i></span>`;
  const subt = (w, x) => `<div class="qs"><p data-raw="${esc(x)}">${fmt(x)}</p><div class="by">${av(P(w))}<b class="nm ${w}">${esc(P(w).name)}</b></div></div>`;
  $('scard').innerHTML = `<div class="shead"><span>SCENARIO TABLE · 플레이 기록</span><span>${esc(d.date)}</span></div>
    <div class="sban"><img src="${esc(sceneSrc('night'))}" alt=""><div><h1 class="stt">${esc(d.title)}</h1>${d.sub ? `<div class="ssubt">${esc(d.sub)}</div>` : ''}</div></div>
    <div class="sbx send"><small>ENDING ${d.i || ''} / ${d.total}</small><h2>${esc(d.n)}</h2></div>
    <div class="sp">${d.who.map((x) => `<div class="sbx spc">${av(P(x.w))}<div><b class="nm ${x.w}">${esc(x.name)}</b><div class="sr"><span>체력</span>${bar(x.hp, d.max, '')}<em>${x.hp}/${d.max}</em></div><div class="sr"><span>정신력</span>${bar(x.mp, d.max, 'm')}<em>${x.mp}/${d.max}</em></div>${x.st.length ? `<div class="sst2">${x.st.map((n) => `<span class="stk">${esc(n)}</span>`).join('')}</div>` : ''}</div></div>`).join('')}</div>
    <div class="sg"><div class="sbx"><small>플레이 시간</small><b>${d.time}</b></div><div class="sbx"><small>찾은 단서</small><b>${d.clues}개</b></div></div>
    ${d.words ? `<div class="ssec">마지막 한 마디</div><div class="sbx swords pair">${subt('A', d.words.A)}${subt('B', d.words.B)}</div>` : ''}
    ${d.picks.length ? `<div class="ssec">결정적 선택</div>${d.picks.map((x) => `<div class="sch"><div class="sbx"><small class="nm A">${esc(P('A').name)}</small>${esc(x.A || '')}</div><div class="sbx"><small class="nm B">${esc(P('B').name)}</small>${esc(x.B || '')}</div></div>`).join('')}` : ''}
    <div class="ssec">엔딩 목록</div><ul class="sends">${d.ends.map((x) => `<li class="sbx ${x.on ? 'on' : ''}">${x.on ? esc(x.n) : '???'}<span>${x.on ? '도달' : '힌트 · ' + esc(x.h)}</span></li>`).join('')}</ul>
    <button class="shid2" data-sh hidden></button>
    <div class="mrow"><button class="btn" data-sv>이미지로 저장</button><button class="btn" data-sr>기록 읽기</button><button class="btn p" data-sc>후일담 이어가기</button></div>
    <div class="sfoot">Scenario Table</div>`;
  const m = $('summ'); m.classList.toggle('rise', !!fromSeq); m.hidden = false; m.scrollTop = 0;
  fitWords(); document.fonts?.ready.then(fitWords);
  loadHidden().then((n) => { const b = $('scard').querySelector('[data-sh]'); if (b && n) { b.innerHTML = `🔒 숨겨졌던 기록 ${n}개가 열렸어요 · <u>기록 읽기</u>`; b.hidden = false; } });
}
$('summ').addEventListener('click', async (e) => {
  if (e.target.closest('[data-sh]')) { $('summ').hidden = true; openReading(true); return; }
  if (e.target.closest('[data-sc]')) { $('summ').hidden = true; toBottom(); return; }
  if (e.target.closest('[data-sr]')) { $('summ').hidden = true; openReading(true); return; }
  const b = e.target.closest('[data-sv]'); if (b) { b.disabled = true; b.textContent = '만드는 중…'; try { await saveSummary(); b.textContent = '저장했습니다'; } catch (err) { b.textContent = '저장하지 못했습니다'; } later(() => { b.disabled = false; b.textContent = '이미지로 저장'; }, 2500); }
});
/* 결산 이미지: 게임 결과 화면 모양 + 장면 그림을 블러로 깐 배경 */
const loadImg = (src) => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = src; });
async function avatarImg(url) { if (!url) return null; try { const r = await fetch(url, { mode: 'cors' }); if (!r.ok) return null; return await loadImg(URL.createObjectURL(await r.blob())); } catch (_) { return null; } }
async function saveSummary() {
  const d = summary(), W = 1080, H = 2600, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  await Promise.all(['400 20px "Noto Sans KR"', '500 20px "Noto Sans KR"', '700 20px "Noto Sans KR"', '400 20px "Noto Serif KR"', '600 40px "Noto Serif KR"', '400 20px "Gowun Batang"', '700 20px "Gowun Batang"'].map((f) => document.fonts.load(f, '가나다 ABC').catch(() => 0)));
  await (document.fonts?.ready || Promise.resolve());
  const [bgi, ...avs] = await Promise.all([loadImg(sceneSrc('night')).catch(() => null), ...d.who.map((x) => avatarImg(x.img))]);
  const F = (w, sz, fam = 'Noto Sans KR') => `${w} ${sz}px "${fam}", ${/Sans/.test(fam) ? '"Apple SD Gothic Neo", "Malgun Gothic", sans-serif' : '"Noto Serif KR", "AppleMyungjo", "Batang", "Nanum Myeongjo", serif'}`;   // 글꼴을 못 받아도 명조는 명조로
  const text = (s, x, y, f, col, al = 'left') => { g.font = f; g.fillStyle = col; g.textAlign = al; g.fillText(s, x, y); };
  const rr = (x, y, w, h, r, fill, stroke) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); } };
  const wrap = (s, x, y, maxW, lh, f, col, maxLines = 3) => { g.font = f; const out = []; let line = ''; for (const ch of String(s)) { if (g.measureText(line + ch).width > maxW && line) { out.push(line); line = ch; } else line += ch; } if (line) out.push(line); out.slice(0, maxLines).forEach((l, i) => text(i === maxLines - 1 && out.length > maxLines ? l.slice(0, -1) + '…' : l, x, y + i * lh, f, col)); return Math.min(out.length, maxLines) * lh; };
  const LT = document.documentElement.dataset.th === 'light';   // 결산 때의 테마 그대로
  const M = 36, IW = W - M * 2, PANEL = LT ? '#fbfbf9' : '#121211b8', LINE = LT ? '#55534e33' : '#d6d3cc40', INK = LT ? '#262523' : '#ebe9e4', DIM = LT ? '#6f6d67' : '#a3a19b', COL = LT ? { A: '#4a6680', B: '#9a5a3b' } : { A: '#a9bccc', B: '#d9b29b' };
  const TH = LT ? { bg: '#f3f2ef', head: '#fbfbf9', endLine: '#55534e66', track: '#0000001a', hp: '#55534e', mp: '#4a6680', chip: '#55534e1f', avLine: '#00000022', onFill: '#ebeae6', onLine: '#55534e99' }
    : { bg: '#0d0d0c', head: '#0b0b0bd9', endLine: '#d6d3cc66', track: '#ffffff1f', hp: '#d6d3cc', mp: '#a9bccc', chip: '#d6d3cc26', avLine: '#ffffff33', onFill: '#1e1e1de0', onLine: '#d6d3cc99' };
  let y = M;
  // 머리 띠
  rr(M, y, IW, 64, 14, TH.head, LINE); text('SCENARIO TABLE  ·  플레이 기록', M + 26, y + 41, F(500, 20), DIM); text(d.date, W - M - 26, y + 41, F(400, 20), DIM, 'right'); y += 82;
  // 제목과 엔딩
  { const bh = 300; g.save(); g.beginPath(); g.roundRect(M, y, IW, bh, 16); g.clip(); g.fillStyle = '#161615'; g.fillRect(M, y, IW, bh);   // 제목 배너: 블러 장면 그림
    if (bgi) { g.filter = 'blur(12px) brightness(.85)'; const sc = Math.max((IW + 80) / bgi.width, (bh + 80) / bgi.height); g.drawImage(bgi, M + (IW - bgi.width * sc) / 2, y + (bh - bgi.height * sc) / 2, bgi.width * sc, bgi.height * sc); g.filter = 'none'; }
    const gg = g.createLinearGradient(0, y, 0, y + bh); gg.addColorStop(0, '#0d0d0c14'); gg.addColorStop(0.5, '#0d0d0c59'); gg.addColorStop(1, '#0d0d0ceb'); g.fillStyle = gg; g.fillRect(M, y, IW, bh); g.restore(); rr(M, y, IW, bh, 16, null, LINE);
    wrap(d.title, M + 30, y + bh - (d.sub ? 78 : 36), IW - 60, 52, F(600, 44, 'Noto Serif KR'), '#ebe9e4', 1);   // 장면 그림 위라 두 테마 모두 밝은 글자 if (d.sub) text(d.sub, M + 30, y + bh - 32, F(400, 22), '#cfcdc7');
    y += bh; }
  y += 18; rr(M, y, IW, 120, 16, PANEL, TH.endLine); text(`ENDING ${d.i || ''} / ${d.total}`, M + 30, y + 44, F(500, 20), DIM); text(d.n, M + 30, y + 94, F(600, 40, 'Noto Serif KR'), INK); y += 150;
  // 두 사람
  const pw = (IW - 24) / 2, ph = 250;
  d.who.forEach((x, k) => { const px = M + k * (pw + 24); rr(px, y, pw, ph, 16, PANEL, LINE);
    const cx = px + 74, cy = y + 80, R0 = 46; g.save(); g.beginPath(); g.arc(cx, cy, R0, 0, Math.PI * 2); g.closePath(); g.clip();
    if (avs[k]) { const im = avs[k], s = Math.max(R0 * 2 / im.width, R0 * 2 / im.height); g.drawImage(im, cx - im.width * s / 2, cy - im.height * s / 2, im.width * s, im.height * s); }
    else { g.fillStyle = k ? '#c79a80' : '#8fa4b6'; g.fillRect(cx - R0, cy - R0, R0 * 2, R0 * 2); text((x.name.trim()[0] || '?'), cx, cy + 14, F(700, 38, 'Gowun Batang'), '#100e0c', 'center'); }
    g.restore(); g.beginPath(); g.arc(cx, cy, R0, 0, Math.PI * 2); g.strokeStyle = TH.avLine; g.lineWidth = 2; g.stroke();
    text(x.name, px + 140, y + 74, F(700, 30), COL[x.w]); text(k ? '' : '', px + 140, y + 100, F(400, 18), DIM);
    [['체력', x.hp, TH.hp], ['정신력', x.mp, TH.mp]].forEach(([lab, v, col], i) => { const by = y + 140 + i * 36; text(lab, px + 30, by + 8, F(400, 18), DIM); rr(px + 110, by - 4, pw - 210, 10, 5, TH.track); rr(px + 110, by - 4, (pw - 210) * v / d.max, 10, 5, col); text(`${v}/${d.max}`, px + pw - 30, by + 8, F(500, 18), INK, 'right'); });
    let sx = px + 30; const sy = y + 214; g.font = F(400, 16); for (const n of x.st) { const w = g.measureText(n).width + 20; if (sx + w > px + pw - 20) break; rr(sx, sy - 18, w, 28, 8, TH.chip); text(n, sx + 10, sy + 2, F(400, 16), INK); sx += w + 8; } });
  y += ph + 24;
  // 기록 숫자
  const bw = (IW - 16) / 2; [['플레이 시간', d.time], ['찾은 단서', d.clues + '개']].forEach(([k, v], i) => { const bx = M + i * (bw + 16); rr(bx, y, bw, 100, 14, PANEL, LINE); text(k, bx + 24, y + 38, F(400, 18), DIM); text(v, bx + 24, y + 78, F(500, 30), INK); }); y += 130;
  // 결정적 선택, 마지막 한 마디
  const pair = (title, rows) => { if (!rows.length) return; text(title, M, y + 22, F(500, 18), DIM); y += 40; for (const r of rows) { const hh = 120; [['A', r.A], ['B', r.B]].forEach(([w, v], i) => { const bx = M + i * (pw + 24); rr(bx, y, pw, hh, 14, PANEL, LINE); text(P(w).name, bx + 22, y + 34, F(700, 18), COL[w]); wrap(String(v || '').replace(/[()]/g, ''), bx + 22, y + 70, pw - 44, 30, F(400, 22, 'Gowun Batang'), INK, 2); }); y += hh + 16; } y += 14; };
  if (d.words) { // 마지막 한 마디: 영화 자막처럼 가운데에 크게
    text('마지막 한 마디', M, y + 22, F(500, 18), DIM); y += 40;
    const colW = (IW - 60) / 2, cm = (x, sz) => { g.font = F(400, sz, 'Gowun Batang'); return g.measureText(x).width; };
    const sz = Math.min(...['A', 'B'].map((w) => fitLines(d.words[w], cm, colW - 40, 28).size)), qf = F(400, sz, 'Gowun Batang'), LH = Math.round(sz * 1.5);   // 두 사람 같은 크기
    const blocks = ['A', 'B'].map((w) => ({ w, ls: fitLines(d.words[w], cm, colW - 40, sz, 1).lines.slice(0, 6) }));
    const maxL = Math.max(...blocks.map((b) => b.ls.length)), top = y + 30 + sz, nameY = top + (maxL - 1) * LH + 46, bh = nameY - y + 30;
    rr(M, y, IW, bh, 16, PANEL, LINE); g.fillStyle = LINE; g.fillRect(W / 2 - 1, y + 26, 2, bh - 52);   // 가운데 구분선
    blocks.forEach((b, k) => { const cxk = M + 30 + colW / 2 + k * colW, off = (maxL - b.ls.length) * LH / 2;   // 대사는 위아래 가운데, 이름은 같은 높이
      b.ls.forEach((l, i) => text(l, cxk, top + off + i * LH, qf, INK, 'center')); const yy = nameY;
      const nmW = (g.font = F(700, 18), g.measureText(P(b.w).name).width), cx = cxk - (nmW + 34) / 2 + 12;
      g.save(); g.beginPath(); g.arc(cx, yy - 6, 12, 0, Math.PI * 2); g.clip(); if (avs[k]) { const im = avs[k], sc = Math.max(24 / im.width, 24 / im.height); g.drawImage(im, cx - im.width * sc / 2, yy - 6 - im.height * sc / 2, im.width * sc, im.height * sc); } else { g.fillStyle = k ? '#c79a80' : '#8fa4b6'; g.fillRect(cx - 12, yy - 18, 24, 24); } g.restore();
      text(P(b.w).name, cx + 20, yy, F(700, 18), COL[b.w]); });
    y += bh + 30; }
  pair('결정적 선택', d.picks);
  // 엔딩 목록
  text('엔딩 목록', M, y + 22, F(500, 18), DIM); y += 40;
  for (const x of d.ends) { rr(M, y, IW, 56, 12, x.on ? TH.onFill : PANEL, x.on ? TH.onLine : LINE); text(x.on ? x.n : '???', M + 22, y + 36, F(x.on ? 600 : 400, 22, x.on ? 'Noto Serif KR' : 'Noto Sans KR'), x.on ? INK : DIM); text(x.on ? '도달' : '힌트 · ' + x.h, W - M - 22, y + 36, F(400, 16), DIM, 'right'); y += 66; }
  y += 16; text('Scenario Table', W / 2, y + 20, F(600, 22, 'Noto Serif KR'), DIM, 'center'); y += 50;
  // 잘라 내고 배경(블러 장면)을 깔기
  const out = document.createElement('canvas'); out.width = W; out.height = y; const o = out.getContext('2d');
  o.fillStyle = TH.bg; o.fillRect(0, 0, W, y); o.drawImage(c, 0, 0);
  const a = document.createElement('a'); a.download = `ScenarioTable_${d.title}_${d.n}.png`.replace(/\s+/g, ''); a.href = out.toDataURL('image/png'); document.body.append(a); a.click(); a.remove();
}

/* ── 제목 화면 ── */
function titleScreen() {
  const ts = $('ts'), c = $('tsc'), st = S(), status = R.room?.status;
  $('tsimg').src = sceneSrc(status === 'ended' ? 'night' : (S().scene || 'night')); ts.hidden = false; ts.classList.remove('out');
  const online = R.auto || $('connn').textContent.startsWith('2');
  const row = (w, txt, ok) => R.members[w] ? `<div class="${ok ? 'ok' : ''}">${av(P(w))}<div><b>${esc(P(w).name)}</b>${w === R.seat ? '<small><button class="edp" data-tsprof>캐릭터 수정</button></small>' : ''}</div><span class="st">${txt}</span></div>` : `<div><span class="av B">?</span><div><b>아직 없음</b></div><span class="st">초대를 기다리는 중</span></div>`;
  const title = esc(st.title || R.room?.scenario_title || '');
  if (status === 'waiting') {
    const link = `${CFG.site}#/join/${R.room.invite_code}`;
    c.innerHTML = `<h1>${title || '새 이야기'}</h1><div class="tsub">상대를 기다리는 중</div><div class="tsp">${row(R.seat, '접속함', true)}${row(other())}</div><div class="tsb"><button class="btn p" data-copyinv="${esc(link)}">초대 링크 복사</button><a class="btn" href="#/">내 방 목록</a></div>`;
    return;
  }
  if (status === 'ready') {
    const rd = st.ready || {}, n = (rd.A ? 1 : 0) + (rd.B ? 1 : 0);
    c.innerHTML = `<h1>${title || R.room.scenario_id}</h1><div class="tsub">2인 전용 시나리오</div><div class="tsp">${row(R.seat, rd[R.seat] ? '준비 완료' : '접속함', rd[R.seat])}${row(other(), rd[other()] ? '준비 완료' : online ? '접속함' : '접속하지 않음', rd[other()])}</div><div class="tsb"><button class="btn p" id="tsgo" ${rd[R.seat] ? 'disabled' : ''}>${rd[R.seat] ? `상대를 기다리는 중 (${n}/2)` : '게임 시작'}</button><a class="btn" href="#/">내 방 목록</a></div>`;
    return;
  }
  const ended = status === 'ended', runL = (st.run || 1) > 1 || st.runs ? ` · ${st.run || 1}회차` : '';
  c.innerHTML = `<h1>${title}</h1><div class="tsub">${ended ? '엔딩 · ' + esc(R.room.ending_name || '') : esc(st.chapter || '') + ' · 진행 중'}${runL}</div><div class="tsmeta">${new Date(R.room.created_at).toLocaleDateString('ko-KR')} 시작</div><div class="tsp">${row(R.seat, '접속함', true)}${row(other(), online ? '접속함' : '접속하지 않음', online)}</div><div class="tsb">${ended ? `<button class="btn p" data-ts="go">후일담 이어가기</button><button class="btn" data-ts="read">기록 읽기</button>${(st.snapList || []).length ? '<button class="btn" data-ts="replay">챕터 골라 다시 하기</button>' : ''}` : '<button class="btn p" data-ts="go">이어서 하기</button>'}<a class="btn" href="#/">내 방 목록</a></div>`;
}
/* 상대가 다시 하기를 시작했을 때: 원래 방에 있던 사람에게 바로 알림 */
function replayNotice(e) {
  const p = e.payload || {}; if (R.replayShown === e.id) return; R.replayShown = e.id;
  $('cfmb').innerHTML = `<h2>${esc(P(e.actor).name)} 님이 다시 시작했어요</h2><p class="sit"><b>${esc(p.t || '')}</b>부터 <b>${p.run}회차</b>를 시작했어요. 지금 방의 기록은 그대로 남아요.</p><div class="mrow"><button class="btn" data-cf="no">나중에</button><button class="btn p" data-cf="ok">함께 가기</button></div>`;
  $('cfm').hidden = false;
  $('cfm').onclick = (ev) => { const b = ev.target.closest('[data-cf]'); if (!b && ev.target !== $('cfm')) return; $('cfm').hidden = true; if (b?.dataset.cf === 'ok') location.hash = '#/room/' + p.room; };
}
/* 챕터 골라 다시 하기: 고른 챕터가 시작되던 순간의 상태로 새 방을 만든다. 두 사람 자리·이름·사진 그대로, 원래 방 기록은 그대로 */
function replayPick() {
  const list = S().snapList || [];
  $('cfmb').innerHTML = `<h2>챕터 골라 다시 하기</h2><p class="sit">고른 챕터가 <b>시작되던 순간</b>부터 새 방에서 다시 합니다. 그때까지 모은 조각과 소지품, 그 전의 기록은 그대로 이어집니다.<br><small class="muted">두 사람 모두 그대로 들어가요. 다시 초대할 필요가 없고, 지금 방의 기록도 그대로 남습니다.</small></p>
    <div class="rpl">${list.map((x) => `<button class="rpi" data-rp="${x.i}"><b>${esc(x.t)}</b><span>다리 조각 ${x.pieces ?? 0} · 소지품 ${x.items ?? 0}</span></button>`).join('')}</div>
    <div class="mrow"><button class="btn" data-cf="no">닫기</button></div>`;
  $('cfm').hidden = false;
  $('cfm').onclick = async (e) => { if (e.target.closest('[data-cf=no]') || e.target === $('cfm')) { $('cfm').hidden = true; return; }
    const b = e.target.closest('[data-rp]'); if (!b) return; $('cfm').querySelectorAll('[data-rp]').forEach((x) => (x.disabled = true)); b.querySelector('span').textContent = '새 방을 만드는 중…';
    const { data, error } = await sb.rpc('replay_room', { p_room: R.id, p_chapter: +b.dataset.rp });
    if (error) { toast(errMsg(error.message), 1); $('cfm').querySelectorAll('[data-rp]').forEach((x) => (x.disabled = false)); return; }
    $('cfm').hidden = true; toast('새 회차를 시작했어요. 상대 화면에도 [함께 가기] 알림이 갔어요.'); location.hash = '#/room/' + data; };
}
function closeTs() { const ts = $('ts'); ts.classList.add('out'); later(() => { ts.hidden = true; }, 900); }
$('ts').addEventListener('click', async (e) => {
  const cp = e.target.closest('[data-copyinv]'); if (cp) { try { await navigator.clipboard.writeText(cp.dataset.copyinv); toast('초대 링크를 복사했습니다.'); } catch (_) { toast(cp.dataset.copyinv); } return; }
  if (e.target.closest('[data-tsprof]')) { openProf(); return; }
  if (e.target.closest('#tsgo')) { if (sndOn) sound(true); e.target.disabled = true; later(() => sfx('start'), 120); if (R.auto) { await act('ready', {}, false, 'A'); await act('ready', {}, false, 'B'); autoKick(); } else await act('ready'); return; }
  const b = e.target.closest('[data-ts]'); if (!b) return; if (sndOn) sound(true);
  if (b.dataset.ts === 'replay') { replayPick(); return; }
  closeTs();
  if (b.dataset.ts === 'read') openReading(true); else toBottom();
});
$('readexit').addEventListener('click', () => { document.body.classList.remove('reading'); setHid(false); $('readbar').hidden = true; toBottom(); });
$('readhid').addEventListener('click', () => setHid(!document.body.classList.contains('showhid')));
/* 두 사람 모두 준비되어 게임이 시작되면 제목 화면을 닫는다 */
const _drawAll = drawAll;
drawAll = function () { _drawAll(); if (!$('ts').hidden && R.room?.status === 'playing' && S().ready?.A && S().ready?.B && $('tsc').querySelector('#tsgo')) closeTs(); };

/* 설명 말풍선: 상태 칩·소지품 위에 마우스를 올리거나 초점을 두면 */
const tipEl = document.createElement('div'); tipEl.id = 'tip'; tipEl.hidden = true; document.body.append(tipEl);
function hideTip() { tipEl.hidden = true; }
function softHide() { if (!tipEl.dataset.on) hideTip(); }   // 눌러서 연 단서 말풍선은 바깥을 누를 때까지 그대로
function showTip(el) { const t = el.dataset.tip; if (!t) return hideTip();
  const ck = el.dataset.clue; tipEl.classList.toggle('rich', ck != null);
  if (ck != null) tipEl.innerHTML = R.clueTips?.[+ck] || ''; else tipEl.textContent = t;
  tipEl.hidden = false; const r = el.getBoundingClientRect(), w = tipEl.offsetWidth, h = tipEl.offsetHeight, pane = ck != null && el.closest('.sidetabs');
  if (pane && WIDE.matches) { const pr = pane.getBoundingClientRect(); tipEl.style.left = Math.min(innerWidth - w - 8, pr.right + 12) + 'px'; tipEl.style.top = Math.max(8, Math.min(innerHeight - h - 8, r.top + r.height / 2 - h / 2)) + 'px'; return; }
  tipEl.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; tipEl.style.top = (r.top - h - 8 > 8 ? r.top - h - 8 : Math.min(innerHeight - h - 8, r.bottom + 8)) + 'px'; }
document.addEventListener('click', (e) => { const el = e.target.closest?.('[data-clue]'); if (el) { if (!tipEl.hidden && tipEl.dataset.on === el.dataset.clue) { hideTip(); tipEl.dataset.on = ''; } else { showTip(el); tipEl.dataset.on = el.dataset.clue; } } else if (!e.target.closest?.('#tip')) { tipEl.dataset.on = ''; if (!e.target.closest?.('[data-tip]')) hideTip(); } });
document.addEventListener('mouseover', (e) => { const el = e.target.closest?.('[data-tip]'); if (el) { if (tipEl.dataset.on && el.dataset.clue !== tipEl.dataset.on) tipEl.dataset.on = ''; if (!tipEl.dataset.on) showTip(el); } else softHide(); });
document.addEventListener('focusin', (e) => { const el = e.target.closest?.('[data-tip]'); if (el) showTip(el); });
document.addEventListener('focusout', softHide); addEventListener('scroll', softHide, { passive: true, capture: true });

/* 시작 */
await loadManifest();
const { data: { session } } = await sb.auth.getSession();
me = session?.user || null;
route();
