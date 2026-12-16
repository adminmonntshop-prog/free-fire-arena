// ตั้ง URL Deployment ของ Google Apps Script เพียงจุดเดียว
// ใช้ URL ที่ลงท้ายด้วย /exec จาก Deployment ปัจจุบัน
window.ARENA_API_URL = "https://script.google.com/macros/s/AKfycbwK5A-ByJDGaHB6LX8b3S2_q0bPOk9pGYZG0O1-JQFBXunblMLIRXJ7IvVEsMPSrJyK/exec";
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
      document.body.innerHTML=`<main class="maintenance"><section><div style="font-size:44px">🛠️</div><h1>เว็บไซต์อยู่ระหว่างการปรับปรุง</h1><p>โปรดกลับมาใช้งานอีกครั้งภายหลัง</p><a href="${location.pathname.includes("/form")?"../admin/":"./admin/"}">เข้าสู่ระบบ ADMIN</a></section></main>`;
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
