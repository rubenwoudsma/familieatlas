/**
 * @file Bouwt de Familieatlas uit de persoonsrecords in de HTML-export.
 * Begin bij render() voor de navigatie en bij entry() voor een gebeurtenis.
 * Houd de syntaxis geschikt voor ES5, ook voor de ingebouwde viewer van Aldfaer.
 */
/**
 * @typedef {Object} Persoon
 * @property {string} id Anker van het record, inclusief de p voor de Aldfaer-code.
 * @property {Element} el Het oorspronkelijke HTML-element met de geëxporteerde gegevens.
 * @property {string} name Volledige weergavenaam.
 * @property {string} surname Achternaam voor de sortering in het register.
 */
/**
 * @typedef {Object} Gezinstak
 * @property {Persoon} [partner]
 * @property {Persoon[]} kids
 * @property {string} [relation] Relatievorm zoals opgenomen in de export.
 */
(function () {
  "use strict";
  if (!document.querySelectorAll || !window.addEventListener ||
      (document.documentMode && document.documentMode < 9)) return;
  var library = document.getElementById("bibliotheek");
  var main = document.getElementById("atlas");
  if (!library || !main) return;
  var people = Object.create(null), ordered = [], letter = "", query = "";
  var months = "januari februari maart april mei juni juli augustus september oktober november december".split(" ");

  // HTML lezen en opbouwen

  /** Geeft overeenkomende elementen terug als array voor map, filter en forEach. */
  function all(root, selector) { return Array.prototype.slice.call(root.querySelectorAll(selector)); }
  /** Leest de tekst van de eerste treffer. Een ontbrekend veld levert een lege tekst op. */
  function text(root, selector) {
    var found = root.querySelector(selector);
    return found ? (found.textContent || "").replace(/^\s+|\s+$/g, "") : "";
  }
  /** Voegt een element toe en vult de waarde als gewone tekst in. Geeft het element terug. */
  function add(parent, tag, value, cls) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (value) el.appendChild(document.createTextNode(value));
    parent.appendChild(el);
    return el;
  }
  /** Maakt een interne link. Geef de route mee zonder het hekje. */
  function anchor(parent, name, hash, cls) {
    var a = add(parent, "a", name, cls);
    a.href = "#" + hash;
    return a;
  }
  /** Maakt zoektekst vergelijkbaar op kleine letters en waar mogelijk zonder accenten. */
  function fold(s) {
    s = s.toLowerCase();
    return s.normalize ? s.normalize("NFD").replace(/[\u0300-\u036f]/g,"") : s;
  }

  // Persoonsindex en interne verwijzingen

  /** Zoekt de persoon op naar wie het anker in de export verwijst. */
  function readRef(a) { return people[a.getAttribute("href").slice(1)]; }
  /** Verzamelt alleen verwijzingen naar personen die in deze export voorkomen. */
  function refs(root, selector) { return all(root,selector).map(readRef).filter(Boolean); }
  all(library, ".record").forEach(function (el) {
    var p = {id:el.id, el:el, name:text(el,".name") || "Naam onbekend", surname:text(el,".surname") || "(onbekend)"};
    ordered.push(p); people[p.id]=p;
  });
  ordered.sort(function(a,b){return a.surname.localeCompare(b.surname,"nl") || a.name.localeCompare(b.name,"nl");});
  var placeIndex, placeQuery="";
  var header=document.querySelector("header");
  anchor(header,"Plaatsen","plaatsen","place-register-link");
  header.insertBefore(anchor(header,"Dashboard","dashboard"),header.querySelector("a"));
  header.insertBefore(anchor(header,"Start","start"),header.querySelector("a"));
  /** Bouwt uit het geëxporteerde beheeradres een mailto-link, eventueel met naam en kaartnummer. */
  function mailLink(parent,p) {
    var contact=document.getElementById("beheerder-mail");
    if(!contact)return;
    var address=contact.textContent.trim();
    if(!/^[^\s@,;<>?&#:]+@[^\s@,;<>?&#:]+\.[^\s@,;<>?&#:]+$/.test(address))return;
    var subject=p ? "Familieatlas · "+p.name : "Vraag over de Familieatlas";
    var body="";
    if(p){
      body="Het gaat om "+p.name+" (kaart "+p.id+").";
      if(/^https?:$/.test(location.protocol))
        body+="\r\n"+location.protocol+"//"+location.host+location.pathname+"#"+p.id;
      body+="\r\n\r\nMijn vraag of aanvulling:\r\n";
    }
    var link=add(parent,"a",p?"Mail over deze persoon":"Mail de beheerder","contact-link");
    link.href="mailto:"+encodeURIComponent(address).replace("%40","@")+"?subject="+encodeURIComponent(subject)+(body?"&body="+encodeURIComponent(body):"");
  }
  /** Tekent een familiekaartje met de rol en een link naar de persoon. */
  function cardLink(parent,p,role) {
    var box=add(parent,"div","","relative");
    add(box,"small",role);
    anchor(box,p.name,p.id);
    return box;
  }

  // Gezinnen en gebeurtenissen uit de export

  /**
   * Bepaalt de sorteervolgorde van een Nederlandse datum, ook als alleen het jaar bekend is.
   * @param {string} s Datumtekst uit de export.
   * @returns {number} Jaar × 10000 plus maand × 100 en dag. Zonder herkenbaar jaar volgt Infinity.
   */
  function birthKey(s) {
    var y=s.match(/\b(\d{3,4})\b/);
    if (!y) return Infinity;
    var m=s.toLowerCase().match(/(?:(\d{1,2})\s+)?(januari|februari|maart|april|mei|juni|juli|augustus|september|oktober|november|december)/);
    var iso=s.match(/\b(\d{1,2})[-/.](\d{1,2})[-/.]\d{3,4}\b/);
    var month=m ? months.indexOf(m[2])+1 : iso ? +iso[2] : 0;
    var day=m ? +(m[1] || 0) : iso ? +iso[1] : 0;
    return +y[1]*10000+month*100+day;
  }
  /**
   * Leest één gebeurtenis uit een HTML-record. Bron en notitie blijven DOM-elementen voor rich().
   * @param {Element} el Het element met de klasse entry.
   * @param {string} [label] Vervangende titel, bijvoorbeeld bij de geboorte van een kind.
   */
  function entry(el,label) {
    var title = (label || text(el,"h3")).replace(/^5 met /,"Relatievorm onbekend met ").replace(/^4 met /,"Geen partnerrelatie met ");
    return {title:title, date:text(el,".date"), place:text(el,".place"),
      geographical:el.hasAttribute("data-geography") || /^(Geboorte|Doop|Overlijden|Lijkbezorging|Huwelijk met |Relatie met |Geregistreerd partnerschap met |Samenwonen met |Ondertrouw met |Kerkelijk huwelijk met |Relatievorm onbekend met |Geen partnerrelatie met )/.test(title),
      peer:people[el.getAttribute("data-peer")],
      source:el.querySelector(".source"), note:el.querySelector(".note")};
  }
  /**
   * Groepeert kinderen per gezinstak. Kinderen zonder bekende tak krijgen samen een eigen groep.
   * @param {Persoon} p Persoon van wie de gezinnen worden gelezen.
   * @returns {Gezinstak[]} Gezinstakken in de volgorde van de export.
   */
  function households(p) {
    var seen={}, groups=all(p.el,".household").map(function(el){
      var kids=refs(el,".child");
      kids.forEach(function(k){seen[k.id]=true;});
      return {partner:refs(el,".partner")[0],kids:kids,relation:el.getAttribute("data-relation")};
    });
    var loose=refs(p.el,".all-children .child").filter(function(k){return !seen[k.id];});
    if(loose.length) groups.push({kids:loose});
    return groups;
  }
  /**
   * Combineert eigen feiten met geboorten van kinderen. Koppelt partners en vult waar mogelijk de relatievorm in groups aan.
   * @param {Persoon} p Hoofdpersoon van de tijdlijn.
   * @param {Gezinstak[]} groups Gezinstakken uit households(p).
   * @returns {Object[]} Gebeurtenissen op datum, bij gelijke sortering in invoervolgorde.
   */
  function events(p,groups) {
    var list=all(p.el,".entry").map(function(el){return entry(el);}), seen={};
    list.forEach(function(e){
      var split=e.title.match(/^(Huwelijk|Geregistreerd partnerschap|Samenwonen|Relatie|Relatievorm onbekend|Geen partnerrelatie|Ondertrouw|Kerkelijk huwelijk|Einde relatie) met (.+)$/);
      if(!split)return;
      // Older reports contain a name in the heading but no person ID.
      var matches=groups.filter(function(g){
        return g.partner && (e.peer ? g.partner.id===e.peer.id : g.partner.name===split[2]);
      });
      if(matches.length!==1)return;
      var g=matches[0];
      e.peer=g.partner;
      e.prefix=split[1]+(split[1]==="Relatievorm onbekend" || split[1]==="Geen partnerrelatie" ? " · " : " met ");
      e.title=e.prefix+g.partner.name;
      if(!g.relation && split[1]!=="Ondertrouw" && split[1]!=="Kerkelijk huwelijk" && split[1]!=="Einde relatie")g.relation=split[1];
    });
    groups.forEach(function(g){g.kids.forEach(function(k){
      if(seen[k.id])return;
      seen[k.id]=true;
      var b=k.el.querySelector(".birth");
      if(b){
        var birth=entry(b,"Geboorte van "+k.name);
        birth.peer=k;birth.prefix="Geboorte van ";birth.recordedOn=k;
        list.push(birth);
      }
    });});
    list.forEach(function(e,i){e.order=i;e.key=birthKey(e.date);});
    list.sort(function(a,b){return (a.key-b.key) || a.order-b.order;});
    return list;
  }

  // Onderdelen van de persoonskaart

  /** Kopieert tekst, toegestane opmaak en weblinks uit een bron of notitie naar de kaart. */
  function rich(parent,node) {
    if(!node || !node.textContent.trim()) return;
    function copy(from,to) {
      for(var n=from.firstChild;n;n=n.nextSibling){
        if(n.nodeType===3){to.appendChild(document.createTextNode(n.nodeValue));continue;}
        if(n.nodeType!==1)continue;
        var tag=n.tagName.toLowerCase(), child=to;
        if(/^(script|style|iframe|object)$/.test(tag))continue;
        if(/^(br|p|b|i|em|strong|ul|ol|li)$/.test(tag)) child=add(to,tag);
        if(tag==="a" && /^https?:\/\//i.test(n.getAttribute("href") || "")){
          child=add(to,"a");child.href=n.getAttribute("href");
        }
        copy(n,child);
      }
    }
    copy(node,parent);
  }
  /** Controleert of een optioneel tekstelement zichtbare inhoud heeft. */
  function has(n){return n && !!n.textContent.trim();}
  /** Voegt een sectie met kop toe en geeft die terug om verder te vullen. */
  function panel(box,id,label) {
    var section=add(box,"section","","panel");section.id=id;add(section,"h2",label);return section;
  }
  /** Schrijft de melding voor een onderdeel zonder gegevens. */
  function empty(box,msg){add(box,"p",msg,"empty");}
  /** Tekent ouders, partners en kinderen. full kiest de uitgebreide familieweergave. */
  function family(box,p,groups,full){
    var chart=add(box,"div","",full?"family-chart full":"family-chart");
    var par=add(chart,"div","","parent-row");
    ["father","mother"].forEach(function(role){
      refs(p.el,".parents ."+role).forEach(function(person){cardLink(par,person,role==="father"?"Vader":"Moeder");});
    });
    if(full) add(chart,"div",p.name,"self");
    groups.forEach(function(g){
      var branch=add(chart,"div","","branch");
      if(g.partner)cardLink(branch,g.partner,g.relation || "Gezinsverband");
      var down=add(branch,"div","","children");
      g.kids.forEach(function(child){cardLink(down,child,"Kind");});
    });
    if(!par.children.length && !groups.length)empty(chart,"Geen directe familie opgenomen.");
  }
  /** Maakt een element in de SVG-naamruimte en stelt de attributen in. */
  function svgEl(tag,attrs){
    var e=document.createElementNS("http://www.w3.org/2000/svg",tag);
    Object.keys(attrs).forEach(function(k){e.setAttribute(k,attrs[k]);});return e;
  }
  /** Rekent een straal en hoek om naar coördinaten voor de kwartiercirkel. */
  function point(r,a){return [200+r*Math.sin(a),200-r*Math.cos(a)];}
  /** Tekent de kwartiercirkel met links naar de beschikbare voorouderkaarten. */
  function ancestors(box,p) {
    var slots=[null,p], i, role=["","","Vader","Moeder","Vader van vader","Moeder van vader","Vader van moeder","Moeder van moeder"];
    for(i=1;i<=3;i++)if(slots[i]){
      slots[2*i]=refs(slots[i].el,".parents .father")[0];
      slots[2*i+1]=refs(slots[i].el,".parents .mother")[0];
    }
    if(!slots[2] && !slots[3]){empty(box,"Geen voorouders opgenomen.");return;}
    var svg=document.createElementNS ? svgEl("svg",{viewBox:"0 0 400 400","class":"wheel","aria-label":"Kwartiercirkel"}) : null;
    if(svg)box.appendChild(svg);
    var list=add(box,"ul","","people");list.id="ancestors";
    for(i=2;i<=7;i++)if(slots[i]){
      anchor(add(list,"li",role[i]+" · "),slots[i].name,slots[i].id);
      if(!svg)continue;
      var count=i<4?2:4, inner=i<4?52:121,outer=i<4?121:196;
      var a=2*Math.PI*(i-count)/count,b=a+2*Math.PI/count;
      var d="M"+point(inner,a)+" L"+point(outer,a)+" A"+outer+","+outer+" 0 0 1 "+point(outer,b)+" L"+point(inner,b)+" A"+inner+","+inner+" 0 0 0 "+point(inner,a)+" Z";
      var link=svgEl("a",{"aria-label":slots[i].name});
      link.setAttributeNS("http://www.w3.org/1999/xlink","href","#"+slots[i].id);
      link.appendChild(svgEl("path",{d:d}));
      var xy=point((inner+outer)/2,(a+b)/2);
      var label=svgEl("text",{x:xy[0],y:xy[1],"text-anchor":"middle"});
      label.textContent=slots[i].name.split(/\s+/)[0];link.appendChild(label);svg.appendChild(link);
    }
    if(svg){
      svg.appendChild(svgEl("circle",{cx:200,cy:200,r:51}));
      var center=svgEl("text",{x:200,y:204,"text-anchor":"middle","class":"center"});
      center.textContent=p.name.split(/\s+/)[0];svg.appendChild(center);
    }
  }
  /** Leest huwelijken op beide partnerkaarten. In oudere exports moet de naam binnen het gezin eenduidig zijn. */
  function marriageLines(first, second) {
    var lines = [];
    [first, second].forEach(function (person, side) {
      var partner = side ? first : second;
      all(person.el, ".entry").forEach(function (el) {
        var match = /^(Huwelijk|Kerkelijk huwelijk) met (.+)$/.exec(text(el, "h3"));
        if (!match) return;
        var id = el.getAttribute("data-peer");
        if (id) {
          if (id !== partner.id) return;
        } else {
          var candidates = refs(person.el, ".household .partner").filter(function (p) { return p.name === match[2]; });
          if (!candidates.length || !candidates.every(function (p) { return p === partner; })) return;
        }
        var when = text(el, ".date"), where = text(el, ".place");
        if (!when && !where) return;
        var label = match[1] === "Huwelijk" ? "Ouders gehuwd" : "Ouders kerkelijk gehuwd";
        var line = label + (when ? " " + when : "") + (where ? " in " + where : "");
        if (lines.indexOf(line) < 0) lines.push(line);
      });
    });
    return lines;
  }
  /** Verzamelt het gekozen aantal generaties op kwartiernummer, inclusief herhaalde voorouders. */
  function pedigreeSlots(person, generations) {
    var slots = [null, person];
    for (var n = 1; n < Math.pow(2, (generations || 4) - 1); n++) {
      if (!slots[n]) continue;
      ["father", "mother"].forEach(function (role, side) {
        var parent = refs(slots[n].el, ".parents ." + role)[0];
        if (!parent) return;
        // Eenzelfde voorouder mag in beide takken voorkomen, alleen een lus in deze tak stopt.
        for (var i = n; i; i = Math.floor(i / 2)) {
          if (slots[i] === parent) return;
        }
        var number = n * 2 + side;
        slots[number] = parent;
      });
    }
    return slots;
  }
  /** Tekent de kwartieren als afdrukbaar blad, met de oudste generatie bovenaan. */
  function pedigreeSheet(box, slots) {
    var highest = slots.length - 1;
    if (highest === 1) { empty(box, "Geen voorouders opgenomen."); return; }
    var print = add(box, "button", "Druk kwartierblad af", "sheet-print");
    print.type = "button";
    print.onclick = function () { window.print(); };
    var sheet = add(box, "div", "", "ancestor-sheet");
    var branches = add(sheet, "div", "", "sheet-branches");
    var top = highest >= 8 ? 8 : highest >= 4 ? 4 : 2;
    function cell(row, number) {
      var p = slots[number];
      var card = add(row, "div", "", p ? "sheet-cell" : "sheet-cell vacant");
      var father = slots[number * 2], mother = slots[number * 2 + 1];
      if (father && mother) {
        marriageLines(father, mother).forEach(function (line) { add(card, "span", line, "sheet-marriage"); });
      }
      add(card, "small", String(number));
      if (!p) { add(card, "span", "Onbekend"); return; }
      anchor(card, p.name, p.id);
      var birth = text(p.el, ".birth .date"), death = text(p.el, ".death .date");
      var birthplace = text(p.el, ".birth .place");
      if (birth || birthplace) add(card, "span", "Geb." + (birth ? " " + birth : "") + (birthplace ? " in " + birthplace : ""));
      if (death) add(card, "span", "Overl. " + death);
    }
    ["Vaderszijde", "Moederszijde"].forEach(function (label, side) {
      var branch = add(branches, "section", "", "sheet-branch");
      add(branch, "h3", label);
      for (var first = top; first >= 2; first /= 2) {
        var row = add(branch, "div", "", "sheet-row");
        var start = first + side * first / 2;
        for (var number = start; number < start + first / 2; number++) cell(row, number);
      }
    });
    cell(sheet, 1);
  }
  /** Geeft bekende kwartieren per generatie, inclusief hun oorspronkelijke kwartiernummer. */
  function pedigreeText(box, slots) {
    ["Kwartierdrager", "Ouders", "Grootouders", "Overgrootouders"].forEach(function (label, level) {
      var start = Math.pow(2, level);
      if (start >= slots.length) return;
      add(box, "h3", label);
      var list = add(box, "ol", "", "pedigree-text");
      for (var n = start; n < start * 2; n++) {
        var person = slots[n];
        if (!person) continue;
        var row = add(list, "li");
        row.value = n;
        anchor(row, person.name, person.id);
        var birth = [text(person.el, ".birth .date"), text(person.el, ".birth .place")].filter(Boolean);
        if (birth.length) add(row, "span", " · geboren " + birth.join(", "));
      }
    });
  }

  /** Groepeert geboorteplaatsen van de kwartierdrager en voorouders. Elke persoon telt eenmaal per plaats. */
  function pedigreePlaces(box, slots) {
    var groups = Object.create(null), seen = Object.create(null), items = [];
    slots.forEach(function (person) {
      if (!person || seen[person.id]) return;
      seen[person.id] = true;
      var place = text(person.el, ".birth .place");
      if (!groups[place]) {
        groups[place] = {place:place, people:[]};
        items.push(groups[place]);
      }
      groups[place].people.push(person);
    });
    items.sort(function (a,b) {
      return b.people.length - a.people.length || a.place.localeCompare(b.place,"nl");
    });
    var total = Object.keys(seen).length;
    add(box,"p","Elke persoon telt één keer. Hoe groter het vak, hoe meer personen dezelfde geboorteplaats hebben.");
    var map = add(box,"div","","geo-tree"), detail = add(box,"section","","geo-detail");
    detail.setAttribute("aria-live","polite");
    function select(item) {
      items.forEach(function (other) { other.button.setAttribute("aria-pressed",String(other === item)); });
      detail.innerHTML = "";
      add(detail,"h4",item.place || "Geboorteplaats onbekend");
      var list = add(detail,"ul","","people");
      item.people.forEach(function (person) { anchor(add(list,"li"),person.name,person.id); });
      if (item.place) {
        var link = add(detail,"a","Zoek " + item.place + " op OpenStreetMap");
        link.href = "https://www.openstreetmap.org/search?query=" + encodeURIComponent(item.place);
      }
    }
    // Verdeel steeds langs de langste zijde. Oppervlakte blijft evenredig met het aantal personen.
    function partition(items, weight, x, y, w, h) {
      if (items.length === 1) {
        var item = items[0], count = item.people.length;
        var name = item.place || "Onbekend";
        var button = item.button = add(map,"button","",item.place ? "geo-tile" : "geo-tile missing");
        button.type = "button";
        button.style.left = x+"%"; button.style.top = y+"%";
        button.style.width = w+"%"; button.style.height = h+"%";
        add(button,"strong",name);
        add(button,"span",count + (count === 1 ? " persoon" : " personen"));
        button.setAttribute("aria-label",name + ", " + count + " van " + total + " personen");
        button.onclick = function () { select(item); };
        return;
      }
      var cut = 1, part = items[0].people.length;
      while (cut < items.length-1 && Math.abs(2*(part+items[cut].people.length)-weight) < Math.abs(2*part-weight)) {
        part += items[cut++].people.length;
      }
      var fraction = part / weight, horizontal = w * map.clientWidth >= h * map.clientHeight;
      var dw = horizontal ? w*fraction : w, dh = horizontal ? h : h*fraction;
      partition(items.slice(0,cut),part,x,y,dw,dh);
      partition(items.slice(cut),weight-part,horizontal ? x+dw : x,horizontal ? y : y+dh,horizontal ? w-dw : w,horizontal ? h : h-dh);
    }
    partition(items,total,0,0,100,100);
    select(items.filter(function (item) { return item.place; })[0] || items[0]);
  }

  /** Verken een voorouder als nieuw middelpunt, binnen de geopende persoonskaart. */
  function exploreFan(box, root) {
    var trail = [root];
    var tools = add(box, "div", "", "fan-tools");
    function chooser(label, options, initial) {
      var select = add(add(tools, "label", label + " "), "select");
      select.setAttribute("aria-label", label);
      options.forEach(function (item) { add(select, "option", item[1]).value = item[0]; });
      select.value = initial;
      select.onchange = function () { draw(false); };
      return select;
    }
    var shape = chooser("Vorm", [["half","Halve waaier"],["full","Hele cirkel"]], "half");
    var depth = chooser("Generaties", [["3","3"],["4","4"],["5","5"]], "4");
    var back = add(tools, "button", "Eén stap terug");
    var reset = add(tools, "button", "Terug naar " + root.name);
    back.type = reset.type = "button";
    back.onclick = function () { trail.pop(); draw(true); };
    reset.onclick = function () { trail = [root]; draw(true); };
    var content = add(box, "div", "", "fan-content");
    function visit(person) {
      var pos = trail.indexOf(person);
      if (pos >= 0) trail.length = pos + 1;
      else trail.push(person);
      draw(true);
    }
    function draw(moveFocus) {
      var person = trail[trail.length - 1], generations = Number(depth.value);
      var slots = pedigreeSlots(person, generations), half = shape.value === "half";
      content.innerHTML = "";
      back.hidden = reset.hidden = trail.length === 1;
      var heading = add(content, "h3", "Voorouders van " + person.name);
      if (moveFocus) { heading.tabIndex = -1; heading.focus(); }
      anchor(content, "Open levensloop van " + person.name, person.id + "/leven");
      if (slots.length === 2) { empty(content, "Geen voorouders opgenomen."); return; }
      add(content, "p", "Kies een vak of naam om de waaier vanuit die voorouder te bekijken.");
      var layout = add(content, "div", "", "fan-layout");
      var svg = document.createElementNS && svgEl("svg", {viewBox:half ? "0 0 400 233" : "0 0 400 400", "class":"explore-fan","aria-label":"Voorouderwaaier van " + person.name});
      if (svg) layout.appendChild(svg);
      var legend = add(layout, "div", "", "fan-key");
      var groups = ["Ouders","Grootouders","Overgrootouders","Betovergrootouders"];
      for (var level = 1; level < generations; level++) {
        var count = Math.pow(2, level), group;
        group = null;
        for (var j = 0; j < count; j++) {
          var num = count + j, ancestor = slots[num];
          if (ancestor) {
            if (!group) { add(legend, "h4", groups[level - 1]); group = add(legend, "ul"); }
            var button = add(add(group,"li"), "button", num + " · " + ancestor.name);
            button.type = "button";
            button.onclick = visit.bind(null, ancestor);
          }
          if (!svg) continue;
          var span = half ? Math.PI : 2 * Math.PI;
          var a = (half ? -Math.PI / 2 : 0) + j * span / count, b = a + span / count;
          var band = 164 / (generations - 1), inner = 31 + (level - 1) * band, outer = inner + band;
          var d = "M"+point(inner,a)+" L"+point(outer,a)+" A"+outer+","+outer+" 0 0 1 "+point(outer,b)+" L"+point(inner,b)+" A"+inner+","+inner+" 0 0 0 "+point(inner,a)+" Z";
          var segment = svgEl("path", {d:d,"class":ancestor ? (j < count/2 ? "fan-paternal" : "fan-maternal") : "fan-empty"});
          svg.appendChild(segment);
          if (!ancestor) continue;
          segment.onclick = visit.bind(null, ancestor);
          var title = svgEl("title", {}); title.textContent = ancestor.name; segment.appendChild(title);
          var xy = point((inner+outer)/2,(a+b)/2);
          var label = svgEl("text", {x:xy[0],y:xy[1]+3,"text-anchor":"middle"});
          label.textContent = num; svg.appendChild(label);
        }
      }
      if (svg) {
        svg.appendChild(svgEl("circle",{cx:200,cy:200,r:28}));
        var center = svgEl("text",{x:200,y:204,"text-anchor":"middle","class":"fan-center"});
        center.textContent = "1"; svg.appendChild(center);
      }
    }
    draw(false);
  }

  /** Telt per generatie de bezette kwartierplaatsen. De kwartierdrager is geen voorouder. */
  function pedigreeCoverage(box, person) {
    var label = add(box, "label", "Aantal vooroudergeneraties ");
    var select = add(label, "select");
    [2,3,4,5,6].forEach(function(n){ add(select,"option",String(n)).value = n; });
    select.value = "3";
    var result = add(box,"div","","coverage");
    result.setAttribute("aria-live","polite");
    function percent(found,total){
      return (100 * found / total).toLocaleString("nl-NL",{maximumFractionDigits:1}) + "%";
    }
    function refresh(){
      result.innerHTML = "";
      var depth = Number(select.value), slots = pedigreeSlots(person, depth + 1);
      var possible = Math.pow(2,depth + 1) - 2;
      var occupied = slots.slice(2).filter(Boolean).length;
      add(result,"h3",percent(occupied,possible) + " van de kwartierplaatsen bezet");
      add(result,"p",occupied + " van " + possible + " mogelijke plaatsen in deze export. Een voorouder die via twee takken terugkomt, telt op beide plaatsen mee.");
      var labels = ["Ouders","Grootouders","Overgrootouders","Betovergrootouders","5e vooroudergeneratie","6e vooroudergeneratie"];
      for(var g=1;g<=depth;g++){
        var width = Math.pow(2,g), found = slots.slice(width,width*2).filter(Boolean).length;
        var row = add(result,"div","","coverage-row");
        add(row,"span",labels[g-1]); add(row,"strong",found+" / "+width+" · "+percent(found,width));
        var track = add(row,"div","","coverage-track");
        add(track,"i").style.width = (100*found/width)+"%";
      }
    }
    select.onchange=refresh; refresh();
  }
  /** De subnavigatie gebruikt gewone hashlinks zodat bladwijzers en de terugknop werken. */
  function pedigreeViews(box, person, mode) {
    var modes = {waaier:"Waaier", tekst:"Tekst", blad:"Kwartierblad", geo:"Geo", bezetting:"Volledigheid"};
    if (mode === "lijst") mode = "blad";
    if (!Object.prototype.hasOwnProperty.call(modes, mode)) mode = "waaier";
    var nav = add(box, "nav", "", "pedigree-views");
    nav.setAttribute("aria-label", "Weergave van de kwartierstaat");
    Object.keys(modes).forEach(function (key) {
      var link = anchor(nav, modes[key], person.id + "/voorouders" + (key === "waaier" ? "" : "/" + key));
      if (key === mode) link.setAttribute("aria-current", "page");
    });
    if (mode === "waaier") { exploreFan(box, person); return; }
    if (mode === "bezetting") { pedigreeCoverage(box,person); return; }
    var slots = pedigreeSlots(person);
    if (mode === "blad") pedigreeSheet(box, slots);
    if (mode === "tekst") pedigreeText(box, slots);
    if (mode === "geo") {
      add(box, "h3", "Geboorteplaatsen in deze kwartierstaat");
      pedigreePlaces(box, slots);
    }
  }
  /** Voegt de beschikbare bron en notitie van een gebeurtenis toe. */
  function notes(parent,e){
    [["source","Bron"],["note","Notitie"]].forEach(function(pair){
      if(has(e[pair[0]])){add(parent,"strong",pair[1]+": ");rich(add(parent,"div","","transcript"),e[pair[0]]);}
    });
  }
  /** Tekent de gesorteerde levensloop met ankers voor links naar afzonderlijke gebeurtenissen. */
  function life(box,p,list) {
    if(!list.length){empty(box,"Geen gebeurtenissen opgenomen.");return;}
    var strip=add(box,"div","","year-strip"), last="";
    var ol=add(box,"ol","","events");
    list.forEach(function(e,i){
      var y=e.date.match(/\b\d{3,4}\b/);
      if(y && y[0]!==last){last=y[0];anchor(strip,last,p.id+"/leven/"+i);}
      var row=add(ol,"li");row.id="event-"+i;
      add(row,"span",e.date || "Datum onbekend","date");
      var heading=add(row,"h3",e.peer && e.prefix ? e.prefix : e.title);
      if(e.peer && e.prefix)anchor(heading,e.peer.name,e.peer.id);
      if(e.place){
        var spot=add(row,"span",e.geographical?"":e.place,"place");
        if(e.geographical)anchor(spot,e.place,"plaatsen/"+encodeURIComponent(e.place));
      }
      if(has(e.source)||has(e.note)){
        var d=add(row,"details","","citation");
        add(d,"summary",has(e.source) ? "Bron bij "+e.title : "Notitie bij "+e.title);notes(d,e);
      }
    });
    if(strip.children.length<2)strip.style.display="none";
  }
  /** Brengt de persoonsnotitie en de bronnen en notities van gebeurtenissen samen. */
  function sources(box,p,list) {
    var count=0, personal=p.el.querySelector(".personal-note");
    if(has(personal)){add(box,"h3","Persoonsnotitie");rich(add(box,"div","","transcript"),personal);count++;}
    list.forEach(function(e,i){
      if(!has(e.source)&&!has(e.note))return;
      var article=add(box,"article");
      anchor(add(article,"h3"),e.title+(e.date?" · "+e.date:""),p.id+"/leven/"+i);
      if(e.recordedOn)anchor(add(article,"p","Vastgelegd op de kaart van "),e.recordedOn.name,e.recordedOn.id+"/bronnen");
      notes(article,e);count++;
    });
    if(!count)empty(box,"Geen bronnen of notities opgenomen.");
  }

  // Namenregister, plaatsen en dashboard

  /** Tekent het namenregister en past de letterkeuze en zoektekst toe. */
  function register(){
    document.title="Namenregister | Familieatlas";
    var hero=add(main,"div","","hero");add(hero,"h1","Namenregister");
    var box=panel(main,"namen","Familienamen");
    var label=add(box,"label","Zoek een persoon ");
    var input=add(label,"input");input.type="search";input.value=query;
    var alphabet=add(box,"div","","letters"), result=add(box,"p","","register-count");
    result.setAttribute("aria-live","polite");var grid=add(box,"div","","name-groups");
    function refresh(){
      grid.innerHTML="";var group=null,prev="",count=0;
      ordered.forEach(function(p){
        var initial=fold(p.surname).charAt(0).toUpperCase();
        if((letter && letter!==initial) || fold(p.name+" "+p.surname).indexOf(fold(query))<0)return;
        if(!group || p.surname!==prev){
          group=add(grid,"details");add(group,"summary",p.surname);prev=p.surname;
          if(query)group.open=true;
        }
        anchor(add(group,"div"),p.name,p.id);count++;
      });
      result.textContent=count+(count===1?" persoon":" personen");
      all(alphabet,"button").forEach(function(b){b.setAttribute("aria-pressed",b.value===letter?"true":"false");});
    }
    var initials={};
    function button(value,name){
      var b=add(alphabet,"button",name);b.type="button";b.value=value;
      b.onclick=function(){letter=value;refresh();};
    }
    button("","Alle");
    ordered.forEach(function(p){var c=fold(p.surname).charAt(0).toUpperCase();if(!initials[c]){button(c,c);initials[c]=true;}});
    input.oninput=function(){query=input.value;letter="";refresh();};refresh();
  }
  /** Bouwt de plaatsindex bij het eerste bezoek en toont de gebeurtenissen op de gekozen plaats. */
  function places(encoded){
    if(!placeIndex){
      placeIndex=Object.create(null);
      ordered.forEach(function(person){
        events(person,households(person)).forEach(function(e,i){
          if(!e.geographical || !e.place || e.recordedOn)return;
          var list=placeIndex[e.place] || (placeIndex[e.place]=[]);
          list.push({person:person,title:e.title,date:e.date,key:e.key,index:i});
        });
      });
    }
    var name="";
    try { name=decodeURIComponent(encoded || ""); } catch(ignore) {}
    var rows=placeIndex[name], hero=add(main,"div","","hero");
    add(hero,"small","Plaatsenregister");add(hero,"h1",rows?name:"Plaatsen");
    document.title=(rows?name:"Plaatsen")+" | Familieatlas";
    if(rows){
      anchor(hero,"Alle plaatsen","plaatsen");
      var box=panel(main,"plaatsfeiten","Vermeldingen op persoonskaarten");
      rows.sort(function(a,b){return (a.key-b.key) || a.person.name.localeCompare(b.person.name,"nl");});
      var ul=add(box,"ul","","people");
      rows.forEach(function(r){
        var li=add(ul,"li",r.date?r.date+" · ":"");
        anchor(li,r.person.name+" · "+r.title,r.person.id+"/leven/"+r.index);
      });
      return;
    }
    var section=panel(main,"plaatsnamen","Zoek een plaats");
    var input=add(add(section,"label","Plaatsnaam "),"input");input.type="search";input.value=placeQuery;
    var results=add(section,"ul","","people place-list");
    var names=Object.keys(placeIndex).sort(function(a,b){return a.localeCompare(b,"nl");});
    function refreshPlaces(){
      results.innerHTML="";
      names.forEach(function(n){
        if(fold(n).indexOf(fold(placeQuery))===-1)return;
        var li=add(results,"li");
        anchor(li,n,"plaatsen/"+encodeURIComponent(n));
        add(li,"small"," ("+placeIndex[n].length+")");
      });
      if(!results.children.length)add(results,"li","Geen plaatsen gevonden.");
    }
    input.oninput=function(){placeQuery=input.value;refreshPlaces();};refreshPlaces();
  }
  var dashboardRows;
  /** Leest gedeelde cijfergegevens eenmaal uit de geëxporteerde kaarten. */
  function dashboardData(){
    if(!dashboardRows){
      dashboardRows=ordered.map(function(p){
        var date=text(p.el,".birth .date");
        var years=date.match(/\b\d{3,4}\b/g);
        var year=years && years.length===1 && !/\b(voor|vóór|na|tussen|vanaf|tot)\b/i.test(date) ? Number(years[0]) : null;
        var sex=p.el.getAttribute("data-sex");
        return {p:p, sex:sex==="M" || sex==="V" ? sex : "O", year:year, period:year===null?"onbekend":String(Math.floor(year/100)*100),
          place:text(p.el,".birth .place"), surname:text(p.el,".surname"),
          sourced:all(p.el,".entry .source").some(has)};
      });
    }
    return dashboardRows;
  }
  /** Toont alleen exacte geboorten en overlijdens op de lokale kalenderdag van de bezoeker. */
  function homePage() {
    var today = new Date(), day = today.getDate(), month = today.getMonth();
    var title = text(library, ".tree-title").replace(/\.aldf$/i, "") || "Familieatlas";
    var owner = text(library, ".tree-owner");
    var hero = add(main, "div", "", "hero home-intro");
    add(hero, "h1", title);
    document.title = title + " | Start";
    if (owner) add(hero, "p", "Deze stamboom wordt onderhouden door " + owner + ".");
    var browse = add(hero, "div", "", "home-browse");
    anchor(browse, "Zoek een familienaam", "register");
    if (openingPerson) anchor(browse, "Begin bij " + openingPerson.name, openingPerson.id);
    var grid = add(main, "div", "", "home-grid");
    var calendar = panel(grid, "home-day", "Op deze dag · " + day + " " + months[month]);
    var matches = [], names = Object.create(null), towns = Object.create(null);
    var sourced = 0, first = Infinity, last = -Infinity;
    dashboardData().forEach(function (r) {
      var person = r.p;
      if (r.surname) names[r.surname] = true;
      if (r.place) towns[r.place] = true;
      if (r.sourced) sourced++;
      if (r.year !== null) { first = Math.min(first,r.year); last = Math.max(last,r.year); }
      [".birth", ".death"].forEach(function (type) {
        var date = text(person.el, type + " .date").toLowerCase();
        var m = /^(\d{1,2}) (\S+) (\d{3,4})$/.exec(date);
        var numeric = /^(\d{1,2})([-/.])(\d{1,2})\2(\d{3,4})$/.exec(date);
        var year;
        if (m && +m[1] === day && m[2] === months[month]) year = +m[3];
        if (numeric && +numeric[1] === day && +numeric[3] === month + 1) year = +numeric[4];
        if (year && year < today.getFullYear()) matches.push({year:year, person:person, birth:type === ".birth"});
      });
    });
    matches.sort(function(a,b){ return a.year - b.year || a.person.name.localeCompare(b.person.name,"nl"); });
    if (!matches.length) empty(calendar, "Voor deze dag zijn geen geboorten of overlijdens met een exacte datum opgenomen.");
    else {
      var list = add(calendar, "ul", "", "home-events");
      matches.slice(0,5).forEach(function (e) {
        var row = add(list, "li");
        add(row, "strong", String(e.year));
        row.appendChild(document.createTextNode(e.birth ? " · Geboorte van " : " · Overlijden van "));
        anchor(row, e.person.name, e.person.id + "/leven");
      });
      if (matches.length > 5) add(calendar, "p", "5 van " + matches.length + " gebeurtenissen op deze dag.");
    }
    var stats = panel(grid, "home-stats", "De stamboom in cijfers");
    var counts = add(stats, "div", "", "home-metrics");
    function tile(label, value, route) {
      var link = anchor(counts, "", "dashboard/alle/" + route);
      add(link, "strong", String(value));
      add(link, "span", label);
    }
    tile("Personen", ordered.length, "personen");
    tile("Familienamen", Object.keys(names).length, "familienamen");
    tile("Geboorteplaatsen", Object.keys(towns).length, "geboorteplaatsen");
    tile("Kaarten met bron", sourced, "bron");
    if (isFinite(first)) tile("Geboortejaren", first === last ? first : first + "–" + last, "tijd");
    anchor(stats, "Bekijk het dashboard", "dashboard");
  }
  /** Berekent de overzichten voor het dashboard en opent het detail uit de gekozen route. */
  function dashboard(parts){
    var allRows = dashboardData();
    var periods=Object.create(null);
    allRows.forEach(function(r){periods[r.period]=true;});
    var period=periods[parts[1]]?parts[1]:"alle";
    var base="dashboard/"+period;
    var rows=allRows.filter(function(r){return period==="alle" || r.period===period;});
    var names=Object.create(null), towns=Object.create(null), bins=Object.create(null);
    var sourced=0, dated=0, step=period==="alle"?100:10;
    function count(map,key){if(key)map[key]=(map[key] || 0)+1;}
    rows.forEach(function(r){
      count(names,r.surname);count(towns,r.place);
      if(r.sourced)sourced++;
      if(r.year!==null){
        dated++;
        var key=String(Math.floor(r.year/step)*step);
        var bin=bins[key] || (bins[key]={M:0,V:0,O:0,total:0});
        bin[r.sex]++;bin.total++;
      }
    });
    document.title="Dashboard | Familieatlas";
    var hero=add(main,"div","","hero dash-intro");
    add(hero,"h1","De stamboom in cijfers");
    var label=add(hero,"label","Geboorteperiode ");
    var select=add(label,"select");
    function option(value,title){add(select,"option",title).value=value;}
    option("alle","Alle personen");
    Object.keys(periods).filter(function(k){return k!=="onbekend";}).sort(function(a,b){return a-b;}).forEach(function(k){option(k,k+"–"+(+k+99));});
    if(periods.onbekend)option("onbekend","Geen eenduidig geboortejaar");
    select.value=period;select.onchange=function(){location.hash="dashboard/"+this.value;};
    var grid=add(main,"div","","dash-grid"), metrics=add(grid,"div","","dash-metrics");
    function metric(n,title,route){
      var el=route?anchor(metrics,"",base+"/"+route):add(metrics,"div");
      add(el,"strong",n.toLocaleString("nl-NL"));add(el,"span",title);
    }
    metric(rows.length,"Personen","personen");metric(Object.keys(names).length,"Familienamen");
    metric(Object.keys(towns).length,"Geboorteplaatsen");metric(sourced,"Kaarten met bron","bron");
    function ranked(map){return Object.keys(map).sort(function(a,b){return map[b]-map[a] || a.localeCompare(b,"nl");});}
    function ranking(map,title,kind){
      var box=panel(grid,"dash-"+kind,title), keys=ranked(map).slice(0,6);
      if(!keys.length){empty(box,"Geen vermeldingen in deze selectie.");return;}
      keys.forEach(function(key){
        var a=anchor(box,"",base+"/"+kind+"/"+encodeURIComponent(key),"dash-rank");
        add(a,"span",key);add(a,"b",String(map[key]));add(a,"i").style.width=(100*map[key]/map[keys[0]])+"%";
      });
    }
    var time=panel(grid,"dash-tijd","Geboorten door de tijd");
    add(time,"p",dated+" van "+rows.length+" personen met een bruikbaar geboortejaar. Een schatting telt mee in het opgegeven jaar.","dash-caption");
    var keys=Object.keys(bins).sort(function(a,b){return a-b;});
    function distribution(bin){
      return "Man " + bin.M + " · Vrouw " + bin.V + " · Onbekend " + bin.O;
    }
    function shares(bin){
      return [["M","Man"],["V","Vrouw"],["O","Onbekend"]].map(function(pair){
        return pair[1]+" "+(100*bin[pair[0]]/bin.total).toLocaleString("nl-NL",{maximumFractionDigits:1})+"%";
      }).join(" · ");
    }
    if(keys.length){
      var legend=add(time,"div","","dash-legend");
      [["M","Man"],["V","Vrouw"],["O","Onbekend"]].forEach(function(item){
        add(legend,"span",item[1],"key-"+item[0]);
      });
      var control=add(time,"label","Schaal ","chart-scale"), scale=add(control,"select");
      add(scale,"option","Aantal personen").value="aantal";
      add(scale,"option","Verdeling per periode (%)").value="aandeel";
      var chart=add(time,"div","","dash-chart");
      var readout=add(time,"p","","dash-caption");
      function showBar(){
        readout.textContent=this.getAttribute("aria-label");
      }
      function drawBars(){
        readout.textContent="";
        chart.innerHTML="";
        var relative=scale.value==="aandeel";
        var tallest=Math.max.apply(null,keys.map(function(k){return bins[k].total;}));
        for(var start=+keys[0];start<=+keys[keys.length-1];start+=step){
          var bin=bins[start] || {M:0,V:0,O:0,total:0};
          var amount=bin.total, range=start+"–"+(start+step-1);
          var bar=amount?anchor(chart,"",base+"/jaren/"+start):add(chart,"div");
          if(amount){
            bar.setAttribute("aria-label",range+" · "+amount+" personen · "+(relative ? shares(bin) : distribution(bin)));
            bar.onfocus=bar.onmouseenter=showBar;
          }
          add(bar,"b",String(amount));
          var stack=add(bar,"i","","dash-stack");
          stack.style.height=(amount ? (relative ? 86 : 86*amount/tallest) : 0)+"px";
          ["M","V","O"].forEach(function(sex){
            if(bin[sex])add(stack,"b","","segment-"+sex).style.height=(100*bin[sex]/amount)+"%";
          });
          add(bar,"span",range);
        }
      }
      scale.onchange=drawBars;
      drawBars();
    }
    ranking(names,"Meest voorkomende familienamen","naam");ranking(towns,"Meest vermelde geboorteplaatsen","plaats");
    var kind=parts[2], key="";
    try {key=decodeURIComponent(parts[3] || "");}catch(ignore){}
    var title, matches;
    if(kind==="tijd") return time;
    if(kind==="familienamen" || kind==="geboorteplaatsen"){
      var byName = kind==="familienamen", map = byName ? names : towns;
      var overview = panel(grid,"dash-selectie",byName ? "Alle familienamen" : "Alle geboorteplaatsen");
      anchor(overview,"Sluit selectie",base);
      var entries = add(overview,"ul","","people");
      ranked(map).forEach(function(value){
        anchor(add(entries,"li"),value+" · "+map[value],base+(byName ? "/naam/" : "/plaats/")+encodeURIComponent(value));
      });
      if(!entries.firstChild)empty(overview,"Geen vermeldingen in deze selectie.");
      return overview;
    }
    if(kind==="personen"){title="Personen in deze selectie";matches=rows;}
    if(kind==="bron"){title="Personen met een bron bij een vastgelegd feit";matches=rows.filter(function(r){return r.sourced;});}
    if(kind==="naam" && names[key]){title="Familienaam "+key;matches=rows.filter(function(r){return r.surname===key;});}
    if(kind==="plaats" && towns[key]){title="Geboren in "+key;matches=rows.filter(function(r){return r.place===key;});}
    if(kind==="jaren" && bins[key]){
      title="Geboren in "+key+"–"+(+key+step-1);
      matches=rows.filter(function(r){return r.year!==null && r.year>=+key && r.year<+key+step;});
    }
    if(!matches)return;
    var detail=panel(grid,"dash-selectie",title);
    if(kind==="jaren")add(detail,"p",distribution(bins[key])+" ("+shares(bins[key])+")");
    anchor(detail,"Sluit selectie",base);
    if(kind==="plaats")anchor(detail,"Bekijk deze plaats in het plaatsenregister","plaatsen/"+encodeURIComponent(key));
    var list=add(detail,"ul","","people"), next=0, more=add(detail,"button","Toon meer personen");
    function fill(){
      var limit=Math.min(next+30,matches.length);
      while(next<limit){
        var r=matches[next++],li=add(list,"li");
        anchor(li,r.p.name,r.p.id+(kind==="bron"?"/bronnen":""));
        var date=text(r.p.el,".birth .date");if(date)add(li,"small"," · "+date);
      }
      more.hidden=next>=matches.length;
    }
    if(!matches.length)empty(detail,"Geen personen in deze selectie.");
    fill();more.onclick=fill;
    return detail;
  }

  // Beeldmateriaal

  /** Toont de geëxporteerde afbeeldingen en opent de gekozen foto vergroot binnen de pagina. */
  function album(box,photos){
    var grid=add(box,"div","","album-grid");
    var viewer=add(box,"dialog","","photo-viewer"), opener;
    viewer.id="fotovergroting";
    viewer.setAttribute("aria-labelledby","groot-bijschrift");
    viewer.hidden=true;
    var controls=add(viewer,"div","","photo-controls");
    var captionText=add(controls,"strong");captionText.id="groot-bijschrift";
    var zoom=add(controls,"button","Ware grootte"), close=add(controls,"button","Sluiten");
    var stage=add(viewer,"div","","photo-stage"), large=add(stage,"img");
    function zoomTo(full){
      stage.className=full?"photo-stage zoomed":"photo-stage";
      zoom.setAttribute("aria-pressed",full?"true":"false");
    }
    zoom.onclick=function(){zoomTo(zoom.getAttribute("aria-pressed")!=="true");};
    function restore(){viewer.hidden=true;if(opener)opener.focus();}
    function dismiss(){
      if(viewer.open && viewer.close)viewer.close();else restore();
    }
    viewer.onclose=restore;close.onclick=dismiss;
    viewer.onkeydown=function(ev){if(ev.keyCode===27){ev.preventDefault();dismiss();}};
    photos.forEach(function(photo,i){
      var caption=photo.textContent.trim().replace(/_/g," ") || "Afbeelding "+(i+1);
      var figure=add(grid,"figure"), link=add(figure,"a");
      link.href=photo.href;
      link.setAttribute("aria-label","Vergroot afbeelding: "+caption);
      link.onclick=function(event){
        if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
        event.preventDefault();opener=link;
        captionText.textContent=caption;large.alt=caption;large.src=photo.href;
        zoomTo(false);viewer.hidden=false;
        if(viewer.showModal)viewer.showModal();else viewer.className="photo-viewer inline-viewer";
        close.focus();
      };
      var img=add(link,"img");img.loading="lazy";img.alt=caption;
      img.onerror=function(){link.textContent="Open het gekoppelde bestand";};
      img.src=photo.href;
      add(figure,"figcaption",caption);
    });
  }
  var connections;

  // Verwantschap zoeken en tekenen

  /** Bouwt eenmaal de verbindingen tussen geëxporteerde personen. Elke verbinding is in beide richtingen te volgen. */
  function familyConnections(){
    if(connections)return connections;
    connections=Object.create(null);
    ordered.forEach(function(p){connections[p.id]=[];});
    function edge(from,to,label,viaHousehold){
      var links=connections[from.id];
      if(!links.some(function(e){return e.to===to && e.label===label;}))
        links.push({to:to,label:label,household:viaHousehold});
    }
    function parentChild(parent,child){
      edge(parent,child,"is ouder van",false);
      edge(child,parent,"is kind van",false);
    }
    ordered.forEach(function(p){
      refs(p.el,".parents a").forEach(function(parent){parentChild(parent,p);});
      households(p).forEach(function(g){
        g.kids.forEach(function(k){parentChild(p,k);});
        if(g.partner){
          edge(p,g.partner,"deelt een gezinstak met",true);
          edge(g.partner,p,"deelt een gezinstak met",true);
        }
      });
    });
    return connections;
  }
  /**
   * Zoekt in de breedte naar een route met het kleinste aantal stappen.
   * @param {Persoon} start Beginpersoon.
   * @param {Persoon} end Eindpersoon.
   * @param {boolean} withHouseholds Ook rechtstreeks tussen partners zoeken.
   * @returns {Array<{person: Persoon, label: string}>|null} Stappen vanaf start, zonder de beginpersoon. null als er geen route is.
   */
  function familyPath(start,end,withHouseholds){
    var graph=familyConnections(), queue=[start], previous=Object.create(null);
    previous[start.id]=null;
    for(var i=0;i<queue.length && !(end.id in previous);i++){
      var from=queue[i];
      graph[from.id].forEach(function(edge){
        if((edge.household && !withHouseholds) || edge.to.id in previous)return;
        previous[edge.to.id]={from:from,label:edge.label};
        queue.push(edge.to);
      });
    }
    if(!(end.id in previous))return null;
    var path=[], node=end;
    while(node!==start){
      var step=previous[node.id];
      path.push({person:node,label:step.label});node=step.from;
    }
    return path.reverse();
  }
  /** Toont de persoonskeuze en vraagt voor het gekozen paar een verwantschapsroute op. */
  function relationship(box,p,end,withHouseholds){
    var form=add(box,"form","","path-form");
    var search=add(add(form,"label","Zoek een naam "),"input");search.type="search";
    var choices=add(add(form,"label","Tweede persoon "),"select");
    function options(){
      choices.innerHTML="";
      add(choices,"option","Kies een persoon").value="";
      var query=fold(search.value.trim());
      ordered.forEach(function(candidate){
        if(candidate===p || fold(candidate.name).indexOf(query)<0)return;
        var date=text(candidate.el,".birth .date");
        var label=candidate.name+(date?" · "+date:"")+" · "+candidate.id;
        add(choices,"option",label).value=candidate.id;
      });
      if(query && choices.options.length===2)choices.selectedIndex=1;
    }
    options();if(end)choices.value=end.id;
    search.oninput=options;
    var label=add(form,"label"), include=add(label,"input");include.type="checkbox";
    include.checked=withHouseholds;label.appendChild(document.createTextNode(" Ook rechtstreeks via gezinstakken zoeken"));
    var submit=add(form,"button","Toon verbinding");submit.type="submit";choices.required=true;
    form.onsubmit=function(event){
      event.preventDefault();
      if(people[choices.value])location.hash=p.id+"/verwantschap/"+choices.value+(include.checked?"/gezin":"");
    };
    if(!end)return;
    var path=familyPath(p,end,withHouseholds);
    if(!path){empty(box,"In deze export is met deze keuze geen verbinding gevonden.");return;}
    drawRelationship(box,p,end,path);
  }
  var routeObserver=null, redrawRoute=null;
  /** Plaatst de routekaarten per generatie en tekent de verbindingen tussen de gemeten kaartposities. */
  function drawRelationship(box,start,end,path){
    function identity(person){
      var date=text(person.el,".birth .date");
      return person.name+(date?" (geboren "+date+")":"");
    }
    add(box,"h3",identity(start)+" ? "+identity(end),"route-title");
    var summary=add(box,"p","","path-key");
    var board=add(box,"div","","route-board");
    var wires=svgEl("svg",{"class":"route-wires","aria-hidden":"true","focusable":"false"});
    board.appendChild(wires);
    var list=add(board,"ol","","family-trail");
    var nodes=[{p:start,level:0,lane:0,direction:0,role:"Beginpersoon"}];
    var lane=0,lowest=0,turns=0;
    path.forEach(function(step){
      var prev=nodes[nodes.length-1];
      var d=step.label==="is kind van"?-1:step.label==="is ouder van"?1:0;
      if(d && prev.direction && d!==prev.direction){
        prev.lane++;prev.turn=d<0?"Verder naar een ouder":"Verder naar een kind";
        lane++;turns++;
      }else if(!d){lane++;}
      var level=prev.level+d;
      lowest=Math.min(lowest,level);
      nodes.push({p:step.person,level:level,lane:lane*2,direction:d,
        role:d<0?"Ouder van de vorige persoon":d>0?"Kind van de vorige persoon":"Zelfde gezinstak"});
    });
    var columns=lane+1;
    list.style.gridTemplateColumns="repeat("+columns*2+", minmax(0,1fr))";
    nodes.forEach(function(n,i){
      var li=n.card=add(list,"li","",n.turn?"route-turn":"route-node");
      li.style.gridRow=String(n.level-lowest+1);li.style.gridColumn=(n.lane+1)+" / span 2";
      add(li,"small",(i+1)+" ? "+n.role);
      anchor(li,n.p.name,n.p.id);
      var date=text(n.p.el,".birth .date");
      if(date)add(li,"span","Geboren "+date,"route-date");
      if(n.turn)add(li,"strong",n.turn,"route-change");
    });
    function draw(){
      var stacked=board.clientWidth<columns*165 || !window.CSS || !window.CSS.supports("display","grid");
      board.className="route-board"+(stacked?" stacked":"");
      summary.textContent=path.length+(path.length===1?" stap":" stappen")+" ? "+turns+
        (turns===1?" richtingswissel. ":" richtingswissels. ")+(stacked?"Volg de nummers van boven naar beneden.":"Volg de nummers. Ouders staan boven hun kinderen.");
      while(wires.firstChild)wires.removeChild(wires.firstChild);
      var rect=board.getBoundingClientRect();
      nodes.slice(1).forEach(function(n,i){
        var prev=nodes[i],a=prev.card.getBoundingClientRect(),b=n.card.getBoundingClientRect();
        var d=stacked?1:n.direction;
        var x1=a.left-rect.left+a.width*(prev.turn&&!stacked?0.68:0.5);
        var x2=b.left-rect.left+b.width*(n.turn&&!stacked?0.32:0.5);
        var y1=(d>0?a.bottom:a.top)-rect.top, y2=(d>0?b.top:b.bottom)-rect.top;
        var mid=(y1+y2)/2, line="M"+x1+" "+y1+" V"+mid+" H"+x2+" V"+y2;
        if(!d){
          x1=a.right-rect.left;x2=b.left-rect.left;
          y1=a.top-rect.top+a.height/2;y2=b.top-rect.top+b.height/2;
          mid=(x1+x2)/2;line="M"+x1+" "+y1+" H"+mid+" V"+y2+" H"+x2;
        }
        wires.appendChild(svgEl("path",{d:line,"class":n.direction===0?"household-wire":"descent-wire"}));
      });
    }
    redrawRoute=draw;draw();
    if(window.ResizeObserver){
      routeObserver=new window.ResizeObserver(draw);
      routeObserver.observe(board);
    }
  }

  // Vertrekpunt en familielijnen

  var openingPerson = people[main.getAttribute("data-start")] || null;
  var origin = openingPerson;

  /** Houdt het vertrekpunt vast terwijl de bezoeker andere kaarten bekijkt. */
  function originControls(hero, person) {
    var bar = add(hero, "div", "", "origin-controls");
    add(bar, "span", "Vertrekpunt ");
    anchor(bar, origin.name, origin.id);
    if (person === origin) return;
    anchor(bar, "Toon verbinding met " + origin.name, person.id + "/verwantschap/" + origin.id);
    var change = add(bar, "button", "Maak dit mijn vertrekpunt");
    change.type = "button";
    change.onclick = function () {
      origin = person;
      render();
      main.querySelector(".origin-controls a").focus();
    };
  }

  /** Volgt dezelfde ouderrol vanaf de huidige kaart. Een ontbrekende of herhaalde verwijzing sluit de lijst af. */
  function lineage(box, person, side) {
    var maternal = side === "moeder";
    var choices = add(box, "div", "", "lineage-choices");
    var father = anchor(choices, "Volg de vaderlijn", person.id + "/lijnen/vader");
    var mother = anchor(choices, "Volg de moederlijn", person.id + "/lijnen/moeder");
    (maternal ? mother : father).setAttribute("aria-current", "page");
    add(box, "h3", (maternal ? "Moederlijn van " : "Vaderlijn van ") + person.name);
    var list = add(box, "ol", "", "lineage");
    var visited = Object.create(null);
    var role = maternal ? "mother" : "father";
    var current = person;
    while (current && !visited[current.id]) {
      visited[current.id] = true;
      var row = add(list, "li");
      anchor(row, current.name, current.id + "/leven");
      var birth = text(current.el, ".birth .date");
      if (birth) add(row, "span", "Geboren " + birth);
      current = refs(current.el, ".parents ." + role)[0];
    }
    add(box, "p", current ? "Deze persoon komt al eerder in de lijn voor." :
      "Hier eindigt de " + (maternal ? "moederlijn" : "vaderlijn") + " in deze export.");
  }

  // Navigatie

  /** Leest de route na het hekje in de URL en bouwt het gekozen scherm in #atlas opnieuw op. */
  function render(){
    if(routeObserver){routeObserver.disconnect();routeObserver=null;}
    redrawRoute=null;
    var parts=location.hash.slice(1).split("/"),p=people[parts[0]];
    var openHome = parts[0] === "start" || (!parts[0] && main.getAttribute("data-opening") === "3");
    if (!parts[0] && !openHome) p = openingPerson;
    main.innerHTML="";
    if(!p){
      var detail;
      if(openHome)homePage();
      else if(parts[0]==="dashboard")detail=dashboard(parts);
      else if(parts[0]==="plaatsen")places(parts[1]);else register();
      mailLink(main.querySelector(".hero"),null);
      if(detail){detail.setAttribute("tabindex","-1");detail.focus();detail.scrollIntoView();}
      else window.scrollTo(0,0);
      return;
    }
    var hero=add(main,"div","","hero");
    var photos=all(p.el,".media-ref, .portrait-ref");
    if(photos.length){
      var cover=anchor(hero,"",p.id+"/beelden","album-cover"), image=add(cover,"img");
      image.alt="Bekijk afbeeldingen van "+p.name;image.src=photos[0].href;
    }
    add(hero,"small","Persoonskaart");add(hero,"h1",p.name);
    document.title=p.name+" | Familieatlas";
    var dates=[text(p.el,".birth .date"),text(p.el,".death .date")];
    add(hero,"p",[dates[0]?"Geboren "+dates[0]:"",dates[1]?"Overleden "+dates[1]:""].filter(Boolean).join(" · "));
    mailLink(hero,p);
    if (!origin) origin = p;
    originControls(hero, p);
    var tabs={leven:"Levensloop",familie:"Familie",bronnen:"Bronnen en notities",voorouders:"Kwartierstaat"};
    tabs.verwantschap="Verwantschap";
    tabs.lijnen="Familielijnen";
    if(photos.length)tabs.beelden="Beeldmateriaal ("+photos.length+")";
    var active=Object.prototype.hasOwnProperty.call(tabs,parts[1])?parts[1]:"leven";
    var nav=add(main,"nav");
    Object.keys(tabs).forEach(function(k){
      var a=anchor(nav,tabs[k],p.id+"/"+k);if(k===active)a.setAttribute("aria-current","page");
    });
    var groups=households(p), list=events(p,groups);
    var dossier=add(main,"div","",active==="leven"?"dossier overview":"dossier");
    if(active==="lijnen") lineage(panel(dossier,"lijnen","Familielijnen"),p,parts[2]);
    if(active==="beelden")album(panel(dossier,"beelden","Beeldmateriaal"),photos);
    if(active==="verwantschap")relationship(panel(dossier,"verwantschap","Hoe is "+p.name+" verbonden met…"),p,people[parts[2]],parts[3]==="gezin");
    if(active==="leven")life(panel(dossier,"leven","Levensloop"),p,list);
    if(active==="familie" || (active==="leven" && (groups.length || p.el.querySelector(".parents a"))))
      family(panel(dossier,"familie","Directe familie"),p,groups,active==="familie");
    if(active==="voorouders"){
      pedigreeViews(panel(dossier,"voorouders","Kwartierstaat van " + p.name),p,parts[2]);
    } else if(active==="leven" && p.el.querySelector(".parents a")){
      var preview=panel(dossier,"voorouders","Kwartiercirkel");
      anchor(preview,"Open de kwartierstaat",p.id+"/voorouders","sheet-switch");
      ancestors(preview,p);
    }
    if(active==="bronnen")sources(panel(dossier,"bronnen","Bronnen en notities"),p,list);
    var target=active==="leven" && /^\d+$/.test(parts[2]) && document.getElementById("event-"+parts[2]);
    if(target){
      var citation=target.querySelector("details");
      if(citation)citation.open=true;
      target.className="selected";target.setAttribute("tabindex","-1");target.focus();target.scrollIntoView();
    }
    else window.scrollTo(0,0);
  }
  window.addEventListener("resize",function(){if(redrawRoute && !routeObserver)redrawRoute();});
  render();
  library.style.display="none";
  window.addEventListener("hashchange",render);
}());
