/**
 * MONNT FREE FIRE ARENA — Round check-in extension
 *
 * Add this file to the existing bound Google Apps Script project as Checkin.gs.
 * Then add the five action names listed in CHECKIN-INSTALL.md to the existing
 * doPost allowlist. This file intentionally does not modify or delete legacy data.
 */

const ARENA_CHECKIN_SETTINGS_SHEET = "ArenaRoundCheckinSettings";
const ARENA_CHECKIN_RECORDS_SHEET = "ArenaRoundCheckins";

function arenaCheckinSpreadsheet_() {
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;

  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty("DB_ID") ||
    props.getProperty("ARENA_DB_ID") ||
    props.getProperty("SPREADSHEET_ID") ||
    (typeof CONFIG !== "undefined" && (CONFIG.DB_ID || CONFIG.SPREADSHEET_ID)) ||
    "";
  if (!id) throw new Error("ไม่พบรหัส Google Sheets ฐานข้อมูล กรุณาตรวจสอบ Script Properties");
  return SpreadsheetApp.openById(id);
}

function arenaCheckinEnsureSheet_(name, headers) {
  const ss = arenaCheckinSpreadsheet_();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    try {
      sheet = ss.insertSheet(name);
    } catch (error) {
      sheet = ss.getSheetByName(name);
      if (!sheet) throw error;
    }
    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.setFrozenRows(1);
    }
  } else if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function arenaCheckinSettingsSheet_() {
  return arenaCheckinEnsureSheet_(ARENA_CHECKIN_SETTINGS_SHEET,
    ["roundId", "enabled", "openedAt", "closedAt", "updatedAt", "updatedBy"]);
}

function arenaCheckinRecordsSheet_() {
  return arenaCheckinEnsureSheet_(ARENA_CHECKIN_RECORDS_SHEET,
    ["checkinId", "roundId", "teamId", "playerSlot", "playerName", "uid", "checkedInAt", "status"]);
}

function arenaCheckinRows_(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  return sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getValues();
}

function arenaCheckinHeaderMap_(sheet) {
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const map = {};
  headers.forEach((value, index) => map[String(value).trim()] = index);
  return map;
}

function arenaCheckinRoundExists_(roundId) {
  const sheet = arenaCheckinSpreadsheet_().getSheetByName("ArenaRounds");
  if (!sheet || sheet.getLastRow() < 2) return false;
  const map = arenaCheckinHeaderMap_(sheet);
  return arenaCheckinRows_(sheet).some(row => String(row[map.roundId]) === String(roundId));
}

function arenaCheckinSetting_(roundId) {
  const sheet = arenaCheckinSettingsSheet_();
  const map = arenaCheckinHeaderMap_(sheet);
  const rows = arenaCheckinRows_(sheet);
  const index = rows.findIndex(row => String(row[map.roundId]) === String(roundId));
  if (index < 0) return { sheet, map, rowIndex: -1, enabled: false };
  return {
    sheet, map, rowIndex: index + 2,
    enabled: rows[index][map.enabled] === true || String(rows[index][map.enabled]).toUpperCase() === "TRUE",
    row: rows[index]
  };
}

function arenaCheckinApprovedTeam_(roundId, teamId) {
  const ss = arenaCheckinSpreadsheet_();
  const sheet = ss.getSheetByName("ArenaRoundTeams");
  if (!sheet || sheet.getLastRow() < 2) return null;
  const map = arenaCheckinHeaderMap_(sheet);
  const rows = arenaCheckinRows_(sheet);
  const row = rows.find(item =>
    String(item[map.roundId]) === String(roundId) &&
    String(item[map.teamId]) === String(teamId) &&
    String(item[map.status]).toUpperCase() === "APPROVED"
  );
  if (!row) return null;
  return {
    teamId: String(row[map.teamId]),
    roundId: String(row[map.roundId]),
    teamName: String(row[map.teamName] || ""),
    player1: String(row[map.player1] || ""),
    uid1: String(row[map.uid1] || ""),
    player2: String(row[map.player2] || ""),
    uid2: String(row[map.uid2] || "")
  };
}

