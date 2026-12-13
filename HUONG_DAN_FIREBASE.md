# ThiNhanh – thiết lập Đăng nhập Google và đồng bộ điểm

Phần mã đăng nhập và đồng bộ đã được chuẩn bị trong website. Để bật thật, cần tạo một Firebase project của bạn và điền cấu hình web app vào `firebase-config.js`.

## 1. Tạo Firebase project

1. Mở https://console.firebase.google.com/
2. Chọn **Create a project** (hoặc **Add project**) và đặt tên, ví dụ `thinnhanh`.
3. Analytics có thể để tắt vì ThiNhanh không cần tính năng này.
4. Sau khi tạo xong, chọn biểu tượng **Web (</>)** để đăng ký ứng dụng web.
5. Đặt tên ứng dụng, ví dụ `ThiNhanh Web`. Không cần cài Hosting vì website đang chạy trên GitHub Pages.
6. Firebase sẽ hiện một object `firebaseConfig`. Chỉ cần các giá trị `apiKey`, `authDomain`, `projectId`, `appId`.

## 2. Bật đăng nhập bằng Google

1. Trong Firebase Console, mở **Authentication**.
2. Chọn **Get started** nếu được yêu cầu.
3. Vào **Sign-in method** (hoặc **Sign-in providers**).
4. Chọn **Google**, bật **Enable**, chọn email hỗ trợ nếu Firebase yêu cầu, rồi **Save**.
5. Trong phần **Settings → Authorized domains**, thêm:
   `ln1419255-dev.github.io`
   (Nếu đã có sẵn thì không cần thêm lần nữa.)

## 3. Tạo Firestore để lưu lịch sử thi

1. Mở **Firestore Database** → **Create database**.
2. Chọn **Production mode**.
3. Chọn vị trí cơ sở dữ liệu gần Việt Nam, ví dụ Singapore nếu có lựa chọn `asia-southeast1`. Vị trí này không đổi được sau khi tạo.
4. Tạo database xong, mở tab **Rules**.
5. Thay nội dung Rules bằng nội dung trong file `firestore.rules` của repo, nhấn **Publish**.

Rules này giới hạn đường dẫn `users/{uid}/examHistory`: người dùng chỉ đọc/ghi dữ liệu thuộc UID của chính mình. Không bật quyền đọc/ghi công khai.

## 4. Gửi cấu hình Web app để mình hoàn tất

Trong Firebase Console → Project settings (biểu tượng bánh răng) → General → Your apps → chọn ứng dụng Web → SDK setup and configuration → Config.

Gửi lại đúng 4 giá trị này:

- `apiKey`
- `authDomain`
- `projectId`
- `appId`

Đây là các mã cấu hình công khai của ứng dụng web. **Không gửi** mật khẩu Google, mã xác minh, OAuth client secret, tệp service-account JSON hay private key.

Mình sẽ điền cấu hình vào `firebase-config.js`, kiểm tra các trang và bật nút đăng nhập.

## 5. Cách sử dụng sau khi bật

1. Mở ThiNhanh và bấm **Đăng nhập Google**.
2. Chọn tài khoản Google của bạn.
3. ThiNhanh sẽ nhập các lịch sử đã lưu trên trình duyệt này lên tài khoản và tải về các kết quả đã lưu trước đó.
4. Khi nộp đề, lịch sử sẽ tự đồng bộ lên Firestore. Sang máy khác, đăng nhập cùng tài khoản Google để khôi phục kết quả.

Dữ liệu được lưu theo từng tài khoản Google; người dùng khác không thể đọc lịch sử của bạn bằng Rules ở trên. Lịch sử cũ sẽ được tải lên từ trình duyệt có lưu chúng; nếu một lịch sử chỉ còn ở một thiết bị, hãy đăng nhập trên thiết bị đó ít nhất một lần để sao lưu.
