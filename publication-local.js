const BASE_TAGS = ["GTA VI", "GTA 6", "Grand Theft Auto VI", "Cortes GTA VI", "Shorts GTA VI"];
const DEFAULT_HOOK = "Qual detalhe de GTA VI merece replay?";
const HASHTAGS = "#GTA6 #GTAVI #Shorts";
// Cada tema traz as peças das fórmulas de gancho: palavra de destaque (key), formas com
// preposição (de/em), uma pergunta própria e um CTA de escolha que puxa comentários.
const TOPICS = [
  {
    pattern: /\b(?:estrelas? de procurado|nivel de procurado|wanted level|wanted stars)\b/,
    subject: "as estrelas de procurado", key: "procurado", de: "do nível de procurado", em: "no nível de procurado",
    hook: "Quantas *estrelas* você encararia?", cta: "Comenta: até quantas estrelas?",
    tag: "Nível de procurado GTA VI", weight: 5,
  },
  {
    pattern: /\b(?:interiores?|entrar (?:nos|em) predios|inside buildings|enter buildings)\b/,
    subject: "os interiores", key: "interiores", de: "dos interiores", em: "nos interiores",
    hook: "Em qual *prédio* você entraria?", cta: "Comenta: qual prédio você entraria?",
    tag: "Interiores GTA VI", weight: 4,
  },
  {
    pattern: /\b(?:personaliz\w*|customiz\w*|tuning|tunagem)\b/,
    subject: "a personalização", key: "personalização", de: "da personalização", em: "na personalização",
    hook: "O que você *personalizaria* primeiro?", cta: "Comenta o que você mudaria primeiro",
    tag: "Personalização GTA VI", weight: 4,
  },
  {
    pattern: /\b(?:assalt\w*|heist\w*)\b/,
    subject: "os assaltos", key: "assalto", de: "do assalto", em: "no assalto",
    hook: "Qual *plano* você escolheria?", cta: "Comenta: furtivo ou barulhento?",
    tag: "Assaltos GTA VI", weight: 4,
  },
  {
    pattern: /\b(?:policia|viaturas?|persegu\w*|police|chase)\b/,
    subject: "as perseguições", key: "polícia", de: "da polícia", em: "na polícia",
    hook: "Como você despistaria a *polícia*?", cta: "Comenta: fugir ou se render?",
    tag: "Perseguições GTA VI", weight: 3,
  },
  {
    pattern: /\b(?:fisica|physics|colis\w*|collision\w*)\b/,
    subject: "a física", key: "física", de: "da física", em: "na física",
    hook: "Você notou essa *física*?", cta: "Comenta se você notou isso",
    tag: "Física GTA VI", weight: 3,
  },
  {
    pattern: /\b(?:tempestade\w*|furac\w*|hurricane\w*|clima dinamico|dynamic weather|weather)\b/,
    subject: "o clima", key: "clima", de: "do clima", em: "no clima",
    hook: "Como o *clima* mudaria sua jogada?", cta: "Comenta: chuva ou sol pra jogar?",
    tag: "Clima GTA VI", weight: 3,
  },
  {
    pattern: /\b(?:vazamento\w*|leak\w*|rumor\w*|supostamente)\b/,
    subject: "os rumores", key: "rumor", de: "desse rumor", em: "nesse rumor",
    hook: "Você acredita nesse *rumor*?", cta: "Comenta: verdade ou fake?",
    tag: "Rumores GTA VI", weight: 3,
  },
  {
    pattern: /\b(?:trailer\w*|teaser\w*)\b/,
    subject: "o trailer", key: "trailer", de: "do trailer", em: "no trailer",
    hook: "Você viu isso no *trailer*?", cta: "Comenta o detalhe que você viu",
    tag: "Trailer GTA VI", weight: 2,
  },
  {
    pattern: /\b(?:mapas?|maps?|tamanho do mapa|map size)\b/,
    subject: "o mapa", key: "mapa", de: "do mapa", em: "no mapa",
    hook: "Onde você iria primeiro no *mapa*?", cta: "Comenta o primeiro lugar que você iria",
    tag: "Mapa GTA VI", weight: 2,
  },
  {
    pattern: /\b(?:lucia(?: caminos)?|jason(?: duval)?)\b/,
    subject: "os personagens", key: "Lucia ou Jason", de: "de Lucia e Jason", em: "em Lucia e Jason",
    hook: "*Lucia ou Jason*: quem você escolhe?", cta: "Comenta: Lucia ou Jason?",
    tag: "Personagens GTA VI", weight: 2,
  },
  {
    pattern: /\b(?:carros?|veiculos?|vehicles?|cars?)\b/,
    subject: "os veículos", key: "carros", de: "dos carros", em: "nos carros",
    hook: "Qual *carro* você pegaria primeiro?", cta: "Comenta o carro que você escolheria",
    tag: "Veículos GTA VI", weight: 1,
  },
  {
    pattern: /\bvice city\b/,
    subject: "Vice City", key: "Vice City", de: "de Vice City", em: "em Vice City",
    hook: "Onde você iria em *Vice City*?", cta: "Comenta onde você iria primeiro",
    tag: "Vice City", weight: 1,
  },
  {
    pattern: /\bleonida\b/,
    subject: "Leonida", key: "Leonida", de: "de Leonida", em: "em Leonida",
    hook: "Por onde explorar *Leonida*?", cta: "Comenta a região que você exploraria",
    tag: "Leonida", weight: 1,
  },
  {
    pattern: /\b(?:mist[eé]rio\w*|segredo\w*|teoria\w*|mystery|theory|secret\w*|clue\w*)\b/,
    subject: "as teorias", key: "teoria", de: "dessa teoria", em: "nessa teoria",
    hook: "Essa *teoria* faz sentido?", cta: "Comenta: faz sentido ou viagem?",
    tag: "Teorias GTA VI", weight: 1,
  },
];

