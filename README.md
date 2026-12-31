# ULIST

Web giúp sinh viên ULIS tìm đồng đội, làm việc nhóm và chia đóng góp có căn cứ.

Web chạy bằng HTML, CSS và JavaScript thuần, không cần cài gì. Tài khoản và dữ liệu nằm trên Supabase. Mỗi lần nhánh `main` có thay đổi, GitHub Pages tự đăng lại sau khoảng một phút.

## Muốn sửa gì thì mở tệp nào

| Muốn sửa | Tệp |
| --- | --- |
| Câu hỏi, đáp án và nguồn của phần Tìm điểm mạnh | `thu.js` (phần `TRY`, `SIT`, `SRC` ở đầu tệp) |
| Danh sách khoa, vai trò, mức dùng AI, đồ trong Cổng Sắt | `data.js` |
| Màu, cỡ chữ, khoảng cách | `style.css` |
| Bản đồ, bồ câu, lối đi | `ui.js` |
| Âm thanh | `sound.js` |
| Đăng nhập, trang chủ, Sân bóng, cửa hàng, cuộc đua | `app.js` |
| Homies, phòng dự án, chốt đóng góp | `room.js` |
| Đọc dữ liệu từ Supabase | `api.js` |
| Bảng và quy tắc quyền | `supabase/schema.sql` |

`supabase/schema.sql` là bản ghi lại cơ sở dữ liệu đang chạy. Sửa tệp này không làm Supabase đổi theo, phải chạy phần thay đổi trong SQL Editor của Supabase.

## Cách sửa cho người chưa quen GitHub

1. Bấm vào tệp cần sửa, bấm biểu tượng cây bút.
2. Sửa xong bấm **Commit changes**, ghi ngắn gọn đã sửa gì và vì sao.
3. Đợi khoảng một phút rồi tải lại trang web.

Lỡ sửa hỏng thì mở mục **History** của tệp để xem lại bản cũ.

## Không được đưa lên đây

Kho này công khai. Đừng đưa lên Google Client Secret, khóa `service_role` hay `sb_secret_...` của Supabase, khóa API của dịch vụ AI, hoặc dữ liệu của người dùng. Khóa `sb_publishable_...` trong `config.js` thì công khai được, vì quyền đọc và ghi do quy tắc trong cơ sở dữ liệu quyết định.
