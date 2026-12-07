// Picks the illustration for a product card from its name (English or Spanish) and department.
// Pure and dependency-free, so cards, thumbnails, cart and search all agree.
import type { DepartmentSlug } from "@/config/store";

export type ArtKind =
  | "wine" | "sparkling" | "spirit" | "beer-bottle" | "can" | "water" | "soda-bottle" | "carton" | "juice"
  | "bag" | "bar" | "box" | "jar" | "eggs" | "bread" | "fruit" | "veg" | "meat" | "fish" | "cheese"
  | "ice" | "spray" | "pump" | "tube" | "pills" | "diapers" | "flowers" | "cake" | "balloon" | "gift"
  | "cup" | "roll" | "battery" | "coffee" | "sauce" | "candle" | "perfume" | "tub" | "generic";

export type Art = { kind: ArtKind; color: string; accent: string };

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

// Liquid / pack colours.
const C = {
  red: "#7a1f2e", white: "#e7d78f", rose: "#f0a3a8", amber: "#c27a2c", dark: "#6b3a1d", clear: "#dfeaf0",
  green: "#2f6b3a", blue: "#2c5d9b", orange: "#e08a2e", yellow: "#efc94c", brown: "#7b4a2a", pink: "#e88aa8",
  purple: "#6d3f8f", teal: "#2f8a8a", navy: "#0b1b33", gold: "#b08d57", cream: "#f3ead6", black: "#2a2a2a",
};

/** A stable colour from the name, for packs whose colour we can't infer. */
function pick(name: string, palette: string[]) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return palette[h % palette.length];
}
const PACKS = [C.red, C.blue, C.green, C.orange, C.purple, C.teal, C.yellow, C.navy, C.pink];

type Rule = [RegExp, ArtKind, string | ((n: string) => string), string?];

