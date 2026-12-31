/* ULIST: nội dung cố định (vai trò, câu hỏi, cửa hàng) và các hàm nhỏ */
const CRIT = { task: 'Hoàn thành công việc', qual: 'Chất lượng nội dung', help: 'Góp ý và hỗ trợ bạn', meet: 'Tham gia họp' };
const WEIGHT = { task: 40, qual: 30, help: 15, meet: 15 };          // giống bảng settings trên máy chủ, ở đây chỉ để hiển thị
const factor = (pct, n) => 0.5 + 0.5 * (pct / (100 / n));             // quy đổi điểm, theo mockup “Xuất đóng góp”
const FACTOR = '0,5 + 0,5 × (tỉ lệ của bạn ÷ phần chia đều)';
const score = (pct, n, g) => Math.min(10, Math.round(g * factor(pct, n) * 10 + 1e-6) / 10);
const LEVELS = [0, 60, 150, 300, 500, 750, 1050, 1500, 2000, 2600, 3300, 4100, 5000];
const levelOf = xp => { let i = 0; while (i < LEVELS.length && xp >= LEVELS[i]) i++; return { n: i, next: LEVELS[i] ?? xp }; };

const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const day = (n = 0) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
const toD = s => { const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
const dm = s => { const d = String(s).length > 10 ? new Date(s) : toD(s); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1); };
const hm = s => { const d = new Date(s); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const left = s => Math.round((toD(s) - toD(day())) / 864e5);
const dow = s => ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'][(String(s).length > 10 ? new Date(s) : toD(s)).getDay()];
const when = s => { const n = left(s); return n < 0 ? `Trễ ${-n} ngày` : n === 0 ? 'Hôm nay' : n === 1 ? 'Ngày mai' : n < 7 ? dow(s) : `Còn ${n} ngày`; };
const stamp = s => (iso(new Date(s)) === day() ? '' : dm(s) + ' ') + hm(s);
const sum = a => a.reduce((x, y) => x + (+y || 0), 0);

const ROLE = {
  soatloi: { n: 'Soát lỗi', c: 'green', d: 'Đọc lại bài của nhóm, sửa lỗi chính tả, câu lủng củng và chỗ ghi nguồn sai.', first: 'Soát một mục khoảng hai trang rồi gửi lại nhận xét.' },
  tailieu: { n: 'Tổng hợp tài liệu', c: 'yellow', d: 'Tìm bài đọc, ghi ý chính và xếp lại để cả nhóm cùng dùng.', first: 'Gom năm nguồn vào một bảng, mỗi nguồn hai dòng.' },
  noidung: { n: 'Viết nội dung', c: 'purple', d: 'Viết các mục của bài từ dàn ý và tài liệu nhóm đã có.', first: 'Viết nháp một đoạn mở đầu cho nhóm góp ý.' },
  thietke: { n: 'Thiết kế slide', c: 'blue', d: 'Làm slide, poster, chọn hình và cách trình bày.', first: 'Dựng thử hai trang slide mẫu.' },
  thuyettrinh: { n: 'Thuyết trình', c: 'pink', d: 'Nói phần của nhóm trước ban giám khảo hoặc hội đồng.', first: 'Nói thử một phút cho nhóm nghe.' },
  khaosat: { n: 'Phỏng vấn, khảo sát', c: 'green', d: 'Soạn câu hỏi, đi hỏi và ghi lại câu trả lời.', first: 'Hỏi chuyện hai bạn cùng lớp theo bảng câu hỏi có sẵn.' },
  video: { n: 'Dựng video', c: 'orange', d: 'Quay, cắt ghép và thêm phụ đề cho video của nhóm.', first: 'Cắt một đoạn 30 giây từ video có sẵn.' },
  kehoach: { n: 'Lập kế hoạch', c: 'blue', d: 'Chia việc, đặt hạn và nhắc cả nhóm đi đúng hướng.', first: 'Lập danh sách việc cho một tuần.' }
};
const FREE = { sang: 'Sáng trong tuần', chieu: 'Chiều trong tuần', toi: 'Tối trong tuần', cuoituan: 'Cuối tuần' };
const KIND = { 'Học phần': ['B2', 'blue'], 'Nghiên cứu': ['C3', 'purple'], 'Cuộc thi': ['DN', 'yellow'], 'Ngoại khóa': ['DN', 'orange'] };
const roomOf = p => KIND[p.kind][0];
const KHOA = ['Khoa Ngôn ngữ và Văn hóa Anh', 'Khoa Ngôn ngữ và Văn hóa Trung Quốc', 'Khoa Ngôn ngữ và Văn hóa Nhật Bản', 'Khoa Ngôn ngữ và Văn hóa Hàn Quốc', 'Khoa Ngôn ngữ và Văn hóa Pháp', 'Khoa Ngôn ngữ và Văn hóa Đức', 'Khoa Ngôn ngữ và Văn hóa Nga', 'Khoa Ngôn ngữ và Văn hóa Ả Rập', 'Khoa Ngôn ngữ - Văn hóa Việt Nam và Đông Nam Á', 'Khoa Giáo dục Quốc tế', 'Khoa Tâm lý - Giáo dục Khai phóng'];
const YEAR = ['Năm nhất', 'Năm hai', 'Năm ba', 'Năm tư', 'Khác'];
const LV = [
  ['Không dùng AI', 'Cả nhóm làm hoàn toàn không có AI.'],
  ['AI gợi ý ý tưởng, dàn ý', 'Dùng AI lúc tìm ý, bài nộp do nhóm tự viết.'],
  ['AI hỗ trợ biên tập', 'Nhóm viết, AI giúp sửa câu chữ. Cần nộp kèm bản gốc.'],
  ['AI làm một phần, người đánh giá', 'AI làm vài phần được phép, nhóm nhận xét và chịu trách nhiệm.'],
  ['Được dùng AI toàn bộ', 'Dùng AI ở mọi khâu nếu ban tổ chức cho phép.']
];
const STEPS3 = { tailieu: ['Lập bảng có cột tên nguồn, ý chính, đường dẫn', 'Tìm và điền ba nguồn đầu tiên', 'Điền nốt rồi tô màu nguồn nên đọc trước'], noidung: ['Gạch ra ba ý chính muốn nói', 'Viết nháp mỗi ý một đoạn, chưa cần hay', 'Đọc to một lượt rồi sửa câu khó hiểu'], soatloi: ['Đọc lượt đầu, chỉ đánh dấu lỗi chính tả', 'Đọc lượt hai, đánh dấu câu khó hiểu', 'Kiểm tra tên riêng, số liệu và nguồn'], thietke: ['Chọn một slide làm mẫu', 'Dựng khung cho các slide còn lại', 'Thay chữ dài bằng hình hoặc từ khóa'], kehoach: ['Liệt kê hết việc còn lại', 'Gán người và hạn cho từng việc', 'Gửi cả nhóm xem lại'], khaosat: ['Viết năm câu hỏi chính', 'Hỏi thử một người rồi sửa câu khó hiểu', 'Hỏi những người còn lại và ghi chép'], thuyettrinh: ['Viết ý chính ra ba tấm thẻ', 'Nói thử một lượt và bấm giờ', 'Nói cho một bạn nghe rồi sửa'], video: ['Chọn các đoạn sẽ dùng', 'Ghép bản thô', 'Thêm phụ đề và chỉnh âm thanh'] };
const SHOP = [
  { id: 'scarf', n: 'Khăn quàng ULIS', c: 'Trang phục', s: 'neck', p: 18, bg: 'blue' }, { id: 'cap', n: 'Mũ cử nhân', c: 'Mũ', s: 'head', p: 40, bg: 'yellow' }, { id: 'glass', n: 'Kính tròn', c: 'Phụ kiện', s: 'eyes', p: 24, bg: 'purple' },
  { id: 'phone', n: 'Tai nghe', c: 'Phụ kiện', s: 'head', p: 30, bg: 'pink' }, { id: 'bow', n: 'Nơ cổ', c: 'Trang phục', s: 'neck', p: 16, bg: 'orange' }, { id: 'beanie', n: 'Mũ len mùa đông', c: 'Mũ', s: 'head', p: 22, bg: 'green' },
  { id: 'bag', n: 'Balo du học', c: 'Trang phục', s: 'back', p: 60, lv: 8, bg: 'green' }, { id: 'bgsan', n: 'Phông sân bóng', c: 'Phông nền', s: 'bg', p: 14, bg: 'green' }, { id: 'bgchieu', n: 'Phông chiều tím', c: 'Phông nền', s: 'bg', p: 14, bg: 'purple' }
];
