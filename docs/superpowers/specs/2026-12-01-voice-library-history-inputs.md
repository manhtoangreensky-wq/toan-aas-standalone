# Library02 — phụ lục đầu vào kiểm thử lịch sử

Same SPEC `VOICE-NATURAL-LIBRARY-02`, Issue #689.
Ứng dụng vẫn chỉ tám dòng từ điển đã duyệt; không sửa renderer/backend.

Rà source reader trước CI xác nhận tám tệp kiểm thử có input toàn-file
hoặc snapshot theo epoch cũ. Cho phép chỉ thêm import và bọc input của:

- `tests/voice-inventory-presentation.test.mjs`: catalogue input.
- `tests/voice-natural-guidance-history.test.mjs`: currentLF input.
- `tests/test_voice_natural_guidance_historical.py`: `_current_source`
  và nhánh `raw_current` riêng; không bỏ sót nhánh đọc thứ hai.
- `tests/helpers/document-translation-runtime.mjs`: cả repo-source
  và candidate-directory reader qua cùng một hook.
- `tests/helpers/document-translation-copy-historical.mjs`: source/snapshot.
- `tests/helpers/document_translation_copy_historical.py`: source.
- `tests/helpers/customer-natural-followup-historical.mjs`: source/snapshot.
- `tests/helpers/customer_natural_followup_historical.py`: source.

Mọi assertions, BASE, hash pin, fixtures và implementation leaf VNG01
giữ nguyên. Không sửa đồng loạt test, không đưa normalizer vào app.
`voice-inventory-read-state.test.mjs`, primary VNG01 và primary Library02
giữ đọc raw. Không mở rộng phạm vi sang test hiện tại khác.

Thêm fixture bất biến tám tuple trước/sau được chép cơ học từ đúng BASE
và delta đã duyệt, đủ 24 giá trị VI/EN/ZH, hash từng dòng/toàn fixture.
Antigravity soạn leaf riêng JS/Python và pressure tests. Leaf chỉ sở hữu
`static/portal/portal-i18n.js`; không generic replace; giữ unknown bytes,
source EOL và input immutability. Foreign/no-signal/BASE identity;
đủ tám postimages mới được đảo; thiếu/đổi/lặp/partial/mixed epoch/
mixed EOL/truncated distinguishing prefix phải fail closed.

JS có source và snapshot API; Python source-only. Fixture/library leaf
mới không import leaf cũ để tránh cycle. Hook Library02 chạy trước
VNG01 ở đúng input cũ. Cùng tập test cũ phải đạt mà không đổi assertions.
Đây là sửa test-input hữu hạn, không phải che lỗi ứng dụng: primary
hiện tại luôn đọc raw và đã đo RED18lỗi→GREEN21đạt.

Các proposal JS/Python độc lập, không ghi cùng file; Root tích hợp sau
đọc một lượt và chạy kiểm. Có thể chuẩn bị song song, không cấp quyền
worker Git/VPS/ENV/tài khoản/provider/ví/data. Motion LAST.
