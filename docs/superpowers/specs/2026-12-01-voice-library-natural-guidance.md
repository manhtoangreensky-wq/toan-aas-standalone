# Thư viện giọng và kết quả: lời hướng dẫn tự nhiên

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=`VOICE-NATURAL-LIBRARY-02`.
BASE_SHA=`32ae94bb718ac47f6a8e56ee5ee5dc7a73809e56`;
tree=`ff7ee2dce4da529c563784a47fd1835a0cb6bd8a`.
Nhánh `codex/voice-natural-library-20261201`; theo dõi tại Issue #689.
Tiền đề VNG01/PR843 đã merge, phát hành Web và đối chiếu thực tế.

## Kết quả dành cho khách

Khách đọc được hướng dẫn Việt/Anh/Trung tự nhiên trong thư viện giọng
và trang kết quả. Không giải thích máy chủ, xác thực hay cơ chế nội bộ.
Giữ đúng trạng thái chưa tải được, chưa có giọng đang hiển thị, điều kiện
có tệp thật/quyền nghe và việc giọng đang xem không tự chuyển sang công
cụ khác. Không hứa có âm thanh, nút nghe, tệp tải hoặc kết quả thành công.

## Phạm vi khóa

Ứng dụng chỉ đổi tám dòng hiện có trong `static/portal/portal-i18n.js`,
tiền tố `voiceUi.`. Lấy nguyên năm dòng Antigravity R1 và ba dòng R2
đã được đọc một lượt; không tự sáng tác lại khi tích hợp.

Không đổi renderer, lựa chọn, dữ liệu, route, API, auth, CSS, motion,
backend, Bot/route-engine/provider, ví/PayOS, ENV hoặc dữ liệu thật.
Không đọc/sửa/stage/xóa mười state YAML ngoài phạm vi.

Các tệp kiểm thử mới do Antigravity soạn; Root chỉ tích hợp, chạy và
nghiệm thu. Mọi sửa input tương thích lịch sử phải được ghi allowlist
trước khi áp dụng, giữ nguyên assertions/BASE/fixtures cũ. Bộ kiểm mới
phải đọc nguồn vật lý hiện tại, không dùng bộ đảo chữ lịch sử.

## Nội dung đích

Thứ tự mỗi dòng: khóa tương đối, VI, EN, ZH.

```json
[
["output.waiting","Kết quả chỉ hiện khi có tệp âm thanh sẵn sàng cho bạn dùng.","Results appear only when an audio file exists and is available to you.","只有在有音频文件且可供你使用时，才会显示结果。"],
["output.help","Mỗi công việc có kết quả riêng. Bạn chỉ có thể nghe hoặc tải tệp khi đã có kết quả và được phép sử dụng.","Each task has its own results. You can play or download only when a result exists and is available to you.","每个任务都有各自的结果。只有在已有结果且可供你使用时，才能试听或下载。"],
["library.description","Các giọng thuộc tài khoản của bạn. Mở từng giọng để xem quyền sử dụng và thông tin nghe thử.","Voices in your account. Open a voice to view usage rights and preview details.","你账户中的声音。打开任意声音即可查看使用权和试听信息。"],
["library.emptyHelp","Hiện không có giọng nào hiển thị ở đây.","No voices are shown here right now.","这里目前没有显示任何声音。"],
["library.read.loading.body","Đang tải danh sách giọng của bạn, vui lòng chờ.","Loading your voice list. Please wait.","正在加载你的声音列表，请稍候。"],
["library.read.guarded.body","Hiện chưa tải được kho giọng của bạn. Bạn có thể thử lại.","The voice library could not be loaded right now. You can try again.","暂时无法加载声音库，你可以重试。"],
["library.previewMetadata","Ở đây có thông tin nghe thử, nhưng chỉ phát được khi có âm thanh bạn được phép nghe.","Preview details are shown here, though audio only plays when it is available to you.","这里显示试听信息，但只有音频可供你收听时才能播放。"],
["library.actionsDescription","Mở công cụ để xem các lựa chọn giọng. Giọng bạn đang xem không được chuyển sang công cụ khác.","Open a tool to view its voice options. The voice you are viewing does not carry over to another tool.","打开工具即可查看其声音选项。你当前查看的声音不会带入其他工具。"]
]
```

## Điều kiện nghiệm thu

- AC1: Nguồn thật render thư viện loading/guarded/ready-empty/
  ready-preview và kết quả no-flow đúng ngôn ngữ; 18 ca câu chữ và
  3 ca bảo vệ do Antigravity soạn. Không chỉ kiểm từ điển tĩnh.