const PT_WORDS = /\b(?:voce|sabia|aquele|aquela|neste|nessa|olha|entao|reparou|porque|como|qual|isso|jogo|jogar|policia|mapa|carro|achei|talvez|acho|sera|fuga|perseguicao)\b/;
const GTA_NAME = /\b(?:gta\s*(?:6|vi|seis)|grand theft auto\s*(?:6|vi|seis))\b/;
const GAME_NAME = /\b(?:gta\s*(?:6|vi|seis)|grand theft auto\s*(?:6|vi|seis)|vice city|leonida|lucia caminos|jason duval)\b/;
const PROMO = /\b(?:se inscrev\w*|deixa o like|segue o perfil|subscribe|drop a like|comment below|let me know|comenta\w*)\b/;
const COMPARISON = /\b(?:vs|versus|compar\w*|diferent\w*|ao contrario|enquanto|unlike)\b/;
const THEORY = /\b(?:teoria\w*|rumor\w*|misterio\w*|pista\w*|secret\w*|mystery|theory|what if|maybe)\b/;
const REACTION = /\b(?:concord\w*|reac\w*|esperav\w*|surpreend\w*|react\w*|expect\w*)\b/;
const QUESTION_START = /^(?:(?:voce\s+)?(?:sabia|reparou|percebeu)|voce\s+(?:viu|tentaria|arriscaria|entraria|escolheria)|como|qual|quais|onde|que|o que|por que|pra que|para que|sera que)\b/;
const ESCAPE = /\b(?:fug\w*|foge\w*|escap\w*|despist\w*|persegu\w*|chase|flee\w*|getaway)\b/;
const ROUTE = /\b(?:pelo|pela|por|through|across|via|over)\s+(?:(?:o|a|the)\s+)?(\w+)/g;
const ACTOR_ENTERS = /\b(lucia|jason)(?: caminos| duval)? (?:entra|entrou) (?:no|num) carro (vermelho|azul|preto|branco|verde|amarelo)\b|\b(lucia|jason)(?: caminos| duval)? (?:gets?|got) (?:in|into|inside) (?:the|a) (red|blue|black|white|green|yellow) car\b/;
const LOCATIONS = [
  [/\b(?:pantano|swamp)\b/, "o pântano", "pelo pântano", "Pântano GTA VI"],
  [/\b(?:ponte|bridge)\b/, "a ponte", "pela ponte", "Pontes GTA VI"],
  [/\b(?:cais|pier|docks)\b/, "o cais", "pelo cais", "Cais GTA VI"],
  [/\b(?:praia|beach)\b/, "a praia", "pela praia", "Praia GTA VI"],
  [/\b(?:tunel|tuneis|tunnels?)\b/, "o túnel", "pelo túnel", "Túnel GTA VI"],
  [/\b(?:aeroporto|airport)\b/, "o aeroporto", "pelo aeroporto", "Aeroporto GTA VI"],
];
const COLORS = {
  vermelho: "vermelho", red: "vermelho", azul: "azul", blue: "azul", preto: "preto", black: "preto",
  branco: "branco", white: "branco", verde: "verde", green: "verde", amarelo: "amarelo", yellow: "amarelo",
};
const COLORED_CAR = /\b(?:carro\s+(vermelho|azul|preto|branco|verde|amarelo)|(red|blue|black|white|green|yellow)\s+car)\b/;
const SCENE_OBJECTS = [
  [/\bchave (?:da|de) lucia\b/, "a chave da Lucia", "O que a chave da Lucia abriria?"],
  [/\bchave (?:do|de) jason\b/, "a chave do Jason", "O que a chave do Jason abriria?"],
  [/\bchave\b/, "a chave", "O que você acha que a chave abriria?"],
  [/\bponte (?:de|em) vice city\b/, "a ponte de Vice City", "Qual sua teoria sobre a ponte de Vice City?"],
  [/\batalho\b.{0,35}\bcais abandonado\b/, "o cais abandonado", "Você usaria o atalho do cais abandonado?"],
  [/\bcais abandonado\b/, "o cais abandonado", "Você passaria pelo cais abandonado?"],
  [/\basfalto molhado\b/, "o asfalto molhado", "Como você dirigiria no asfalto molhado?"],
  [/\batalho\b/, "o atalho", "Você experimentaria esse atalho?"],
  [/\bderrap\w*\b/, "a derrapagem", "Como você faria essa derrapagem?"],
  [/\bcarroceria\b/, "a carroceria"],
  [/\bcais\b/, "o cais"],
  [/\bponte\b/, "a ponte"],
  [/\bbarco\b/, "o barco"],
  [/\bhelicoptero\b/, "o helicóptero"],
  [/\bporta\b/, "a porta"],
  [/\bfarol\b/, "o farol"],
  [/\bporta malas\b/, "o porta-malas"],
  [/\bmoto\b/, "a moto"],
  [/\btiroteio\b/, "o tiroteio"],
  [/\bcassino\b/, "o cassino"],
];

