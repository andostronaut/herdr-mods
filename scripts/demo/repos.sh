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

git init -q -b main "$work/acme-web"
cd "$work/acme-web"
put README.md <<'EOF'
# acme-web

The Acme storefront: products, search, cart and checkout.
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
git add -A && commit 95 "Checkout on one page"
git push -q -u origin you/checkout-flow
put src/checkout/AddressForm.tsx <<'EOF'
export function AddressForm() {
  return <fieldset><legend>Delivery</legend><Field name="street" /><Field name="city" /></fieldset>;
}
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
