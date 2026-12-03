# WebApp — báo cáo trước push phần tách nhóm kiểm giao diện

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=WEBAPP-PRESENTATION-PARTITION-20261204
BASE_SHA=eebc8bbe3f39c90604b7b8496d7d0e4c44d4057f
BRANCH=codex/voice-studio-detail-cleanup-20261203
PUSH_GATE=READY_LOCAL; metadata/provenance phải xác minh trước push
TRACKER=Issue689/comment7394730325; dùng cùngPR859

## Phạm vi và nguyên nhân

CI47211501090 hoàn tất128nhómNode/9512test và44nhómPython/1853test,
không assertion lỗi quan sát được. Nhóm giao diện mất42m21 khiến job
vượt45phút ở criticalcontracts; browser/auth chưa chạy. Đây không phải
bằng chứng toànCI đạt và không đủ điều kiện phát hành ứng viên Voice.

Ứng viên chỉ chuyển nguyên172lệnh thành hai script90/82, matrixa/b.
Cả hai runner phải đạt trước Verify; authenticatedQA tiếp tục chờ Verify.
Giữ45phút mỗi job trình bày/Verify và30phút authenticatedQA.
Không sửa command/args/order trong mỗi nửa, test cũ, fixture hoặc hash.
Hai nửa đã đo21m15,186s/21m06,051s trên log cũ, không dự đoán CI mới.

Mã repo gồm workflow, hai script và một test mới. Tool biên nhận cục bộ
đổi điều kiện bắt buộc từ hai thành bốn job; các kiểm18page/456record/
PNG/hash/zeroerrors vẫn nguyên. Tool cục bộ không thuộc gói source push.

## Review và kiểm tại chỗ

Antigravity4ExtraHigh/xhigh trả toàn bộ code; Root chỉ áp proposal và
chuyển cơ học command bytes từ GitBASE. Thư mục làm việc khác không bị ghi.
Ứng dụng, auth/bridge, Bot/SubDub, provider/ví/PayOS/ENV, motion,
test/helper/fixture cũ và deployworkflow không đổi trong phần sửa này.

- Test mới nguyênR1 đã RED6/6 trước workflow, không lỗi import/harness.
- Relocation khớp172lệnh,90/82,64+64Node/26+18Python; Bashsyntaxđạt.
- Lượt sau áp:5/6đạt, một lỗi chọn vùngsetup trong test5; AntigravityR2
  sửa đúng hai testblock; cuối167dòngkhôngtrắng,6/6đạt715,8855ms.
-26hợp đồng workflow/governance/authmatrix/provenanceordering cũ đạt.
- Diffwhitespace và syntax tool biên nhận đạt.
- Review độc lậpCritical0/Important0/Minor0;172commandmismatches0,
  protectedVerify/authjobexact; không sửa thêm sau review.
- Metadata/provenance và CI mới còn mở tại mốc này.

Metadata đã đo lại286đường dẫn hiện hữu; chỉba hàng workflow vàhai
tài liệuTAI-LIEUđổi. Test metadata riêng1/1đạt0,91s; identities vàcác
trường ngoài sốđodòng/byte/hash giữ. Provenance được sinh từ commit
nguồn sạch sau khi chốt gói này, rồi xác minh trước push; chưa ghiPASS
cho bước chưa chạy trong bản báo cáo trước commit.

Không rerun172nhóm trên local khi mã ứng dụng và các command không đổi.
CI mới là nơi xác nhận cả hai runner, Verify và authenticatedQA hoàn tất.

## Ba cổng bàn giao trước push

1. Nghiệp vụ hiện hành đã cập nhật timeout và giới hạn phát hành trong
   `TAI-LIEU/01-NGHIEP-VU-VAN-HANH.md`; không nhận bản Voice đã lên Web.
2. Đối chiếu yêu cầu gốc “CI/ảnh/đăng nhập đầy đủ trên đúng bản” trong
   `TAI-LIEU/02-CHUC-NANG-GOC-VA-HIEN-TAI.md`; giữ mọi gate, không bỏ bài.
3. Phiên Tester hiện hữu `VOICE-DETAIL-CLARITY-20261203`, caseVD14,
   scope/spec/bằng chứng tại `KIEM-THU/PHIEN-VOICE-DETAIL-CLARITY-20261203.md`.
   Không tạo Issue/PR/Project cạnh tranh. Contract công khai đã đọc lại
   khớp4574ký tự trước khi cập nhật trạng thái cục bộ.

CI phải có đúng bốn jobSUCCESS trên cùngHEAD. Sau đó kiểm18page/
456record và474ảnh hiện hành, mergeđúngtree, Web-onlydeploy, runtime/
source/services/assets và tương tácWeb thực tế. Mọi trạng thái tách biệt.
Các mục UI/UX/locale/lifecycle/responsive/AX/offline/motion của goal
không bị thay thế bằng kết quả sửa đườngCI.

PROVIDER_CALLS=0
WALLET_MUTATIONS=0
PRODUCTION_DATA_MUTATIONS=0
DEPLOY=NO
LIVE_PASS=NOT_TESTED
WHOLE_GOAL_COMPLETE=false
