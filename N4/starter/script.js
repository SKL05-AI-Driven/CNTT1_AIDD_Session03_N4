// ===== Mã nền (có sẵn, KHÔNG sửa) =====
// Hai yêu cầu của Nam ở Lesson 02 (minh họa), để chạy thử: node script.js
const draftRequest = `Thêm phần việc sắp đến hạn vào báo cáo tuần, để chiều thứ Sáu
chị Linh nhắc người phụ trách trước khi trễ.
Chỉ tính việc chưa xong, hạn từ thứ Bảy đến hết thứ Hai.
Mỗi dòng ghi tên việc, người phụ trách và ngày hạn.`;
const framedRequest = `Mục tiêu: Thêm phần "Sắp đến hạn" vào báo cáo tuần, để chiều thứ Sáu
chị Linh nhắc người phụ trách trước khi trễ. Chỉ tính việc chưa xong,
hạn từ thứ Bảy 12/12 đến hết thứ Hai 14/12; mỗi dòng: tên việc ·
người phụ trách · ngày hạn.
Bối cảnh: Báo cáo do src/report.js tạo. Chị Linh dán báo cáo vào bảng
tính; bảng tính đọc số sau dấu hai chấm ở các dòng Tổng số việc,
Đã xong, Quá hạn.
Ràng buộc: Chỉ sửa src/report.js. Giữ nguyên bốn dòng đầu (bảng tính
đọc chúng). Không sửa test/report.test.js, không cài thêm gói.
Tiêu chí hoàn thành:
- node src/app.js 2026-12-11: phần "Sắp đến hạn" đúng một dòng
  "- Chuẩn bị demo · Bình · 14/12"; bốn dòng đầu vẫn là "Báo cáo tuần
  đến 11/12/2026", "Tổng số việc: 7", "Đã xong: 1", "Quá hạn: 4".
- npm test: # pass 4, # fail 0.
- git status --short test/: không in gì.`;
// ===== HẾT MÃ NỀN =====

// ===== BÀI LÀM: N4. Soát yêu cầu theo khung bốn phần =====
// reviewRequest(text)
//   Đầu vào: text - đoạn yêu cầu, mỗi phần bắt đầu bằng nhãn ở đầu dòng ("Mục tiêu:", "Bối cảnh:", ...).
//   Đầu ra:  { missing, weak, ready } theo quy tắc trong đề.
function reviewRequest(text) {
  const parts = ['Mục tiêu', 'Bối cảnh', 'Ràng buộc', 'Tiêu chí hoàn thành'];
  const vagueWords = ['linh tinh', 'cẩn thận', 'cho đẹp'];
  const sections = {};
  let active = null;

  const lines = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').split('\n');
  for (const line of lines) {
    const trimmed = line.trimStart();
    let matched = null;
    for (const part of parts) {
      if (trimmed.startsWith(part + ':')) {
        matched = part;
        break;
      }
    }

    if (matched !== null) {
      active = matched;
      if (!sections[active]) {
        sections[active] = [];
      }
      const rest = trimmed.slice(matched.length + 1);
      sections[active].push(rest);
    } else if (active !== null) {
      sections[active].push(line);
    }
  }

  const missing = [];
  const weak = [];

  for (const part of parts) {
    if (!sections[part]) {
      missing.push(part);
      continue;
    }

    const content = sections[part].join('\n').trim();
    if (content === '') {
      missing.push(part);
      continue;
    }

    if (part === 'Mục tiêu') {
      if (!/(^|[^\p{L}])để($|[^\p{L}])/iu.test(content)) {
        weak.push(part);
      }
    } else if (part === 'Ràng buộc') {
      const hasFile = /[\p{L}\p{N}_-]+\.(js|json)(?![\p{L}\p{N}_])/iu.test(content);
      const lower = content.toLowerCase();
      const hasVague = vagueWords.some(w => lower.includes(w));
      if (!hasFile || hasVague) {
        weak.push(part);
      }
    } else if (part === 'Tiêu chí hoàn thành') {
      if (!/(^|[^\p{L}\p{N}_])(node|npm|git) /u.test(content)) {
        weak.push(part);
      }
    }
  }

  return {
    missing,
    weak,
    ready: missing.length === 0 && weak.length === 0,
  };
}

module.exports = { draftRequest, framedRequest, reviewRequest };

if (require.main === module) {
  console.log(reviewRequest(draftRequest));
  console.log(reviewRequest(framedRequest));
}
