# Local TB submission regression tests

Use the local UI and JS runner with WireMock. The TB15 journey also needs the uploader and its Compose dependencies for the biosecurity map. Start or restart the UI with these settings.

```sh
docker compose up -d wiremock cdp-uploader
export CASE_MANAGEMENT_URL=http://127.0.0.1:3100/qa-case-management
export DISINFECTANT_API_BASE_URL=http://127.0.0.1:3100
export UPLOADER_URL=http://localhost:7337 FILE_S3_BUCKET=apha FILE_S3_PATH=biosecurity-map
export SCOTLAND_ENABLED=true TRANSLATION_ENABLED=true CPH_VALIDATION_ENABLED=false
export DEFRA_ID_ENABLED=false AUTH_REQUIRED=false DEFRA_FORMS_ENABLED=false
export PROTOTYPE_MODE_ENABLED=false SESSION_CACHE_ENGINE=memory
npm run dev
```

In the test terminal, use the same Case Management URL.

```sh
CASE_MANAGEMENT_URL=http://127.0.0.1:3100/qa-case-management DEFRA_ID_ENABLED=false \
  npm run user-journey-test:js -- \
  --spec user-journey-tests/TB/submission-specs/scottishFarm.spec.js \
  --spec user-journey-tests/TB/submission-specs/scottishSlaughter.spec.js \
  --specFileRetries 0
```

The runner checks the local URL and its own environment before creating a stub. Start the UI with the same settings because the runner cannot check the server's configuration. The default base URL is `http://localhost:3000`.

- `scottishFarm.spec.js` checks Yes on the final application review and the outgoing TB15 licence type for an unrestricted Scottish origin. It also checks TB16 for a Scottish TB-restricted farm moving animals to an AFU.
- `scottishSlaughter.spec.js` checks TB24, the same-slaughter-date answer and the normalised slaughter date. The movement date is seven days ahead. The slaughter date uses 9 January next year to exercise leading zeros.

Each test submits through the UI and retrieves the recorded request using a unique Additional Information marker. Cleanup removes only that test's stub and requests. WireMock returns a synthetic reference without sending notifications or creating Salesforce cases.

Run the WireMock specs explicitly with the local JS runner. All BrowserStack configurations exclude tests and suites tagged `@submission`. Use this tag for any test that completes a submission or checks the confirmation page or payload. Keep review and validation tests untagged.

The DSFAAP-3167/3168/3169 UI specs use the same JS runner.

```sh
DEFRA_ID_ENABLED=false node node_modules/@wdio/cli/bin/wdio.js run user-journey-tests/TB/wdioJS.conf.js --spec user-journey-tests/TB/specs/destination/scottishSlaughter.spec.js
```
