// ตั้ง URL Deployment ของ Google Apps Script เพียงจุดเดียว
// ใช้ URL ที่ลงท้ายด้วย /exec จาก Deployment ปัจจุบัน
window.ARENA_API_URL = "https://script.google.com/macros/s/AKfycbxp1i3aMfJn9k92Gp3dTj6nRHQXhb81cTyZYQO7fOSDLaMO_pLOyPHS65pG1sdwr4dS/exec";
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
      const path=location.pathname;
      const match=path.match(/^(.*?)(?:admin(?:\/dashboard)?|form|results|checkin)(?:\/|$)/);
      const root=match?(match[1]||"/"):path.replace(/index\.html$/,"").replace(/\/?$/,"/");
      const adminUrl=root+"admin/";
      document.body.innerHTML=`<main class="maintenance"><section><div style="font-size:44px">🛠️</div><h1>เว็บไซต์อยู่ระหว่างการปรับปรุง</h1><p>โปรดกลับมาใช้งานอีกครั้งภายหลัง</p><a href="${adminUrl}">เข้าสู่ระบบ ADMIN</a></section></main>`;
      return true;
    }
  } catch(e) { console.warn(e); }
  return false;
}


// ใช้ภาษาไทยทั้งเว็บไซต์ ไม่มีปุ่มเปลี่ยนภาษา
const LANG={th:{
home:'หน้าแรก',admin:'🛡️ ADMIN',register:'สมัครทีม',registerTitle:'สมัครทีมแข่งขัน',
fee:'ค่าสมัครทีมละ 10 บาท · ทีมละ 2 คน · รับสูงสุด 8 ทีม',
teamName:'ชื่อทีม',player1:'ชื่อผู้เล่น 1',uid1:'UID ผู้เล่น 1',player2:'ชื่อผู้เล่น 2',uid2:'UID ผู้เล่น 2',
submit:'ส่งใบสมัคร',submitting:'กำลังส่งข้อมูล...',payment:'การชำระเงิน',
paymentInfo:'ค่าสมัครทีมละ 10 บาท สแกน QR Code ด้านล่าง แล้วติดต่อ ADMIN เพื่อยืนยันการชำระเงิน',
paymentNote:'ทีมของคุณจะแสดงในรายชื่อทีมที่ได้รับอนุมัติ หลัง ADMIN ยืนยันการชำระเงิน',
results:'ตารางคะแนน',resultsTitle:'ตารางคะแนนการแข่งขัน',
resultsInfo:'อันดับทีม คะแนน และเพชรรางวัล · อัปเดตอัตโนมัติทุก 5 วินาที',
place:'อันดับ',team:'ชื่อทีม',points:'คะแนน',diamonds:'เพชรรางวัล',
noResults:'ยังไม่มีผลการแข่งขัน',loading:'กำลังโหลดข้อมูล...',capacity:'ทีมที่ได้รับอนุมัติ',
joinTitle:'ร่วมการแข่งขัน',joinInfo:'สมัครทีมเพื่อเข้าร่วมการแข่งขัน',viewScores:'ดูตารางคะแนน',
tagline:'สนามแข่งขันสำหรับผู้เล่น Free Fire',community:'ชุมชน MONNT',
maintenanceTitle:'เว็บไซต์อยู่ระหว่างการปรับปรุง',maintenanceInfo:'โปรดกลับมาใช้งานอีกครั้งภายหลัง',
loginTitle:'เข้าสู่ระบบ ADMIN',loginInfo:'หน้านี้สำหรับผู้ดูแลการแข่งขันเท่านั้น',
password:'รหัสผ่าน ADMIN',login:'เข้าสู่ระบบ',logout:'ออกจากระบบ',
siteStatus:'สถานะเว็บไซต์',maintenanceToggle:'เปิดโหมดปิดปรับปรุงเว็บไซต์',
sharedStatus:'สถานะนี้ใช้ร่วมกันทุกอุปกรณ์',manageTeams:'จัดการทีม',
saveScores:'บันทึกคะแนนการแข่งขัน',saveResults:'บันทึกผลการแข่งขัน',
approve:'อนุมัติ',reject:'ไม่อนุมัติ',delete:'ลบทีม',status:'สถานะ',uid:'UID',
noTeams:'ยังไม่มีรายการสมัคร',noApproved:'ยังไม่มีทีมที่ได้รับอนุมัติ',
confirmAction:'ยืนยันดำเนินการกับทีมนี้?',deletePrompt:'พิมพ์ "ลบทีม" เพื่อยืนยัน',
confirmSave:'ยืนยันบันทึกคะแนนของ',teams:'ทีม',
notAffiliated:'เว็บไซต์นี้ไม่มีความเกี่ยวข้องหรือได้รับการรับรองจาก Garena',
footer:'FREE FIRE ARENA Community Tournament',submitSuccess:'ส่งใบสมัครแล้ว',
loginFailed:'เข้าสู่ระบบไม่สำเร็จ',maintenanceText:'เว็บไซต์ปิดปรับปรุงชั่วคราว',
feeShort:'ค่าสมัครทีมละ 10 บาท | ทีมละ 2 คน',
resultsInfoShort:'ดูอันดับ คะแนน และเพชรรางวัล'
}};
function tr(key){return LANG.th[key]||key;}
function getLang(){return 'th';}
document.addEventListener('DOMContentLoaded',()=>{
 document.documentElement.lang='th';
 document.querySelectorAll('[data-i18n]').forEach(el=>{
  const key=el.dataset.i18n;
  if(LANG.th[key]) el.textContent=LANG.th[key];
 });
 document.querySelectorAll('[data-i18n-placeholder]').forEach(el=>{
  const key=el.dataset.i18nPlaceholder;
  if(LANG.th[key]) el.placeholder=LANG.th[key];
 });
});

