# RECOVERY-NATURAL-COPY — câu chữ khôi phục mật khẩu

Đang đọc và áp dụng skill owner-governed-codex cho task này.

BASE `bd2cddbd9c02577a63a77140c3992cf935c6e9c2`; branch `codex/recovery-natural-copy-20261218`; Issue #689, cùng comment7809959498. Candidate là dirty diff ngoài HEAD BASE tại lúc lập hồ sơ, được khóa bằng source hash; chưa phải commit/phát hành.

## Kết quả khách hàng cần thấy

Chỉ thay năm câu/nhãn trên /password-recovery trong VI/EN/ZH. Giữ tên riêng Telegram và @toanaasbot; không hứa email chắc chắn được gửi, tài khoản tồn tại hay đặt lại thành công.

| Key | VI | EN | ZH |
|---|---|---|---|
| access.primary.recoveryDescription | Nhập địa chỉ thư điện tử đã dùng để tạo tài khoản. | Enter the email address you used to create your account. | 请输入创建账户时使用的邮箱地址。 |
| access.field.recoveryEmail | Địa chỉ thư điện tử | Email address | 邮箱地址 |
| access.help.recoveryEmail | Sau khi gửi yêu cầu, hãy kiểm tra hộp thư đến và mục thư rác. | After sending your request, check your inbox and spam folder. | 提交请求后，请查看收件箱和垃圾邮件文件夹。 |
| access.recoveryTelegramTitle | Mở Telegram @toanaasbot để đăng nhập | Open Telegram @toanaasbot to sign in | 打开 Telegram @toanaasbot 登录 |
| access.recoveryTelegramLabel | Đăng nhập bằng Telegram | Sign in with Telegram | 使用 Telegram 登录 |

## Phạm vi khóa

Ứng dụng đúng2tệp/13record: portal-i18n.js9record (3keycũ×3locale, thêm2key×3), portal.js4record (field label/help fallback, description fallback, title/span conditional isRecovery). Nguồn đề xuất Antigravity4XHigh, Root exact transfer; không Root functional repair.

Giữ auth/CSRF/same-response/sendmail/API/action/route/disabled/khả năng Telegram, fullbundle recovery và lightweight login/register split. Không đổi CSS/layout/motion, Bot/SubDub/engine/provider/ví/PayOS/ENV/data. Các operational notes ngoài năm target fragments giữ nguyên, không suy serializedHTML thành visibility.

Physical LF SHA-256: i18n `9ae7b436d42a05d4514e7f0d0df474d7da15e6f7b6706fb0560c4676ccc60e96`; portal `3b0fb181867bf42ec87daac154fc3683bed6b08143fd0f0a2cefc91b1ba6cc2b`. Fixture13record: tests/fixtures/recovery-natural-copy-source.json, normalizedLF `2b61dd7ce4d267742ec3dc6a8f8ce4edd4cffc5485aefa6ec35155614531ee0e`.

## Acceptance / thứ tự

1. RN-COPY: real fullrenderer VM đọc RAW current sources, đúng15giátrị và VI fallback; catalogue chỉ9giátrị đổi+6giátrị thêm.
2. RN-GUARDS: form NoTransient/action/route/email-label/control/disabled giữ, action-key/path-key và Telegram empty/false/true thực sự khác trạng thái; login/register/adminlogin giống BASE.
3. RN-HISTORY: exact finite inverse13hunk, owned completeness/order/EOL/fixture validation trước warmhit, tối đa2successpairs; raw current-source gates độc lập. Oldtestinput chỉ peel đúng later recovery stage; không đổi assertion/hash/fixture.
4. RN-BASELINE: consumer và known static baseline có đối chiếu thật, không chạy lại nhóm không đổi vì SHA.
5. RN-BROWSER: sau runtime đúng nguồn, browser công khai kiểm5copyfragments VI/EN/ZH, sáng/tối và mobile/desktop; focus/type/clear không submit, không account/provider/email mutation. Chỉ scoped UI, không Safari/fullWCAG/backend mail proof.
6. RN-DELIVERY: Tester/docs/provenance -> draftPR sixjobs -> merge -> mainsix -> oneWebdeploy -> runtime -> live, bằng chứng riêng.

| Gate | Kết quả thực đo | Giới hạn |
|---|---|---|
| RED trước sửa ứng dụng | Node26P/3F trong29; Python9P/1F trong10 | Đúng copy/raw hash còn thiếu; không sửa app lúc RED |
| Sau exact transfer | Node28P/1F; Python9P/1F | Mọi7test recoveryNode và3test recoveryPy PASS; chỉ hai old physical reads thiếu peel |
| Hai old physical reads sau bổ sung | Node1/1 và Python1/1 PASS, exit0 | Chạy lại đúng hai testID; giữ28/9 cũ, không gọi fresh29/29 hoặc10/10 |
| Consumer đúng ảnh hưởng | Node153/153 và Python93/93 PASS, exit0 | Không cộng nhóm chồng lặp thành tổng độ phủ |
| Public-auth static | BASE5P1F -> candidate5P1F, NEW_FAILURES=0 | Cùng ID/cause thiếu notice.defaultProfileTitle, không sửa/skip |

## Checklist

- [x] Finding public/source và actual RED.
- [x] Exact application delta, current VM/raw/finite/protected local gates.
- [x] Root-scope correction hai historicalinputseams, hai focused rerunPASS.
- [ ] Tester independent source review / provenance / prepush.
- [ ] PR6/main6/Webdeploy/runtime/browser/live.

Chưa có browser sau thay đổi, native UI mới, CI, merge, deploy hoặc LIVE. C09 trước sửa có24trạng thái VI;293mẫu màu đo được không thấp/193UNKNOWN, không phải fullWCAG. Không dùng số này để nhận copy mới hoặc mọi browser đã đạt. Không gửi yêu cầu khôi phục, đăng nhập/Telegram, email thật, provider/ví hoặc ghi production. C01-C14 vẫn ACTIVE, motion7a->7b cuối.
