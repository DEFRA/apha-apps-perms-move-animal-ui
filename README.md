# apha-apps-perms-move-animal-ui

[![Security Rating](https://sonarcloud.io/api/project_badges/measure?project=DEFRA_apha-apps-perms-move-animal-ui&metric=security_rating)](https://sonarcloud.io/summary/new_code?id=DEFRA_apha-apps-perms-move-animal-ui)
[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=DEFRA_apha-apps-perms-move-animal-ui&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=DEFRA_apha-apps-perms-move-animal-ui)
[![Coverage](https://sonarcloud.io/api/project_badges/measure?project=DEFRA_apha-apps-perms-move-animal-ui&metric=coverage)](https://sonarcloud.io/summary/new_code?id=DEFRA_apha-apps-perms-move-animal-ui)
[![Publish Workflow Status](https://github.com/DEFRA/apha-apps-perms-move-animal-ui/actions/workflows/publish.yml/badge.svg)](https://github.com/DEFRA/apha-apps-perms-move-animal-ui/actions/workflows/publish.yml)
[![Run Tests Browserstack (core) Status](https://github.com/DEFRA/apha-apps-perms-move-animal-ui/actions/workflows/run-tests-browserstack-core.yaml/badge.svg)](https://github.com/DEFRA/apha-apps-perms-move-animal-ui/actions/workflows/run-tests-browserstack-core.yaml)
[![Run Tests Browserstack (desktop) Status](https://github.com/DEFRA/apha-apps-perms-move-animal-ui/actions/workflows/run-tests-browserstack-desktop.yaml/badge.svg)](https://github.com/DEFRA/apha-apps-perms-move-animal-ui/actions/workflows/run-tests-browserstack-desktop.yaml)
[![Run Tests Browserstack (mobile) Status](https://github.com/DEFRA/apha-apps-perms-move-animal-ui/actions/workflows/run-tests-browserstack-mobile.yaml/badge.svg)](https://github.com/DEFRA/apha-apps-perms-move-animal-ui/actions/workflows/run-tests-browserstack-mobile.yaml)

Frontend to the 'Move animals under disease controls' service. It's purpose is to allow applicants to apply for licences to move animals, when such movements may be restricted due to disease outbreaks.

- [apha-apps-perms-move-animal-ui](#apha-apps-perms-move-animal-ui)
  - [Architecture Diagram](#architecture-diagram)
  - [Journey versioning](#journey-versioning)
  - [Requirements](#requirements)
    - [Node.js](#nodejs)
  - [Server-side Caching](#server-side-caching)
  - [Redis](#redis)
  - [Local Development](#local-development)
    - [Setup](#setup)
    - [Development](#development)
    - [Plop scaffolding](#plop-scaffolding)
    - [Production](#production)
    - [Npm scripts](#npm-scripts)
    - [Update dependencies](#update-dependencies)
    - [Formatting](#formatting)
      - [Windows prettier issue](#windows-prettier-issue)
  - [Docker](#docker)
    - [Development image](#development-image)
    - [Production image](#production-image)
    - [Docker Compose](#docker-compose)
  - [Licence](#licence)
    - [About the licence](#about-the-licence)

## Architecture Diagram

![Milestone 1 - architecture_2025-01-28_14-47-11](https://github.com/user-attachments/assets/ea1c0cb5-fd91-4fd8-82c6-78b5b95aee6b)

## Journey versioning

This repository includes several application journeys (represented by instances of `ApplicationModel`), each of which with a `journeyId` and `journeyVersion` field.

The `journeyVersion` captures changes that may alter downstream processing, and has the following policy:

- increment the **major** version field when:

  - changing the section a question belongs to
  - changing the questionKey
  - changing the flow so that a question that was always asked for is now only sometimes asked for
  - changing questionKey’s answer type (e.g. from text box to checkboxes)
  - altering/removing existing value for a radio or checkbox type

- increment the **minor** version field when:
  - adding a new question(s)
  - adding a new radio button option or a new checkbox option
  - changing the routing so that a page that is sometimes asked for is now asked for under different circumstances
  - changing the routing so that a page that is sometimes asked for is now always asked for
  - changing the conditions under which radio options / checkbox options are shown
  - removing checkbox or radio button options

## Requirements

### Node.js

Please install [Node.js](http://nodejs.org/) `>= v24.0.0 < v25` and [npm](https://nodejs.org/) `>=10.9.0 <11.6.4`. You will find it
easier to use the Node Version Manager [nvm](https://github.com/creationix/nvm)

To use the correct version of Node.js for this application, via nvm:

```bash
cd apha-apps-perms-move-animal-ui
nvm use
```

## Server-side Caching

We use Catbox for server-side caching. By default the service will use CatboxRedis when deployed and CatboxMemory for
local development.
You can override the default behaviour by setting the `SESSION_CACHE_ENGINE` environment variable to either `redis` or
`memory`.

Please note: CatboxMemory (`memory`) is _not_ suitable for production use! The cache will not be shared between each
instance of the service and it will not persist between restarts.

## Redis

Redis is an in-memory key-value store. Every instance of a service has access to the same Redis key-value store similar
to how services might have a database (or MongoDB). All frontend services are given access to a namespaced prefixed that
matches the service name. e.g. `my-service` will have access to everything in Redis that is prefixed with `my-service`.

If your service does not require a session cache to be shared between instances or if you don't require Redis, you can
disable setting `SESSION_CACHE_ENGINE=false` or changing the default value in `~/src/config/index.js`.

## Local Development

### Setup

Install application dependencies:

```bash
npm install
```

### Development

Initially to enable PDF compression you will need to install GhostScript onto your local machine
you will then need export a new environment variable that points to the binary

On MacOS machine running zsh this can all be achieved by running

```bash
brew install ghostscript
echo "\rexport GS_BINARY=$(which gs)" >> .envrc
direnv allow
```

To bring up dependencies run:

```bash
docker compose up -d
docker kill apha-apps-perms-move-animal-ui-your-frontend-1
```

To run the application in `development` mode run:

```bash
npm run dev
```

In order to use customer identity/oidc the following environment variables need to be set

```bash
DEFRA_ID_ENABLED=true
DEFRA_ID_OIDC_CONFIGURATION_URL=https://your-account.cpdev.cui.defra.gov.uk/idphub/b2c/b2c_1a_cui_cpdev_signupsignin/.well-known/openid-configuration
DEFRA_ID_SERVICE_ID=value_to_be_provided_by_tech_team
DEFRA_ID_CLIENT_ID=value_to_be_provided_by_tech_team
DEFRA_ID_CLIENT_SECRET=value_to_be_provided_by_tech_team
```

The email address provided will need to be added to a guest list for it to be accepted by notify.

In order to upload files, you need the following environment variables:

```bash
UPLOADER_URL=http://localhost:7337
UPLOADER_URL=http://localhost:7337
FILE_S3_BUCKET=apha
FILE_S3_PATH=biosecurity-map
CONSUMER_BUCKETS=apha
MOCK_VIRUS_SCAN_ENABLED=false
```

The additional information answer in the TB journey (`/destination/any-additional-info`) is limited to 255 characters, in line with the Salesforce field limit. To change the limit (the error message follows it), set the following environment variable:

```bash
ADDITIONAL_INFO_MAX_LENGTH=255
```

To enable domain-based homepage redirects (for multi-domain deployments), set the following environment variables:

```bash
HOMEPAGE_SERVICE_GOV_UK_DOMAIN=move-animals-under-disease-controls.service.gov.uk
HOMEPAGE_SERVICE_GOV_UK_REDIRECT_URL=https://www.gov.uk/guidance/bovine-tb-move-animals-under-disease-controls
```

When both variables are set:

- **Homepage redirect**: Requests to the homepage (GET /) from the configured service.gov.uk domain will be redirected to the specified URL
- **Header link**: The service name link in the header will also use the redirect URL for users on the service.gov.uk domain

Requests from other domains (e.g., defra.gov.uk, localhost) will show the standard homepage with the normal header link behavior. If either variable is not set, the redirect functionality is disabled.

### Plop scaffolding

Use [Plop](https://plopjs.com/) to scaffold new journeys, sections and pages so that naming, validation and file locations stay consistent with the existing structure. Run it from the project root:

```bash
npx plop
```

You will be prompted for details drawn from the helpers in `prompts/*.js`. These prompts enforce things like alphabetic keys, sanitised URL paths and the available journeys (`tb`, `exotics`, `fmd`). Choose one of the generators to create the matching files:

- `Question page` creates controller, test and view files under `src/server/<journey>/<section>/<question>/`. It asks for question text, hint, journey, section (only directories with a `section.js` are listed), question type and URL path, then runs `npx eslint` on the new files. Add the page to the parent section's `index.js` and complete any `//TEMPLATE-TODO` markers.
- `Section` scaffolds a new section folder with `section.js`, tests and a stub `check-answers` handler, then lints the files. Update the enclosing journey's `index.js` and resolve the `//TEMPLATE-TODO` markers called out in the generated files.
- `Exit page` builds an exit page (controller, test and Nunjucks view) for the selected journey and section, using the prompts to capture the page key, heading and URL path.
- `Content page` creates a simple static content page trio (`index.js`, test and view) for the chosen journey, ensuring the page name remains alphabetic and properly cased.
- `Stub page` generates a minimal controller that can be referenced from `nextPage` logic. Provide the journey, section, question key and destination path when prompted.

After any generator finishes you may tailor the output in `src/server/...` as required, but keep the naming conventions imposed by the prompts. If you need a new journey option or different validation behaviour, edit the relevant files in `prompts/` (for example `prompts/journey-prompt.js`) and adjust `plopfile.js` accordingly.

### Production

To mimic the application running in `production` mode locally run:

```bash
npm start
```

### Npm scripts

All available Npm scripts can be seen in [package.json](./package.json)
To view them in your command line run:

```bash
npm run
```

### Update dependencies

To update dependencies use [npm-check-updates](https://github.com/raineorshine/npm-check-updates):

> The following script is a good start. Check out all the options on
> the [npm-check-updates](https://github.com/raineorshine/npm-check-updates)

```bash
ncu --interactive --format group
```

### Formatting

#### Windows prettier issue

If you are having issues with formatting of line breaks on Windows update your global git config by running:

```bash
git config --global core.autocrlf false
```

## Docker

### Development image

Build:

```bash
docker build --target development --no-cache --tag apha-apps-perms-move-animal-ui:development .
```

Run:

```bash
docker run -p 3000:3000 apha-apps-perms-move-animal-ui:development
```

### Production image

Build:

```bash
docker build --no-cache --tag apha-apps-perms-move-animal-ui .
```

Run:

```bash
docker run -p 3000:3000 apha-apps-perms-move-animal-ui
```

### Docker Compose

A local environment with:

- Localstack for AWS services (S3, SQS)
- Redis
- MongoDB
- This service.
- A commented out backend example.

```bash
docker compose up --build -d
```

## Licence

THIS INFORMATION IS LICENSED UNDER THE CONDITIONS OF THE OPEN GOVERNMENT LICENCE found at:

<http://www.nationalarchives.gov.uk/doc/open-government-licence/version/3>

The following attribution statement MUST be cited in your products and applications when using this information.

> Contains public sector information licensed under the Open Government license v3

### About the licence

The Open Government Licence (OGL) was developed by the Controller of Her Majesty's Stationery Office (HMSO) to enable
information providers in the public sector to license the use and re-use of their information under a common open
licence.

It is designed to encourage use and re-use of information freely and flexibly, with only a few conditions.

.
