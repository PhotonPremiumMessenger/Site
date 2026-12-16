# Doner Kebab — menu site

Static, mobile-first site for GitHub Pages. Open `index.html` directly or serve this folder with any static web server. No build step or backend is required.

## Verified source snapshot

- Primary 2GIS card linked by the request: https://2gis.ru/blagoveshchensk/firm/70000001065979882
- Primary address shown there: Политехническая улица, 13 павильон; hours: круглосуточно; rating: 4.9 from 464 evaluations; average check: 400 ₽; phone: +7 914 564-49-13; WhatsApp link is attached to the card.
- The link shows 3 branches: the main card above, 50 лет Октября, 24а (24/7), and ул. Лазо, 55 (opens at 09:00). Their 2GIS cards link from the locations section.
- The user's supplied address ул. Зейская, 169 and rating 4.4 do not match the linked 2GIS card, so they are not presented as verified facts.
- The accessible 2GIS price page provides 22 menu entries, but the extracted text omits some product titles and weights. The site lists named products/prices that are clear, and discloses the unlabelled ingredient/price rows instead of inventing names or portion sizes.
- Three positive review excerpts are displayed with reviewer names and a link to 2GIS. Dates were not visible in the fetched review excerpts and are not invented.
- The gallery page exposed map tiles, not downloadable venue-photo assets, in the available source extraction. The catalog therefore uses clearly labelled generated visualizations (`images/shawarma.jpg`, `images/burger.jpg`, `images/snacks.jpg`), not photos of the actual venue or guaranteed serving. The site links visitors to the official 2GIS photo gallery.
- The only linked messaging contact visible in the primary card is WhatsApp. No Telegram contact or independent chat was found.

## Order flow

The cart, quantities and total are handled in the browser. The customer selects delivery or pickup, fills the contact fields and sends an encoded order summary to the listed WhatsApp number. The site does not claim that sending a message automatically confirms an order.
