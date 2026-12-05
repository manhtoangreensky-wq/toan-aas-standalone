# Biểu mẫu và thẻ chọn giọng — đã phát hành 04/12/2026

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=VOICE-STUDIO-FORM-COPY-20261204 /06E1
BASE_SHA=97671de94ba1fbb0977be3c9e70679e2bd1ece19
TESTED_HEAD=e5f447a19cfa95fabf14e4e83f5e3c135d6b73e8
RUNTIME_SHA=dbfb7b6fc921e451488406ce9f7b66e1c67ceb73
TREE=ee0bf10772615a3ea42038904e41498fa04e388a
PR=862;TRACKER=Issue689
STATUS=DEPLOYED_SCOPED_LIVE_VERIFIED

## Kết quả trên web

Lời nhắc biểu mẫu có VI/EN/ZH và hai mô tả chọn giọng tự nhiên hơn.
Ba thẻ chọn giọng dùng chữ tối trên nền sáng, chữ sáng trên nền tối;
mô tả và hành động12px. Dòng nhãn nhỏ phía trên12px, đủ tương phản
trong kiểm môi trường tạm. Không đổi nền/bố cục/link/thứ tự/quyền,
payload/guard/giới hạn, auth/backend/engine hoặc motion.

Ứng dụng chỉ đổi `integration.js`, `portal-i18n.js`, `portal.css`.
Các tệp ứng dụng khác và thay đổi SubDub đã ở main giữ nguyên.
Antigravity viết proposal; Root chuyển exact và nghiệm thu. Các
helper lịch sử mới chỉ đảo delta đã duyệt, không đổi fixture/hash/
BASE/assertion cũ hoặc che drift không liên quan.

## Chuỗi phát hành thực tế

| Gate | Bằng chứng |
|---|---|
| CI đúng HEAD |47265571483:4/4jobSUCCESS |
| Presentation(a)/(b) |144815219783/144815220107;24m45s/22m58s |
| Verify Web App |144825334406;4m19s;18trang,0lỗi |
| Authenticated QA |144827077138;456/456PASS;0lỗi |
| Ảnh hiện hành |456PNGhashkhớp;474PNGverify+full-loadđạt;legacy0 |
| Merge |PR862,04:57:18UTC;mergedtreeexacttestedtree |
| Deploy Web-only |47270448589/job144831509118;SUCCESS1m7s |
| VPS source |05:02:05UTC;exactruntime/tree;trackedclean;10hashkhớp |
| Health/dịch vụ |app.py/healthđúng;Web/Bot/nginxactive/running |
| Public assets |8direct+8versioned+17cache-resources;0lỗi |

Các lượt CI47252099772 và47259115428 thất bại được giữ nguyên trong
báo cáo readiness; không dùng làm bằng chứng phát hành. Sau bổ sung
commonComposerJS/Py, local mới6/18/16/11/6ca đều exit0/0FAIL,
reviewC0/I0/M0; metadata286path/1rowđổi/test1PASS. Provenance exact
testedHEADđạt; sourcefingerprint
`6b9bf4708f1fd3f42af0674534bef4d594d88cb7992bdc22b6808394ea848720`.

Artifactbrowser15810535933,digest
`fca01a6ef7ea518aa9a4cecb48b22dde150fffcecf1582cbd7c1b208013eee5b`,
11296643bytes. Artifactauth15809659251,digest
`0cd265265563b679921909de67355a3f6d9f8915d2a1cd9d3ac63fc5e61793bf`,
48583899bytes. DecoderPillow12.3.0,truncatedfalse;selectiondigest
`74ec3932d74f7c4e2283bd79ac124d468be6e1840dbacd946a50f99d2c642ae4`.

Backup tracked source được xác minh bằng manifest trên VPS:
previous97671de9,targetdbfb7b6f,UTC20261204045943,3256trackedfiles.
WebPID3648328→3664822;Bot3577109/nginx901giữ;NRestarts0cảba.
Không restart Bot/nginx; không ENV/DB/provider/wallet changes.

## Kiểm giao diện sau deploy — phạm vi chính xác

Phiên đăng nhập sẵn, không đăng nhập lại; tab tạm, không submit/lưu
bất kỳ hồ sơ production. Route `/voice-studio`,VI:

| Trường hợp | Kết quả |
|---|---|
| Sáng1280×720 |3thẻcontrast12.351554732138212:1;khôngtràn;input15px |
| Sáng390×844 |Cùngcontrast;khôngtràn;input16px |
| Tối390×844 |3thẻcontrast13.90282661844268:1;khôngtràn;input16px |
| Tối1280×720 |Cùngcontrast;khôngtràn;input15px |

Cả bốn: description/action12px,kicker12px,ba href/order giữ.
Mở “Tạo hồ sơ mới” hiển thị form thật, click tên focusđúng
`portal-field-title`,outline solid;console error/warn trống.
Đã xem ảnh sáng desktop. Tab tạm đã đóng, viewport reset,tab Ownergiữ.

Hai click ban đầu không có đích/đích bị thay khi đang hydrate: đã
đọc DOM lại rồi thao tác đúng khi nội dung hoàn tất. Không tính các
lượt chưa đạt là PASS, không giả thành lỗi chức năng đã sửa thêm.

Query `lang=en` trên phiên này không đổi ngôn ngữ tài khoản đang
dùng; không nhận EN/ZH đã kiểm production bằng query. Không sửa
cài đặt tài khoản để lấy bằng chứng ngoài phạm vi. VI/EN/ZH12tổhợp
và lỗi tên2–180ký tự đã kiểm môi trường tạm trước phát hành; CI và
public source bytes giữ, nhưng không thay cho mọi luồng LIVE.

## Còn mở và thứ tự tiếp theo

- Voice06D2: các phản hồi thao tác còn thuật ngữ,54ýcầngom.
- Full108ca05A,detailproduction/nativerace/lifecycle vàEN/ZHsignedLIVE
  chưa được đóng bởi lượt xem list/form này.
- Music07B/C→generic→auth/lifecycle/responsive/accessibility/offline/
  rà ngôn ngữ toàn phạm vi→motioncuối vẫn mở.
- Hai phiếu chuẩn bị mới Gemini4ExtraHigh đã trả và được review;
  chưa sửa vào bản phát hành này, không có worker bỏ quên.

PROVIDER_CALLS=0
WALLET_MUTATIONS=0
PRODUCTION_DATA_MUTATIONS=0
DEPLOY=YES_WEB_ONLY_47270448589
LIVE_PASS=SCOPED_VI_LIST_NEW_FORM_AND_LANE_READABILITY_ONLY
WHOLE_GOAL_COMPLETE=false
LESSON_CANDIDATE=NONE
