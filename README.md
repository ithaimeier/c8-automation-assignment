# E2E Automation Framework — Automation Exercise

End-to-end test automation framework for [Automation Exercise](https://automationexercise.com/), built with **Playwright** and **TypeScript**.

Technical assignment for a Senior QA Automation Engineer position.

## Quick Start

```bash
# Install dependencies
npm install
npx playwright install chromium

# Run all tests (3 parallel workers)
npx playwright test

# Run a specific test
npx playwright test tests/01-registration.spec.ts

# Run in headed mode (visible browser)
npx playwright test --headed

# View HTML report after a run
npx playwright show-report
```

## Test Scenarios

7 tests covering core e-commerce flows, organized by business priority:

| # | Test | Priority | Category |
|---|------|----------|----------|
| 1 | [User Registration — Happy Path](tests/01-registration.spec.ts) | P0 | Authentication |
| 2 | [Checkout with Login Gate](tests/02-checkout-login-gate.spec.ts) | P0 | Purchase Flow |
| 3 | [API-Authenticated Hybrid Purchase](tests/03-api-hybrid-purchase.spec.ts) | P0 | API-UI Hybrid (Bonus) |
| 4 | [Cart State Management](tests/04-cart-management.spec.ts) | P1 | Cart |
| 5 | [Product Search & Filter Refinement](tests/05-search-filter.spec.ts) | P1 | Product Discovery |
| 6 | [Registration Form Validations](tests/06-registration-validation.spec.ts) | P2 | Form Validation |
| 7 | [Contact Form with File Upload](tests/07-contact-form.spec.ts) | P2 | Support |

Full test plan with detailed steps and assertions: **[TEST_PLAN.md](TEST_PLAN.md)**

## Architecture

```
src/
├── pages/                  # Page Object Model
│   ├── BasePage.ts         # Shared navigation, logged-in state
│   ├── AuthPage.ts         # Login, signup, account info forms
│   ├── HomePage.ts         # Featured products, add to cart
│   ├── ProductsPage.ts     # Search, categories, brands
│   ├── ProductDetailPage.ts
│   ├── CartPage.ts         # Cart items, quantities, checkout gate
│   ├── CheckoutPage.ts     # Address, payment, order confirmation
│   └── ContactPage.ts      # Contact form, file upload
├── utils/
│   ├── test-data.ts        # User data generation, shared constants
│   └── api-helpers.ts      # API wrappers (create/delete/verify user)
├── global-setup.ts         # Creates global test user via API
└── global-teardown.ts      # Cleans up global test user
tests/
├── fixtures/
│   ├── test-fixtures.ts    # Custom fixtures (globalUser, ad-blocking)
│   └── sample-upload.txt   # File upload test data
├── 01-registration.spec.ts
├── ...
└── 07-contact-form.spec.ts
```

## Key Design Decisions

### Parallelism & Test Isolation
All 7 tests run in parallel (3 workers) without data conflicts:
- **Test 1** creates and deletes its own user (timestamp-unique email)
- **Tests 2, 3, 6** share a read-only global user created in global setup
- **Tests 4, 5, 7** require no authentication — fully independent

### Global Setup / Teardown
A shared test user is created via the API before all tests and deleted after. This avoids redundant UI-based signup in tests that only need an authenticated session.

### Ad Blocking
The target site serves Google Ads that overlay page content and interfere with click targets. A shared route-level blocker in the test fixture aborts ad-related network requests, solving this without fragile waits or workarounds.

### API-UI Hybrid Authentication (Bonus)
Test 3 demonstrates skipping the login UI by:
1. Verifying credentials via `POST /api/verifyLogin`
2. Submitting the login form programmatically via `page.evaluate()`
3. Extracting the authenticated storage state
4. Injecting it into a fresh browser context

This pattern is useful for tests that need authentication but aren't testing the login flow itself.

### Environment Management
Configuration via `.env` files (see `.env.example`). `BASE_URL` and `API_URL` are configurable for different environments.

## CI/CD

GitHub Actions workflow included (`.github/workflows/tests.yml`). The Playwright config adjusts retries for CI:
- **Workers**: 3 (parallel, same as local)
- **Retries**: 2 in CI (vs 1 locally, for more tolerance against environmental flakiness)
- **Artifacts**: HTML report and test results uploaded on every run

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `BASE_URL` | `https://automationexercise.com` | Target application URL |
| `API_URL` | `https://automationexercise.com/api` | API base URL |
| `CI` | — | Set automatically in CI; adjusts retries |
