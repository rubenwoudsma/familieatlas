# Familieatlas 1.1 proef 1 voor Aldfaer

Dit is de eerste proef van Familieatlas 1.1. Plaats de map **Familieatlas** met het ASJ-bestand, het stylesheet en het script bij je eigen Aldfaer-sjablonen. Je kunt het fictieve voorbeeld ook direct vanuit de uitgepakte map openen.

Open **Voorbeeld/index.html** om te beginnen bij Eva Brugman. Volg onder **Familielijnen** haar moederlijn naar Anna en Lena. Elke naam opent de levensloop. Op de kaart van Anna vind je een voorbeeld met twee gezinnen, een beroep, een persoonsnotitie en een geboorte van een kind.

## Exporteren vanuit Aldfaer

Kies **Familieatlas.asj** in het rapportvenster. Houd **atlas.css**, **atlas.js** en **atlas_openingsscherm.asjl** naast het sjabloon. Kies in het exportvenster het namenregister of de in Aldfaer geselecteerde persoon als openingsscherm. Het sjabloon bewaart deze voorkeur lokaal voor de volgende export. Het instellingenbestand bevat alleen de keuze tussen de twee schermen en hoeft niet mee met FTP. Als de gekozen persoon buiten de export valt, opent het register.

De bezoeker kan op een persoonskaart **Maak dit mijn vertrekpunt** kiezen. Vanuit het register wordt de eerste geopende kaart het vertrekpunt als de maker geen startpersoon heeft ingesteld. Het vertrekpunt blijft gelden tijdens het rondkijken. Op een andere kaart opent **Toon verbinding met …** het verwantschapsschema. Bij opnieuw laden begint een nieuw bezoek. Kies voor de eerste proef een lege rapportuitvoermap zodat oudere uitvoer en de nieuwe export apart staan. De website bestaat uit **Familieatlas.html**, **atlas.css** en **atlas.js**, aangevuld met eventuele door Aldfaer meegekopieerde afbeeldingen. Het sjabloon schrijft rechtstreeks naar de ingestelde rapportuitvoer. Open Familieatlas.html. Een bladwijzer naar een persoon bevat nu een fragment zoals `Familieatlas.html#p12345`.

De HTML bevat de geselecteerde personen en familieverbanden. JavaScript bouwt in de browser een register op en tekent de geopende persoonskaart. Er is geen server nodig. De familiegegevens zijn ook aanwezig in de lokale kopie die een bezoeker opslaat. De privacyselectie gebeurt daarom tijdens de export. Het sjabloon gebruikt de Aldfaer-personenset met expliciete publicatie-uitsluiting. Bij een uitgeschakeld algemeen privacyfilter kunnen levende personen worden opgenomen. Controleer notities en media op verwijzingen naar derden.

Bij een nieuwe publicatie vervang je de oude website als geheel. Eerdere HTML-kaarten en de vroegere submap zijn geen onderdeel van de nieuwe publicatie. Het sjabloon verwijdert geen eerdere rapporten.

## Wat er op de kaart staat

- De levensloop toont de beschikbare geboorte, doop, relatie, ondertrouw, kerkelijk huwelijk en overlijden. De kaart combineert deze met geboorten van geregistreerde kinderen en met beroepen, woonadressen, opleidingen, functies en overige feiten volgens de geselecteerde feitcategorieën. Ongedateerde gebeurtenissen staan achteraan.
- Het familieschema toont ouders, de persoon zelf, partners en kinderen per gezin. Kinderen waarvoor de export geen tweede ouder toont, krijgen een eigen tak. Via de kwartiercirkel navigeer je naar ouders en grootouders.
- **Bronnen en notities** toont de ingevulde bronvelden bij de opgenomen gebeurtenissen en de bijbehorende notities. Een persoonsnotitie houdt haar eigen plaats. De opties voor bronnen en de persoons-, geboorte-, relatie- en overlijdensnotities volgen de rapportinstellingen. Feitnotities horen bij hun geselecteerde feitcategorie. Een bronvermelding in vrije tekst blijft leesbaar in de notitie.
- Het register groepeert op Aldfaers achternaamveld. Kies een beginletter, vouw een familienaam open of zoek over alle namen.
- Het sjabloon schrijft de stappen in het log en telt verwerkte personen op de voortgangsbalk. Het script gebruikt ES5-syntaxis. In oudere documentmodi toont de interne viewer het gewone HTML-register met ankerlinks en daaronder de persoonsgegevens. Open het rapport in een actuele browser voor de interactieve weergave.

## Privacyproef

Importeer **Proeffamilie.ged** in een lege teststamboom. Markeer Pieter Kade als uitgesloten van publicatie en stel het algemene filter in om de levende testpersoon uit te sluiten. Genereer de atlas in een lege map en controleer ook de broncode van Familieatlas.html op *Pieter Kade*, *Privacyproef* en *ProefplaatsPrivaat*. Doorloop daarna het register, de familietakken en de bronnen. Herhaal de proef in een andere lege map met het algemene filter uit om die route apart te beoordelen.


Controleer bij de fictieve proeffamilie ook de afzonderlijke tekstvelden. Anna heeft herkenbare proefnotities bij haar persoon, geboorte, relatie en overlijden. Controleer na import eerst in Aldfaer of deze velden gevuld zijn. Maak een export met bronnen en deze notities aan. Zet daarna telkens een optie uit en zoek in de HTML-broncode naar de bijbehorende tekst (bijvoorbeeld `Atlasproef-geboortenotitie` of `Fictief geboorteregister, akte 24`). Bij uitsluiting van Testpersoon hoort ook `Atlasproef-afgeschermd` nergens in het bestand te staan. Feitnotities volgen in Aldfaer de selectie van hun feitcategorie. Een handmatig in een notitie genoemde derde persoon vraagt inhoudelijke controle door de maker.

