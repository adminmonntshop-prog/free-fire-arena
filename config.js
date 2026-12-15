// ตั้ง URL Deployment ของ Google Apps Script เพียงจุดเดียว
// ใช้ URL ที่ลงท้ายด้วย /exec จาก Deployment ปัจจุบัน
window.ARENA_API_URL = "https://script.google.com/macros/s/AKfycbwfV4ivkdFk6S9VNGW3vfXhUu_FEBAtmk8YjATXG50u34BDYiYit4skhrNuMaTYKBXg/exec";
async function api(action, ...args) {
  if (!window.ARENA_API_URL || window.ARENA_API_URL.includes("PASTE_CURRENT")) {
    throw new Error("กรุณาตั้งค่า Apps Script API URL ใน config.js ก่อนใช้งาน");
  }
  const response = await fetch(window.ARENA_API_URL, {
    method: "POST",
    headers: {"Content-Type":"text/plain;charset=utf-8"},
    body: JSON.stringify({action, args})
  });
  if (!response.ok) throw new Error("เชื่อมต่อระบบไม่สำเร็จ");
  const result = await response.json();
  if (!result.success) throw new Error(result.message || "เกิดข้อผิดพลาด");
  return result.data;
}
function esc(v) {
  return String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function toast(message, type="info") {
  let host=document.getElementById("toastHost");
  if(!host){host=document.createElement("div");host.id="toastHost";host.className="toast-host";document.body.append(host);}
  const el=document.createElement("div");el.className="toast "+type;el.textContent=message;host.append(el);
  setTimeout(()=>el.remove(),4000);
}
async function maintenanceGate() {
  try {
    const s=await api("getMaintenanceStatus");
    if(s.maintenanceMode && !location.pathname.includes("/admin")) {
      const en=getLang()==="en"; document.body.innerHTML=`<main class="maintenance"><section><div style="font-size:44px">🛠️</div><h1>${en?"Website Under Maintenance":"เว็บไซต์อยู่ระหว่างการพัฒนา"}</h1><p>${en?"Please check back later.":"โปรดกลับมาใช้งานอีกครั้งภายหลัง"}</p><a href="${location.pathname.includes("/form")?"../admin/":"./admin/"}">${en?"ADMIN Login":"เข้าสู่ระบบ ADMIN"}</a></section></main>`;
      return true;
    }
  } catch(e) { console.warn(e); }
  return false;
}


// Shared Thai / English language switch. Preference is saved across pages.
const LANG={
th:{home:'หน้าแรก',admin:'🛡️ ADMIN',register:'สมัครเข้าร่วมการแข่งขัน',registerTitle:'สมัครทีมแข่งขัน',fee:'ค่าสมัครทีมละ 10 บาท · ทีมละ 2 คน · รับสูงสุด 8 ทีม',teamName:'ชื่อทีม',player1:'ชื่อผู้เล่น 1',uid1:'UID ผู้เล่น 1',player2:'ชื่อผู้เล่น 2',uid2:'UID ผู้เล่น 2',submit:'ส่งใบสมัคร',submitting:'กำลังส่ง...',payment:'การชำระเงิน',paymentInfo:'ค่าสมัครทีมละ 10 บาท สแกน QR Code ด้านล่าง แล้วติดต่อ ADMIN เพื่อยืนยันการชำระเงิน',paymentNote:'ทีมของคุณจะแสดงในรายชื่อทีมที่อนุมัติแล้ว หลัง ADMIN ยืนยันการชำระเงิน',results:'ผลการแข่งขัน',resultsTitle:'ตารางคะแนนการแข่งขัน',resultsInfo:'อันดับทีม คะแนน และเพชรรางวัล · อัปเดตอัตโนมัติทุก 5 วินาที',place:'อันดับ',team:'ชื่อทีม',points:'คะแนน',diamonds:'เพชรรางวัล',noResults:'ยังไม่มีผลการแข่งขัน',loading:'กำลังโหลดข้อมูล...',capacity:'ทีมที่ได้รับอนุมัติ',joinTitle:'ร่วมการแข่งขัน',joinInfo:'สมัครทีมของคุณเพื่อเข้าร่วมการแข่งขัน',viewScores:'ดูตารางคะแนน',tagline:'สนามแข่งขันสำหรับผู้เล่น Free Fire',community:'ชุมชน MONNT',maintenanceTitle:'เว็บไซต์อยู่ระหว่างการพัฒนา',maintenanceInfo:'โปรดกลับมาใช้งานอีกครั้งภายหลัง',loginTitle:'เข้าสู่ระบบ ADMIN',loginInfo:'หน้านี้สำหรับผู้ดูแลการแข่งขันเท่านั้น',password:'รหัสผ่าน ADMIN',login:'เข้าสู่ระบบ',logout:'ออกจากระบบ',siteStatus:'สถานะเว็บไซต์',maintenanceToggle:'เปิดโหมดพัฒนา / ปิดปรับปรุง',sharedStatus:'สถานะนี้ใช้ร่วมกันทุกอุปกรณ์',manageTeams:'จัดการทีม',saveScores:'บันทึกคะแนนการแข่งขัน',saveResults:'บันทึกผลการแข่งขัน',approve:'อนุมัติ',reject:'ไม่อนุมัติ',delete:'ลบทีม',status:'สถานะ',uid:'UID',noTeams:'ยังไม่มีรายการสมัคร',noApproved:'ยังไม่มีทีมที่ได้รับอนุมัติ',confirmAction:'ยืนยันดำเนินการกับทีมนี้?',deletePrompt:'พิมพ์ "ลบทีม" เพื่อยืนยัน',confirmSave:'บันทึกคะแนน',teams:'ทีม',notAffiliated:'เว็บไซต์นี้ไม่มีความเกี่ยวข้องหรือได้รับการรับรองจาก Garena',footer:'FREE FIRE ARENA Community Tournament',submitSuccess:'ส่งใบสมัครแล้ว',loginFailed:'เข้าสู่ระบบไม่สำเร็จ',maintenanceText:'เว็บไซต์ปิดปรับปรุงชั่วคราว',feeShort:'ค่าสมัครทีมละ 10 บาท | ทีมละ 2 คน',resultsInfoShort:'ดูอันดับ คะแนน และเพชรรางวัล'},
en:{home:'Home',admin:'🛡️ ADMIN',register:'Register Your Team',registerTitle:'Team Registration',fee:'Entry fee: 10 THB per team · 2 players per team · Maximum 8 teams',teamName:'Team Name',player1:'Player 1 Name',uid1:'Player 1 UID',player2:'Player 2 Name',uid2:'Player 2 UID',submit:'Submit Registration',submitting:'Submitting...',payment:'Payment',paymentInfo:'Entry fee: 10 THB per team. Scan the QR code below, then contact the ADMIN to confirm payment.',paymentNote:'Your team will appear in the approved teams list after the ADMIN confirms payment.',results:'Results',resultsTitle:'Tournament Leaderboard',resultsInfo:'Team rankings, points and diamond prizes · Refreshes every 5 seconds',place:'Place',team:'Team Name',points:'Points',diamonds:'Diamond Prize',noResults:'No results yet.',loading:'Loading...',capacity:'Approved teams',joinTitle:'Join the Tournament',joinInfo:'Register your team to enter the competition',viewScores:'View Leaderboard',tagline:'The competition arena for Free Fire players',community:'MONNT Community',maintenanceTitle:'Website Under Maintenance',maintenanceInfo:'Please check back later.',loginTitle:'ADMIN Login',loginInfo:'This page is for tournament administrators only.',password:'ADMIN Password',login:'Log In',logout:'Log Out',siteStatus:'Website Status',maintenanceToggle:'Enable maintenance mode',sharedStatus:'This setting applies to all visitors.',manageTeams:'Manage Teams',saveScores:'Tournament Scores',saveResults:'Save Results',approve:'Approve',reject:'Reject',delete:'Delete Team',status:'Status',uid:'UID',noTeams:'No registrations yet.',noApproved:'No approved teams yet.',confirmAction:'Confirm this action for the team?',deletePrompt:'Type "ลบทีม" to confirm',confirmSave:'Save scores for',teams:'teams',notAffiliated:'This website is not affiliated with or endorsed by Garena.',footer:'FREE FIRE ARENA Community Tournament',submitSuccess:'Registration submitted.',loginFailed:'Login failed.',maintenanceText:'Website temporarily under maintenance',feeShort:'Entry fee: 10 THB per team | 2 players per team',resultsInfoShort:'View rankings, points and diamond prizes'}
};
function getLang(){return localStorage.getItem('monntLang')==='en'?'en':'th'}
function tr(key){return (LANG[getLang()]||LANG.th)[key]||key}
function setLang(lang){lang=lang==='en'?'en':'th';localStorage.setItem('monntLang',lang);document.documentElement.lang=lang;document.querySelectorAll('[data-i18n]').forEach(el=>{let k=el.dataset.i18n;if(LANG[lang][k])el.textContent=LANG[lang][k]});document.querySelectorAll('[data-i18n-placeholder]').forEach(el=>{let k=el.dataset.i18nPlaceholder;if(LANG[lang][k])el.placeholder=LANG[lang][k]});document.querySelectorAll('.lang-switch button').forEach(b=>b.classList.toggle('active',b.dataset.lang===lang));document.dispatchEvent(new CustomEvent('monnt-language-change',{detail:{lang}}))}
function initLanguage(){const h=document.querySelector('header');if(h&&!h.querySelector('.lang-switch')){const w=document.createElement('div');w.className='lang-switch';w.innerHTML='<button type="button" data-lang="th">TH</button><button type="button" data-lang="en">EN</button>';w.addEventListener('click',e=>{const b=e.target.closest('button[data-lang]');if(b)setLang(b.dataset.lang)});h.append(w)}setLang(getLang())}
document.addEventListener('DOMContentLoaded',initLanguage);