// เมนูส่วนกลาง MONNT FREE FIRE ARENA
(function initArenaNavigation(){
  function rootPath(){
    const path=location.pathname;
    const match=path.match(/^(.*?)(?:admin\/dashboard|admin|form|results|checkin)(?:\/|$)/);
    if(match) return match[1] || "/";
    return path.replace(/index\.html$/,"").replace(/\/?$/,"/");
  }
  function mount(){
    if(document.querySelector(".arena-menu-toggle") || !document.querySelector("header")) return;
    const root=rootPath();
    const header=document.querySelector("header");
    const first=header.firstElementChild;
    const brandWrap=document.createElement("div");
    brandWrap.className="arena-header-brand";
    const toggle=document.createElement("button");
    toggle.type="button";
    toggle.className="arena-menu-toggle";
    toggle.setAttribute("aria-label","เปิดเมนูหลัก");
    toggle.setAttribute("aria-expanded","false");
    toggle.innerHTML='<span></span><span></span><span></span>';
    if(first){header.insertBefore(brandWrap,first);brandWrap.append(toggle,first);}
    else header.append(toggle);
    const backdrop=document.createElement("button");
    backdrop.type="button";backdrop.className="arena-menu-backdrop";
    backdrop.setAttribute("aria-label","ปิดเมนู");
    const drawer=document.createElement("aside");
    drawer.className="arena-drawer";
    drawer.setAttribute("aria-label","เมนูหลัก");
    const close=document.createElement("button");
    close.type="button";close.className="arena-menu-close";close.setAttribute("aria-label","ปิดเมนู");close.textContent="×";
    const title=document.createElement("div");title.className="arena-drawer-title";
    title.innerHTML='<strong>MONNT</strong><span>FREE FIRE ARENA</span>';
    const nav=document.createElement("nav");
    const hasAdminSession=!!sessionStorage.getItem("arenaAdminToken");
    const adminHref=hasAdminSession?root+"admin/dashboard/":root+"admin/";
    const items=[
      ["หน้าแรก",root],
      ["สมัครทีม",root+"form/"],
      ["เช็กชื่อเข้าแข่งขัน",root+"checkin/"],
      ["ผลการแข่งขัน",root+"results/"],
      [hasAdminSession?"แผงควบคุม ADMIN":"เข้าสู่ระบบ ADMIN",adminHref]
    ];
    items.forEach(([label,url])=>{
      const a=document.createElement("a");a.href=url;a.textContent=label;
      if(location.pathname===url || (url!==root && location.pathname.startsWith(url))) a.classList.add("current");
      nav.append(a);
    });
    const note=document.createElement("p");note.className="arena-drawer-note";note.textContent="MONNT FREE FIRE ARENA · Community Tournament";
    drawer.append(title,close,nav,note);
    document.body.append(backdrop,drawer);
    function setOpen(open){
      document.body.classList.toggle("arena-menu-open",open);
      toggle.setAttribute("aria-expanded",String(open));
      if(open) close.focus(); else toggle.focus();
    }
    toggle.addEventListener("click",()=>setOpen(true));
    close.addEventListener("click",()=>setOpen(false));
    backdrop.addEventListener("click",()=>setOpen(false));
    nav.addEventListener("click",e=>{if(e.target.closest("a"))setOpen(false)});
    document.addEventListener("keydown",e=>{if(e.key==="Escape")setOpen(false)});
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",mount,{once:true});
  else mount();
})();

