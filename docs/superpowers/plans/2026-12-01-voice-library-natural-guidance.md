# Kế hoạch — VOICE-NATURAL-LIBRARY-02

Spec: `../specs/2026-12-01-voice-library-natural-guidance.md`.
BASE `32ae94bb718ac47f6a8e56ee5ee5dc7a73809e56`.
Mỗi bước khóa đúng một kết quả; không lặp nghiệm thu đã đạt.

1. READ/CONTRACT: giữ tiền đề PR843 đã giao; đối chiếu tám khóa và
   source reader lịch sử, ghi phạm vi/allowlist, công bố cùng Issue #689.
2. BUILD test-first: tích hợp nguyên test Antigravity
   `tests/voice-library-natural-guidance.test.mjs`.
   `node --test tests/voice-library-natural-guidance.test.mjs`:
   trước sửa dự kiến 18 lỗi câu chữ/3 bảo vệ đạt; phải đọc output thật.
   Sai thiết lập test thì giao Antigravity sửa đúng lỗi, không sửa app.
3. Sau RED hợp lệ, tích hợp nguyên tám dòng đã duyệt; cùng lệnh dự kiến
   21 đạt/0 lỗi/0 bỏ qua. Kiểm diff ngoài tám dòng giữ BASE.
4. Chạy hồi quy có ảnh hưởng; Antigravity soạn input tương thích lịch sử
   trước CI, giữ mọi assertions/BASE/fixtures cũ và primary đọc raw.
   Không gắn adapter vào test hiện tại chỉ để che lỗi ứng dụng.
5. Tích hợp nguyên native runner R1+selector R2, compile/prepare rồi chạy
   một lần trên checkpoint commit đúng source. Kiểm 12 trang/24 chữ/
   18 ảnh, 0 tràn/lỗi ngoài phạm vi, source/POST/host cleanup thật.
   Bốn khóa không tới được chỉ được ghi unit-only.
6. REVIEW/VERIFY: cập nhật nghiệp vụ hiện tại, đối chiếu gốc, phiên
   Tester riêng và bằng chứng; metadata/provenance/secret/diff gate.
7. Một PR: CI đúng HEAD, kiểm artefact thật trước merge. Deploy Web-only
   exact merge SHA, mã thực tế/tệp nguồn/dịch vụ/health/public bytes
   và receipt trên cùng Issue/PR. Không kết thúc ở merge.

Đơn giản có thể chuẩn bị đề xuất song song, nhưng không tích hợp công
việc phụ thuộc trước gate. Antigravity 4.0 Extra High soạn mã; Root
điều phối, tích hợp cơ học, kiểm một lượt/đợt và giao Git/VPS.
Chỉ tự sửa logic sau hai lỗi thật cùng tiêu chí; không tính transport,
quota, thiếu ngữ cảnh hoặc copy nhầm là hai lỗi worker.
Không API trả phí/ENV/data/ví/provider/Bot. Motion cuối; goal còn mở.
