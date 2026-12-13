# Hyprland crash (GPU reset) và hiệu năng scene 3D

Ngày điều tra: 2026-12-13. Branch: `feat/inner-pages`.

## 1. Crash của Hyprland lúc 12:07

### Kết luận

Hyprland crash vì **GPU AMD (RX 6600, Navi 23) bị treo rồi bị reset toàn bộ**, không phải vì config Hyprland. Lỗi bắt đầu từ **GPU process của Chrome** (PID 2910), lúc đó đang mở trang này để dev.

Nguyên nhân gốc gần như chắc chắn là **bug của driver (Mesa/radeonsi) hoặc của ANGLE trong Chrome**. Code của trang chỉ là thứ kích hoạt bug đó. Chrome kiểm tra mọi lệnh WebGL trước khi gửi xuống driver, nên code three.js có sai thì cũng chỉ gây "WebGL context lost" trong tab. Còn GPU page fault thì chỉ xảy ra khi driver sinh lệnh hoặc shader sai.

### Diễn biến (giờ +07)

| Thời điểm | Sự kiện                                                                                                                                       |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| 11:48:27  | Chrome (PID 2910) gây loạt GPU page fault: `PERMISSION_FAULTS: 0x3`, client `SQC (data)`, tức shader đọc vào vùng nhớ không được phép         |
| 11:48:29  | Ring `gfx_0.0.0` bị timeout. **Reset riêng ring đó thành công**, session vẫn sống                                                             |
| 12:07:30  | Cũng process Chrome 2910 lại gây page fault                                                                                                   |
| 12:07:32  | Ring `gfx_0.1.0` bị timeout trong lúc chạy lệnh của Hyprland (PID 1239). **Reset ring thất bại**, driver phải reset toàn bộ GPU (MODE1 reset) |
| 12:07:33  | Kernel báo `VRAM is lost due to GPU reset!`                                                                                                   |
| 12:07:33  | Hyprland assert trong `Render::GL::CHyprOpenGLImpl::begin()` rồi tự abort (SIGABRT)                                                           |

Hyprland chỉ là nạn nhân cuối cùng: khi VRAM bị mất, EGL context của nó hỏng (`eglDupNativeFenceFDANDROID ... EGL_BAD_PARAMETER`). Nó không khôi phục được, nên assert ở frame tiếp theo.

### Bằng chứng

- Crash report: `~/.cache/hyprland/hyprlandCrashReport1239.txt`
- Core dump của Hyprland: `coredumpctl info 1239` (lúc 12:07:34)
- Log kernel: `journalctl -k --since "2026-12-13 11:48" --until "2026-12-13 12:08"`. Sau khi reboot, xem bằng `journalctl -k -b -1`.
- File dump trạng thái GPU (`/sys/class/drm/card1/device/devcoredump/data`) **đã bị kernel xoá**, nên không còn biết được shader nào bị lỗi.

### Phiên bản lúc xảy ra lỗi

- Kernel `7.2.5-3-omarchy`, Hyprland `v0.56.2`, Aquamarine `0.15.0`
- `mesa 1:26.2.2-1`, `linux-firmware-amdgpu 20260810-2`
- `google-chrome 155.0.8059.84-1`, `chromium 152.0.7977.82-1`
- Cờ Chrome (`~/.config/chrome-flags.conf`): Wayland ozone, không ép backend ANGLE nào

### Giới hạn của điều tra

- PID 2910 là **GPU process chung của Chrome**, phục vụ mọi tab cùng lúc. Log không cho biết tab nào gửi lệnh lỗi. Việc đang dev trang này lúc đó là manh mối mạnh, nhưng chưa phải bằng chứng.
- Chưa tái hiện được lỗi. Chưa thử tái hiện vì mỗi lần thử có thể làm crash session.

### Nghi phạm trong code (`src/scene/diorama.tsx`)

Đây là những chỗ làm GPU làm việc nặng hoặc khác thường nhất, có khả năng chạm vào bug driver cao nhất. Chưa kiểm chứng chỗ nào.

1. **Đổi theme sáng/tối.**
   - Chế độ sáng có 1 directional light đổ bóng, shadow map 4096×4096.
   - Chế độ tối bỏ shadow và thêm 9 point light (4 đèn treo, đèn màn hình, nến, đèn cây, máy POS).
   - Mỗi lần đổi, mọi shader phải compile lại, và shadow map 64 MB được cấp phát hoặc giải phóng.
2. **Tổ hợp shadow map 4096², `dpr={[1, 2]}`, `antialias` và `preserveDrawingBuffer: true`.**
3. **HMR lúc chạy `waku dev`.** Mỗi lần lưu file, `Canvas` (load qua `lazy`) có thể được mount lại và tạo WebGL context mới.
4. **Render liên tục ở 60fps** (hơi nước, đầu nhân vật lắc, hiệu ứng sway). Điều này làm tăng xác suất gặp bug, chứ không tự gây ra bug.

### Cách xác định chắc chắn

Mỗi lần thử có thể làm crash session, nên hãy lưu hết công việc trước.

