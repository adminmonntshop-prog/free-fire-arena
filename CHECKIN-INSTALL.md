# ติดตั้งระบบเช็กชื่อ MONNT FREE FIRE ARENA

ไฟล์ `Checkin.gs` เป็นส่วนขยายสำหรับโปรเจกต์ Google Apps Script เดิมของเว็บไซต์ ไม่ใช่โปรเจกต์ใหม่

## 1. เพิ่มไฟล์ Checkin.gs

1. เปิดโปรเจกต์ Google Apps Script ที่ใช้กับ URL `/exec` เดิม
2. กดปุ่มเพิ่มไฟล์ แล้วเลือก **สคริปต์**
3. ตั้งชื่อไฟล์ `Checkin`
4. คัดลอกเนื้อหาจากไฟล์ `Checkin.gs` ใน repository นี้ไปวาง แล้วบันทึก

อย่าสร้าง Spreadsheet ใหม่ และอย่าเรียก `setupArena()`

## 2. เพิ่ม action ใน doPost allowlist

ใน `Code.gs` ค้นหาชุดรายการ action ที่อนุญาตให้เรียกจาก `doPost` แล้วเพิ่มชื่อทั้ง 5 รายการนี้เข้าไปใน array เดิม:

```javascript
"getRoundCheckinOptions",
"getCheckinPreview",
"submitPlayerCheckin",
"adminSetCheckinStatus",
"adminGetRoundCheckins"
```

ห้ามสร้าง allowlist ใหม่แทนของเดิม ให้เพิ่มชื่อเข้าไปในรายการเดิมเท่านั้น เพื่อให้ action เก่ายังทำงานตามปกติ

## 3. บันทึกและ Deploy

1. กด Save ใน Apps Script
2. เลือก **Deploy → Manage deployments**
3. กดแก้ไข deployment ของ Web App เดิม
4. เลือก **New version** แล้ว Deploy
5. ใช้ URL เดิมที่ลงท้ายด้วย `/exec` ต่อไป ไม่ต้องเปลี่ยน `config.js`

## 4. ชีตที่จะเพิ่ม

ระบบจะสร้างเฉพาะชีตใหม่ 2 ชีตใน Spreadsheet เดิมเมื่อมีการเรียกใช้งานครั้งแรก:

- `ArenaRoundCheckinSettings` — สถานะเปิด/ปิดเช็กชื่อแยกตามรอบ
- `ArenaRoundCheckins` — รายการผู้เล่นที่เช็กชื่อและเวลาที่บันทึก

ระบบไม่ลบหรือแก้ไขประวัติการแข่งขันเดิม และไม่ลบข้อมูลจากชีตเดิม

## 5. API ที่เพิ่ม

| Action | การใช้งาน |
|---|---|
| `getRoundCheckinOptions(roundId)` | โหลดทีมที่อนุมัติแล้วและผู้เล่นของรอบนั้น |
| `getCheckinPreview(roundId, teamId, playerSlot)` | ตรวจสอบชื่อและ UID ก่อนยืนยัน |
| `submitPlayerCheckin(roundId, teamId, playerSlot)` | บันทึกเช็กชื่อโดยตรวจซ้ำภายใต้ Script Lock |
| `adminSetCheckinStatus(token, roundId, enabled)` | ADMIN เปิดหรือปิดเช็กชื่อ |
| `adminGetRoundCheckins(token, roundId)` | ADMIN ดูรายชื่อ สถานะ และเวลาที่เช็กชื่อ |

การตรวจสอบสิทธิ์ ADMIN ใช้การตรวจสอบเดิมผ่าน `adminGetRoundData(token, roundId)` และการบันทึกเช็กชื่อจะตรวจสอบสถานะทีมและ UID จากชีตฝั่งเซิร์ฟเวอร์ ไม่เชื่อข้อมูลชื่อหรือ UID ที่ส่งมาจากเบราว์เซอร์

## หมายเหตุแก้ไข ADMIN ที่พบใน Code.gs เดิม

หากในฟังก์ชัน `setAdminPassword(newPassword)` ยังมีบรรทัดนี้:

```javascript
const password = clean_("ค่าลับ");
```

ให้เปลี่ยนเป็น:

```javascript
const password = clean_(newPassword);
```

คงการตรวจสอบความยาวรหัสผ่านเดิมไว้ และอย่าใส่รหัสผ่านจริงลงใน source code หรือ repository
