#!/usr/bin/env bash
set -euo pipefail

node --test tests/image-composer-native-locale.test.mjs tests/image-composer-native-locale-history.test.mjs tests/image-composer-receipt-normalization.test.mjs tests/image-composer-receipt-pipeline.test.mjs tests/image-composer-results-locale.test.mjs tests/image-composer-feedback-locale.test.mjs tests/image-composer-feedback-actions.test.mjs tests/image-composer-other-routes.test.mjs
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_image_composer_native_text.py tests/test_image_composer_native_note.py tests/test_image_prompt_composer_portal_contracts.py
node --test tests/image-studio-locale-purity.test.mjs tests/image-studio-detail-locale-purity.test.mjs
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_audio_review_pending_historical_static.py tests/test_audio_review_visual_historical_static.py tests/test_audio_review_historical_static.py tests/test_media_fixed_feedback_historical_static.py tests/test_media_detail_historical_static.py tests/test_media_collection_historical_static.py
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_portal_required_warning_historical.py
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_shared_select_historical_static.py
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_vault_locale_shell.py
node --test tests/pdf-input-font16.test.mjs
node --test tests/pdf-merge-fields.test.mjs
node --test tests/pdf-merge-contrast.test.mjs
node --test tests/operation-reference-feedback.test.mjs
node --test tests/operation-reference-stale-feedback.test.mjs
node --test tests/image-resize-guidance.test.mjs
node --test tests/pdf-split-meta.test.mjs
python -m pytest --noconftest -q tests/test_pdf_split_meta_shell.py
node --test tests/image-resize-polish.test.mjs
node --test tests/image-resize-plain-copy.test.mjs
node --test tests/image-shared-plain-copy.test.mjs
node --test tests/image-edit-customer-copy.test.mjs tests/image-edit-customer-copy-source.test.mjs
node --test tests/pdf-compress-meta.test.mjs
node --test tests/pdf-compress-meta-source.test.mjs
node --test tests/image-to-pdf-guard.test.mjs tests/image-to-pdf-guard-source.test.mjs
node --test tests/image-enhance-help.test.mjs tests/image-enhance-help-source.test.mjs
node --test tests/image-to-pdf-meta.test.mjs tests/image-to-pdf-meta-source.test.mjs
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_image_to_pdf_meta_shell.py
node --test tests/image-enhance-meta.test.mjs tests/image-enhance-meta-source.test.mjs
node --test tests/document-ocr-customer-copy.test.mjs tests/document-ocr-customer-copy-source.test.mjs
node --test tests/image-resize-subtitle.test.mjs tests/image-resize-subtitle-source.test.mjs
node --test tests/vault-customer-copy.test.mjs tests/vault-customer-copy-source.test.mjs tests/vault-hint-contrast.test.mjs tests/vault-hint-contrast-history.test.mjs
node --test tests/image-enhance-headings.test.mjs tests/image-enhance-headings-source.test.mjs tests/documents-product-controls.test.mjs
node --test tests/image-resize-result-label.test.mjs tests/image-resize-result-label-source.test.mjs
node --test tests/image-history-state-copy.test.mjs tests/image-history-state-copy-source.test.mjs
node --test tests/image-history-ready-copy.test.mjs tests/image-history-customer-structure.test.mjs tests/image-history-outer-meta.test.mjs tests/image-history-refresh-feedback.test.mjs tests/image-history-retry-label.test.mjs tests/image-history-customer-cleanup-source.test.mjs
node --test tests/image-history-technical-cleanup.test.mjs tests/image-history-technical-cleanup-source.test.mjs
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_image_history_outer_meta_shell.py
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_image_enhance_meta_shell.py
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_pdf_compress_meta_shell.py
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_image_resize_control_height.py
python -m pytest --noconftest -q tests/test_image_resize_polish_shell.py
node --test tests/pdf-usability.test.mjs
node --test tests/document-card-metrics.test.mjs
node --test tests/document-card-display.test.mjs
node --test tests/pdf-split-readability.test.mjs
node --test tests/display-clutter.test.mjs
node --test tests/document-pdf-ui.test.mjs
node --test tests/document-card-copy.test.mjs
node --test tests/chat-date.test.mjs tests/chat-page-meta.test.mjs tests/chat-request-panel.test.mjs
node --test tests/chat-history.test.mjs
node --test tests/chat-context-label-contrast.test.mjs
node --test tests/chat-context-cards-turn.test.mjs
node --test tests/chat-context-section.test.mjs
node --test tests/chat-detail-summary-editor.test.mjs
node --test tests/chat-detail-controls.test.mjs
node --test tests/chat-dates-pages.test.mjs
node --test tests/chat-cards-customer-copy.test.mjs tests/chat-boundary-clarity.test.mjs tests/chat-boundary-grid.test.mjs
node --test tests/document-refresh-feedback.test.mjs tests/document-refresh-copy-snapshot.test.mjs tests/chat-light-label-contrast.test.mjs
node --test tests/chat-document-usable-copy.test.mjs tests/chat-root-doc-read-copy.test.mjs tests/chat-doc-root-access-locale.test.mjs
node --test tests/video-studio-vi-locale.test.mjs tests/video-uiux-locale-presentation.test.mjs tests/saved-video-detail-ui.test.mjs
node --test tests/video-form-id-namespace.test.mjs
node --test tests/account-product-emphasis.test.mjs tests/account-profile-locale-purity.test.mjs tests/account-support-locale-r1-red.test.mjs tests/landing-hero-emphasis-locale.test.mjs
node --test tests/account-dashboard-plain-language.test.mjs tests/customer-dashboard-locale-purity.test.mjs tests/account-plain-language-snapshot.test.mjs
node --test tests/dashboard-customer-copy.test.mjs tests/dashboard-customer-snapshot.test.mjs
python -m pytest --noconftest -q tests/test_account_center_locale_contracts.py tests/test_dashboard_workspace_command_center_contracts.py
node --test tests/video-planning-result-locale.test.mjs
node --test tests/video-motion-options-locale.test.mjs tests/video-roadmap-save-receipt.test.mjs tests/video-plan-confirmation-flow.test.mjs tests/video-long-form-compose-guard.test.mjs
node --test tests/video-motion-selected-name.test.mjs
node --test tests/video-planning-outer-locale.test.mjs
node --test tests/video-motion-actor-snapshot.test.mjs
node --test tests/video-planner-header-locale.test.mjs
node --test tests/video-inner-first-three-locale.test.mjs tests/video-inner-result-copy.test.mjs tests/video-inner-save-projection.test.mjs tests/video-inner-receipt-transport.test.mjs
python -m pytest --noconftest -q tests/test_video_prompt_planner_language_receipt.py
node --test tests/customer-publishing-operational-ui.test.mjs tests/customer-bridge-toast-copy.test.mjs tests/autopost-hub-product-controls.test.mjs tests/publishing-vietnamese-purity.test.mjs
python -m pytest --noconftest -q tests/test_publishing_locale_shell_contracts.py
node --test tests/video-useful-ui.test.mjs
node --test tests/remaining-planner-current-flow.test.mjs tests/remaining-planner-receipt-transport.test.mjs tests/remaining-planner-session-ownership.test.mjs tests/remaining-planner-cinematic-form.test.mjs tests/remaining-planner-feedback.test.mjs tests/remaining-planner-operation-feedback.test.mjs tests/remaining-planner-ui.test.mjs
node --test tests/last-two-planner-outer.test.mjs
node --test tests/generic-guard-toast-removal.test.mjs
node --test tests/last-two-image-session-ownership.test.mjs tests/last-two-receipt-transport.test.mjs tests/last-two-planner-results.test.mjs tests/last-two-dynamic-feedback.test.mjs tests/last-two-operation-feedback.test.mjs
node --test tests/reference-format-currentness.test.mjs
python -m pytest --noconftest -q tests/test_video_output_copy_locale.py tests/test_copyfast_image_motion_planner.py tests/test_copyfast_reference_format_planner.py
python -m pytest --noconftest -q tests/test_saved_video_plan_system_copy.py
python -m pytest --noconftest -q tests/test_navigation_optin_markup_regression.py tests/test_video_plan_mobile_font_contract.py
