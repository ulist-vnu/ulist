/* ULIST: nối trang web với máy chủ. Hai giá trị này được phép để công khai,
   vì quyền đọc và ghi do các quy tắc trong supabase/schema.sql quyết định. */
window.ULIST = {
  url: 'https://ultfdiznxdyqwbrichci.supabase.co',            // Supabase > Project Settings > API > Project URL
  key: 'sb_publishable_7uIC-Y0CFS1SRTVLkxqaEg_1-RGgTvQ',            // Supabase > Project Settings > API > khóa anon hoặc publishable (không phải service_role)
  google: true,       // nút “Đăng nhập bằng tài khoản VNU” qua Google
  password: false,    // đăng nhập bằng email và mật khẩu, chỉ bật nếu Supabase đã gửi được email xác nhận
  domain: 'vnu.edu.vn'
};
