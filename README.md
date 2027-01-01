# Familieatlas voor Aldfaer

Met Familieatlas maak je van je stamboom een website waarop familieleden zelf kunnen rondkijken. Ze kunnen een plaats in de levensloop aanklikken, een akte vergroten of uitzoeken hoe twee personen met elkaar verbonden zijn. De site werkt offline en op gewone webhosting.

[Open de interactieve demo](https://rubenwoudsma.github.io/familieatlas/). De startpagina geeft toegang tot 25 fictieve personen. Open de kaart van Eva Brugman. Kies **Familielijnen** en daarna **Volg de moederlijn** om haar familie te verkennen. Je hebt hiervoor geen Aldfaer of download nodig.

## Testen met je eigen stamboom

1. [Download Familieatlas 1.2 voor Aldfaer (ZIP)](https://github.com/rubenwoudsma/familieatlas/releases/download/v1.2.0/Familieatlas-1.2.zip).
2. Open **Downloads** in Windows Verkenner. Klik met rechts op **Familieatlas-1.2.zip** en kies **Alles uitpakken**.
3. Kopieer de uitgepakte map **Familieatlas** als geheel naar de map waarin je je eigen Aldfaer-sjablonen bewaart. Je herkent de juiste map aan **Familieatlas.asj**, **atlas_openingsscherm.asjl**, **atlas.css** en **atlas.js**, die naast elkaar staan.
4. Open je stamboom in Aldfaer en kies **Familieatlas** in het rapportvenster. Genereer de eerste proef in een lege uitvoermap. Open daarna **Familieatlas.html** om je website te bekijken.

Je kunt de demo ook zonder internet bekijken. Open daarvoor **Voorbeeld/index.html** in de uitgepakte map. Meer uitleg over foto's, bronnen, notities en het privacyfilter vind je in de [handleiding](Leesmij.md).

## Op de website

- **Namen en plaatsen** geven toegang tot de persoonskaarten en de feiten die daar zijn vastgelegd.
- **Levensloop, bronnen en beelden** brengen gebeurtenissen, notities en bijbehorende familieleden samen.
- **Verwantschap en kwartiercirkel** tonen de stappen tussen twee personen en de voorouders van één persoon.
- **Dashboard** maakt onder andere geboorteperioden, familienamen en geboorteplaatsen aanklikbaar.

## Het sjabloon onderhouden

Begin bij `render()` in `atlas.js` als je een scherm wilt aanpassen. De functie leest het adres na het hekje en kiest het scherm. Bij `#p123/bronnen` zoekt ze bijvoorbeeld record `p123` op en roept ze `sources()` aan. In de paginabron vind je de gegevens die Aldfaer heeft geschreven onder `#bibliotheek`. In het tabblad Elementen van de browser zie je onder `#atlas` de kaart die JavaScript daarvan maakt.

| Wat wil je aanpassen? | Waar begin je? |
| --- | --- |
| Gegevens op de tijdlijn | Zoek de gebeurtenis in `Familieatlas.asj`. Elke `.entry` heeft een titel en velden voor datum en plaats. `entry()` leest die in en `events()` voegt onder meer de geboorten van kinderen toe. |
| Een bron of notitie | Controleer eerst of het sjabloon het veld volgens de Aldfaer-instellingen mag uitvoeren. `sources()` verzamelt de tekst op de kaart en `rich()` neemt de toegestane opmaak over. |
| Het verwantschapsschema | `familyConnections()` verzamelt de verbindingen, `familyPath()` zoekt de kortste route en `drawRelationship()` plaatst de kaarten en lijnen. De vormgeving staat in `atlas.css`. |

Documenteer een nieuwe functie direct boven de definitie met `/** ... */`. Beschrijf wat de aanroeper moet weten. Gebruik bij zoek- en rekenfuncties `@param` voor de invoer en `@returns` voor de uitkomst, ook wanneer er niets is gevonden. Een uitgewerkt voorbeeld staat bij `familyPath()`. [JSDoc-handleiding](https://jsdoc.app/about-getting-started)

Open na een JavaScript- of CSS-wijziging `Voorbeeld/index.html` om met fictieve personen te testen. Genereer na een wijziging in het sjabloon ook een nieuw rapport met de proeffamilie. Controleer bij wijzigingen aan bronnen of notities zowel de kaart als de paginabron met het betreffende veld aan en uit.

## Feedback op de testversie

Beschrijf wat je verwachtte, wat je zag, welke stappen je hebt gezet en welke Aldfaer-versie en browser je gebruikte. Gebruik bij voorkeur de fictieve proeffamilie voor schermafbeeldingen. [Meld een bevinding](https://github.com/rubenwoudsma/familieatlas/issues) · [Releaseoverzicht](CHANGELOG.md)

## Over dit project

Familieatlas is een zelfstandig sjabloon van Ruben Woudsma voor het stamboomprogramma van Stichting Aldfaer. [Officiële website van Aldfaer](https://aldfaer.net/)

De projectbestanden en het meegeleverde fictieve proefmateriaal zijn beschikbaar onder de [MIT-licentie](LICENSE). Je eigen stamboomgegevens en familiefoto's houd je in eigen beheer.