1. Mở `chrome://gpu` và ghi lại `GL_RENDERER` và ANGLE backend.
2. Bấm đổi theme liên tục. Nếu GPU treo, ta đã có cách tái hiện lỗi.
3. Nếu không treo, lần lượt thử từng thay đổi sau:
   - Bỏ `shadows`, hoặc giảm `shadow-mapSize` xuống 2048.
   - Bỏ `preserveDrawingBuffer`.
   - Chạy Chrome với `--use-angle=vulkan` hoặc `--use-angle=gl`.
4. Cập nhật `mesa`, `linux-firmware-amdgpu` và `google-chrome`, rồi thử lại.
5. Khi đã tái hiện được, báo bug lên Mesa (https://gitlab.freedesktop.org/mesa/mesa/-/issues) kèm trang tái hiện và log `journalctl -k`.

## 2. Hiệu năng scene 3D

### Số liệu đo (branch `feat/inner-pages`)

Số tam giác được đếm bằng cách chạy `buildCafe()`, `buildCharacter()` và `meshLayer()` trong Node. Kích thước bundle lấy từ `dist/`.

| Hạng mục                               | Giá trị                                                                                                 | Đánh giá                              |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| Số tam giác                            | **~196.000** (quán: solid 185.432, glow 1.184, glass 3.840, clear 2.500; nhân vật: 3.060)               | Nhiều với một scene voxel nhỏ         |
| Số vertex                              | ~371.000, khoảng 15 MB trên GPU                                                                         | Ổn trên máy bàn, nặng trên điện thoại |
| Số voxel                               | 120.892 (quán) + 2.279 (nhân vật)                                                                       |                                       |
| Thời gian dựng mesh (chặn luồng chính) | **~290 ms trên máy bàn này** (dựng grid 84 ms, mesh 208 ms). Ước tính 1–1,5 s trên điện thoại tầm trung | Trang bị giật lúc vừa tải scene       |
| JS của scene (`diorama-*.js`)          | 965 KB, **254 KB gzip**, đã lazy-load                                                                   | Ổn                                    |
| JS ban đầu (`index-*.js`)              | 88 KB gzip                                                                                              | Tốt                                   |

### Chỗ tốn hiệu năng nhất, theo thứ tự

1. **Render liên tục ở 60fps, kể cả khi không ai nhìn thấy.**
   - Trang chủ: `.stage` là `position: fixed; inset: 0`, canvas phủ toàn màn hình và vẫn vẽ khi người dùng cuộn xuống đọc nội dung.
   - Trang con: dải scene đã cuộn khuất mà vẫn render.
   - Đây là nguyên nhân lớn nhất gây hao pin và nóng máy trên điện thoại.
2. **Mỗi frame vẽ scene hai lần.** Ở chế độ sáng, shadow map 4096×4096 được tính lại mỗi frame, tức ~196k tam giác thêm một lượt, dù ánh sáng và căn phòng gần như đứng yên.
3. **Độ phân giải cao.** `dpr` tối đa 2 cộng với MSAA trên canvas toàn màn hình. Điện thoại 1080×2400 tương đương khoảng 2,6 triệu pixel × 4 mẫu mỗi frame.
4. **Mesher chưa gộp mặt.** Mỗi mặt voxel lộ ra là một quad riêng.
5. **`preserveDrawingBuffer: true`** làm tốn thêm băng thông mà không đem lại lợi ích gì cho trang này.

### Đề xuất

**Nên làm (mỗi mục vài dòng code):**

- [ ] **Ngừng render khi canvas không nằm trong màn hình.** Dùng `IntersectionObserver` để chuyển `frameloop` của `<Canvas>` giữa `"always"` và `"never"`. Trang chủ cũng dừng khi đã cuộn qua phần hero.
- [ ] **Chỉ tính shadow khi cần.** Đặt `gl.shadowMap.autoUpdate = false`, rồi gán `gl.shadowMap.needsUpdate = true` khi đổi theme, đổi kích thước hoặc góc nhìn thay đổi. Giảm `shadow-mapSize` xuống 2048.
- [ ] **Giới hạn `dpr={[1, 1.5]}`.**
- [ ] **Bỏ `preserveDrawingBuffer`.**
- [ ] **Tôn trọng `prefers-reduced-motion`**: vẽ một frame rồi dừng.

**Có thể làm sau:**

- [ ] Chuyển việc dựng mesh vào Web Worker, hoặc dựng sẵn lúc build rồi tải dưới dạng file nhị phân, để không chặn luồng chính.
- [ ] Greedy meshing để gộp các mặt phẳng. Vì màu và AO của từng voxel hơi khác nhau, cần đo lại mức giảm thực tế.
- [ ] Trên điện thoại yếu (ví dụ `navigator.hardwareConcurrency <= 4` hoặc `deviceMemory <= 4`), thay scene bằng ảnh tĩnh.

Các mục "nên làm" cũng giảm tải cho GPU, nên có thể làm bug driver ở mục 1 ít xuất hiện hơn. Chúng không sửa được bug đó.
