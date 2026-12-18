# Local submission regression tests

Use the existing local UI and JS runner with the repository's WireMock service. In the application terminal, export this configuration before starting the UI:

```sh
docker compose start wiremock
export CASE_MANAGEMENT_URL=http://127.0.0.1:3100/qa-case-management
export SCOTLAND_ENABLED=true TRANSLATION_ENABLED=true CPH_VALIDATION_ENABLED=false
export DEFRA_ID_ENABLED=false AUTH_REQUIRED=false DEFRA_FORMS_ENABLED=false
export PROTOTYPE_MODE_ENABLED=false SESSION_CACHE_ENGINE=memory
npm run dev
```

Restart an existing UI with these settings before running submission tests. In the test terminal, use the same Case Management URL:

```sh
CASE_MANAGEMENT_URL=http://127.0.0.1:3100/qa-case-management DEFRA_ID_ENABLED=false \
  npm run user-journey-test:js -- \
  --spec user-journey-tests/TB/submission-specs/scottishSlaughter.spec.js \
  --specFileRetries 0
```

The tests use the UI at the runner's usual `http://localhost:3000` base URL. Use `--baseUrl` if the local UI runs on another port. The submission spec is outside the default JS and BrowserStack spec globs and must be selected explicitly. The local URL and runner environment are checked before creating a stub; the UI must also have been started with the configuration above.

The Scottish restricted holding uses synthetic CPH `66/345/6789`; the English control uses `12/345/6789`. Destination and applicant details reuse the TB journey fixtures, with an `example.com` email for submission. The movement date is generated seven days ahead at runtime. The slaughter-date normalisation fixture uses 9 January next year so it always exercises leading zeros in both Day and Month, with surrounding whitespace in all three fields.

Each test creates a WireMock stub matching its unique Additional Information marker, completes the normal UI declaration and Submit steps, and reads the recorded request. The assertions check TB24, the same-slaughter-date answer, and the separate date's question, normalised values and display text. Cleanup removes only that test's stub and requests. The tests do not start or stop the UI or WireMock.

WireMock returns a synthetic reference without sending notifications or creating Salesforce cases. These checks verify outgoing questionnaire data; Salesforce read-back and the caseworker Application Questionnaire display are unavailable in this setup.

The DSFAAP-3167/3168/3169 UI specs use the same existing JS runner:

```sh
DEFRA_ID_ENABLED=false node node_modules/@wdio/cli/bin/wdio.js run user-journey-tests/TB/wdioJS.conf.js --spec user-journey-tests/TB/specs/destination/scottishSlaughter.spec.js
```
