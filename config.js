// ตั้ง URL Deployment ของ Google Apps Script เพียงจุดเดียว
// ใช้ URL ที่ลงท้ายด้วย /exec จาก Deployment ปัจจุบัน
window.ARENA_API_URL = "https://script.google.com/macros/s/AKfycbzP47FqPMiXfnOMjvI4q_euLV-FArMK_Xe_j2z1PZHV0LTSFZm3eJLwJNgcPptQOfRe/exec";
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
      document.body.innerHTML=`<main class="maintenance"><section><div style="font-size:44px">🛠️</div><h1>เว็บไซต์อยู่ระหว่างการพัฒนา</h1><p>โปรดกลับมาใช้งานอีกครั้งภายหลัง</p><a href="${location.pathname.includes("/form")?"../admin/":"./admin/"}">เข้าสู่ระบบ ADMIN</a></section></main>`;
      return true;
    }
  } catch(e) { console.warn(e); }
  return false;
}
