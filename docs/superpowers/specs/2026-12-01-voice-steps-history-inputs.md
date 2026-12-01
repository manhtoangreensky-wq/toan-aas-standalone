# Giữ kiểm tra cũ khi đổi hướng dẫn Giọng nói

SPEC_ID=`VOICE-NATURAL-STEPS-03`, bổ sung AC4, cùng Issue #689.
BASE `363ec327e1fd409cd43576add658b52acb5da5c5`.
Chỉ là đầu vào kiểm thử; ứng dụng không nạp các tệp này.

## Bằng chứng phạm vi

Rà chỉ-đọc tìm đúng 10 tệp có đầu vào toàn source/dictionary bị ảnh hưởng.
Không thấy khóa nguyên văn câu cũ trong phạm vi các consumer đã đọc.
Không đồng nghĩa toàn bộ CI đã đạt. Không thêm hook vào
`tests/voice-inventory-presentation.test.mjs`: các câu transfer/preview
ở đó thuộc Library02, không phải 11 câu STEPS03.

Ứng dụng dự kiến đổi đúng 11 hàng, 33 giá trị VI/EN/ZH; hàng
`voiceUi.form.draftNote` giữ nguyên. Source BASE LF SHA256
`058a7fcfee025b484e929e9932d98dbd6f0bf3309b23719820afe0114e6c1605`;
source sau 11 hàng dự kiến
`72619342af3792eba5556ed89aa60aef129263911c59a2ef367bdd33230810de`.
Đây là số đo phép ghép dữ liệu đích, chưa phải bằng chứng app GREEN.

## Allowlist hữu hạn

Mới:

- `tests/fixtures/voice-steps-natural-guidance-history.json`: đúng 11 cặp
  before/after đã đo, không sở hữu `form.draftNote`.
- `tests/helpers/voice-steps-natural-guidance-historical.mjs`.
- `tests/voice-steps-natural-guidance-history.test.mjs`.
- `tests/helpers/voice_steps_natural_guidance_historical.py`.
- `tests/test_voice_steps_natural_guidance_historical.py`.

Chỉ nối đầu vào trong 10 tệp hiện có:

1. `tests/voice-library-natural-guidance-history.test.mjs`: `currentLF`.
2. `tests/voice-library-history-memo.test.mjs`: `currentLF` duy nhất.
3. `tests/test_voice_library_natural_guidance_historical.py`:
   `_current_source` và reader `raw_current` riêng.
4. `tests/voice-natural-guidance-history.test.mjs`: reader trước Library02.
5. `tests/test_voice_natural_guidance_historical.py`:
   cả `_current_source` lẫn reader `raw_current`, trước Library02.
6. `tests/helpers/document-translation-runtime.mjs`: source trước Library02.
7. `tests/helpers/document-translation-copy-historical.mjs`:
   cả source và snapshot trước Library02.
8. `tests/helpers/document_translation_copy_historical.py`: source.
9. `tests/helpers/customer-natural-followup-historical.mjs`:
   cả source và snapshot trước Library02.
10. `tests/helpers/customer_natural_followup_historical.py`: source.

Không đổi assertions, BASE, pins, fixtures, implementation leaf VNG01/
Library02, giới hạn memo 2 entry cũ hoặc các primary đọc raw source.
Không thêm đường normalize vào primary STEPS03 mới.

## Kết quả bắt buộc

Antigravity soạn hai đề xuất độc lập JS/Python, không ghi repo. Root chỉ
ghép sau khi primary có RED hợp lệ và 11 hàng ứng dụng đạt GREEN.
Leaf mới đảo đúng 11 hàng trong `VOICE_UI_COPY_ROWS`; old/no-signal/
foreign exact identity; input chưa đủ/thiếu/trùng/đổi/tạp epoch/
owner hỏng/EOL hỗn hợp phải bị từ chối khi có tín hiệu thuộc sở hữu.
Giữ byte không thuộc sở hữu, cả LF/CRLF và wrapper ngoài owner.
Snapshot JS chỉ sở hữu 11 key, đủ epoch mới mới đảo; không che thay đổi lạ.
Mọi kiểm tra Python raw phải còn ý nghĩa LF/CRLF.

