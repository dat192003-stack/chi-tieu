/**
 * Backend miễn phí cho PWA chi tiêu: Google Apps Script gắn với Google Sheets.
 * Cách dùng: Google Sheets -> Tiện ích mở rộng -> Apps Script -> dán toàn bộ file này -> Triển khai.
 * Xem HUONG_DAN.md để biết các bước đầy đủ.
 */

const CONFIG = {
  TOKEN: 'THAY-BANG-CHUOI-NGAU-NHIEN-DAI-40-KY-TU',   // bí mật: chỉ bạn biết; nhập cùng giá trị vào app
  SHEET_LOG: 'Nhật ký',
  SHEET_CFG: 'Cấu hình',
  GOAL_VND: 10100000000,                                 // mục tiêu thực tế (giá trị hiện tại)
  DEFAULT_FX: 1230                                       // VND cho 1 CZK, ô B1 của sheet Cấu hình sẽ ghi đè
};

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    if (body.token !== CONFIG.TOKEN) return json({ ok: false, error: 'unauthorized' });
    if (body.action === 'add') return json(addRow(body.item));
    if (body.action === 'setFund') return json(setFund(body.fundVND));
    return json({ ok: false, error: 'unknown action' });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function doGet(e) {
  if ((e.parameter.token || '') !== CONFIG.TOKEN) return json({ ok: false, error: 'unauthorized' });
  if (e.parameter.action === 'summary') return json(summary());
  return json({ ok: false, error: 'unknown action' });
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function sheetLog() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(CONFIG.SHEET_LOG);
  if (!sh) {
    sh = ss.insertSheet(CONFIG.SHEET_LOG);
    sh.appendRow(['Ngày', 'Loại', 'Danh mục', 'Mô tả', 'Số tiền gốc', 'Tiền tệ', 'Số tiền CZK', 'Ghi chú']);
  }
  return sh;
}

function sheetCfg() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(CONFIG.SHEET_CFG);
  if (!sh) {
    sh = ss.insertSheet(CONFIG.SHEET_CFG);
    sh.getRange('A1:B3').setValues([
      ['Tỷ giá VND/CZK', CONFIG.DEFAULT_FX],
      ['Quỹ Fmarket (VND), nhập tay', 0],
      ['Ghi chú', 'Sửa B1 khi đổi tỷ giá, B2 khi xem số quỹ mới']
    ]);
  }
  return sh;
}

function addRow(item) {
  const fx = Number(sheetCfg().getRange('B1').getValue()) || CONFIG.DEFAULT_FX;
  const amount = Number(item.amount);
  if (!isFinite(amount) || amount <= 0) return { ok: false, error: 'số tiền không hợp lệ' };
  const czk = item.currency === 'VND' ? amount / fx : amount;
  const date = item.date ? new Date(item.date + 'T00:00:00') : new Date();
  sheetLog().appendRow([
    date, item.type, item.category, item.desc || '', amount, item.currency,
    Math.round(czk * 100) / 100, item.note || ''
  ]);
  return { ok: true, czk: Math.round(czk) };
}

function setFund(value) {
  const v = Number(value);
  if (!isFinite(v) || v < 0) return { ok: false, error: 'giá trị không hợp lệ' };
  sheetCfg().getRange('B2').setValue(v);
  return { ok: true };
}

function summary() {
  const cfg = sheetCfg();
  const fx = Number(cfg.getRange('B1').getValue()) || CONFIG.DEFAULT_FX;
  const fundVND = Number(cfg.getRange('B2').getValue()) || 0;
  const now = new Date();
  const y = now.getFullYear(), m = now.getMonth();
  const rows = sheetLog().getDataRange().getValues().slice(1);
  const byCategory = {};
  let spent = 0, invested = 0, income = 0, lent = 0;
  rows.forEach(function (r) {
    const d = new Date(r[0]);
    if (isNaN(d) || d.getFullYear() !== y || d.getMonth() !== m) return;
    const czk = Number(r[6]) || 0;
    if (r[1] === 'Thu') income += czk;
    else if (r[1] === 'Đầu tư') invested += czk;
    else if (r[1] === 'Cho vay') lent += czk;
    else {
      spent += czk;
      byCategory[r[2]] = (byCategory[r[2]] || 0) + czk;
    }
  });
  return {
    ok: true,
    fx: fx,
    fundVND: fundVND,
    goalVND: CONFIG.GOAL_VND,
    month: {
      income: Math.round(income),
      spent: Math.round(spent),
      invested: Math.round(invested),
      lent: Math.round(lent),
      byCategory: byCategory
    }
  };
}
