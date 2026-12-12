# Pizza planen · MAKE:LA

Pizzarechner und Teigplaner in einer statischen Web-App. Die Rezeptansicht zeigt die Zutaten pro Pizza. Im Pizzarechner entsteht aus den gewählten Sorten eine Einkaufsliste mit PDF-Export. Die geplante Gesamtmenge lässt sich in den Teigplaner übernehmen.

Der Teigplaner skaliert auf das gewünschte Gewicht je Teigling. Mehl, Wasser, Salz und Hefe ergeben gemeinsam das Zielgewicht. Die Hydration und die Hefemenge beziehen sich auf das Mehl, der Salzanteil beträgt 30 g pro kg Mehl. Bei leerem Gewichtsfeld gelten 1 kg Mehl pro sechs Teiglinge. Die ausgewählten Sorten, Stückzahlen, abgehakten Zutaten und Teigeinstellungen werden automatisch im Browser der jeweiligen Domain gespeichert.

## Lokal starten

```sh
npm ci
npm test
npm run dev
```

Der Produktionsbuild entsteht mit `npm run build` in `dist/`.

## Deployment auf IONOS

[pizza.make-la.de](https://pizza.make-la.de/) ist mit dem IONOS-Webspace-Ordner `/pizza` verbunden. Bei einem Push auf `main` baut und testet GitHub Actions die App. Anschließend überträgt der Workflow die statischen Dateien per signiertem HTTPS-Aufruf an IONOS.

`deployment/ionos-deploy.php` wird als `deploy.php` installiert, `deployment/ionos.htaccess` als `.htaccess`. Der gemeinsame Schlüssel liegt im GitHub-Environment `ionos` als `IONOS_DEPLOY_SECRET` und auf IONOS unter `private/deploy-secret`. Der Endpunkt aktiviert nur vollständig geschriebene Releases und schaltet `public` atomar um. Alte Releases stehen im IONOS-Webspace für eine Rückkehr bereit. Der Workflow vergleicht den Build mit der ausgelieferten HTTPS-Seite und dem Live-Commit in [release.json](https://pizza.make-la.de/release.json).

Ein erneutes Deployment lässt sich mit **Run workflow** unter **Actions → IONOS deployment** anstoßen. Änderungen an `deploy.php` oder `.htaccess` werden separat per SSH auf IONOS installiert.

## Titelbild

`public/pizza-ofen.webp` entstand mit dem eingebauten ImageGen. Verwendeter Prompt

> Use case: photorealistic-natural. A wide editorial photograph for a German pizza planning app header. A close overhead view of a single authentic Neapolitan margherita with blistered airy crust, crushed red tomato, melted mozzarella and a handful of fresh basil, on a dark charcoal brown floured countertop. Place the pizza right of center, fairly large, with clean dark counter on the left. Warm natural window light, rich terracotta tones, unstyled handmade detail. 3:2 landscape composition, no letters, logos, people or watermarks.