Memo mới tối đa 2 cặp source/result thành công, kiểm type/file trước
lookup; không cache exception. Test áp lực bao phủ lặp/interleave hơn
2 input, input lỗi sau input tốt và sửa input lỗi rồi thử lại.
Không mở memo cũ hoặc tăng thời gian CI để bù việc quét source lặp.

## Kiểm chứng và giới hạn

Root chạy test leaf mới, các kiểm tra cũ bị ảnh hưởng và primary raw.
Phải ghi command/exit/count thật, không suy PASS từ worker exit 0.
Python helper ≤200 dòng không trống, test mới mỗi tệp ≤300; JS helper
≤220 dòng không trống. Hook cũ chỉ import và bọc đầu vào.
Provider calls 0, wallet mutations 0, production data writes 0.
Không sửa ứng dụng/renderer/auth/API/CSS/motion/Bot/engine/ENV trong
bổ sung này. Toàn goal còn mở; Motion cuối.

## Cổng CI của đợt phát hành

Cho phép điều phối thêm đúng các lệnh chạy test mới vào
`.github/workflows/webapp-quality.yml`, ngay trước nhóm Library02:
primary STEPS03, history JS STEPS03, history Python STEPS03; thêm test
STT cũ đã sửa setup vào cùng nhóm để không bỏ sót prerequisite.
Chỉ thêm lệnh gọi các tệp test đã nghiệm thu, không đổi nội dung test,
quyền workflow, timeout35phút, dependency, auth matrix hoặc deploy.
Không giảm/bỏ kiểm tra cũ. Chưa có file test đạt thì chưa push/CI.

## Bổ sung sau CI đầu — Python no-op identity

Giữ cùng SPEC_ID, PR845 và Issue689. CI46664462789 tại HEADf588bdd6
thất bại sau13m04s, không phải timeout: test FBC cũ giữ nguyên bắt
`project(BASE, FILE) is BASE`. CI1fail/21pass; local tái hiện cùng
test1fail/21pass34.95s. Bộ101Python trước đó không có file FBC này.

Root đã đo hai chuỗi OLD bằng nhau nhưng khác đối tượng: cache-hit trả
đối tượng của lượt đầu, không phải đầu vào của lượt hiện tại. Chỉ helper
STEPS03 mới có memo này trong nhánh chạm tới FBC; không sửa FBC/
Library02/VNG01 leaf hoặc đổi assertion từ `is` thành `==`.

Antigravity ExtraHigh hai phiên proposal-only độc lập: phiên Python cũ
`a8143ca9-6511-4037-a547-3f2281dae16b` trả một dòng cache-hit return;
phiên mới `4a027766-6d96-4426-9eac-55669fba6d67` trả
`tests/test_voice_steps_noop_identity.py` (158 dòng không trống).
Helper chỉ trả đúng đầu vào hiện tại khi cached pair là no-op; inversion
thật vẫn trả kết quả đã cache. Bound2/type/file/LRU/guard/pin giữ nguyên.
Đây là lỗi thật đầu của criterion Python no-op identity, không cộng lịch sử
guard JS hoặc thiếu fixture-pin do spec vào cùng bộ đếm.

Test mới trước sửahelper:5fail/3pass5.57s đúng identity; Root chưa đổi
application/test/helperlogic, chỉ ghép exact output. Điều phối nối file
test mới vào cùng lệnh Python STEPS03 trên workflow; không bỏ test/cap.
Sau sửa phải chạy bộ Python liên quan có cả FBC, ghi count/exit thực,
rồi metadata/provenance/CI mới; không lấy số101 cũ làm kết quả sửa này.

Bộ8Python sau sửa thực tế đạt106/106 trong70.22s,exit0; gồm testmới,
FBC,Steps,Library,VNG,document,customer-language,gallery. Các guard/
fixture/assertion cũ giữ nguyên. Chưa có CI mới/merge/deploy tại mốc này.
