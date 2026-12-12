# 6B — thông báo công khai rõ ràng và dễ đọc

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=PUBLIC-LEGAL-PRIVACY-CLARITY-6B
STATUS=READY_FOR_TEST_FIRST_PROPOSALS; APPLICATION_BUILD=NOT_STARTED
BASE_SHA=a61bffa647d860b4ee28444ef491a49872e2db48
BRANCH=codex/public-legal-privacy-clarity-6b
TRACKER=standalone Issue689; preparation7627326200

## Dependency và một kết quả chính

6A đã khép PRCI/mainCI/deploy/publiclocaleLIVE. Chỉ sửa phần notice/copy
của `/legal` và `/privacy`: một thông báo trung thực, đúngVI/EN/ZH,
không giải thích kỹ thuật hoặc khẳng định chưa chứng minh, chữ16px và
contrast≥4,5:1 ở cả hai theme. Không viết chính sách/điều khoản mới.

Audit có24view/192mẫu hợp lệ:96mẫu sáng không đạt1,147–3,210:1;
96mẫu tối đạt5,522–13,903:1; chữ10/11/14px. Root đã kiểm9publicasset
hash/6PNGdecode/0lỗi và ghi rõ lịch sử công cụ bị loại. Báo cáo chuẩn
SHA `e2be393d1a8ecf284bc578bedb1f4effac991eb463342ad28feb5a6cdd2b64a2`.
Không chạy lại audit baseline.

## Phạm vi ứng dụng — bốn tệp, không refactor dùng chung

1. `static/portal/portal.js`: chỉ thay hàm `renderLegal`. Giữ signature,
   `privacy = page.path === "/privacy"`, `renderHero`, iconinfo và
   `aria-hidden`, `safeText`, ba lệnh dịch notice. Article thêm class
   `portal-legal-privacy-page`. Chỉ một card và một notice; bỏ toàn bộ
   ba panel,biến/callrow.*. Không thêm action/link/form hoặcđổi dispatch.
2. `static/portal/portal-i18n.js`: chỉ block LEGAL_PRIVACY_MESSAGES.
   Giữ hai title,thay năm row dưới đây,bỏ10row.*key mỗi locale;
   còn đúng7key/locale,khôngtrùng,equalkeysets. Không đụng namespace khác.
3. `copyfast_pages.py`: chỉ sáu giá trị description của hai route,
   đồng bộ hai descriptionkey theo ba locale. Title/route/build/auth
   giữ nguyên.
4. `static/portal/portal-theme.css`: chỉ append đúng3rule scoped dưới
   marker6B ở EOF,không sửa rule/token/brand/motion cũ.

| Key | VI | EN | ZH |
|---|---|---|---|
|page.legal.description|Thông tin về điều khoản sử dụng của TOAN AAS.|Information about the TOAN AAS Terms of Use.|关于 TOAN AAS 使用条款的信息。|
|page.privacy.description|Thông tin về quyền riêng tư khi sử dụng TOAN AAS.|Information about privacy when using TOAN AAS.|关于使用 TOAN AAS 时隐私方面的信息。|
|notice.title|Chưa có nội dung chính thức|No official content yet|暂无正式内容|
|notice.legalBody|Điều khoản sử dụng chưa được công bố tại đây.|The Terms of Use have not been published here yet.|使用条款尚未在此发布。|
|notice.privacyBody|Chính sách riêng tư chưa được công bố tại đây.|The Privacy Policy has not been published here yet.|隐私政策尚未在此发布。|

VI fallback trong renderer phải khớp ba noticekey,không giữ câu cũ ẩn.
Đây chỉ là thông báo tình trạng thiếu văn bản,không tạo điều khoản hoặc
lời hứa bảo mật/thời hạn/phí/hoàn tiền.

## CSS chốt theo số đo

Chỉ ba selector sau,không `!important`,hex mới haypropertyanimation:

- `:root .portal-page.portal-legal-privacy-page .portal-notice--info`:
  background`var(--portal-control-surface)`,
  border-color`var(--portal-border)`,color`var(--portal-ink)`.
- Selector trên + ` strong`:color`var(--portal-ink)`,font-size16px,
  line-height1,5.
- Selector trên + ` p`:color`var(--portal-ink)`,font-size16px,
  line-height1,625.

Specificity có `:root` thắng rule dark generic đang có;class mới chỉ
render ở hai route này. Không đổi spacing/DOM của các trang khác.

