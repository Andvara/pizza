# Pizza planen · MAKE:LA

Pizzarechner und Teigplaner in einer statischen Web-App. Die Rezeptansicht zeigt die Zutaten pro Pizza. Im Pizzarechner entsteht aus den gewählten Sorten eine Einkaufsliste mit PDF-Export. Die geplante Gesamtmenge lässt sich in den Teigplaner übernehmen.

Der Teigplaner berechnet wie die bisherige Version 1 kg Mehl pro sechs Teiglinge und 30 g Salz pro kg Mehl. Hydration und Hefe sind einstellbar. Die ausgewählten Sorten, Stückzahlen, abgehakten Zutaten und Teigeinstellungen werden automatisch im Browser der jeweiligen Domain gespeichert.

## Lokal starten

```sh
npm ci
npm test
npm run dev
```

Der Produktionsbuild entsteht mit `npm run build` in `dist/`. Der Workflow veröffentlicht den Build aus `main` auf GitHub Pages. Für die eigene Domain wird `pizza.make-la.de` in den Pages-Einstellungen hinterlegt. Der DNS-CNAME von `pizza.make-la.de` zeigt auf `andvara.github.io`.

## Titelbild

`public/pizza-ofen.webp` entstand mit dem eingebauten ImageGen. Verwendeter Prompt

> Use case: photorealistic-natural. A wide editorial photograph for a German pizza planning app header. A close overhead view of a single authentic Neapolitan margherita with blistered airy crust, crushed red tomato, melted mozzarella and a handful of fresh basil, on a dark charcoal brown floured countertop. Place the pizza right of center, fairly large, with clean dark counter on the left. Warm natural window light, rich terracotta tones, unstyled handmade detail. 3:2 landscape composition, no letters, logos, people or watermarks.
