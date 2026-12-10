-- La Roue des Saveurs — module Tabletop Simulator
-- Choisissez la langue : le script installe le matériel de cette langue et fait la mise en place.
BASE = "https://raw.githubusercontent.com/StFrantic82/Empires/main/tts/"
NAMES = {fr={w1={"Blanquette de veau","Crêpes","Rillettes","Plateau de charcuterie","Soupe à l’oignon","Cassoulet","Tartiflette","Poireaux vinaigrette","Potée auvergnate","Thé à la menthe","Ti-punch","Chocolat chaud","Diabolo menthe","Ratatouille","Œufs mimosa","Salade niçoise","Soupe au pistou","Mousse au chocolat","Rougail saucisse","Hachis parmentier","Tarte Tatin","Crème brûlée","Millefeuille","Riz au lait","Croque-monsieur","Citronnade maison","Vin chaud","Casse-croûte","Quiche lorraine","Couscous","Café gourmand","Panaché","Profiteroles","Steak-frites","Clafoutis aux cerises","Pain de campagne"},w2={"Kir royal","Croquembouche","Cocktail moléculaire","Saint-Jacques à la bretonne","Aligot géant","Café liégeois","Plateau de fruits de mer","Foie gras au pain d’épices","Huîtres au champagne","Trilogie d’amuse-bouches","Coq au vin","Baba au rhum","Bouillabaisse","Café brûlot flambé","Fondue","Tajine aux épices","Carbonade flamande","Pot-au-feu","Saint-Honoré","Canard à l’orange","Pâté en croûte","Bœuf bourguignon","Caviar d’Aquitaine","Méchoui","Fraisier","Hypocras","Œuf parfait à la truffe","Choucroute royale","Plateau de fromages","Déjeuner du dimanche"},sanct={"Le Firmament","La Cocotte d’Or","L’Amuse-Bouche","Le Sucre d’Orge","Le Grand Cru","Le Menu Dégustation","Le Coup de Maître","La Rose des Vents","Les Vieux Fourneaux","La Belle Équipe","L’Écho des Saveurs","Le Safran Bleu","Le Coup de Main","La Pépinière","L’Ascension","Les Deux Sœurs"},off={"Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Candidature","Candidature","Candidature","Candidature","Candidature","Candidature","Candidature","Candidature","Candidature","Candidature","Candidature","Candidature","Candidature","Candidature","Candidature","Candidature","Livraison d’épices","Livraison d’épices","Livraison d’épices","Livraison d’épices","Livraison d’épices","Livraison d’épices","Livraison d’épices","Livraison d’épices","Livraison d’épices","Livraison d’épices","Livraison d’épices","Livraison d’épices","Livraison d’épices","Livraison d’épices","Livraison d’épices","Livraison d’épices","Chef invité","Chef invité","Chef invité","Chef invité","Chef invité","Chef invité"}},en={w1={"Mac and cheese","Pancakes","Devilled eggs","Ploughman’s lunch","Clam chowder","Chili con carne","Bangers and mash","Buffalo wings","Full English breakfast","Ginger beer","Mint julep","Hot chocolate","Milkshake","Jambalaya","Caesar salad","Waldorf salad","Prawn cocktail","Sticky toffee pudding","Meatloaf","Fish and chips","Banoffee pie","Cheesecake","Trifle","Rice pudding","Club sandwich","Lemonade","Pitcher of Pimm’s","Picnic basket","Scotch egg","Shepherd’s pie","Afternoon tea","Gin and tonic","Brownies","Burger","Apple pie","Soda bread"},w2={"Old Fashioned","Wedding cake","Molecular cocktail","Seared scallops","Clambake","Irish coffee","Seafood platter","Stilton with fig jam","Oysters and stout","Canapé platter","Steak and ale pie","Christmas pudding","Thanksgiving turkey","Blue Blazer","Welsh rarebit","Chicken tikka masala","Christmas dinner","Sunday roast","Pumpkin pie","Glazed duck with cherries","Pork pie","Beef Wellington","Smoked salmon","Texas barbecue","Pavlova","Rum punch","Eggs Benedict","Lobster roll","Cheese board","Sunday brunch"},sanct={"The Firmament","The Golden Casserole","The Amuse-Bouche","The Barley Sugar","The Grand Cru","The Tasting Menu","The Masterpiece","The Compass Rose","The Old Stoves","The Dream Team","The Echo of Flavours","The Blue Saffron","The Helping Hand","The Nursery","The Ascent","The Two Sisters"},off={"Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Application","Application","Application","Application","Application","Application","Application","Application","Application","Application","Application","Application","Application","Application","Application","Application","Spice delivery","Spice delivery","Spice delivery","Spice delivery","Spice delivery","Spice delivery","Spice delivery","Spice delivery","Spice delivery","Spice delivery","Spice delivery","Spice delivery","Spice delivery","Spice delivery","Spice delivery","Spice delivery","Guest Chef","Guest Chef","Guest Chef","Guest Chef","Guest Chef","Guest Chef"}},it={w1={"Pizza margherita","Zeppole","Crostini","Tagliere di salumi","Minestrone","Spaghetti all’arrabbiata","Spaghetti alla carbonara","Vitello tonnato","Bollito misto","Amaro","Limoncello","Cioccolata calda","Chinotto","Peperonata","Caprese","Panzanella","Bruschetta","Gelato","Ossobuco","Polenta","Torta della nonna","Panna cotta","Tiramisù","Budino di riso","Tramezzino","Limonata","Spritz","Piadina","Arancini","Risotto alla milanese","Caffè e pasticcini","Negroni","Cannoli","Lasagne","Crostata","Focaccia"},w2={"Bellini","Zuccotto","Cocktail molecolare","Carpaccio di manzo","Timballo","Affogato al caffè","Antipasto di mare","Prosciutto e melone","Ostriche e Franciacorta","Cicchetti veneziani","Risotto all’Amarone","Babà","Cacciucco","Sambuca con la mosca","Bagna càuda","Pasta alla ’nduja","Cenone di Natale","Tortellini in brodo","Panforte","Anatra all’arancia","Torta pasqualina","Brasato al Barolo","Crostini alla bottarga","Porchetta","Cassata","Americano","Uovo al tartufo","Bistecca alla fiorentina","Tagliere di formaggi","Pranzo della domenica"},sanct={"Il Firmamento","La Casseruola d’Oro","L’Amuse-Bouche","Lo Zucchero d’Orzo","Il Grand Cru","Il Menù Degustazione","Il Capolavoro","La Rosa dei Venti","I Vecchi Fornelli","La Bella Squadra","L’Eco dei Sapori","Lo Zafferano Blu","La Mano Tesa","Il Vivaio","L’Ascesa","Le Due Sorelle"},off={"Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Candidatura","Candidatura","Candidatura","Candidatura","Candidatura","Candidatura","Candidatura","Candidatura","Candidatura","Candidatura","Candidatura","Candidatura","Candidatura","Candidatura","Candidatura","Candidatura","Consegna di spezie","Consegna di spezie","Consegna di spezie","Consegna di spezie","Consegna di spezie","Consegna di spezie","Consegna di spezie","Consegna di spezie","Consegna di spezie","Consegna di spezie","Consegna di spezie","Consegna di spezie","Consegna di spezie","Consegna di spezie","Consegna di spezie","Consegna di spezie","Chef ospite","Chef ospite","Chef ospite","Chef ospite","Chef ospite","Chef ospite"}}}
ROOT = "https://raw.githubusercontent.com/StFrantic82/Empires/main/"
RULES = { fr = "regles-cuisine.pdf", en = "regles-cuisine-en.pdf", it = "regles-cuisine-it.pdf" }
TXT = {
  fr = { setup = "Mise en place terminée. Bonne partie !", w1 = "Recettes niv. 1", w2 = "Recettes niv. 2", sanct = "Restaurants étoilés", off = "Renforts", board = "Plateau", rules = "Règles", reserve = "réserve", spice = "Épice", first = "Premier joueur", toque = "Toque" },
  en = { setup = "Setup complete. Enjoy the game!", w1 = "Level 1 recipes", w2 = "Level 2 recipes", sanct = "Starred restaurants", off = "Reinforcements", board = "Board", rules = "Rules", reserve = "reserve", spice = "Spice", first = "First player", toque = "Cook" },
  it = { setup = "Preparazione completata. Buona partita!", w1 = "Ricette liv. 1", w2 = "Ricette liv. 2", sanct = "Ristoranti stellati", off = "Rinforzi", board = "Plancia", rules = "Regole", reserve = "riserva", spice = "Spezia", first = "Primo giocatore", toque = "Cuoco" },
}
-- k = nom de la planche, n = nb de cartes, w/h = grille de la planche, sx/sz = échelle de la carte
DECKS = {
  { k = "w1", id = 1, n = 36, w = 10, h = 4, sx = 1.55, sz = 1.11, pos = { -13, 1, 1.5 }, row = { -6.9, 1, 1.5 } },
  { k = "w2", id = 2, n = 30, w = 10, h = 3, sx = 1.55, sz = 1.11, pos = { -13, 1, 5.6 }, row = { -6.9, 1, 5.6 } },
  { k = "sanct", id = 3, n = 16, w = 4, h = 4, sx = 1.55, sz = 1.11, pos = { -13, 1, 9.7 }, row = { -6.9, 1, 9.7 } },
  { k = "off", id = 4, n = 54, w = 10, h = 6, sx = 1.1, sz = 1.1, pos = { -13, 1, -2.8 }, row = { -7.4, 1, -3.0 } },
}
SEATS = {
  { pos = { -21, 1, -14 }, rot = 180 }, { pos = { 21, 1, -14 }, rot = 180 },
  { pos = { 21, 1, 14 }, rot = 0 }, { pos = { -21, 1, 14 }, rot = 0 },
}
done = false

