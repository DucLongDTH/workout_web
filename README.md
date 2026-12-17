# FitPulse — Ứng Dụng Tập Thể Dục Tại Nhà

Ứng dụng web hỗ trợ tập thể dục tại nhà với 4 tính năng cốt lõi:

1. **Quản lý danh sách bài tập**: Lưu trữ tên bài tập, thời gian tập (giây), thời gian nghỉ giữa các set (giây), số set, số rep, nhóm cơ và ghi chú kỹ thuật; hỗ trợ thêm nhanh 10 bài tập mẫu tại nhà.
2. **Quản lý buổi tập & lịch sử hàng ngày**: Đăng ký không giới hạn số buổi tập trong ngày, chọn thứ tự bài tập, cấu hình riêng **thời gian nghỉ chuyển giữa các bài**, lưu mẫu buổi tập (Routine) và xem/lặp lại lịch sử các ngày trước.
3. **Trình tập luyện đếm ngược (Active Workout Player)**: Hiển thị tổng số bài, tổng set/rep và tổng thời gian dự kiến trước khi tập; đếm ngược từng giây chính xác (drift-free), phát **tiếng tíc từng giây** (Web Audio API) kết hợp **giọng đọc tiếng Việt** (`SpeechSynthesis`) đọc tên bài, báo chuyển Tập/Nghỉ và đếm 3-2-1, kèm giữ sáng màn hình (Screen Wake Lock).
4. **Thống kê Tuần / Tháng / Năm**: Biểu đồ cột tương tác (thời gian tập & số buổi), chuỗi ngày tập liên tiếp (Streak), top bài tập và lịch hoạt động tháng.

## Chạy cục bộ

```bash
npm install
npm run dev
```

Chạy kiểm thử đơn vị và kiểm tra build:

```bash
npm run test
npm run build
```

## Kết nối Firebase (Auth + Cloud Firestore)

Ứng dụng chạy sẵn ở chế độ lưu cục bộ (`localStorage`) nếu chưa cấu hình Firebase. Để bật đăng nhập và đồng bộ dữ liệu trên mọi thiết bị qua Firebase:

1. Tạo dự án trên [Firebase Console](https://console.firebase.google.com/), bật **Authentication** (Google / Email-Password) và **Cloud Firestore**.
2. Sao chép tệp `.env.example` thành `.env.local` và điền thông số ứng dụng Web của bạn:
   ```bash
   cp .env.example .env.local
   ```
3. Áp dụng quy tắc bảo mật từ tệp `firestore.rules` vào Firestore Rules trên Firebase Console.
4. Khởi động lại `npm run dev` và đăng nhập ngay trong ứng dụng (có nút đẩy dữ liệu cục bộ đã tạo trước đó lên Firestore).
