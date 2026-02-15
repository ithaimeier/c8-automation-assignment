# E2E Automation Framework — Test Plan

## Target Application
**Automation Exercise** (https://automationexercise.com/) — a full-fledged e-commerce site for testing practice.

## Tech Stack
- **Framework**: Playwright (TypeScript)
- **Pattern**: Page Object Model (POM)
- **Environment Management**: dotenv with `.env` files
- **Parallelism**: 3 workers, fully parallel execution
- **CI/CD Ready**: Configurable retries for CI environments (2 retries in CI, 1 locally)

## Test Infrastructure

### Global Setup / Teardown
- **Before all tests**: A unique test user is created via the API (`POST /api/createAccount`) with a timestamp-based email to avoid collisions. User credentials are stored in a temporary JSON file consumed by tests.
- **After all tests**: The global user is deleted via the API (`DELETE /api/deleteAccount`) and the temp file is removed.
- **Idempotency**: Before creation, a delete is attempted to ensure no stale user exists.

### Ad Blocking
The site serves Google Ads that overlay page content and interfere with test interactions. Route-level blocking is applied in the shared test fixture to abort ad-related requests. Tests that create additional browser contexts (e.g., Test 3) apply the same blocking pattern separately, since new contexts don't inherit the fixture's routes.

### Parallelism Strategy
| Test | Mutates State? | Isolation Strategy |
|------|---------------|-------------------|
| Test 1 (Registration) | Yes — creates own user | Unique timestamp email, deletes account after |
| Test 2 (Checkout) | Session-scoped cart | Uses global user (read-only auth) |
| Test 3 (API Hybrid) | Session-scoped cart | Fresh browser context with injected storage state |
| Test 4 (Cart) | Session-scoped only | No login, cart is per-session |
| Test 5 (Search) | No (read-only) | Fully safe |
| Test 6 (Validation) | No (only invalid submissions) | Fully safe |
| Test 7 (Contact) | Sends contact message (no side effects on test data) | Fully safe |

---

## Test Scenarios

### Test 1: User Registration — Happy Path [P0]
**Category**: Authentication / Account Management
**Priority**: P0 — Core flow, release blocker
**File**: `tests/01-registration.spec.ts`

**Description**: Verifies the complete user registration journey through the UI.

**Steps**:
1. Navigate to Signup/Login page
2. Enter name and email in the New User Signup form
3. Fill all account information fields (title, password, DOB, address, etc.)
4. Submit and verify "Account Created!" confirmation
5. Verify "Logged in as [name]" in the navigation
6. Delete account and verify "Account Deleted!" confirmation

**Assertions**:
- Signup form is visible
- Account information form appears after initial signup
- Account creation success message is displayed
- User is logged in with correct name
- Account deletion confirmation is shown

---

### Test 2: Checkout with Login Gate [P0]
**Category**: E-commerce / Purchase Flow
**Priority**: P0 — Core revenue flow, release blocker
**File**: `tests/02-checkout-login-gate.spec.ts`

**Description**: Tests the "interrupted checkout" flow — a guest user adds items, attempts checkout, is prompted to login, logs in, then completes the purchase.

**Steps**:
1. Add 2 products to cart from the homepage
2. Navigate to cart, verify 2 items present
3. Click "Proceed To Checkout" — verify the login gate modal appears
4. Click "Register / Login" from the modal
5. Login with global test user credentials
6. Verify logged-in state
7. Return to cart and proceed to checkout (no modal this time)
8. Verify delivery and billing address sections
9. Add an order comment and place the order
10. Fill payment details and confirm
11. Verify "Order Placed!" confirmation

**Assertions**:
- Cart shows correct item count
- Login gate modal appears for unauthenticated user
- Login redirects back to the flow
- Checkout page displays address details
- Payment form accepts input
- Order confirmation is displayed

---

### Test 3: API-Authenticated Hybrid Purchase [P0] (Bonus)
**Category**: E-commerce / API-UI Hybrid
**Priority**: P0 — Core flow + demonstrates bonus challenge
**File**: `tests/03-api-hybrid-purchase.spec.ts`

**Description**: Demonstrates the bonus challenge — authenticates via API/programmatic means (skipping the login UI), injects the session state into a fresh browser context, and completes a purchase.

**Steps**:
1. Verify credentials via `POST /api/verifyLogin` API
2. Navigate to login page and submit form programmatically via `page.evaluate` (no UI interaction)
3. Save authenticated storage state
4. Create a **new browser context** with the injected storage state
5. Navigate to products — verify already logged in
6. Add a product to cart
7. Proceed to checkout (no login gate)
8. Verify delivery address contains the global user's first and last name
9. Place order, fill payment, confirm
10. Download invoice and verify filename

**Assertions**:
- API verifyLogin returns 200 with "User exists!"
- Programmatic login establishes session
- New context inherits authentication
- Checkout flows directly (no login gate)
- Delivery address contains registered user's name
- Invoice download succeeds

---

### Test 4: Cart State Management [P1]
**Category**: E-commerce / Cart
**Priority**: P1 — Important functionality
**File**: `tests/04-cart-management.spec.ts`

**Description**: Tests cart integrity — adding different items, adding the same item multiple times (quantity accumulation), verifying price calculations, and removing items.

**Steps**:
1. Add Product 1 (Blue Top, Rs. 500) with quantity 1
2. Add Product 2 (Men Tshirt, Rs. 400) with quantity 1
3. Add Product 1 **again** with quantity 2
4. Navigate to cart — verify 2 rows (items are merged)
5. Verify Blue Top has quantity 3 (1 + 2)
6. Verify Men Tshirt has quantity 1
7. Verify total for Blue Top is Rs. 1500 (500 × 3)
8. Verify total for Men Tshirt is Rs. 400 (400 × 1)
9. Remove Men Tshirt
10. Verify only Blue Top remains

**Assertions**:
- Same product additions merge into one row with accumulated quantity
- Price × quantity = correct total per row
- Item removal updates cart correctly
- Cart reflects accurate state after each operation

---

### Test 5: Product Search & Filter Refinement [P1]
**Category**: Product Discovery
**Priority**: P1 — Important for user experience
**File**: `tests/05-search-filter.spec.ts`

**Description**: Tests the product search and filtering flow — searching with results, refining by category and brand, and searching with a term that yields no results.

**Steps**:
1. Navigate to products page
2. Search for "Jeans" — verify multiple results, all containing "jeans" in the name
3. Navigate to Women > Tops category — verify category header and products
4. Click Polo brand — verify brand header and products
5. Search for a nonsense term — verify 0 results

**Assertions**:
- Search returns relevant results matching the keyword
- Category navigation filters products correctly
- Brand navigation filters products correctly
- Empty search returns no products (graceful handling)

---

### Test 6: Registration Form Validations — Negative Cases [P2]
**Category**: Form Validation / Security
**Priority**: P2 — Supporting feature
**File**: `tests/06-registration-validation.spec.ts`

**Description**: Tests that the registration form properly validates input and rejects invalid submissions.

**Steps** (single test, sequential validations):
1. Empty name — submit with email only → stays on login page (HTML5 required validation)
2. Empty email — submit with name only → stays on login page (HTML5 required validation)
3. Invalid email format — submit with "invalid-email-format" → stays on login page (HTML5 email validation)
4. Duplicate email — attempt signup with the global user's already-registered email → "Email Address already exist!" error

**Assertions**:
- HTML5 validation prevents submission with missing/invalid fields
- Server-side duplicate email error is displayed
- User remains on the login page after invalid submissions

---

### Test 7: Contact Form with File Upload [P2]
**Category**: Support / Communication
**Priority**: P2 — Supporting feature
**File**: `tests/07-contact-form.spec.ts`

**Description**: Tests the contact form submission including file upload, and validates that required fields are enforced.

**Steps** (single test, negative before positive):
1. **(Negative)** Submit with only name field filled → form stays on page, no success message (HTML5 email validation)
2. **(Positive)** Fill all fields (name, email, subject, message) + upload a file attachment
3. Submit the form (browser confirmation dialog handled automatically)
4. Verify success message appears

**Assertions**:
- "Get In Touch" header is visible
- HTML5 validation prevents submission with missing required fields
- Form accepts all field inputs and file attachment
- Success message appears after valid submission

---

## Priority Definitions

| Priority | Meaning | Release Blocker? |
|----------|---------|-----------------|
| **P0** | Core business flow — if broken, users cannot register, login, or purchase | Yes |
| **P1** | Important functionality — degraded experience, workarounds may exist | Conditional |
| **P2** | Supporting features — low business impact if temporarily broken | No |

## Page Objects

| Page Object | File | Covers |
|------------|------|--------|
| `BasePage` | `src/pages/BasePage.ts` | Shared navigation, logged-in state |
| `AuthPage` | `src/pages/AuthPage.ts` | Login, signup, account info forms |
| `HomePage` | `src/pages/HomePage.ts` | Featured products, add to cart |
| `ProductsPage` | `src/pages/ProductsPage.ts` | Search, categories, brands, product listing |
| `ProductDetailPage` | `src/pages/ProductDetailPage.ts` | Product info, quantity, add to cart |
| `CartPage` | `src/pages/CartPage.ts` | Cart items, quantities, remove, checkout |
| `CheckoutPage` | `src/pages/CheckoutPage.ts` | Address, order review, payment, confirmation |
| `ContactPage` | `src/pages/ContactPage.ts` | Contact form, file upload |

## Running the Tests

```bash
# Install dependencies
npm install
npx playwright install chromium

# Run all tests
npx playwright test

# Run a specific test
npx playwright test tests/01-registration.spec.ts

# Run with HTML report
npx playwright test --reporter=html

# Run in headed mode (visible browser)
npx playwright test --headed
```
