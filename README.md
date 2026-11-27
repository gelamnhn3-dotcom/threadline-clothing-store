# THREADLINE — Clothing Store
Student demo using HTML/CSS/JavaScript, Node.js HTTP API, and GnuCOBOL. No npm dependencies.

## GitHub Codespaces
Upload all files to a repository (including .devcontainer), open Code > Codespaces > Create codespace. The dev container installs GnuCOBOL and compiles the program. Run `npm start`, then open forwarded port 3000.

## Manual setup (Ubuntu / WSL)
Install Node.js 18+ and run `sudo apt-get update && sudo apt-get install -y gnucobol`, then `npm run build` and `npm start`. Open http://localhost:3000.

## Architecture
Browser GET /api/products -> Node -> compiled COBOL catalog -> JSON. Browser POST /api/orders sends only IDs and quantities -> Node launches compiled COBOL with arguments -> COBOL validates IDs, positive quantities, aggregate stock, multiplies price by quantity, adds subtotals -> Node converts output to JSON -> browser displays results. Node does not calculate money. Prices are whole Philippine pesos in COBOL. Catalog names are presentation metadata in Node.

## Test
`curl http://localhost:3000/api/products`

`curl -H 'Content-Type: application/json' -d '{"items":[{"id":1,"quantity":2},{"id":2,"quantity":1}]}' http://localhost:3000/api/orders`

Expected total: 1897. Try quantity 21 for item 1: HTTP 400. Try duplicate item 1 quantities 11 and 10: HTTP 400. Empty orders and invalid IDs are rejected. Fractional quantities are rejected by API input validation.

## Scope
Demo checkout validates orders but does not persist them, decrement stock, collect payments or authenticate users. Available stock is fixed in COBOL. Product illustrations are inline SVG. To update prices or stock, edit backend/order.cob and rebuild. Do not use for real sales without persistent inventory and transactional checkout.