## Test hiện hành và test mới

Được cập nhật `tests/test_legal_privacy_locale_contracts.py`: ba test
current UI đổi từ17key/3panel/descriptioncũ sang7key/onenotice/description
mới. Giữequalkeysets,đếm3locale/status200/title,route/escaping/noaction.
Thêm negative khôngrowkey/panel/jargon trong vùng đích; không sửa
assertion bảo mật hay làm loãng điều kiện để vượt kiểm.

Thêm `tests/legal-privacy-clarity-6b.test.mjs` dùng bundle vật lý hiện
hành và helper network-free đang có,không historicalprojection:

-6targetcase (3locale×2route):exacttitle/description/notice,onecard/
 onenotice/0panel/0action,routeclass,7activekeys và hạn chế rõ ràng.
-6escapingcase: thay notice.title bằng chuỗi HTML thử trong bundle
 copy RAM;assertescaped/noinjection,không sửa tệp nguồn.
-6controlcase:2routekhôngliênquan `/onboarding`,`/account/activity`×3locale,
 HTML khớp BASEfrozenbundles,giữ rawinput khôngmutate.
-1cataloguecase:7keyexactVI/EN/ZH,khôngrow.* và duplicate.
-1CSSscope/appendcase:nguồn cũ byteexact+3rulechốt.
-1rendereroutsidescopecase:ngoàihàmrenderLegal byteexactBASE.

Tổng dự kiến21Node;BASE13PASS/8FAIL,sauđổi21PASS. BaPythoncurrent
dựkiếnBASE3FAIL→3PASS. Chỉ output thực tế mới được công nhận.
Không áp app proposal vào checkout trước khi thu RED của test mới.

## Kiểm lịch sử / CI

Immutable old source pins/fixtures/FAILidentities giữ nguyên. Sau proposal
đủ,Root sinh fixture OLD/NEW/hash từ exactdelta. Giao leafJS/Py +negative
tests và import/call-onlyhook trước targetguard;không dùng inverse cho
current21Node/3Py/native. Old5Bhistorytests đọc portal.js rawtrướchash:
cần amendimport/read-input-onlyprojection,không đổicácassertion/pin.
Chốt đúng hook/caller trước sửa để không lặp lỗi vị trí hook6A.

Thêm bước6B mandatory trong CI và partitioncontract,giữ172lệnh cũ,
4job/dependency/timeouts. Các amendment này phải được ghi trước áp dụng.

## Native / release acceptance

Sau GREEN:24viewVI/EN/ZH×sáng/tối×390/1440,hai textnotice/view,
đủ48mẫu hiện hành,16px/line-heightđúng vàcontrast≥4,5:1,0unknown.
7width320/375/390/414/768/1024/1440 khôngtràn;reload/keyboard/SSRđúng.
So computedstyle vùng notice ở hai controlroute khôngđổi.
Ảnh phải lấy sau finiteanimation/currentDOM ổn định;không tắt motion.

MộtPR sau review/Tester/docs/metadata/provenance. ExactHEADCI/artefact
→merge→Web-onlydeploy→runtime/source/health→REALpublicLIVE. Không nhận
đã phát hành từ candidate/local/HTTP200. Ledger6A dirty đi cùng batch.

## Checklist

- [x]6A phát hành/mainCI đã khép riêng.
- [x]Audit192mẫu/copyauthority/sourcecallerimpact có bằng chứng.
- [ ]Workerproposal app/copy/CSS/test trong capsule độc lập.
- [ ]NewtestsRED đúngBASE trước appBUILD;exactproposalGREEN.
- [ ]History/currentfeature/CIregression vàscopecomparators đạt.
- [ ]Nativecurrent48textsamples/7width/SSR/keyboard/controlstyles đạt.
- [ ]Docs/Tester/metadata/provenance/secretgate trước push.
- [ ]PRCI/artefact/merge/deploy/runtime/publicLIVE.

PROVIDER_CALLS=0;WALLET_MUTATIONS=0;PRODUCTION_DATA_WRITES=0;ENV_MUTATIONS=0
APP_PY_6A=LOCKED;AUTH_ROUTE_API_PWA_BOT_ENGINE_MONEY_DATA=UNCHANGED
FULL5C_OFFLINE=BLOCKED_FLAG_FALSE;5B_SIGNED_AC7=NOT_TESTED
MOTION=7A_THEN7B_LAST;WHOLE_GOAL_COMPLETE=false