function onLoad()
  local t = getObjectFromGUID("5e7a01")
  if t and not done then
    local b = { function_owner = Global, width = 520, height = 170, font_size = 95, color = { 0.95, 0.9, 0.8 }, font_color = { 0.23, 0.15, 0.1 } }
    local function add(fn, label, x) local o = {} for k, v in pairs(b) do o[k] = v end o.click_function = fn o.label = label o.position = { x, 0.2, 0.62 } t.createButton(o) end
    add("setupFR", "Français", -0.6); add("setupEN", "English", 0); add("setupIT", "Italiano", 0.6)
    t.createButton({ click_function = "noop", function_owner = Global, label = "Langue · Language · Lingua", position = { 0, 0.2, 0.36 }, width = 0, height = 0, font_size = 80, font_color = { 0.95, 0.89, 0.72 } })
  end
end
function noop() end
function setupFR(o, c) setup("fr", c) end
function setupEN(o, c) setup("en", c) end
function setupIT(o, c) setup("it", c) end

local function deckData(d, lang)
  local cd = { FaceURL = BASE .. lang .. "/" .. d.k .. ".jpg", BackURL = BASE .. lang .. "/" .. d.k .. "_back.jpg", NumWidth = d.w, NumHeight = d.h, BackIsHidden = true, UniqueBack = false, Type = 0 }
  local ids, cards = {}, {}
  for i = 0, d.n - 1 do
    local cid = d.id * 100 + i
    ids[#ids + 1] = cid
    cards[#cards + 1] = { Name = "Card", Nickname = NAMES[lang][d.k][i + 1], CardID = cid, CustomDeck = { [tostring(d.id)] = cd },
      Transform = { posX = 0, posY = 0, posZ = 0, rotX = 0, rotY = 180, rotZ = 180, scaleX = d.sx, scaleY = 1, scaleZ = d.sz } }
  end
  return { Name = "DeckCustom", Nickname = TXT[lang][d.k], DeckIDs = ids, CustomDeck = { [tostring(d.id)] = cd }, ContainedObjects = cards,
    Transform = { posX = d.pos[1], posY = d.pos[2], posZ = d.pos[3], rotX = 0, rotY = 180, rotZ = 180, scaleX = d.sx, scaleY = 1, scaleZ = d.sz } }
end

local function vec(seat, up, right)
  local r = math.rad(seat.rot)
  local ux, uz = -math.sin(r), -math.cos(r)
  local rx, rz = -math.cos(r), math.sin(r)
  return { seat.pos[1] + ux * up + rx * right, seat.pos[2] + 0.3, seat.pos[3] + uz * up + rz * right }
end

local function token(img, pos, rot, scale, color, name)
  return spawnObject({ type = "Custom_Token", position = pos, rotation = { 0, rot, 0 }, scale = { scale, 1, scale },
    callback_function = function(o) if color then o.setColorTint(color) end; if name then o.setName(name) end end }).setCustomObject({ image = BASE .. img, thickness = 0.2, merge_distance = 15, stackable = true })
end

function setup(lang, clicker)
  if done then return end
  done = true
  local t = getObjectFromGUID("5e7a01"); if t then t.clearButtons(); t.setPositionSmooth({ 25, 1.2, -6 }) end
  local players = getSeatedPlayers()
  if #players == 0 then players = { clicker or "White" } end
  -- règles
  spawnObjectData({ data = { Name = "Custom_PDF", Nickname = TXT[lang].rules,
    Transform = { posX = 25, posY = 1, posZ = 6, rotX = 0, rotY = 180, rotZ = 0, scaleX = 1.4, scaleY = 1, scaleZ = 1.4 },
    CustomPDF = { PDFUrl = ROOT .. RULES[lang], PDFPassword = "", PDFPage = 0, PDFPageOffset = 0 } } })
  -- pioches et rangées visibles
  for _, d in ipairs(DECKS) do
    spawnObjectData({ data = deckData(d, lang), callback_function = function(deck)
      deck.shuffle()
      Wait.time(function()
        -- mise à l'échelle d'après la taille réelle : 3,6 (carrées) ou 2,5 (renforts) de large
        local target = d.k == "off" and 2.5 or 3.6
        local w = deck.getBounds().size.x
        if w and w > 0 then local f = target / w; local sc = deck.getScale(); deck.setScale({ sc.x * f, sc.y, sc.z * f }) end
        local step = target + 0.5
        for i = 0, 3 do deck.takeObject({ position = { d.row[1] + i * step, 1.5, d.row[3] }, rotation = { 0, 180, 0 }, smooth = true }) end
      end, 1.0)
    end })
  end
  -- joueurs
  for i, color in ipairs(players) do
    if i > 4 then break end
    local seat = SEATS[i]
    local board = spawnObject({ type = "Custom_Tile", position = { seat.pos[1], 1, seat.pos[3] }, rotation = { 0, seat.rot, 0 }, scale = { 4.2, 1, 4.2 } })
    board.setCustomObject({ image = BASE .. lang .. "/board.jpg", type = 0, thickness = 0.2 })
    board.setName(TXT[lang].board .. " — " .. color); board.setLock(true)
    local tint = Color.fromString(color)
    Wait.time(function()
      local half = board.getBounds().size.x / 2
      local rad = half * 0.5
      for lvl = 0, 2 do
        local a = math.rad(60 * lvl)
        token("toque.png", vec(seat, math.cos(a) * rad, math.sin(a) * rad), seat.rot, 0.32, tint, TXT[lang].toque)
      end
      for k = 0, 5 do
        token("toque.png", vec(seat, half - 1.2 - (k % 3) * 1.4, half + 1.4 + math.floor(k / 3) * 1.4), seat.rot, 0.32, tint, TXT[lang].toque .. " (" .. TXT[lang].reserve .. ")")
      end
      token("spice1.png", vec(seat, -half + 1, half + 1.6), seat.rot, 0.45, nil, TXT[lang].spice)
    end, 1.2)
  end
  -- premier joueur au hasard
  local fp = players[math.random(#players)]
  local fi = 1; for i, c in ipairs(players) do if c == fp then fi = i end end
  token("first.png", vec(SEATS[math.min(fi, 4)], 3, -6), 0, 0.6, nil, TXT[lang].first)
  broadcastToAll(TXT[lang].setup .. "  (" .. TXT[lang].first .. " : " .. fp .. ")", { 1, 0.85, 0.5 })
end
