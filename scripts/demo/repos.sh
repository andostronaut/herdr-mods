#!/bin/sh
# The demo's project, made here from nothing: acme-web, a storefront, with a local remote and
# three worktrees beside it, as Herdrail's demo lists them. pollock (you/checkout-flow) is the one
# in view: two commits ahead of its upstream, with edits under way. `repos.sh <home>`.
set -eu
home=$1
work=$home/work remotes=$home/remotes trees=$home/worktrees/acme-web
mkdir -p "$work" "$remotes" "$trees"
now=$(date +%s)
# A commit `minutes` ago, so the history reads like a few days of work.
commit() { GIT_AUTHOR_DATE="$((now - $1 * 60)) +0000" GIT_COMMITTER_DATE="$((now - $1 * 60)) +0000" git commit -q -m "$2"; }
put() { mkdir -p "$(dirname "$1")"; cat > "$1"; }
# A file last changed `minutes` ago, for Herdshelf's newest-first list (macOS date).
aged() { touch -t "$(date -r $((now - $1 * 60)) +%Y%m%d%H%M.%S)" "$2"; }

git init -q -b main "$work/acme-web"
cd "$work/acme-web"
put README.md <<'EOF'
# acme-web

The Acme storefront: products, search, cart and checkout.
EOF
put .gitignore <<'EOF'
node_modules/
.playwright-mcp/
EOF
put package.json <<'EOF'
{ "name": "acme-web", "private": true, "scripts": { "dev": "vite", "test": "vitest" } }
EOF
put src/main.tsx <<'EOF'
import { App } from "./App";
createRoot(document.getElementById("root")!).render(<App />);
EOF
git add -A && commit 7200 "Start the storefront"
put src/products/List.tsx <<'EOF'
export function ProductList({ products }) {
  return <ul>{products.map((p) => <ProductCard key={p.id} product={p} />)}</ul>;
}
EOF
git add -A && commit 5800 "List products with their cards"
put src/checkout/Cart.tsx <<'EOF'
export function Cart({ items }) {
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  return <section>{items.map((i) => <CartRow key={i.id} item={i} />)}<Total value={total} /></section>;
}
EOF
git add -A && commit 4300 "Add the cart"
put src/auth/SignIn.tsx <<'EOF'
export function SignIn() {
  return <form><EmailField /><button>Send me a link</button></form>;
}
EOF
git add -A && commit 2900 "Sign in with an email link"
put src/products/Search.tsx <<'EOF'
export function Search({ query, onChange }) {
  return <input type="search" value={query} onChange={(e) => onChange(e.target.value)} />;
}
EOF
git add -A && commit 1500 "Search the catalog"

git clone -q --bare "$work/acme-web" "$remotes/acme-web.git"
git remote add origin "$remotes/acme-web.git"
git fetch -q origin
git branch -q -u origin/main

# pollock: the checkout redesign, one commit pushed and two more on the way.
git worktree add -q -b you/checkout-flow "$trees/pollock" main
cd "$trees/pollock"
put src/checkout/Checkout.tsx <<'EOF'
export function Checkout() {
  return <main className="checkout"><AddressForm /><PaymentForm /></main>;
}
EOF
put docs/checkout-plan.md <<'EOF'
# Checkout on one page

Address and payment side by side, the cart summary beside them, so a customer sees the whole
order before paying.

