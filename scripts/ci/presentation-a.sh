#!/usr/bin/env bash
set -euo pipefail

node --test tests/voice-upload-selection-copy.test.mjs tests/voice-upload-selection-history.test.mjs
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_voice_upload_selection_historical.py
node --test tests/voice-flow-natural-guidance.test.mjs
node --test tests/voice-flow-natural-guidance-history.test.mjs
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_voice_flow_natural_guidance_historical.py
node --test tests/voice-steps-natural-guidance.test.mjs
node --test tests/voice-steps-natural-guidance-history.test.mjs
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_voice_steps_natural_guidance_historical.py tests/test_voice_steps_noop_identity.py
node --test tests/voice-stt-form-presentation.test.mjs
node --test tests/voice-library-natural-guidance.test.mjs
node --test tests/voice-library-natural-guidance-history.test.mjs
node --test tests/voice-library-history-memo.test.mjs
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_voice_library_natural_guidance_historical.py
node --test tests/voice-natural-guidance.test.mjs
node --test tests/voice-natural-guidance-history.test.mjs
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_voice_natural_guidance_historical.py
node --test tests/voice-speed-preset-locale.test.mjs
node --test tests/workspace-draft-stale-session.test.mjs
node --test tests/workspace-current401-history.test.mjs tests/workspace-draft-native-alias-history.test.mjs tests/workspace-draft-feedback-history.test.mjs
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_workspace_current401_historical.py tests/test_workspace_draft_native_alias_historical.py tests/test_workspace_draft_feedback_historical.py
node --test tests/auth-toggle-contrast-history.test.mjs
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_auth_toggle_contrast_historical.py
node --test tests/auth-native-validation-locale.test.mjs tests/auth-native-validation-events.test.mjs tests/auth-native-validation-history.test.mjs
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_auth_native_validation_historical.py
node --test tests/auth-telegram-errors-locale.test.mjs tests/auth-telegram-toasts-locale.test.mjs tests/auth-telegram-feedback-history.test.mjs
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_auth_telegram_feedback_historical.py
node --test tests/auth-mfa-errors-locale.test.mjs tests/auth-signin-success-locale.test.mjs tests/auth-mfa-feedback-history.test.mjs
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_auth_mfa_feedback_historical.py
node --test tests/auth-register-feedback-locale.test.mjs tests/auth-register-feedback-history.test.mjs
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_auth_register_feedback_historical.py
node --test tests/auth-login-error-locale.test.mjs tests/auth-login-error-history.test.mjs
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_auth_login_error_historical.py
node --test tests/public-auth-natural-copy.test.mjs tests/public-auth-brand-subtitle.test.mjs tests/public-auth-natural-history.test.mjs
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_public_auth_natural_historical.py
node --test tests/logout-locale-return.test.mjs tests/logout-locale-historical.test.mjs
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_logout_locale_historical.py
node --test tests/document-workspace-natural-copy.test.mjs tests/document-natural-copy-history.test.mjs
node --test tests/customer-language-cleanup.test.mjs tests/customer-language-cleanup-history.test.mjs
node --test tests/document-translation-customer-wording.test.mjs tests/document-translation-history-pressure.test.mjs
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_document_translation_copy_historical.py
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_customer_language_cleanup_historical.py
node --test tests/customer-natural-followup-copy.test.mjs tests/customer-natural-followup-history.test.mjs
node --test tests/auth-return-html-targets.test.mjs tests/auth-return-historical.test.mjs
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_auth_return_historical.py
node --test tests/pdf-customer-cleanup.test.mjs
node --test tests/pdf-utilities-customer-copy.test.mjs tests/pdf-utilities-customer-copy-source.test.mjs
node --test tests/image-edit-customer-copy.test.mjs tests/image-edit-customer-copy-source.test.mjs
node --test tests/document-convert-customer-copy.test.mjs tests/document-convert-customer-copy-source.test.mjs
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_document_convert_locale_shell.py tests/test_document_convert_historical_static.py tests/test_document_operation_portal_contracts.py
node --test tests/document-ocr-customer-copy.test.mjs tests/document-ocr-customer-copy-source.test.mjs
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_document_ocr_locale_shell.py
node --test tests/vault-customer-copy.test.mjs tests/vault-customer-copy-source.test.mjs tests/vault-hint-contrast.test.mjs tests/vault-hint-contrast-history.test.mjs
node --test tests/vault-action-*.test.mjs
node --test tests/shared-select-labels.test.mjs tests/shared-select-labels-source.test.mjs tests/shared-select-reminder-title.test.mjs tests/shared-select-reminder-title-source.test.mjs
node --test tests/vault-project-options.test.mjs tests/vault-project-options-source.test.mjs
node --test tests/media-collection-locale.test.mjs tests/media-collection-locale-source.test.mjs tests/media-collection-locale-snapshot.test.mjs
node --test tests/media-read-feedback.test.mjs tests/media-read-feedback-source.test.mjs tests/media-read-feedback-snapshot.test.mjs
node --test tests/media-audio-read-feedback.test.mjs tests/media-audio-read-feedback-source.test.mjs tests/media-audio-read-feedback-snapshot.test.mjs
node --test tests/media-audio-pagination-locale.test.mjs tests/media-detail-customer-copy.test.mjs tests/media-detail-form-labels.test.mjs tests/media-detail-customer-copy-source.test.mjs
node --test tests/media-fixed-feedback.test.mjs tests/media-fixed-feedback-actions.test.mjs tests/media-fixed-feedback-error-boundaries.test.mjs tests/media-fixed-feedback-source.test.mjs tests/media-fixed-feedback-snapshot.test.mjs
node --test tests/audio-review-feedback.test.mjs tests/audio-review-result-copy.test.mjs tests/audio-review-feedback-source.test.mjs tests/audio-review-snapshot.test.mjs tests/audio-review-visual-locale.test.mjs tests/audio-review-readability.test.mjs tests/audio-review-pending-feedback.test.mjs tests/audio-review-pending-source.test.mjs tests/audio-review-pending-snapshot.test.mjs
node --test tests/portal-required-warning.test.mjs tests/portal-required-warning-source.test.mjs
node --test tests/image-studio-create-fields-locale.test.mjs
node --test tests/image-studio-option-labels.test.mjs
node --test tests/image-studio-presentation.test.mjs
node --test tests/image-studio-detail-customer-copy.test.mjs
node --test tests/image-studio-read-feedback.test.mjs
node --test tests/image-studio-detail-loading.test.mjs
node --test tests/image-studio-detail-draft.test.mjs
node --test tests/image-studio-locale-copy.test.mjs
node --test tests/image-studio-root-metadata.test.mjs
node --test tests/image-studio-root-heading.test.mjs
node --test tests/image-studio-validation.test.mjs
node --test tests/free-tools-readable-colors.test.mjs
node --test tests/native-label-recovery.test.mjs tests/native-label-recovery-source.test.mjs tests/native-subdub-extension.test.mjs
node --test tests/feature-catalog-video-native.test.mjs tests/feature-catalog-video-native-history.test.mjs tests/feature-catalog-customer-card-locale.test.mjs tests/feature-catalog-account-taxonomy.test.mjs
node --test tests/feature-catalog-descriptions108.test.mjs tests/feature-catalog-descriptions108-history.test.mjs
node --test tests/feature-catalog-full-bundle135.test.mjs tests/feature-catalog-full-bundle135-history.test.mjs tests/feature-catalog-full-bundle135-documents.test.mjs
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_feature_catalog_full_bundle135_historical.py
node --test tests/feature-family-native-chrome.test.mjs tests/feature-family-native-chrome-history.test.mjs
node --test tests/feature-family-readability.test.mjs tests/feature-family-readability-history.test.mjs
node --test tests/gallery-customer-copy.test.mjs tests/gallery-customer-copy-history.test.mjs tests/gallery-customer-copy-protected-routes.test.mjs
node --test tests/gallery-readability.test.mjs tests/gallery-readability-history.test.mjs
node --test tests/gallery-native-taxonomy.test.mjs tests/gallery-native-currentness.test.mjs tests/gallery-native-history.test.mjs tests/gallery-native-runtime-history.test.mjs tests/admin-guard-customer-copy.test.mjs tests/admin-guard-customer-copy-history.test.mjs
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_gallery_native_locale.py tests/test_gallery_native_transport_historical.py tests/test_gallery_native_historical.py tests/test_admin_guard_customer_copy_historical.py
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_gallery_customer_copy_historical.py
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_gallery_readability_historical.py
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_feature_family_readability_historical.py
python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_feature_family_native_chrome_historical.py
python -m pytest --noconftest -q tests/test_free_tools_readable_colors_historical.py