const RULES: Rule[] = [
  // Specific products first, so the broad rules below don't catch them.
  [/eau de|\bedp\b|\bedt\b|parfum|perfume|fragrance|yves saint laurent|viktor & rolf|carolina herrera|hugo boss|calvin klein|versace|paco rabanne|armani|lancome|chanel|dolce|tommy hilfiger|jean paul gaultier|givenchy|\bdior\b|prada|burberry|montblanc|azzaro|bvlgari|lacoste/, "perfume", (n) => pick(n, [C.gold, C.rose, C.navy, C.amber, C.clear]), C.gold],
  [/oporto|\bport\b(?!-royal)|\bporto\b|sherry|jerez|tio pepe|madeira|marsala/, "wine", C.dark],
  [/mimosa/, "sparkling", C.orange, C.gold],
  [/orujo|grappa|pisco|aguardiente|cachaca|charanda/, "spirit", C.clear, C.gold],
  [/protein powder|proteina en polvo|whey|isopure|collagen|colageno|creatin|pre.?workout|formula infantil|enfamil|enfagrow|similac|protein vegetal|leche en polvo/, "tub", (n) => pick(n, [C.navy, C.teal, C.purple, C.orange]), C.white],
  [/kombucha|\bcokes?\b/, "soda-bottle", (n) => (/coke/.test(n) ? C.red : C.orange), C.white],
  [/chobani|greek|griego|philadelphia|cream cheese|queso crema|half (and|&|n) half/, "carton", C.cream, C.blue],
  [/seabass|cabrilla|snapper|pargo|grouper|\bmero\b|tilapia|trout|trucha|bacalao|\bcod\b|halibut/, "fish", C.pink, C.blue],
  [/hot ?dog|meatball|albondiga|burger|hamburguesa|cochinita|barbacoa|carnitas|birria/, "meat", C.red, C.cream],
  [/thyme|tomillo|parsley|perejil|\bmint\b|hierbabuena|basil|albahaca|cabbage|repollo|jicama|edamame|\bpeas\b|chicharo|tofu|hash brown|romero|rosemary|arugula/, "veg", C.green, C.green],
  [/hot sauce|tabasco|\bbbq\b|barbecue|sriracha|buffalo/, "sauce", C.red, C.white],
  [/seasoning|sazonador|spice|especia|canela|cinnamon stick|saffron|azafran|paprika|comino|cumin|curry|ginger powder|himalaya|knorr|consome|bouillon|ghee|mantequilla|butter|hazelnut spread|nucolato|chickpeas|garbanzo|abalone|sardina/, "jar", (n) => pick(n, [C.red, C.green, C.brown, C.yellow]), C.white],
  [/sweetener|endulzante|splenda|svetia|sweet n low|stevia/, "box", C.yellow, C.white],
  [/protein bar|barra de proteina|\bbars\b|brookies|\bbites\b|churritos|seaweed/, "bar", (n) => pick(n, PACKS), C.white],
  [/fettuccine|penne|linguine|lasagna|ravioli|gnocchi|couscous|quinoa|lentejas|lentils/, "box", (n) => pick(n, PACKS), C.white],
  [/pull.?ups|training pants/, "diapers", C.blue, C.white],
  [/waffle|\bloaf\b|\brolls\b|cinnamon roll|panettone|sourdough|\bthins\b|oroweat|bimbo/, "bread", C.yellow, C.brown],
  [/wreath|casket|arrangement|arreglo|centerpiece|\borb\b/, "flowers", (n) => (/funeral|casket|sympathy|peace|eternal|remembered|gratitude|comfort/.test(n) ? C.cream : C.red), C.green],
  [/towel|toalla|washcloth|microfiber|microfibra|poncho/, "roll", (n) => pick(n, [C.teal, C.cream, C.blue]), C.white],
  [/gloves|guantes|dryer sheets|vileda|trapeador/, "spray", C.blue, C.white],
  [/dog treats|treats|croquetas|puppy|kitten|full life|cat food|dog food|wet cat|wet dog|alimento para (perro|gato)/, "bag", C.brown, C.white],
  [/fish oil|aceite de pescado|omega.?3/, "pills", C.yellow, C.white],
  [/ready to drink|\brtd\b|\bcans?\b/, "can", (n) => pick(n, [C.teal, C.pink, C.yellow, C.purple, C.blue]), C.white],
  [/(&|\band\b|\by\b|\bcon\b) (coca|cola|sprite|soda|tonic|squirt|toronja|ginger)/, "can", (n) => (/coca|cola/.test(n) ? C.red : pick(n, [C.teal, C.blue, C.green])), C.white],
  [/^(?!.*750\s?ml).*(\bglasses\b|\bvasos\b|\bcopas\b|tequileros|shot glass)/, "cup", C.clear, C.white],
  [/vacu vin|sacacorchos|corkscrew|tapones|decanter|decantador/, "gift", C.navy, C.gold],
  [/^(?!.*(wine|vino|champagne|cake|pastel|\d\s?ml\b|\d\s?l\b)).*\b(roses?(?! gold)|lil(y|ies)|sunflowers?|tulips?|orchids?|flowers?|floral|bouquet)\b/, "flowers", (n) => (/sunflower/.test(n) ? C.yellow : /white|blanc/.test(n) ? C.cream : C.red), C.green],
  [/\bcakes?\b|cupcake|cheesecake|\bpastel\b|tres leches|brownie/, "cake", (n) => (/chocolate/.test(n) ? C.brown : /fresa|strawberry|red velvet/.test(n) ? C.pink : C.cream), C.pink],
  [/micelar|micellar/, "pump", C.pink, C.white],
  [/doritos|cheetos|takis|ruffles|sabritas|tostitos|pringles|\bchips\b/, "bag", (n) => (/doritos|takis/.test(n) ? (/flamin|fuego|takis/.test(n) ? C.purple : C.red) : /cheetos/.test(n) ? C.orange : /ruffles|sabritas/.test(n) ? C.yellow : /tostitos/.test(n) ? C.navy : pick(n, PACKS)), C.white],
  // Wine & spirits
  [/champagne|champana|espumos|prosecco|cava\b|brut\b|moet|veuve|chandon|lambrusco|sparkling/, "sparkling", C.white, C.gold],
  [/\brose\b(?! gold)|rosado|blush/, "wine", C.rose],
  [/sauvignon blanc|chardonnay|pinot gri|riesling|vino blanco|white wine|\bblanco de\b|albarino|verdejo|moscato|chenin|viognier/, "wine", C.white],
  [/\bvino\b|wine|cabernet|merlot|malbec|tempranillo|syrah|shiraz|pinot noir|zinfandel|nebbiolo|grenache|carmenere|rioja|ribera|bordeaux|chianti|tinto|\bred blend\b|nebbiolo|petit verdot|monte xanic|l\.?a\. cetto|santo tomas|casa madero/, "wine", C.red],
  [/tequila|mezcal|raicilla|sotol|bacanora/, "spirit", (n) => (/reposado|anejo/.test(n) && !/cristalino/.test(n) ? C.amber : C.clear), C.gold],
  [/whisk|bourbon|scotch|rye\b|cognac|brandy|armagnac|jack daniel|jameson|buchanan|johnnie|macallan|glenf|chivas|jim beam|crown royal|hennessy|torres 10|\bron\b|\brum\b|bacardi|havana|captain morgan|zacapa|appleton|kraken|flor de cana/, "spirit", (n) => (/blanco|white|silver|carta blanca/.test(n) ? C.clear : C.amber), C.navy],
  [/vodka|\bgin\b|ginebra|grey goose|absolut|smirnoff|tanqueray|bombay|hendrick|belvedere|ketel|titos?\b|beefeater/, "spirit", C.clear, C.blue],
  [/licor|liqueur|baileys|kahlua|amaretto|jagermeister|aperol|campari|vermouth|cointreau|triple sec|frangelico|sambuca|limoncello|anis|midori|st[- ]germain|xtabentun|rompope/, "spirit", (n) => pick(n, [C.dark, C.red, C.orange, C.green, C.cream]), C.gold],
  [/hard seltzer|seltzer|white claw|topo chico hard|michelob ultra seltzer|\bcocktail\b|& coca|ready to drink|\brtd\b|smirnoff ice|four loko|cooler/, "can", (n) => pick(n, [C.teal, C.pink, C.yellow, C.purple, C.blue]), C.white],
  [/\blata\b|\bcan\b|\bcans\b|latas/, "can", (n) => (/cerveza|beer|corona|modelo|pacifico|tecate|victoria|indio|xx|dos equis|heineken|bud|michelob|stella|sol\b|carta blanca|bohemia|ultra/.test(n) ? C.yellow : pick(n, PACKS)), C.white],
  [/cerveza|beer|corona|modelo|pacifico|tecate|victoria|indio|dos equis|\bxx\b|heineken|budweiser|bud light|michelob|stella artois|\bsol\b|carta blanca|bohemia|guinness|ipa\b|lager|stout|ale\b|minerva|cucapa|baja brewing/, "beer-bottle", (n) => (/heineken|stella|tecate light/.test(n) ? C.green : /corona|pacifico|sol\b|victoria/.test(n) ? C.clear : C.amber), C.yellow],
  // Drinks
  [/agua mineral|sparkling water|topo chico|perrier|pellegrino|mineral water|club soda|tonic|agua quina/, "water", C.clear, C.green],
  [/\bagua\b|water|ciel|bonafont|epura|e-pura|fiji|evian|smartwater|electrolit|suero/, "water", C.clear, C.blue],
  [/red bull|monster|energy|energetica|celsius|gatorade|powerade|prime\b|vitaminwater/, "can", (n) => pick(n, [C.blue, C.green, C.orange, C.black, C.purple]), C.white],
  [/coca|pepsi|sprite|fanta|7 ?up|squirt|fresca|mundet|sidral|jarritos|dr pepper|mountain dew|ginger ale|soda|refresco|root beer|manzanita|peñafiel|penafiel/, "soda-bottle", (n) => (/coca|cola/.test(n) ? C.red : /sprite|7 ?up|fresca|squirt/.test(n) ? C.green : /fanta|naranja|orange/.test(n) ? C.orange : /pepsi/.test(n) ? C.blue : pick(n, PACKS)), C.white],
  [/jugo|juice|nectar|limonada|lemonade|naranjada|v8|ocean spray|jumex|del valle|simply/, "juice", (n) => (/naranja|orange/.test(n) ? C.orange : /cranberry|arandano|uva|grape/.test(n) ? C.red : /limon|lemon|lime/.test(n) ? C.yellow : /manzana|apple/.test(n) ? C.yellow : C.orange), C.green],
  [/leche|milk|half & half|crema para cafe|creamer|yogur|yogurt|kefir|lala|alpura|santa clara|bebida de almendra|almond|oat milk|avena drink/, "carton", (n) => (/chocolate/.test(n) ? C.brown : /fresa|strawberry/.test(n) ? C.pink : C.blue), C.white],
  [/\bcafe\b|coffee|nespresso|starbucks|espresso|cold brew|\bte\b|\btea\b|tisana|matcha/, "coffee", (n) => (/\bte\b|\btea\b|matcha/.test(n) ? C.green : C.brown), C.gold],
  // Fresh
  [/huevo|eggs?\b/, "eggs", C.cream, C.brown],
  [/hielo|\bice\b(?! cream)/, "ice", C.clear, C.blue],
  [/pan\b|bread|bolillo|baguette|bagel|croissant|tortilla|muffin|bun|buns|brioche|telera|concha|dona|donut|panque|pastel de|tarta|pie\b|galleta|cookie|cracker/, "bread", (n) => (/tortilla/.test(n) ? C.cream : C.yellow), C.brown],
  [/rib.?eye|new york|filete|filet|arrachera|sirloin|t-bone|picanha|steak|carne|res\b|beef|cerdo|pork|chorizo|tocino|bacon|jamon|ham\b|salchicha|sausage|pollo|chicken|pavo|turkey|costilla|ribs|molida|ground/, "meat", C.red, C.cream],
  [/salmon|atun|tuna|camaron|shrimp|pescado|fish|marlin|langosta|lobster|pulpo|octopus|calamar|ostion|oyster|scallop|callo|robalo|huachinango|\bdorado\b|mahi/, "fish", C.pink, C.blue],
  [/queso|cheese|parmesan|mozzarella|cheddar|brie|manchego|oaxaca|panela|feta|gouda|burrata/, "cheese", C.yellow, C.orange],
  [/aguacate|avocado|manzana|apple|platano|banana|naranja|orange|limon|lime|lemon|fresa|strawberr|uva|grape|mango|pina|pineapple|papaya|sandia|watermelon|melon|pera|pear|kiwi|blueberr|mora|frambuesa|raspberr|coco\b|coconut|toronja|grapefruit|durazno|peach|fruta|fruit/, "fruit", (n) => (/aguacate|avocado|limon\b|lime|kiwi/.test(n) ? C.green : /platano|banana|pina|pineapple|mango|limon amarillo|lemon/.test(n) ? C.yellow : /naranja|orange|papaya|durazno|peach/.test(n) ? C.orange : /blueberr|mora|uva|grape/.test(n) ? C.purple : C.red), C.green],
  [/lechuga|lettuce|espinaca|spinach|kale|tomate|tomato|jitomate|cebolla|onion|papa\b|potato|zanahoria|carrot|pepino|cucumber|chile|jalapeno|pimiento|pepper|brocoli|broccoli|calabaza|zucchini|cilantro|ajo\b|garlic|elote|corn|champinon|mushroom|esparrago|asparagus|apio|celery|verdura|vegetable|ensalada|salad/, "veg", (n) => (/tomate|tomato|jitomate|pimiento rojo|chile rojo/.test(n) ? C.red : /zanahoria|carrot|calabaza amarilla/.test(n) ? C.orange : /cebolla|onion|ajo|garlic|papa|potato|champinon|mushroom/.test(n) ? C.cream : C.green), C.green],
  // Pantry
  [/papas|chips|sabritas|doritos|cheetos|ruffles|tostitos|takis|pringles|fritos|lays|botana|snack|popcorn|palomitas|cacahuate|peanut|nuts|nueces|almendras|pistach|pretzel|chicharron|totopo|mix\b|trail/, "bag", (n) => (/doritos|takis/.test(n) ? (/flamin|fuego|takis/.test(n) ? C.purple : C.red) : /cheetos/.test(n) ? C.orange : /ruffles|lays|sabritas/.test(n) ? C.yellow : /tostitos/.test(n) ? C.navy : pick(n, PACKS)), C.white],
  [/chocolate|snickers|kit ?kat|m&m|milky way|twix|hershey|carlos v|ferrero|toblerone|lindt|barra|bar\b|rxbar|granola bar|dulce|candy|gomit|gummy|chicle|gum|orbit|trident|mentas|mints/, "bar", (n) => (/hershey|chocolate|snickers|twix|milky/.test(n) ? C.brown : /kit ?kat/.test(n) ? C.red : pick(n, PACKS)), C.white],
  [/cereal|corn flakes|cheerios|zucaritas|choco krispis|special k|avena|oats|granola|pasta|spaghetti|espagueti|fideo|macaroni|arroz|rice|frijol|beans|harina|flour|azucar|sugar|\bsal\b|salt|galletas|crackers|triscuit|oreo|ritz|pop.?tarts|caja|box|mac & cheese|pancake mix|hot cakes/, "box", (n) => pick(n, PACKS), C.white],
  [/salsa|ketchup|catsup|mostaza|mustard|mayonesa|mayo|aceite|oil|vinagre|vinegar|aderezo|dressing|soya|soy sauce|valentina|tapatio|cholula|bufalo|maggi|jugo maggi|miel|honey|jarabe|syrup|sirope/, "sauce", (n) => (/aceite|oil/.test(n) ? C.yellow : /mayo|aderezo|dressing/.test(n) ? C.cream : /mostaza|mustard|miel|honey/.test(n) ? C.yellow : /syrup|jarabe|soya|soy/.test(n) ? C.dark : C.red), C.white],
  [/mermelada|jam\b|jelly|nutella|crema de cacahuate|peanut butter|skippy|jif|frasco|jar|pepinillos|pickles|aceitunas|olives|chiles en|rajas|mole|cajeta|guacamole|hummus|dip\b|queso dip/, "jar", (n) => (/nutella|cacahuate|peanut|mole|cajeta/.test(n) ? C.brown : /guacamole|aceitunas|olives|pepinillos|pickles|hummus/.test(n) ? C.green : C.red), C.white],
  // Care & pharmacy
  [/bloqueador|sunscreen|protector solar|spf|after.?sun|aloe|banana boat|hawaiian tropic|neutrogena sun|isdin|anthelios|nivea sun|coppertone/, "tube", (n) => (/after|aloe/.test(n) ? C.green : C.orange), C.white],
  [/pasta dental|toothpaste|colgate|crest|sensodyne|crema|cream|lotion|locion|gel\b|ungüento|unguento|pomada|bálsamo|balsamo|lip|labial/, "tube", (n) => pick(n, [C.blue, C.teal, C.pink, C.navy]), C.white],
  [/shampoo|champu|acondicionador|conditioner|jabon liquido|body wash|gel de bano|hand soap|jabon de manos|crema corporal|enjuague|mouthwash|listerine|micelar|micellar|cleanser|limpiador facial|serum/, "pump", (n) => pick(n, [C.teal, C.pink, C.blue, C.purple, C.cream]), C.white],
  [/tableta|tablets|capsulas|capsules|pastillas|pills|ibuprofeno|ibuprofen|paracetamol|tylenol|advil|aspirina|aspirin|pepto|loperamida|imodium|antiacido|antacid|tums|alka|dramamine|mareo|antigripal|vitamina|vitamin|suplemento|supplement|probiotic|omega|melatonin|electrolitos|sueros orales|jarabe para la tos|cough|loratadina|cetirizina|antihistam|medicina|medicine|ungüento/, "pills", (n) => pick(n, [C.blue, C.red, C.teal, C.orange]), C.white],
  [/curita|band.?aid|venda|bandage|gasa|gauze|algodon|cotton|termometro|thermometer|botiquin|first aid|alcohol\b|agua oxigenada|antiseptic/, "pills", C.red, C.white],
  [/panal|panales|diaper|huggies|pampers|kleenbebe|toallitas|wipes|tena|pants\b|toalla femenina|tampon|pads/, "diapers", (n) => pick(n, [C.blue, C.pink, C.teal]), C.white],
  [/desodorante|deodorant|antitranspirante|rastrillo|razor|gillette|venus|perfume|colonia|fragrance|maquillaje|makeup|desmaquillante|cepillo|toothbrush|hilo dental|floss/, "spray", (n) => pick(n, [C.navy, C.blue, C.pink, C.teal]), C.white],
  // Home & celebrations
  [/papel higienico|toilet paper|servilleta|napkin|toalla de papel|paper towel|rollo|kleenex|panuelos/, "roll", C.cream, C.blue],
  [/cloro|bleach|limpiador|cleaner|detergente|detergent|suavizante|fabuloso|pinol|lysol|windex|jabon para trastes|dish soap|desengrasante|multiusos|insecticida|raid|repelente|off!|repellent|ambientador|air freshener/, "spray", (n) => pick(n, [C.blue, C.green, C.purple, C.yellow, C.teal]), C.white],
  [/pila|bateria|battery|batteries|duracell|energizer|cargador|charger|cable/, "battery", C.black, C.yellow],
  [/vaso|cup|plato|plate|cubiertos|cutlery|popote|straw|desechable|disposable|hielera|cooler|bolsa de basura|trash bag|aluminio|foil|plastic wrap|encendedor|lighter|carbon|charcoal/, "cup", (n) => pick(n, [C.red, C.blue, C.cream]), C.white],
  [/rosa|roses|ramo|bouquet|flor|flower|girasol|sunflower|tulip|orquidea|orchid|lilies|lirio|arreglo floral|centro de mesa/, "flowers", (n) => (/girasol|sunflower/.test(n) ? C.yellow : /blanc|white/.test(n) ? C.cream : C.red), C.green],
  [/pastel|cake|cupcake|cheesecake|tres leches|torta|brownie|macaron|postre|dessert|tarta/, "cake", (n) => (/chocolate/.test(n) ? C.brown : /fresa|strawberry|red velvet/.test(n) ? C.pink : C.cream), C.pink],
  [/globo|balloon|helio|helium/, "balloon", (n) => pick(n, [C.red, C.pink, C.gold, C.blue, C.purple]), C.white],
  [/vela|candle|velas|bengala|sparkler/, "candle", (n) => pick(n, [C.pink, C.gold, C.blue]), C.yellow],
  [/regalo|gift|canasta|basket|caja de regalo|peluche|teddy|tarjeta|card\b|kit\b|set\b|decoracion|decoration|banner|confeti|pinata|fiesta|party|cumpleanos|birthday|anniversary|aniversario|mantel|tablecloth|sombrero|hat\b/, "gift", (n) => pick(n, [C.red, C.gold, C.navy, C.pink, C.teal]), C.gold],
  [/congelad|frozen|helado|ice cream|paleta|popsicle|pizza/, "box", (n) => pick(n, [C.blue, C.red, C.purple]), C.white],
  [/croqueta|dog food|cat food|perro|gato|pet\b|mascota|purina|pedigree|whiskas/, "bag", C.brown, C.white],
];

const DEPT_DEFAULT: Record<DepartmentSlug, Art> = {
  liquor: { kind: "spirit", color: C.amber, accent: C.gold },
  groceries: { kind: "box", color: C.green, accent: C.white },
  pharmacy: { kind: "pills", color: C.teal, accent: C.white },
  celebrations: { kind: "gift", color: C.red, accent: C.gold },
  experiences: { kind: "generic", color: C.gold, accent: C.white },
  home: { kind: "generic", color: C.blue, accent: C.white },
};

export function artFor(name: string, dept: DepartmentSlug): Art {
  if (dept === "experiences") return DEPT_DEFAULT.experiences;
  const n = norm(name);
  for (const [re, kind, color, accent] of RULES) {
    if (re.test(n)) return { kind, color: typeof color === "function" ? color(n) : color, accent: accent ?? C.white };
  }
  // Pharmacy & care items sold in ml without a clearer match are almost always fragrances.
  if (dept === "pharmacy" && /\d\s?ml\b/.test(n)) return { kind: "perfume", color: pick(n, [C.gold, C.rose, C.navy, C.amber, C.clear]), accent: C.gold };
  return DEPT_DEFAULT[dept] ?? DEPT_DEFAULT.home;
}
