-- La Roue des Saveurs — module Tabletop Simulator
-- Choisissez la langue : le script installe le matériel de cette langue et fait la mise en place.
BASE = "https://raw.githubusercontent.com/StFrantic82/Empires/main/tts/"
NAMES = {fr={w1={"Blanquette de veau","Crêpes","Rillettes","Plateau de charcuterie","Soupe à l’oignon","Cassoulet","Tartiflette","Poireaux vinaigrette","Potée auvergnate","Thé à la menthe","Ti-punch","Chocolat chaud","Diabolo menthe","Ratatouille","Œufs mimosa","Salade niçoise","Soupe au pistou","Mousse au chocolat","Rougail saucisse","Hachis parmentier","Tarte Tatin","Crème brûlée","Millefeuille","Riz au lait","Croque-monsieur","Citronnade maison","Vin chaud","Casse-croûte","Quiche lorraine","Couscous","Café gourmand","Panaché","Profiteroles","Steak-frites","Clafoutis aux cerises","Pain de campagne"},w2={"Kir royal","Croquembouche","Cocktail moléculaire","Saint-Jacques à la bretonne","Aligot géant","Café liégeois","Plateau de fruits de mer","Foie gras au pain d’épices","Huîtres au champagne","Trilogie d’amuse-bouches","Coq au vin","Baba au rhum","Bouillabaisse","Café brûlot flambé","Fondue","Tajine aux épices","Carbonade flamande","Pot-au-feu","Saint-Honoré","Canard à l’orange","Pâté en croûte","Bœuf bourguignon","Caviar d’Aquitaine","Méchoui","Fraisier","Hypocras","Œuf parfait à la truffe","Choucroute royale","Plateau de fromages","Déjeuner du dimanche"},sanct={"Le Firmament","La Cocotte d’Or","L’Amuse-Bouche","Le Sucre d’Orge","Le Grand Cru","Le Menu Dégustation","Le Coup de Maître","La Rose des Vents","Les Vieux Fourneaux","La Belle Équipe","L’Écho des Saveurs","Le Safran Bleu","Le Coup de Main","La Pépinière","L’Ascension","Les Deux Sœurs"},off={"Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Candidature","Candidature","Candidature","Candidature","Candidature","Candidature","Candidature","Candidature","Candidature","Candidature","Candidature","Candidature","Candidature","Candidature","Candidature","Candidature","Livraison d’épices","Livraison d’épices","Livraison d’épices","Livraison d’épices","Livraison d’épices","Livraison d’épices","Livraison d’épices","Livraison d’épices","Livraison d’épices","Livraison d’épices","Livraison d’épices","Livraison d’épices","Livraison d’épices","Livraison d’épices","Livraison d’épices","Livraison d’épices","Chef invité","Chef invité","Chef invité","Chef invité","Chef invité","Chef invité"}},en={w1={"Mac and cheese","Pancakes","Devilled eggs","Ploughman’s lunch","Clam chowder","Chili con carne","Bangers and mash","Buffalo wings","Full English breakfast","Ginger beer","Mint julep","Hot chocolate","Milkshake","Jambalaya","Caesar salad","Waldorf salad","Prawn cocktail","Sticky toffee pudding","Meatloaf","Fish and chips","Banoffee pie","Cheesecake","Trifle","Rice pudding","Club sandwich","Lemonade","Pitcher of Pimm’s","Picnic basket","Scotch egg","Shepherd’s pie","Afternoon tea","Gin and tonic","Brownies","Burger","Apple pie","Soda bread"},w2={"Old Fashioned","Wedding cake","Molecular cocktail","Seared scallops","Clambake","Irish coffee","Seafood platter","Stilton with fig jam","Oysters and stout","Canapé platter","Steak and ale pie","Christmas pudding","Thanksgiving turkey","Blue Blazer","Welsh rarebit","Chicken tikka masala","Christmas dinner","Sunday roast","Pumpkin pie","Glazed duck with cherries","Pork pie","Beef Wellington","Smoked salmon","Texas barbecue","Pavlova","Rum punch","Eggs Benedict","Lobster roll","Cheese board","Sunday brunch"},sanct={"The Firmament","The Golden Casserole","The Amuse-Bouche","The Barley Sugar","The Grand Cru","The Tasting Menu","The Masterpiece","The Compass Rose","The Old Stoves","The Dream Team","The Echo of Flavours","The Blue Saffron","The Helping Hand","The Nursery","The Ascent","The Two Sisters"},off={"Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Application","Application","Application","Application","Application","Application","Application","Application","Application","Application","Application","Application","Application","Application","Application","Application","Spice delivery","Spice delivery","Spice delivery","Spice delivery","Spice delivery","Spice delivery","Spice delivery","Spice delivery","Spice delivery","Spice delivery","Spice delivery","Spice delivery","Spice delivery","Spice delivery","Spice delivery","Spice delivery","Guest Chef","Guest Chef","Guest Chef","Guest Chef","Guest Chef","Guest Chef"}},it={w1={"Pizza margherita","Zeppole","Crostini","Tagliere di salumi","Minestrone","Spaghetti all’arrabbiata","Spaghetti alla carbonara","Vitello tonnato","Bollito misto","Amaro","Limoncello","Cioccolata calda","Chinotto","Peperonata","Caprese","Panzanella","Bruschetta","Gelato","Ossobuco","Polenta","Torta della nonna","Panna cotta","Tiramisù","Budino di riso","Tramezzino","Limonata","Spritz","Piadina","Arancini","Risotto alla milanese","Caffè e pasticcini","Negroni","Cannoli","Lasagne","Crostata","Focaccia"},w2={"Bellini","Zuccotto","Cocktail molecolare","Carpaccio di manzo","Timballo","Affogato al caffè","Antipasto di mare","Prosciutto e melone","Ostriche e Franciacorta","Cicchetti veneziani","Risotto all’Amarone","Babà","Cacciucco","Sambuca con la mosca","Bagna càuda","Pasta alla ’nduja","Cenone di Natale","Tortellini in brodo","Panforte","Anatra all’arancia","Torta pasqualina","Brasato al Barolo","Crostini alla bottarga","Porchetta","Cassata","Americano","Uovo al tartufo","Bistecca alla fiorentina","Tagliere di formaggi","Pranzo della domenica"},sanct={"Il Firmamento","La Casseruola d’Oro","L’Amuse-Bouche","Lo Zucchero d’Orzo","Il Grand Cru","Il Menù Degustazione","Il Capolavoro","La Rosa dei Venti","I Vecchi Fornelli","La Bella Squadra","L’Eco dei Sapori","Lo Zafferano Blu","La Mano Tesa","Il Vivaio","L’Ascesa","Le Due Sorelle"},off={"Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Masterclass","Candidatura","Candidatura","Candidatura","Candidatura","Candidatura","Candidatura","Candidatura","Candidatura","Candidatura","Candidatura","Candidatura","Candidatura","Candidatura","Candidatura","Candidatura","Candidatura","Consegna di spezie","Consegna di spezie","Consegna di spezie","Consegna di spezie","Consegna di spezie","Consegna di spezie","Consegna di spezie","Consegna di spezie","Consegna di spezie","Consegna di spezie","Consegna di spezie","Consegna di spezie","Consegna di spezie","Consegna di spezie","Consegna di spezie","Consegna di spezie","Chef ospite","Chef ospite","Chef ospite","Chef ospite","Chef ospite","Chef ospite"}}}
ROOT = "https://raw.githubusercontent.com/StFrantic82/Empires/main/"
RULES = { fr = "regles-cuisine.pdf", en = "regles-cuisine-en.pdf", it = "regles-cuisine-it.pdf" }
TXT = {
  fr = { setup = "Mise en place terminée. Bonne partie !", w1 = "Recettes niv. 1", w2 = "Recettes niv. 2", sanct = "Restaurants étoilés", off = "Renforts", board = "Plateau", rules = "Règles", reserve = "réserve", spice = "Épice", first = "Premier joueur", toque = "Toque", turn = "Tourner la roue", refill = "Compléter les rangées", star = "décroche l’Étoile : placez-la sur un Restaurant étoilé." },
  en = { setup = "Setup complete. Enjoy the game!", w1 = "Level 1 recipes", w2 = "Level 2 recipes", sanct = "Starred restaurants", off = "Reinforcements", board = "Board", rules = "Rules", reserve = "reserve", spice = "Spice", first = "First player", toque = "Cook", turn = "Turn the wheel", refill = "Refill the rows", star = "earns the Star: place it on a Starred restaurant." },
  it = { setup = "Preparazione completata. Buona partita!", w1 = "Ricette liv. 1", w2 = "Ricette liv. 2", sanct = "Ristoranti stellati", off = "Rinforzi", board = "Plancia", rules = "Regole", reserve = "riserva", spice = "Spezia", first = "Primo giocatore", toque = "Cuoco", turn = "Gira la ruota", refill = "Riempi le file", star = "conquista la Stella: mettila su un Ristorante stellato." },
}
-- k = nom de la planche, n = nb de cartes, w/h = grille de la planche, sx/sz = échelle de la carte
DECKS = {
  { k = "w1", id = 1, n = 36, w = 10, h = 4, sx = 1.5, sz = 1.5, pos = { -13, 1, 0.3 }, row = { -6.9, 1, 0.3 } },
  { k = "w2", id = 2, n = 30, w = 10, h = 3, sx = 1.5, sz = 1.5, pos = { -13, 1, 4.4 }, row = { -6.9, 1, 4.4 } },
  { k = "sanct", id = 3, n = 16, w = 4, h = 4, sx = 1.5, sz = 1.5, pos = { -13, 1, 8.5 }, row = { -6.9, 1, 8.5 } },
  { k = "off", id = 4, n = 54, w = 10, h = 6, sx = 1.1, sz = 1.1, pos = { -13, 1, -4.0 }, row = { -7.4, 1, -4.2 } },
}
SEATS = {
  { pos = { -22, 1, -16.5 }, rot = 180 }, { pos = { 6, 1, -16.5 }, rot = 180 },
  { pos = { 22, 1, 18 }, rot = 0 }, { pos = { -6, 1, 18 }, rot = 0 },
}
done = false
BOARDS = {}
BOARD = 3.6 / 0.315
STEP = { w1 = 4.1, w2 = 4.1, sanct = 4.1, off = 3.0 }
REFILL = nil
LANG = "fr"