- AC2: Dữ liệu cũ không lộ trong loading/failed/guarded; retry giữ đúng,
  flags chỉ nhận boolean true, không thêm player/link/handoff, giữ escape,
  nội dung do khách đặt, giới hạn 50 thẻ, route và input không bị sửa.
- AC3: Bộ kiểm mới thấy lỗi câu chữ trước sửa, đạt sau đúng tám dòng.
  Giữ lỗi nền riêng; không đổi assertions cũ để làm giả đạt.
- AC4: Chrome localhost, tài khoản/SQLite tạm; VI/EN/ZH × 390×844/
  1440×900 × `/voice/saved`,`/voice/outputs` = 12 trang thực tế,
  24 quan sát chữ thuộc bốn khóa thực sự tới được; 18 ảnh có byte/hash.
  Preference ngôn ngữ qua thao tác thật rồi đọc lại; không fake DOM,
  sửa từ điển RAM, mount thủ công hay mở backend/provider.
- AC5: Bốn khóa ready/loading/preview/actions không tới được trong
  host cô lập giữ `UNIT_ONLY_NOT_NATIVE`; không giả dữ liệu để ép đạt.
  Không suy rộng thành mọi tám khóa đã có native evidence.
- AC6: Kiểm tương thích các bộ lịch sử trước CI; fixture đảo hữu hạn
  chỉ đúng tám dòng/24 giá trị, bảo vệ no-signal/foreign/EOL/partial.
- AC7: Tester/tài liệu/metadata/provenance, một PR đã qua CI và kiểm
  bằng chứng thật, merge đúng tree, phát hành riêng Web, đối chiếu sau
  phát hành và ghi biên nhận vào đúng Issue/PR.

## Checklist và điểm dừng

- [x] VNG01/PR843 đã giao; CI 18 trang/456 bản ghi/456 ảnh, phát hành
  `46596100170`; mã thực tế và tài nguyên công khai khớp.
- [x] Đề xuất chữ/test/native của Antigravity đã được đọc một lượt,
  chưa coi đó là PASS thực thi. Native gồm R1 và sửa selector R2.
- [x] Gắn source BASE mới, contract cùng Issue #689/comment7303916474,
  đọc lại đúng5532ký tự trước tích hợp test.
- [x] Primary RAW exact290dòng/16662bytes: RED3đạt/18lỗi câu chữ,
  4387.769ms → tám dòng nguyên → GREEN21đạt. Cụm55gồm
  primary21/readstate19/VNG01primary15 đạt0lỗi/0skip,4891.5459ms;
  i18nbundle16đạt/2.85s. Ngoài tám dòng đảo vềBASELF nguyên vẹn.
- [x] Hồi quy/input lịch sử có giới hạn: JS mới11 đạt/4673.6783ms;
  cụm263 Node cũ đạt/22368.222ms; Python R1 bị từ chối, R2 sửa đúng
  guard và số dòng, nguyên7records ghép; cụm65Python đạt/23.37s
  gồm8mới+57cũ,0lỗi/0skip. Assertions/BASE/pins/fixtures/leaf cũ giữ.
- [x] Native đúng38e10da3:6nhóm/12trang/24chữ/18PNGđạt, ảnh kiểm
  signature/bytes/hash và xem3ảnh đại diện;0tràn/lỗi/hostblocks,
  hostexit0/source5giữ/POSTkhớp; chỉ4keysnative,4keysunit-only.
- [ ] Tài liệu/Tester/metadata/provenance và báo cáo trước push.
- [ ] PR/CI/artefact/merge/Web deploy/runtime/public delivery/receipt.

Phụ lục reader đã rà trước CI:
`2026-12-01-voice-library-history-inputs.md`; tám tệp chỉ hook input,
không đổi assertions/BASE/fixture/hash pin hoặc leaf VNG01 đang khóa.
Workflow chỉ thêm ba lệnh chạy primary/history JS/Python mới trong bước
đã có; không đổi trigger, quyền, runner, ENV hay quy trình phát hành.

Provider calls=0, wallet mutations=0, production data writes=0.
Không đụng Bot/route-engine; Motion LAST. Toàn goal ACTIVE.
Sai phạm vi, sai source, lỗi kiểm hoặc nguy cơ dữ liệu thì khóa đúng bước
đó và ghi bằng chứng; không mở spec phụ thuộc hay sửa ké.