1. One page: the address form and the payment form share a row.
2. The cart summary moves into the right column and follows the scroll.
3. Validation runs per step; the Pay button waits for both forms.
4. A review step after payment, for orders over $500.
EOF
git add -A && commit 95 "Checkout on one page"
git push -q -u origin you/checkout-flow
put src/checkout/AddressForm.tsx <<'EOF'
export function AddressForm() {
  return <fieldset><legend>Delivery</legend><Field name="street" /><Field name="city" /></fieldset>;
}
EOF
put docs/payment-flow.svg <<'EOF'
<svg xmlns="http://www.w3.org/2000/svg" width="560" height="120" font-family="Helvetica, Arial" font-size="15"><g fill="#eef2ff" stroke="#6366f1" stroke-width="2"><rect x="10" y="40" width="110" height="44" rx="10"/><rect x="150" y="40" width="110" height="44" rx="10"/><rect x="290" y="40" width="110" height="44" rx="10"/><rect x="430" y="40" width="110" height="44" rx="10"/></g><g fill="#312e81" text-anchor="middle"><text x="65" y="67">Cart</text><text x="205" y="67">Address</text><text x="345" y="67">Payment</text><text x="485" y="67">Review</text></g><g stroke="#6366f1" stroke-width="2"><path d="M120 62h30M260 62h30M400 62h30"/></g></svg>
EOF
git add -A && commit 42 "Address form beside the payment step"
put src/checkout/PaymentForm.tsx <<'EOF'
export function PaymentForm() {
  return <fieldset><legend>Payment</legend><CardField /><button>Pay</button></fieldset>;
}
EOF
git add -A && commit 18 "Validate the payment step"
# Under way: the cart restyled, a test begun and staged, a note not yet added.
cat >> src/checkout/Cart.tsx <<'EOF'
export const cartLayout = "summary-beside-forms";
EOF
cat >> src/checkout/Checkout.tsx <<'EOF'
export const steps = ["address", "payment", "review"];
EOF
put src/checkout/Checkout.test.tsx <<'EOF'
test("shows address and payment side by side", () => {});
EOF
git add src/checkout/Checkout.test.tsx
put NOTES.md <<'EOF'
Ask design about the review step.
EOF
# What the agent left: its plan and diagram (committed), a note, and Playwright's screenshots,
# which git ignores.
if command -v magick >/dev/null 2>&1; then
  mkdir -p .playwright-mcp
  for shot in desktop:1280x800 mobile:390x844; do
    name=${shot%%:*} size=${shot#*:}
    magick -size "$size" xc:'#f8f7f4' -fill '#1f2937' -draw 'rectangle 0,0 2000,56' \
      -fill '#ffffff' -stroke '#e5e7eb' -draw 'roundrectangle 24,88 620,700 14,14' -draw 'roundrectangle 652,88 1256,700 14,14' \
      -stroke none -fill '#d1d5db' -draw 'rectangle 56,130 400,146' -draw 'rectangle 56,180 560,204' -draw 'rectangle 56,230 560,254' \
      -draw 'rectangle 684,130 1000,146' -draw 'rectangle 684,180 1224,204' -fill '#4f46e5' -draw 'roundrectangle 684,600 1224,650 10,10' \
      ".playwright-mcp/checkout-$name.png"
  done
  aged 3 .playwright-mcp/checkout-desktop.png
  aged 2 .playwright-mcp/checkout-mobile.png
fi
aged 6 NOTES.md
aged 42 docs/payment-flow.svg
aged 95 docs/checkout-plan.md

# Herdpad's notes for acme-web, in its main checkout and shared by its worktrees, out of git like
# the real ones.
pad=$work/acme-web/.herdpad
put "$pad"/.gitignore <<'EOF'
# Herdpad: the notes stay out of git.
*
EOF
put "$pad"/review-checklist.md <<'EOF'
# Review checklist

- Totals match the cart after a coupon
- The address form keeps what was typed when payment fails
- Keyboard order: address, then payment, then Pay
EOF
put "$pad"/payment-provider.md <<'EOF'
# Payment provider

Test cards only: 4242 4242 4242 4242 succeeds, 4000 0000 0000 0002 is declined. Webhooks reach
/api/payments/hook through the local tunnel.
EOF
put "$pad"/copy.md <<'EOF'
# Copy for the one-page checkout

Pay button: "Pay $total". Error: "Your card was declined. Try another one."
EOF
printf '["review-checklist.md"]\n' > "$pad"/.pins.json
aged 4 "$pad"/review-checklist.md
aged 33 "$pad"/payment-provider.md
aged 180 "$pad"/copy.md

# stingray and marlin: branches of their own, pushed.
cd "$work/acme-web"
git worktree add -q -b you/fix-login-redirect "$trees/stingray" main
cd "$trees/stingray"
put src/auth/redirect.ts <<'EOF'
export const returnTo = (url: URL) => url.searchParams.get("next") ?? "/";
EOF
git add -A && commit 30 "Keep the return URL through sign-in"
git push -q -u origin you/fix-login-redirect
cd "$work/acme-web"
git worktree add -q -b feat/search-filters "$trees/marlin" main
cd "$trees/marlin"
put src/products/Filters.tsx <<'EOF'
export function Filters({ facets }) {
  return <aside>{facets.map((f) => <Facet key={f.name} facet={f} />)}</aside>;
}
EOF
git add -A && commit 600 "Filter search results by facet"
git push -q -u origin feat/search-filters