function onSave() return JSON.encode({ done = done, boards = BOARDS, refill = REFILL, lang = LANG, step = STEP }) end
function addTurnButton(board, lang)
  Wait.time(function()
    board.createButton({ click_function = "turnWheel", function_owner = Global, label = "", tooltip = TXT[lang].turn, position = { 0, 0.15, 0 }, width = 260, height = 260, color = { 1, 1, 1, 0 }, hover_color = { 1, 0.85, 0.4, 0.35 }, press_color = { 1, 0.85, 0.4, 0.6 } })
  end, 1)
end
function fitMat()
  -- tapis : environ 64 × 52, juste ce qu'il faut pour le matériel
  local m = getObjectFromGUID("5e7a00"); if not m then return end
  Wait.time(function()
    local b = m.getBounds().size
    if b.x > 0 and b.z > 0 then local sc = m.getScale(); m.setScale({ sc.x * 64 / b.x, sc.y, sc.z * 52 / b.z }) end
  end, 0.5)
end
function onLoad(state)
  fitMat()
  if state and state ~= "" then
    local d = JSON.decode(state)
    if d then done = d.done or false; BOARDS = d.boards or {}; REFILL = d.refill; LANG = d.lang or "fr"; STEP = d.step or STEP end
    if REFILL then local r = getObjectFromGUID(REFILL); if r then addRefillButton(r) end end
    for guid, info in pairs(BOARDS) do local b = getObjectFromGUID(guid); if b then addTurnButton(b, info.lang) end end
  end
  local t = getObjectFromGUID("5e7a01")
  if t and not done then
    local b = { function_owner = Global, width = 520, height = 150, font_size = 90, color = { 0.95, 0.9, 0.8 }, font_color = { 0.23, 0.15, 0.1 } }
    local function add(fn, label, x, z, w) local o = {} for k, v in pairs(b) do o[k] = v end o.click_function = fn o.label = label o.position = { x, 0.2, z } if w then o.width = w end t.createButton(o) end
    t.createButton({ click_function = "noop", function_owner = Global, label = "Joueurs · Players · Giocatori", position = { 0, 0.2, 0.22 }, width = 0, height = 0, font_size = 75, font_color = { 0.95, 0.89, 0.72 } })
    add("set2", "2", -0.45, 0.40, 260); add("set3", "3", 0, 0.40, 260); add("set4", "4", 0.45, 0.40, 260)
    t.createButton({ click_function = "noop", function_owner = Global, label = "Langue · Language · Lingua", position = { 0, 0.2, 0.60 }, width = 0, height = 0, font_size = 75, font_color = { 0.95, 0.89, 0.72 } })
    add("setupFR", "Français", -0.6, 0.78); add("setupEN", "English", 0, 0.78); add("setupIT", "Italiano", 0.6, 0.78)
    showCount(t)
  end