function arenaCheckinPlayer_(team, playerSlot) {
  const slot = Number(playerSlot);
  if (slot !== 1 && slot !== 2) throw new Error("กรุณาเลือกผู้เล่นให้ถูกต้อง");
  const playerName = slot === 1 ? team.player1 : team.player2;
  const uid = slot === 1 ? team.uid1 : team.uid2;
  if (!playerName || !uid) throw new Error("ไม่พบข้อมูลชื่อหรือ UID ของผู้เล่น");
  return { playerSlot: slot, playerName, uid };
}

function arenaCheckinFormatDate_(value) {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (isNaN(date.getTime())) return String(value);
  return Utilities.formatDate(date, Session.getScriptTimeZone(), "dd/MM/yyyy HH:mm:ss");
}

function getRoundCheckinOptions(roundId) {
  if (typeof ensureArenaV2_ === "function") ensureArenaV2_();
  const id = String(roundId || "").trim();
  if (!id || !arenaCheckinRoundExists_(id)) throw new Error("ไม่พบรอบการแข่งขันที่เลือก");
  const setting = arenaCheckinSetting_(id);
  if (!setting.enabled) return { roundId: id, enabled: false, teams: [] };

  const ss = arenaCheckinSpreadsheet_();
  const sheet = ss.getSheetByName("ArenaRoundTeams");
  if (!sheet || sheet.getLastRow() < 2) return { roundId: id, enabled: true, teams: [] };
  const map = arenaCheckinHeaderMap_(sheet);
  const teams = arenaCheckinRows_(sheet)
    .filter(row => String(row[map.roundId]) === id && String(row[map.status]).toUpperCase() === "APPROVED")
    .map(row => ({
      teamId: String(row[map.teamId]),
      teamName: String(row[map.teamName] || ""),
      players: [
        { slot: 1, name: String(row[map.player1] || "") },
        { slot: 2, name: String(row[map.player2] || "") }
      ].filter(player => player.name)
    }));
  return { roundId: id, enabled: true, teams };
}

function getCheckinPreview(roundId, teamId, playerSlot) {
  if (typeof ensureArenaV2_ === "function") ensureArenaV2_();
  const id = String(roundId || "").trim();
  if (!id || !arenaCheckinRoundExists_(id)) throw new Error("ไม่พบรอบการแข่งขันที่เลือก");
  if (!arenaCheckinSetting_(id).enabled) throw new Error("รอบนี้ยังไม่เปิดเช็กชื่อ");
  const team = arenaCheckinApprovedTeam_(id, teamId);
  if (!team) throw new Error("ไม่พบทีมที่ได้รับอนุมัติในรอบนี้");
  const player = arenaCheckinPlayer_(team, playerSlot);
  const sheet = arenaCheckinRecordsSheet_();
  const map = arenaCheckinHeaderMap_(sheet);
  const exists = arenaCheckinRows_(sheet).some(row =>
    String(row[map.roundId]) === id &&
    (String(row[map.uid]) === player.uid ||
     (String(row[map.teamId]) === team.teamId && Number(row[map.playerSlot]) === player.playerSlot)) &&
    String(row[map.status]).toUpperCase() === "CHECKED_IN"
  );
  if (exists) throw new Error("ผู้เล่นคนนี้เช็กชื่อในรอบนี้แล้ว");
  return { roundId: id, teamId: team.teamId, teamName: team.teamName, playerSlot: player.playerSlot, playerName: player.playerName, uid: player.uid };
}

function submitPlayerCheckin(roundId, teamId, playerSlot) {
  const id = String(roundId || "").trim();
  if (!id) throw new Error("ไม่พบรอบการแข่งขันที่เลือก");
  if (typeof ensureArenaV2_ === "function") ensureArenaV2_();

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    if (!arenaCheckinRoundExists_(id)) throw new Error("ไม่พบรอบการแข่งขันที่เลือก");
    if (!arenaCheckinSetting_(id).enabled) throw new Error("รอบนี้ปิดเช็กชื่อแล้ว");
    const team = arenaCheckinApprovedTeam_(id, teamId);
    if (!team) throw new Error("ทีมนี้ไม่ได้รับอนุมัติในรอบที่เลือก");
    const player = arenaCheckinPlayer_(team, playerSlot);
    const sheet = arenaCheckinRecordsSheet_();
    const map = arenaCheckinHeaderMap_(sheet);
    const duplicate = arenaCheckinRows_(sheet).some(row =>
      String(row[map.roundId]) === id &&
      (String(row[map.uid]) === player.uid ||
       (String(row[map.teamId]) === team.teamId && Number(row[map.playerSlot]) === player.playerSlot)) &&
      String(row[map.status]).toUpperCase() === "CHECKED_IN"
    );
    if (duplicate) throw new Error("ผู้เล่นคนนี้เช็กชื่อในรอบนี้แล้ว");
    const now = new Date();
    sheet.appendRow([Utilities.getUuid(), id, team.teamId, player.playerSlot, player.playerName, player.uid, now, "CHECKED_IN"]);
    return { success: true, message: "เช็กชื่อเรียบร้อยแล้ว", checkedInAt: arenaCheckinFormatDate_(now) };
  } finally {
    lock.releaseLock();
  }
}

