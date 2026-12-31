# Kavana

Un siddour en français : les prières de semaine et les bérakhot, celle de chaque aliment, les 150 Téhilim, le Tanakh et la Michna, la paracha racontée, les horaires de ta ville, une boussole vers Jérusalem, le suivi de tes prières et de tes mitsvot, et le calendrier juif expliqué.

**Ouvrir l'appli : https://evanbenichou.github.io/kavana/**

C'est un prototype en test. La traduction, la phonétique, les règles, les bénédictions des aliments, les parachiot racontées et les explications des fêtes doivent encore être relues par un rabbin de chaque rite : garde ton siddour habituel à portée de main.

## L'installer sur ton téléphone

Ouvre le lien ci-dessus dans Safari (iPhone) ou Chrome (Android) : la première page donne les étapes. Une fois installée, l'appli s'ouvre en plein écran et marche sans réseau. Les livres du Tanakh et de la Michna demandent du réseau la première fois qu'on les ouvre, puis restent sur le téléphone.

Tes réponses, tes prières, tes mitsvot et tes dates restent sur ton téléphone. Rien n'est envoyé ailleurs.

## Les mises à jour

Ce qui arrive sur la branche `main` est mis en ligne par GitHub Pages en une ou deux minutes. L'appli installée se met à jour toute seule à l'ouverture suivante, jamais pendant une prière.

## Ce qu'il y a ici

| Dossier ou fichier | Contenu |
| --- | --- |
| `index.html`, `app.js` | Le démarrage de l'appli |
| `ecrans/`, `composants/` | Ce que l'on voit à l'écran |
| `logique/` | Horaires, calendrier hébraïque, règles du jour, boussole, sauvegarde |
| `donnees/` | Textes des prières, Téhilim, Tanakh, Michna, parachiot racontées, aliments, fiches des fêtes, hilloulot, mitsvot, villes, versets |
| `icones/`, `manifest.webmanifest`, `sw.js` | Icône, plein écran et utilisation sans réseau |
| `lib/`, `polices/` | React, htm et les polices, fournis avec l'appli |
| `outils/` | Sources des textes et du style, et fabrication de cette version |

`index.html`, `manifest.webmanifest`, `sw.js` et `style.css` sont fabriqués par les outils : on ne les modifie pas à la main.

## Textes et données

- Siddour sépharade : Edot HaMizrach, Torat Emet, libre de droits, via Sefaria.
- Siddour ashkénaze : The Metsudah Siddur, Metsudah Publications, 1981, licence CC BY, via Sefaria. Pour une partie des bérakhot : siddour ashkénaze de Daat, libre de droits, via Sefaria.
- Téhilim, Tanakh et versets : hébreu de tanach.us et Bible du Rabbinat (1899), libres de droits, via Sefaria. Pour les Téhilim, la phonétique est produite par `outils/textes/phonetique.js`.
- Michna : hébreu de Torat Emet et traduction de Moïse Schwab (1878-1890), libres de droits, via Sefaria. Elle ne couvre pas tous les traités. Les Pirké Avot et quelques passages ont été traduits pour l'appli.
- Parachiot racontées : écrites pour l'appli d'après le texte de la Torah. Découpage en sept parties et haftarot : @hebcal/leyning, licence BSD.
- Aliments : listes de MK, OU, Star-K et Torah-Box comparées entre elles. Quand les avis diffèrent, la fiche le dit.
- Hilloulot : dates comparées à celles de yeshiva.org.il et de Hevrat Pinto.
- Villes : GeoNames, licence CC BY 4.0.
- Horaires : formules de la NOAA.
- Boussole : modèle magnétique mondial 2025, NOAA et British Geological Survey, domaine public.
- Direction de Jérusalem : la ligne droite sur une carte pour l'Europe, l'Afrique du Nord et Israël (en France, le sud-est) ; le chemin le plus court pour les pays très lointains, avec l'autre direction en note.
- Polices : Bellefair, Frank Ruhl Libre et Assistant, licence SIL Open Font.