end
function noop() end
NPLAYERS = nil
function showCount(t)
  for k = 2, 4 do
    local idx = k + 0 -- boutons 2, 3, 4 = index 1, 2, 3 (l'index 0 est le titre « Joueurs »)
    t.editButton({ index = k - 1, color = (NPLAYERS == k) and { 0.85, 0.63, 0.23 } or { 0.95, 0.9, 0.8 } })
  end
end
local function setN(n) NPLAYERS = n; local t = getObjectFromGUID("5e7a01"); if t then showCount(t) end end
function set2() setN(2) end
function set3() setN(3) end
function set4() setN(4) end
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

function vec(seat, up, right)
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
  local seated = getSeatedPlayers()
  local players = {}
  for _, c in ipairs(seated) do if #players < 4 then players[#players + 1] = c end end
  local n = NPLAYERS or math.max(#players, 1)
  for _, c in ipairs({ "Teal", "Yellow", "Red", "Purple", "White", "Blue", "Green", "Orange" }) do
    if #players >= n then break end
    local used = false; for _, p in ipairs(players) do if p == c then used = true end end
    if not used then players[#players + 1] = c end
  end
  while #players > n do table.remove(players) end
  local PAL = { Teal = { 0.1, 0.72, 0.82 }, Yellow = { 0.85, 0.64, 0.05 }, Red = { 0.8, 0.12, 0.12 }, Purple = { 0.5, 0.2, 0.72 } }
  local ORDER = { "Teal", "Yellow", "Red", "Purple" }
  TINT = {}
  local used = {}
  for i, c in ipairs(players) do if PAL[c] and not used[c] then TINT[i] = PAL[c]; used[c] = true end end
  for i = 1, #players do if not TINT[i] then for _, c in ipairs(ORDER) do if not used[c] then TINT[i] = PAL[c]; used[c] = true; break end end end end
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
        STEP[d.k] = step
        for i = 0, 3 do deck.takeObject({ position = { d.row[1] + i * step, 1.5, d.row[3] }, rotation = { 0, 180, 0 }, smooth = true }) end
      end, 1.0)
    end })
  end
  -- bouton pour compléter les rangées de recettes et de renforts
  LANG = lang
  spawnObject({ type = "BlockSquare", position = { -13, 1, -7.4 }, rotation = { 0, 180, 0 }, scale = { 2.6, 0.25, 1.1 },
    callback_function = function(o) o.setColorTint({ 0.85, 0.63, 0.23 }); o.setLock(true); o.setName(TXT[lang].refill); REFILL = o.getGUID(); addRefillButton(o) end })
  -- joueurs
  for i, color in ipairs(players) do
    if i > 4 then break end
    local seat = SEATS[i]
    local board = spawnObject({ type = "Custom_Tile", position = { seat.pos[1], 1, seat.pos[3] }, rotation = { 0, seat.rot, 0 }, scale = { 4.2, 1, 4.2 } })
    board.setCustomObject({ image = BASE .. lang .. "/board.jpg", type = 0, thickness = 0.2 })
    board.setName(TXT[lang].board .. " — " .. color); board.setLock(true)
    BOARDS[board.getGUID()] = { si = i, lang = lang, color = color }
    addTurnButton(board, lang)

    local tint = TINT[i]
    Wait.time(function()
      -- plateau dimensionné pour que ses encoches (31,5 % de sa hauteur) aient la taille des cartes recettes (3,6)
      local B = board.getBounds().size.x
      if B and B > 0 then local sc = board.getScale(); board.setScale({ sc.x * BOARD / B, sc.y, sc.z * BOARD / B }) end
      local half = BOARD / 2
      local rad = half * 0.5
      for lvl = 0, 2 do
        local a = math.rad(60 * lvl)
        token("toque.png", vec(seat, math.cos(a) * rad, math.sin(a) * rad), seat.rot, 0.2, tint, TXT[lang].toque)
      end
      for k = 0, 5 do
        token("toque.png", { -20 - (i - 1) * 2.6 - (k % 2) * 1.0, 1.3, 0.2 + math.floor(k / 2) * 1.1 }, 180, 0.2, tint, TXT[lang].toque .. " (" .. TXT[lang].reserve .. ")")
      end
      token("spice1.png", vec(seat, half + 0.9, -1.0), seat.rot, 0.25, nil, TXT[lang].spice)
    end, 1.2)
  end
  -- premier joueur au hasard
  local half0 = BOARD / 2
  local fp = players[math.random(#players)]
  local fi = 1; for i, c in ipairs(players) do if c == fp then fi = i end end
  token("first.png", vec(SEATS[math.min(fi, 4)], half0 + 1.0, 1.0), SEATS[math.min(fi, 4)].rot, 0.4, nil, TXT[lang].first)
  broadcastToAll(TXT[lang].setup .. "  (" .. TXT[lang].first .. " : " .. fp .. ")", { 1, 0.85, 0.5 })
end

-- Tourne la roue d'un plateau : chaque toque posée sur la roue gagne un niveau ;
-- celle qui dépasse le niveau 5 quitte la roue (à placer sur un Restaurant étoilé).
function turnWheel(board, clicker)
  local info = BOARDS[board.getGUID()]; if not info then return end
  local seat, lang = SEATS[info.si], info.lang
  local c = board.getPosition()
  local half = board.getBounds().size.x / 2
  local r = math.rad(seat.rot)
  local ux, uz, rx, rz = -math.sin(r), -math.cos(r), -math.cos(r), math.sin(r)
  local bySector, moves = {}, {}
  for _, o in ipairs(getObjects()) do
    if o.getName():find(TXT[lang].toque, 1, true) then
      local p = o.getPosition()
      local dx, dz = p.x - c.x, p.z - c.z
      local dist = math.sqrt(dx * dx + dz * dz)
      if dist < half * 0.8 then
        local up, rt = dx * ux + dz * uz, dx * rx + dz * rz
        local deg = math.deg(math.atan2(rt, up)) % 360
        local lvl = math.floor((deg + 30) / 60) % 6
        moves[#moves + 1] = { o = o, lvl = lvl + 1 }
      end
    end
  end
  local stars = 0
  for _, m in ipairs(moves) do
    if m.lvl > 5 then
      stars = stars + 1
      local q = { c.x + ux * (half + 1) + rx * (-half + stars * 1.2), c.y + 0.5, c.z + uz * (half + 1) + rz * (-half + stars * 1.2) }
      m.o.setPositionSmooth(q, false, true)
      broadcastToAll(info.color .. " : " .. TXT[lang].toque .. " " .. TXT[lang].star, { 0.85, 0.7, 1 })
    else
      local k = bySector[m.lvl] or 0; bySector[m.lvl] = k + 1
      local a = math.rad(60 * m.lvl)
      local rad = half * (0.5 - 0.12 * math.floor(k / 3))
      local t = ((k % 3) - 1) * 0.75 * half / 4.2
      local up, rt = math.cos(a) * rad - math.sin(a) * t, math.sin(a) * rad + math.cos(a) * t
      m.o.setPositionSmooth({ c.x + ux * up + rx * rt, c.y + 0.5 + k * 0.05, c.z + uz * up + rz * rt }, false, true)
    end
  end
end

function addRefillButton(o)
  o.createButton({ click_function = "refillRows", function_owner = Global, label = TXT[LANG].refill, tooltip = TXT[LANG].refill, position = { 0, 0.6, 0 }, rotation = { 0, 0, 0 }, scale = { 0.38, 1, 0.9 }, width = 1700, height = 420, font_size = 230, color = { 0.95, 0.9, 0.8 }, font_color = { 0.23, 0.15, 0.1 } })
end

local function near(x, z, types, r)
  for _, o in ipairs(getObjects()) do
    if types[o.type] then
      local p = o.getPosition()
      if math.abs(p.x - x) < r and math.abs(p.z - z) < r and p.y < 6 then return o end
    end
  end
end

-- Remplit chaque emplacement vide des rangées (recettes niv. 1 et 2, renforts) avec la carte du dessus de sa pioche
function refillRows()
  for _, d in ipairs(DECKS) do
    if d.k ~= "sanct" then
      local step = STEP[d.k] or 4
      for i = 0, 3 do
        local x, z = d.row[1] + i * step, d.row[3]
        if not near(x, z, { Card = true, Deck = true }, step * 0.4) then
          local src = near(d.pos[1], d.pos[3], { Deck = true, Card = true }, 1.5)
          if src then
            if src.type == "Deck" then
              src.takeObject({ position = { x, 1.5, z }, rotation = { 0, 180, 0 }, smooth = true })
            else
              src.setPositionSmooth({ x, 1.5, z }, false, true); src.setRotationSmooth({ 0, 180, 0 }, false, true)
            end
          end
        end
      end
    end
  end
end
