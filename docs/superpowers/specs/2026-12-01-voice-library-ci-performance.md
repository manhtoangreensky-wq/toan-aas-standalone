# Library02 — hiệu năng bộ đọc kiểm thử lịch sử

Same SPEC `VOICE-NATURAL-LIBRARY-02`, PR #844, Issue #689.
CI `46605672996`, HEAD `a1770476`, bị hủy khi vượt giới hạn tổng35phút.
Presentation đã đạt sau32m03s; critical contracts chưa hoàn tất do hết
thời gian. Chưa có artefact trình duyệt; chưa merge/phát hành Library02.

So baselinePR843 presentation25m51s. Leaf kiểm thử mới quét catalogue
2.8MB lặp lại cả khi reader trước đã đưa về epoch cũ; đo100lần current
1909.1608ms và100lần already-old1634.1661ms. Cần giảm quét lặp,
không tăng giới hạn job hoặc bỏ test.

Cho phép Antigravity sửa duy nhất
`tests/helpers/voice-library-natural-guidance-historical.mjs`, thêm
`tests/voice-library-history-memo.test.mjs`. Chỉ nhớ tối đa hai kết quả
source-string bất biến đã trả thành công trong cùng process, không cache
lỗi; đúng file sở hữu và exactinput. Không disk/network/sharedcache.
Giữ toàn bộ assertions/fixture/pins/BASE/guard: no-signal/foreign/old,
duplicate/missing/mutated/mixed/partial/minimalprefix/EOL/unknownbytes.
New test phải chứng minh thay đổi input không nhận nhầm cache thành PASS.

Không sửa app/renderer/auth/backend/engine/provider/ví/ENV/data/motion
hay native đã đạt. Workflow chỉ thêm một lệnh chạy test mới, không đổi
timeout35phút/trigger/quyền/runner. Root tích hợp cơ học/nghiệm thu.
Benchmark100current/old sauwarmup mục tiêu≤500ms/mỗi nhóm ở máy này,
cùng behavioralpressure giữ đạt; CI vẫn phải chạy mới đúng HEAD và
kiểm artefact thật trước merge. Motion LAST, toàn goal ACTIVE.

## Kết quả sửa hữu hạn tại máy

Antigravity R1 trả đúng hai record; helper183dòng không rỗng, newtest171,
ghép nguyên và kiểm RAW exact. Không đổi nội dung validation/snapshot;
chỉ bọc memo2kết quả thành công quanh sourceinverse. Root không sửa logic.
Old11+new3pressure=14đạt/0lỗi/0skip/3785.7405ms.
Benchmark sauwarmup100current0.0300ms,100already-old0.1051ms;
đều≤500ms, so trước1909.1608/1634.1661ms. Không coi benchmark là CI PASS.
Cụm263 Node bị ảnh hưởng đạt0lỗi/0skip,31752.4327ms (lượt cũ
22368.222ms giữ làm mốc, không gọi đây là tốc độ toàn suite đã cải thiện).
Chỉ benchmark đọc lặp chứng minh giảm quét; CI mới vẫn phải chứng minh
toàn job hoàn tất trong35phút trước merge.