function clean(text) {
  return typeof text === "string" ? text.replace(/\s+/g, " ").trim() : "";
}

function normalize(text) {
  return clean(text).toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

function fit(text, limit) {
  if (text.length <= limit) return text;
  const prefix = text.slice(0, limit - 1);
  const boundary = prefix.lastIndexOf(" ");
  return (boundary > limit / 2 ? prefix.slice(0, boundary) : prefix).trimEnd() + "…";
}

export function replacementForFilenameHook({ filename, hook }) {
  // Recognize the exact filename fallback used by older saved covers.
  const name = clean(String(filename ?? "").split(/[\\/]/).at(-1)
    ?.replace(/\.[a-z0-9]{2,5}$/i, "")
    .replace(/[_–—-]+/g, " "));
  if (GAME_NAME.test(normalize(name)) && !/^gta\s*(?:6|vi|seis)$/i.test(name) && hook === fit(name, 80)) {
    return DEFAULT_HOOK;
  }
}

function candidateCues(segments, fallbackText, start, end) {
  const inWindow = (segments ?? []).filter(part => part.start < end && part.end > start && clean(part.text));
  const sources = inWindow.length ? inWindow : [{ text: fallbackText }];
  return sources.flatMap(part => clean(part.text).split(/(?<=[.!?])\s+/u).filter(Boolean).map(text => ({
    text,
    folded: normalize(text),
    time: part.start,
  })));
}

function getTopics(cues, originalHook) {
  return TOPICS.flatMap((topic, index) => {
    const hits = cues.filter(cue => topic.pattern.test(cue.folded)).length;
    const fromHook = topic.pattern.test(originalHook);
    if (!hits && !fromHook) return [];
    const score = Math.min(hits, 4) * 2 + Number(fromHook) * 2 + topic.weight;
    return [{ ...topic, score, index }];
  }).sort((a, b) => b.score - a.score || a.index - b.index);
}

function bestQuote(cues, topic, originalHook) {
  let best;
  let highest = 0;
  for (const cue of cues) {
    const words = cue.text.split(" ").length;
    if (words < 5 || words > 33 || !PT_WORDS.test(cue.folded) || PROMO.test(cue.folded)) continue;
    const relevant = Boolean(topic?.pattern.test(cue.folded));
    const inHook = Boolean(originalHook) && originalHook.includes(cue.folded);
    const isScene = LOCATIONS.some(([pattern]) => pattern.test(cue.folded))
      || SCENE_OBJECTS.some(([pattern]) => pattern.test(cue.folded));
    const score = Number(relevant) * 5 + Number(GAME_NAME.test(cue.folded)) * 3
      + Number(inHook) * 2 + Number(isScene) * 4
      + Number(QUESTION_START.test(cue.folded)) + Number(words <= 18);
    if (score >= 3 && score > highest) {
      best = cue;
      highest = score;
    }
  }
  return best;
}

function sourceQuestion(cues, topic, originalHook) {
  const questions = cues.filter(cue => cue.text.endsWith("?") && cue.text.length <= 75
    && cue.text.split(" ").length >= 4 && QUESTION_START.test(cue.folded)
    && !PROMO.test(cue.folded));
  const concrete = cue => SCENE_OBJECTS.some(([pattern]) => pattern.test(cue.folded))
    || LOCATIONS.some(([pattern]) => pattern.test(cue.folded))
    || COLORED_CAR.test(cue.folded);
  return questions.find(cue => originalHook.includes(cue.folded) && concrete(cue))
    ?? questions.find(concrete)
    ?? questions.find(cue => originalHook.includes(cue.folded) && (topic?.pattern.test(cue.folded) || GAME_NAME.test(cue.folded)))
    ?? questions.find(cue => topic?.pattern.test(cue.folded))
    ?? questions.find(cue => GAME_NAME.test(cue.folded));
}

function sceneMoment(cues, start) {
  const moments = [];
  for (const cue of cues) {
    const locations = [...cue.folded.matchAll(ROUTE)].map(match => match[1]);
    const location = LOCATIONS.find(([pattern]) => locations.some(name => pattern.test(name)));
    const car = cue.folded.match(COLORED_CAR);
    const entering = cue.folded.match(ACTOR_ENTERS);
    const questionBonus = Number(cue.text.endsWith("?") && QUESTION_START.test(cue.folded));
    if (location && ESCAPE.test(cue.folded)) {
      moments.push({
        cue, hook: "A fuga " + location[2] + " daria certo?",
        cta: "Você arriscaria a fuga " + location[2] + "?",
        subject: "a fuga " + location[2], tag: location[3], score: 2 + questionBonus,
      });
    }
    if (entering) {
      const actor = (entering[1] ?? entering[3]) === "lucia" ? "Lucia" : "Jason";
      const vehicle = "carro " + COLORS[entering[2] ?? entering[4]];
      moments.push({
        cue, hook: "Por que " + actor + " entra no " + vehicle + "?",
        cta: "Você entraria no " + vehicle + "?",
        subject: actor + " entrando no " + vehicle, tag: vehicle + " GTA VI", score: 2 + questionBonus,
      });
    }
    if (car) {
      const vehicle = "carro " + COLORS[car[1] ?? car[2]];
      moments.push({
        cue, hook: "Você reparou no " + vehicle + "?",
        cta: "Comenta o detalhe do " + vehicle,
        subject: "o " + vehicle, tag: vehicle + " GTA VI", score: 1 + questionBonus,
      });
    }
  }
  return moments.sort((a, b) => b.score - a.score || (a.cue.time ?? start) - (b.cue.time ?? start))[0];
}

function quotedAnchor(cue) {
  if (!cue) return [];
  const scene = SCENE_OBJECTS.find(([pattern]) => pattern.test(cue.folded));
  if (scene) return scene.slice(1, 3);
  const location = LOCATIONS.find(([pattern]) => pattern.test(cue.folded));
  return location ? [location[1]] : [];
}

const HOOK_LIMIT = 80;
const CTA_LIMIT = 48;
const TITLE_LIMIT = 100;
const GENERIC = {
  hooks: ["Você reparou *nisso*?", "Ninguém está falando *disso*", "Presta atenção no *final*"],
  titles: ["Você reparou nisso? 👀", "O detalhe que quase ninguém comenta", "Presta atenção nesse trecho"],
  ctas: ["Comenta o que você notou", "Manda pra quem espera GTA 6", "Segue pra mais detalhes de GTA 6"],
};
// Sem narração não sabemos o que acontece na cena: os ganchos chamam atenção sem afirmar fatos.
const VISUAL = {
  hooks: ["Espera o *final*", "Olha o que *acontece* aqui", "Você faria *isso*?", "*Sorte* ou habilidade?", "Ninguém esperava *isso*"],
  titles: ["Espera até o final desse trecho 😳", "Olha o que acontece aqui 👀", "Você faria isso? 🤔", "Sorte ou habilidade? 🎮", "Ninguém esperava isso 😳"],
  ctas: ["Comenta o que você faria", "Sorte ou habilidade? Comenta", "Manda pra um amigo ver", "Comenta o que você percebeu"],
};

function stripMarks(text) {
  return clean(String(text ?? "").replace(/\*+/g, ""));
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Marca com *asteriscos* o trecho que a capa pinta de amarelo: a palavra-chave do tema,
// ou a última palavra de conteúdo quando ela não aparece no gancho. Ganchos já marcados ficam como estão.
export function markHighlight(text, phrases = []) {
  if (/\*[^*]+\*/.test(String(text ?? ""))) return clean(text);
  const plain = stripMarks(text);
  if (!plain) return plain;
  for (const phrase of phrases.filter(Boolean)) {
    const match = new RegExp("(^|[^\\p{L}])(" + escapeRegex(phrase) + ")(?=$|[^\\p{L}])", "iu").exec(plain);
    if (match) {
      const at = match.index + match[1].length;
      return plain.slice(0, at) + "*" + match[2] + "*" + plain.slice(at + match[2].length);
    }
  }
  const words = [...plain.matchAll(/[\p{L}\p{N}][\p{L}\p{N}'-]*/gu)];
  const target = [...words].reverse().find(word => word[0].length >= 4) ?? words.at(-1);
  if (!target) return plain;
  return plain.slice(0, target.index) + "*" + target[0] + "*" + plain.slice(target.index + target[0].length);
}

function unique(values, limit) {
  const seen = new Set();
  const result = [];
  for (const value of values) {
    const text = clean(value);
    const key = normalize(stripMarks(text));
    if (!text || seen.has(key)) continue;
    seen.add(key);
    result.push(text);
  }
  return result.slice(0, limit);
}

function rotate(list, start) {
  if (!list.length) return list;
  const offset = ((start % list.length) + list.length) % list.length;
  return [...list.slice(offset), ...list.slice(0, offset)];
}

function sentence(text) {
  return /[?!.…]$/.test(text) ? text : text + ".";
}

// "GTA 6" na frente: é o termo mais buscado e aparece antes do corte do título no feed.
function gameTitle(text) {
  const plain = stripMarks(text);
  if (GTA_NAME.test(normalize(plain)) || /\bgta\s*(?:5|v)\b/i.test(plain)) return fit(plain, TITLE_LIMIT);
  const proper = /^(?:Lucia|Jason|Vice|Leonida)\b/.test(plain);
  return fit("GTA 6: " + (proper ? plain : plain.charAt(0).toLocaleLowerCase("pt-BR") + plain.slice(1)), TITLE_LIMIT);
}

function visualPublication(filename, variant) {
  const game = GAME_NAME.test(normalize(String(filename).replace(/[_.-]+/g, " ")));
  const hooks = rotate(VISUAL.hooks, variant);
  const titles = rotate(VISUAL.titles, variant).map(title => game ? fit("GTA 6: " + title, TITLE_LIMIT) : title);
  const ctas = rotate(VISUAL.ctas, variant);
  const description = (game ? "Trecho de GTA 6 em formato vertical." : "Trecho em formato vertical.")
    + "\n\n" + sentence(ctas[0]) + "\n\n" + (game ? HASHTAGS : "#Shorts #Gameplay");
  const tags = game
    ? [...BASE_TAGS, "Gameplay GTA 6", "Shorts"]
    : ["Corte de vídeo", "Vídeo vertical", "Shorts", "TikTok", "Gameplay", "Cena em destaque"];
  return {
    title: titles[0], description, hook: hooks[0], cta: ctas[0], tags,
    hookOptions: hooks.slice(0, 4), titleOptions: titles.slice(0, 4), ctaOptions: ctas.slice(0, 4),
  };
}

export function generatePublication({
  segments = [], text = "", hook: originalHook, start = 0, end = Infinity, visual = false,
  filename = "", variant = 0,
} = {}) {
  if (visual) return visualPublication(filename, variant);
  const cues = candidateCues(segments, text, start, end);
  const editorial = cues.filter(cue => !PROMO.test(cue.folded));
  const foldedHook = normalize(originalHook?.text);
  const topics = getTopics(editorial, foldedHook);
  const topic = topics[0];
  const around = normalize(editorial.map(cue => cue.text).join(" "));
  const comparing = COMPARISON.test(around) && GTA_NAME.test(around) && /\bgta\s*(?:5|v)\b/.test(around);
  const theory = THEORY.test(around);
  const moment = sceneMoment(editorial, start);
  const question = sourceQuestion(editorial, topic, foldedHook);
  const quote = question ?? (moment && PT_WORDS.test(moment.cue.folded) ? moment.cue : undefined)
    ?? bestQuote(editorial, topic, foldedHook);
  const [anchor, anchoredHook] = quotedAnchor(quote);
  const matchingMoment = !question || moment?.cue === question ? moment : undefined;
  const cue = question ?? matchingMoment?.cue ?? quote;

  // Palavras que a capa destaca, da mais específica para a mais geral.
  const highlight = [
    matchingMoment && /\bcarro \w+/.exec(matchingMoment.subject)?.[0],
    matchingMoment?.subject.replace(/^(?:a|o|as|os)\s+/i, ""),
    anchor?.replace(/^(?:a|o|as|os)\s+/i, ""),
    topic?.key, "GTA 6", "GTA VI",
  ];
  const specificHooks = [];
  const specificTitles = [];
  const specificCtas = [];
  if (question && question.text.length <= HOOK_LIMIT) {
    specificHooks.push(question.text);
    specificTitles.push(question.text + " 🤔");
  }
  if (matchingMoment) {
    specificHooks.push(matchingMoment.hook);
    specificTitles.push(matchingMoment.hook + " 👀");
    specificCtas.push(matchingMoment.cta);
  }
  if (anchoredHook) {
    specificHooks.push(anchoredHook);
    specificTitles.push(anchoredHook);
  }
  if (anchor) specificCtas.push("Comenta sua teoria sobre " + anchor);
  if (comparing) {
    specificHooks.push("GTA 5 ou *GTA 6*?", topic ? "GTA 6 mudou " + topic.subject + "?" : "O que mudou no *GTA 6*?");
    specificTitles.push("GTA 5 vs GTA 6: " + (topic ? topic.subject + " mudou mesmo?" : "o que mudou de verdade?"));
    specificCtas.push("Comenta: GTA 5 ou GTA 6?");
  } else if (theory && !question) {
    specificHooks.push("Essa *teoria* faz sentido?");
    specificTitles.push("Essa teoria" + (topic && topic.key !== "teoria" ? " " + topic.de : "") + " faz sentido? 🤔");
    specificCtas.push("Comenta: faz sentido ou viagem?");
  }
  const topicHooks = topic ? [topic.hook, "O detalhe " + topic.de + " que ninguém viu", "Repara bem " + topic.em] : [];
  const topicTitles = topic ? [
    "O detalhe " + topic.de + " que quase ninguém notou",
    topic.hook,
    "Você reparou nesse detalhe " + topic.de + "? 👀",
  ] : [];
  const topicCtas = topic ? [topic.cta] : [];

  // Na capa, gancho curto lê melhor: perguntas longas da narração ficam como alternativa.
  specificHooks.sort((a, b) => Number(a.length > 45) - Number(b.length > 45));
  // Sem nada específico, cada corte do lote começa por uma fórmula diferente.
  const offset = specificHooks.length || topic ? 0 : variant;
  const hookOptions = unique([...specificHooks, ...topicHooks, ...rotate(GENERIC.hooks, offset)]
    .map(value => fit(markHighlight(value, highlight), HOOK_LIMIT)), 4);
  const titleOptions = unique([...specificTitles, ...topicTitles, ...rotate(GENERIC.titles, offset)].map(gameTitle), 4);
  const ctaOptions = unique([...specificCtas, ...topicCtas, ...rotate(GENERIC.ctas, offset)]
    .filter(value => normalize(value) !== normalize(stripMarks(hookOptions[0])))
    .map(value => fit(value, CTA_LIMIT)), 4);
  const hook = hookOptions[0] ?? DEFAULT_HOOK;
  const cta = ctaOptions[0];

  let context;
  if (matchingMoment) {
    context = "Neste trecho de GTA 6, a narração comenta " + matchingMoment.subject + ".";
  } else if (anchor) {
    context = "Neste trecho de GTA 6, a narração chama atenção para " + anchor + ".";
  } else if (comparing) {
    context = "A narração compara GTA 5 e GTA 6" + (topic ? " ao falar sobre " + topic.subject : "") + ".";
  } else if (topic) {
    context = "Neste trecho sobre GTA 6, a narração comenta " + topic.subject + ".";
  } else {
    context = "Um trecho com comentários sobre GTA 6.";
  }
  if (quote && quote.text !== stripMarks(hook)) context += " A fala inclui “" + fit(quote.text, 125) + "”";
  const description = context + "\n\n" + sentence(cta) + "\n\n" + HASHTAGS;
  const tags = [...new Set([
    ...BASE_TAGS,
    ...(matchingMoment ? [matchingMoment.tag] : []),
    ...(!matchingMoment && anchor ? [anchor.replace(/^(?:o|a)\s+/i, "") + " GTA VI"] : []),
    ...(comparing ? ["GTA V", "Comparação GTA VI"] : []),
    ...topics.map(item => item.tag),
  ])].slice(0, 10);

  return {
    title: titleOptions[0],
    description,
    hook,
    cta,
    tags,
    hookOptions,
    titleOptions,
    ctaOptions,
    ...(Number.isFinite(cue?.time) ? { cueTime: Math.max(0, cue.time - start) } : {}),
  };
}
