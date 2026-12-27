## Tổng quan

lazytodo là trình quản lý công việc nằm ngay trong terminal. Bạn thêm task bằng một câu lệnh, hoặc mở bảng kanban khi muốn nhìn toàn cảnh. Task được lưu trong một file JSONL đọc được bằng mắt thường, và đồng bộ giữa các máy qua git repo của chính bạn.

## Cách hoạt động

CLI và bảng kanban dùng chung một file, nên task thêm từ script sẽ hiện lên bảng đang mở sau khoảng một giây.

- **CLI dễ viết script:** lệnh nào cũng có `--json`, và mỗi task có một ID cố định để script dựa vào.
- **Space và tag:** nhóm task theo mảng như `home` hay `work/api`, rồi gắn thư mục với một space để `--here` tự chọn đúng chỗ.
- **Kanban TUI:** phím tắt kiểu Vim, lọc trực tiếp, backlog, lưu trữ và hoàn tác.
- **Đồng bộ qua git:** thay đổi được gộp theo từng trường. Sửa hạn chót trên máy này, đổi trạng thái trên máy kia, cả hai đều được giữ.
- **Chế độ an toàn cho agent:** đặt `LAZYTODO_AGENT_MODE=1` thì AI agent vẫn quản lý được task, nhưng chương trình sẽ từ chối lệnh xoá vĩnh viễn và đổi cấu hình.

## Cài đặt

Trên macOS hoặc Linux:

```sh
curl -fsSL https://raw.githubusercontent.com/hungtrd/lazytodo/master/install.sh | sh
```

Sau đó chạy `lazytodo ui` để mở bảng.