function adminSetCheckinStatus(token, roundId, enabled) {
  const id = String(roundId || "").trim();
  // adminGetRoundData validates the ADMIN session and confirms access to this round.
  adminGetRoundData(token, id);
  if (typeof ensureArenaV2_ === "function") ensureArenaV2_();

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sheet = arenaCheckinSettingsSheet_();
    const map = arenaCheckinHeaderMap_(sheet);
    const rows = arenaCheckinRows_(sheet);
    const index = rows.findIndex(row => String(row[map.roundId]) === id);
    const now = new Date();
    const isEnabled = enabled === true || String(enabled).toLowerCase() === "true";
    const old = index >= 0 ? rows[index] : [];
    const openedAt = isEnabled ? now : (old[map.openedAt] || "");
    const closedAt = isEnabled ? "" : now;
    const values = [id, isEnabled, openedAt, closedAt, now, "ADMIN"];
    if (index >= 0) sheet.getRange(index + 2, 1, 1, values.length).setValues([values]);
    else sheet.appendRow(values);

    const audit = arenaCheckinSpreadsheet_().getSheetByName("ArenaAuditLog");
    if (audit) audit.appendRow([now, "ADMIN", isEnabled ? "CHECKIN_OPEN" : "CHECKIN_CLOSE", id, isEnabled ? "เปิดเช็กชื่อ" : "ปิดเช็กชื่อ"]);
    return { success: true, enabled: isEnabled, message: isEnabled ? "เปิดเช็กชื่อเรียบร้อยแล้ว" : "ปิดเช็กชื่อเรียบร้อยแล้ว" };
  } finally {
    lock.releaseLock();
  }
}

function adminGetRoundCheckins(token, roundId) {
  const id = String(roundId || "").trim();
  const roundData = adminGetRoundData(token, id);
  if (typeof ensureArenaV2_ === "function") ensureArenaV2_();
  const setting = arenaCheckinSetting_(id);
  const sheet = arenaCheckinRecordsSheet_();
  const map = arenaCheckinHeaderMap_(sheet);
  const records = arenaCheckinRows_(sheet).filter(row =>
    String(row[map.roundId]) === id && String(row[map.status]).toUpperCase() === "CHECKED_IN"
  );
  const byPlayer = {};
  records.forEach(row => {
    byPlayer[String(row[map.teamId]) + ":" + String(row[map.playerSlot])] = {
      checkedIn: true,
      checkedInAt: arenaCheckinFormatDate_(row[map.checkedInAt])
    };
  });

  const teams = (roundData.teams || []).filter(team => String(team.status).toUpperCase() === "APPROVED");
  const roster = [];
  teams.forEach(team => {
    [
      { slot: 1, name: team.player1, uid: team.uid1 },
      { slot: 2, name: team.player2, uid: team.uid2 }
    ].forEach(player => {
      const found = byPlayer[String(team.teamId) + ":" + player.slot] || { checkedIn: false, checkedInAt: "" };
      roster.push({
        teamId: team.teamId, teamName: team.teamName,
        playerSlot: player.slot, playerName: player.name, uid: player.uid,
        checkedIn: found.checkedIn, checkedInAt: found.checkedInAt
      });
    });
  });
  const checkedInCount = roster.filter(player => player.checkedIn).length;
  return {
    roundId: id, enabled: setting.enabled, roster,
    checkedInCount, totalCount: roster.length
  };
}
