# Password toggle contrast implementation plan

## Giao đợt sửa màu — 30/11/2026

- **Trạng thái phạm vi hẹp:** Hạng mục `AUTH-PASSWORD-TOGGLE-CONTRAST-01` đạt `DELIVERED_BOUNDED` (đã giao trong phạm vi giới hạn), chưa đóng toàn bộ mục tiêu lớn. Các mục `PENDING` chờ giao trước đó ở phần dưới là ghi nhận lịch sử; lần cập nhật tài liệu này không có thay đổi mã ứng dụng mới và không chạy lại kiểm thử.
- **Mốc mã nguồn và bản chạy:** PR #835 với commit đã kiểm thử (`tested HEAD`) `89d426c9ee5b7b7b6711b65bd906f0642a002b34`, bản chạy runtime `88e3a6305cbf3427bf74f44ae35da65ae9d83e75` và tree `5393761f889d3a62e26739a272259782e05b17b4`.
- **CI và triển khai chỉ phần Web:** Lượt CI `46323499511` thành công cả hai nhóm trên 18 trang, 456 bản ghi và 456 ảnh PNG thật. Lượt triển khai chỉ phần Web `46327203510` khớp chính xác 8 mã băm nguồn, các dịch vụ và trạng thái health cùng 8 đối chiếu trực tiếp, 8 đối chiếu theo phiên bản và 17 đối chiếu tài nguyên cache.
- **Xác minh công khai:** Đã kiểm tra 8 góc nhìn công khai với 24 mẫu ở trạng thái ổn định, hover và focus thật cùng 8 ảnh PNG; ghi nhận 0 lỗi và 0 lượt submit; mã băm CSS và auth đang phục vụ thực tế khớp chính xác.
- **Biên nhận và PR:** Biên nhận tại Issue #689 (bình luận `7263620197`) và PR #835 (bình luận `7265082303`) đã được đọc lại khớp chính xác 1184 ký tự; 4 ô kiểm trên PR được đánh dấu sau khi đọc đối chiếu lại.
- **Lịch sử kiểm thử được giữ nguyên:** Đợt chạy cục bộ đạt 167 bài PASS cùng 4 bài FAIL và 3 lỗi thiết lập (`setup ERROR`) giống bản nền trước sửa `04ff62e2`; lượt CI đầu tiên `46321740684` từng trượt 2 phép đối chiếu CSS theo bộ đọc cũ. Đợt khôi phục tổ hợp hữu hạn chỉ thuộc phần kiểm thử đạt 601 bài Node PASS, 52 bài Python PASS và 0 bài FAIL (không sửa mã ứng dụng, không lỗi worker). Bộ bằng chứng riêng gồm 72 kiểm tra native và 4 kiểm tra component được giữ độc lập, không chạy lại.

---

> For agentic workers: Root owns verification/delivery; application work is
> the single exact Antigravity proposal. Workers never use Git/VPS.

**Goal:** Hiện/Ẩn sáng rõ ở dark hover/focus, không thay phần đang đúng.
**Architecture:** một rule dark foreground trong CSS hiện có.
**Tech Stack:** vanilla CSS/JS, FastAPI, native Chrome/CDP, pytest.
**Spec:** `docs/superpowers/specs/2026-11-30-auth-password-toggle-contrast.md`.
**BASE:**04ff62e27584239eb1e9d527f36f9bf825607f7e.

note rõ là chia plan chi tiết ra thành từng spec kèm theo kết quả cần đạt
để qua spec khác,với spec đơn giản thì chạy nhiều spec một lúc,nếu spec
phức tạp thì làm từng spec.

## Constraints

Chỉ một exact CSSpair;mọibyte ngoài vùng/light/rest/background/font/
geometry/focusring/motion/JS/auth/backend/route/draft/ENV/provider/
wallet/Bot/engine/data giữ. Không helper refactor hoặc package mới.
Giữ native72/keyboard6 đã đạt theo sourcehash,không chạy lại để cộng số.

## Ordered steps, 2–5minutes each

1. [x] Measure actual3darkfocusRED;send1publicCSS+fullMAPpacketAG4ExtraHigh.
2. [x] JoinexactproposaloutsideR,native72PASS/24PNG/reviewNOFINDINGS.
3. [x] PR834fullydelivered;branchfromactualruntime04ff62e2.
4. [x] Add `tests/test_auth_password_toggle_contrast.py`, actual native
   CSS component:run against BASE -> expected2lightPASS2darkFAIL.
   No dependency or shared launcher changes. No auth/appserver.
5. [x] Apply exact one pair to `static/portal/portal-theme.css`; reverse
   restoresBASE and candidatehash matches spec. No authored extra rule.
6. [x] Add one component-test command after existing browser verification.
   Run one related CSS/auth/theme regression batch + new4nativecomponent;
   compare only observed BASEfail IDs, no rerun72 or keyboard6.
7. [x] Operations/originalcomparison/Tester6cases/master/R217-03,metadata/
   compile/protected/secret/scope review and prepush.
8. [ ] Sourcecommit,twoWebprovenance,onePR/exactHEADCI456actualPNG.
9. [ ] Mergeexacttree/exclusiveforwardWebdeploy/runtime8hash/assets/
   publicinteractivecontrast/progressreceipt/readback.

## Verify interface

The CSS component test consumes only committed raw CSS and the existing
Chrome path discovery helper. It does not import application or auth modules,
read ENV files, use real accounts or call external APIs. Native browser colors
and alpha feed an independent luminance formula; threshold4.5 is literal.
CI browser stage already owns Chrome/websockets; no new installation.
The full actual-app72proof is separate, not replaced by component proof.

ActualRED2PASS2FAIL;singleaggregate167PASS4FAIL3setupERROR.
Only7problemIDsrecheckedagainstimmutableBASE:allsame,0new.
Newcomponent4PASSwithinaggregate. Harnessclassificationfield corrected
fromcollectionErrors3tofixtureSetupErrors3;rawrecord/logheld.
No workerfailure/appcorrection/repeatedgreenfullbatch.

Metadata186tệp32PASS/1WindowsPOSIXunchanged/0new,compile2exit0;
main04ff62e2/Issue689OPEN/22labels/12required/branchPRrỗngđúng.
Localreview/gatestrướcpush,CI/delivery làbướctiếptheo.

## CI recovery, same PR835

- [x] Preserve failed CI46321740684 and its two exact-CSS failure IDs.
- [x] Identify the missing approved-CSS inverse in historical test input;
  measure the mirror Python RED case. Application remains exact c4691faa.
- [x] Add the pinned one-pair JS/Python test-only composition and pressure
  tests; one affected aggregate601Node/52PythonPASS,0FAIL.
  Old fixtures/assertions stay fixed; no native/app checks repeated.
- [ ] Review only amendment, refresh metadata/source evidence, push the
  same PR and require successful exact-head CI before delivery.
- [ ] Finish original step9; do not turn historical-test repair into an
  application rewrite or repeat accepted native/keyboard evidence.