## Contact en plaatsen

Vul in de gebruikersinformatie van Aldfaer het e-mailadres in dat bij deze publicatie mag staan en genereer het rapport opnieuw. Het sjabloon gebruikt _USERMAIL en, indien ingevuld, _USERNAME. Het e-mailadres is zichtbaar voor bezoekers. Op een persoonskaart opent **Mail over deze persoon** het ingestelde mailprogramma met de beheerder als ontvanger en de naam en kaartcode van de geopende persoon in het bericht. Een online atlas voegt een koppeling naar de kaart toe. De bezoeker kan de tekst aanvullen en verzendt het bericht zelf. Zonder e-mailadres vervalt de contactknop.

Via **Plaatsen** of een plaatsnaam in de levensloop kun je zien op welke kaarten een gebeurtenis op die plaats is vastgelegd. De spelling uit de stamboom blijft behouden. Het getal bij een plaats telt vermeldingen op kaarten. Een huwelijk kan op de kaarten van beide betrokkenen staan. Bij de ouders afgeleide geboorten van kinderen tellen niet opnieuw mee. Ook het geregistreerde einde van een relatie kan worden getoond, met plaats, datum en een bron als de bronoptie aanstaat.

## Dashboard

Kies **Dashboard** bovenaan. Het dashboard telt alleen de personen en gegevens in deze export. Filter op geboorteperiode om de familienamen, geboorteplaatsen en bronvermeldingen voor die selectie te verkennen. Klik op een balk of familienaam om de bijbehorende persoonskaarten te openen. Een bron telt per kaart eenmaal mee zodra minstens één eigen gebeurtenis een ingevuld bronveld heeft. Een geschat geboortejaar telt mee; open grenzen en datumbereiken vallen onder *Geen eenduidig geboortejaar*. Verschillende schrijfwijzen van een plaats blijven afzonderlijk zichtbaar.

## Foto?s en akten

Open bij Anna Rietveld **Beeldmateriaal (2)**. Klik op een afbeelding om deze boven de persoonskaart te vergroten. Met **Ware grootte** wissel je tussen passend beeld en de oorspronkelijke afmetingen. Kies **Sluiten** of druk op Escape om terug te keren naar dezelfde foto in het album. De voorbeeldafbeeldingen zijn twee fictieve registerkaarten. In een echte export komen afbeeldingen en hun titels uit het aan de persoon gekoppelde materiaal in Aldfaer. Een akte die je als afbeelding bij een persoon hebt opgenomen, is daar ook te bekijken.

Open **Extra > Instellingen** (Ctrl+I) en ga bij de rapporten naar **Tekst**. Zet bij **Materiaal publiceren** de foto's aan. Laat *maximaal één foto* uit als je meerdere afbeeldingen per persoon wilt tonen. Open vervolgens bij de persoon het tabblad **Persoon** en controleer bij iedere gewenste afbeelding het publicatievinkje. Beide instellingen zijn nodig. Genereer Familieatlas opnieuw en open de nieuw geschreven HTML vanuit de ingestelde rapportuitvoer. In deze versie staat onderaan *Familieatlas 1.1 proef 1*. Alleen personen in de export krijgen beeldmateriaal. Het beeldtabblad verschijnt wanneer er een afbeeldingsverwijzing is. Neem bij het publiceren de bijbehorende afbeeldingsbestanden uit de rapportuitvoer mee. Let bij scans en groepsfoto?s ook op andere personen die herkenbaar zijn.

## Verwantschap

Open de kaart van de eerste persoon en kies **Verwantschap**. Zoek de tweede persoon op naam en klik op **Toon verbinding**. Bij naamgenoten helpen geboortedatum en kaartcode je kiezen. De atlas toont ??n kortste pad over de geregistreerde ouder-kindverbindingen, in beide richtingen. Met **Ook rechtstreeks via gezinstakken zoeken** mogen twee personen uit dezelfde gezinstak direct worden verbonden. Volg de genummerde kaarten. Ouders staan boven hun kinderen. Bij een richtingswissel buigt het pad naar een volgende kolom. Elke kaart vermeldt de geboortedatum voor zover bekend. Op smalle schermen verschijnen de stappen onder elkaar. Een gezinstak op zichzelf doet geen uitspraak over een huwelijk of biologische afstamming. Een afgeschermde of ontbrekende tussenschakel kan ertoe leiden dat de atlas geen pad vindt.

Probeer in de fictieve familie het pad van Eva Brugman naar Sjoerd Rietveld. Je ziet Eva, haar moeder Anna en haar grootvader Sjoerd. Vanuit het resultaat kun je elke persoonskaart openen.

## Praktijkproef voor testers

1. Importeer de proeffamilie. Controleer bij Anna of Aldfaer beide afbeeldingen uit **Voorbeeld/beelden** kan openen. Koppel ze vanuit die map bij de persoon als je installatie de relatieve GEDCOM-paden niet heeft overgenomen.
2. Genereer achtereenvolgens met foto?s uit, maximaal ??n en alle. Gebruik voor elke proef een lege uitvoermap. Verwacht bij Anna respectievelijk nul, ??n en twee afbeeldingen. Open ook een afbeelding op ware grootte. Controleer bij een uitgesloten testpersoon met eigen testfoto zowel de HTML als de bestanden in de uitvoermap.
3. Probeer het verwantschapspad en de privacyproef uit deze handleiding. Open de export zowel in de interne viewer als in je gewone browser. De volledige interactieve site is bedoeld voor een moderne browser.
4. Vermeld bij feedback de Aldfaer-versie, de gebruikte browser, je rapportinstelling en de stappen waarmee je het resultaat kreeg. Een voorbeeld met de fictieve familie is voldoende.
