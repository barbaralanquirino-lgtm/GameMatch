const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = "qwen/qwen3.8-27b";
const STORAGE_GROQ_KEY = "gamematch_groq_key";
const STORAGE_LISTAS = "gamematch_listas";

const JOGOS_SEM_PTBR_OFICIAL = new Set(["undertale", "outer-wilds"]);

const estadoRecomendacao = {
    perfil: null,
    jogos: [],
    detalhesPorPosicao: {},
    origem: "local",
    excluidosNaSessao: []
};

/**
 * Catálogo local usado como fallback caso o usuário não informe uma chave da Groq API.
 */
const CATALOGO_JOGOS = [
    {
        id: "witcher-3",
        titulo: "The Witcher 3: Wild Hunt",
        criador: "CD Projekt Red (baseado em Andrzej Sapkowski)",
        generos: ["RPG", "Fantasia", "Ação e Aventura"],
        idadeMinima: 18,
        ehTrilogia: true,
        franquia: "The Witcher",
        palavrasChave: ["historia", "narrativa", "longo", "mundo aberto", "escolhas", "magia", "monstros", "medieval", "profundo"],
        autoresRelacionados: ["cd projekt red", "andrzej sapkowski", "tolkien", "george r. r. martin"],
        resumo: "Um RPG épico de fantasia sombria com escolhas morais marcantes e mundo vivo.",
        dificuldade: "media"
    },
    {
        id: "mass-effect-le",
        titulo: "Mass Effect: Legendary Edition",
        criador: "BioWare",
        generos: ["RPG", "Sci-Fi", "Ação e Aventura"],
        idadeMinima: 16,
        ehTrilogia: true,
        franquia: "Mass Effect",
        palavrasChave: ["espaco", "trilogia", "historia", "equipe", "escolhas", "futuro", "alien", "narrativa", "longo"],
        autoresRelacionados: ["bioware", "isaac asimov", "star wars", "frank herbert"],
        resumo: "A trilogia espacial definitiva onde suas decisões moldam o destino da galáxia.",
        dificuldade: "media"
    },
    {
        id: "dark-souls-3",
        titulo: "Dark Souls III",
        criador: "FromSoftware (Hidetaka Miyazaki)",
        generos: ["RPG", "Fantasia", "Ação e Aventura"],
        idadeMinima: 16,
        ehTrilogia: true,
        franquia: "Dark Souls",
        palavrasChave: ["desafio", "dificil", "chefes", "sombrio", "exploracao", "combate", "misterio", "medieval"],
        autoresRelacionados: ["hidetaka miyazaki", "fromsoftware", "kentaro miura", "lovecraft"],
        resumo: "Combate intenso, atmosfera gótica e um mundo interconectado cheio de segredos.",
        dificuldade: "alta"
    },
    {
        id: "elden-ring",
        titulo: "Elden Ring",
        criador: "FromSoftware (Hidetaka Miyazaki & George R.R. Martin)",
        generos: ["RPG", "Fantasia", "Ação e Aventura"],
        idadeMinima: 16,
        ehTrilogia: false,
        franquia: "Elden Ring",
        palavrasChave: ["desafio", "mundo aberto", "exploracao", "fantasia", "magia", "chefes", "epico"],
        autoresRelacionados: ["hidetaka miyazaki", "fromsoftware", "george r. r. martin", "tolkien"],
        resumo: "Fantasia grandiosa com liberdade total de exploração e batalhas memoráveis.",
        dificuldade: "alta"
    },
    {
        id: "undertale",
        titulo: "Undertale",
        criador: "Toby Fox",
        generos: ["Indie e Narrativo", "RPG", "Puzzle e Estratégia"],
        idadeMinima: 10,
        ehTrilogia: false,
        franquia: "Undertale",
        palavrasChave: ["curto", "rapido", "emocionante", "musica", "trilha sonora", "humor", "criativo", "escolhas", "historia"],
        autoresRelacionados: ["toby fox", "studio ghibli", "neil gaiman"],
        resumo: "Um RPG indie inesquecível, cheio de humor, música marcante e escolhas sem violência.",
        dificuldade: "baixa"
    },
    {
        id: "hades",
        titulo: "Hades",
        criador: "Supergiant Games",
        generos: ["Ação e Aventura", "Indie e Narrativo", "RPG"],
        idadeMinima: 14,
        ehTrilogia: false,
        franquia: "Hades",
        palavrasChave: ["rapido", "curto", "mitologia", "acao", "trilha sonora", "arte", "dinamico", "desafio"],
        autoresRelacionados: ["supergiant games", "rick riordan", "neil gaiman"],
        resumo: "Ação ágil na mitologia grega com diálogos brilhantes e partidas perfeitas para sessões curtas.",
        dificuldade: "media"
    },
    {
        id: "hollow-knight",
        titulo: "Hollow Knight",
        criador: "Team Cherry",
        generos: ["Indie e Narrativo", "Ação e Aventura", "Fantasia"],
        idadeMinima: 10,
        ehTrilogia: false,
        franquia: "Hollow Knight",
        palavrasChave: ["exploracao", "arte", "misterio", "trilha sonora", "desafio", "atmosfera", "melancolico"],
        autoresRelacionados: ["team cherry", "hidetaka miyazaki", "studio ghibli"],
        resumo: "Aventura 2D desenhada à mão por um reino subterrâneo misterioso e encantador.",
        dificuldade: "alta"
    },
    {
        id: "celeste",
        titulo: "Celeste",
        criador: "Maddy Thorson (Extremely OK Games)",
        generos: ["Indie e Narrativo", "Ação e Aventura"],
        idadeMinima: 10,
        ehTrilogia: false,
        franquia: "Celeste",
        palavrasChave: ["emocionante", "historia", "superacao", "trilha sonora", "curto", "plataforma", "acessivel"],
        autoresRelacionados: ["maddy thorson", "toby fox", "studio ghibli"],
        resumo: "Plataforma precisa com uma história sensível sobre ansiedade e superação pessoal.",
        dificuldade: "media"
    },
    {
        id: "stardew-valley",
        titulo: "Stardew Valley",
        criador: "ConcernedApe (Eric Barone)",
        generos: ["Simulação e Cozy", "Indie e Narrativo", "RPG"],
        idadeMinima: 0,
        ehTrilogia: false,
        franquia: "Stardew Valley",
        palavrasChave: ["relaxar", "calmo", "sem estresse", "fazenda", "amigos", "coop", "curto", "criativo", "leve"],
        autoresRelacionados: ["concernedape", "studio ghibli", "hayao miyazaki"],
        resumo: "Simulador acolhedor de fazenda e comunidade para relaxar no seu próprio ritmo.",
        dificuldade: "baixa"
    },
    {
        id: "outer-wilds",
        titulo: "Outer Wilds",
        criador: "Mobius Digital",
        generos: ["Indie e Narrativo", "Sci-Fi", "Puzzle e Estratégia"],
        idadeMinima: 10,
        ehTrilogia: false,
        franquia: "Outer Wilds",
        palavrasChave: ["misterio", "espaco", "exploracao", "curiosidade", "emocionante", "trilha sonora", "puzzle", "unico"],
        autoresRelacionados: ["mobius digital", "carl sagan", "christopher nolan", "agatha christie"],
        resumo: "Mistério espacial em loop temporal onde a única arma é a sua curiosidade.",
        dificuldade: "baixa"
    },
    {
        id: "portal-2",
        titulo: "Portal 2",
        criador: "Valve",
        generos: ["Puzzle e Estratégia", "Sci-Fi"],
        idadeMinima: 10,
        ehTrilogia: false,
        franquia: "Portal",
        palavrasChave: ["puzzle", "humor", "logica", "inteligente", "coop", "amigos", "curto", "ciencia"],
        autoresRelacionados: ["valve", "douglas adams", "isaac asimov"],
        resumo: "Quebra-cabeças geniais com física, humor ácido inesquecível e modo cooperativo.",
        dificuldade: "baixa"
    },
    {
        id: "bioshock-infinite",
        titulo: "BioShock Infinite",
        criador: "Irrational Games (Ken Levine)",
        generos: ["Ação e Aventura", "Sci-Fi", "Terror e Suspense"],
        idadeMinima: 18,
        ehTrilogia: true,
        franquia: "BioShock",
        palavrasChave: ["historia", "reviravolta", "misterio", "distopia", "narrativa", "arte", "tiro"],
        autoresRelacionados: ["ken levine", "george orwell", "hideo kojima"],
        resumo: "Aventura narrativa cheia de reviravoltas em uma cidade flutuante distópica.",
        dificuldade: "media"
    },
    {
        id: "death-stranding",
        titulo: "Death Stranding",
        criador: "Kojima Productions (Hideo Kojima)",
        generos: ["Sci-Fi", "Ação e Aventura", "Indie e Narrativo"],
        idadeMinima: 16,
        ehTrilogia: false,
        franquia: "Death Stranding",
        palavrasChave: ["cinema", "historia", "solidao", "paisagens", "trilha sonora", "filosofico", "unico"],
        autoresRelacionados: ["hideo kojima", "kojima productions", "denis villeneuve"],
        resumo: "Uma jornada autoral e hipnotizante sobre conexão humana em um futuro fragmentado.",
        dificuldade: "baixa"
    },
    {
        id: "last-of-us",
        titulo: "The Last of Us Part I",
        criador: "Naughty Dog (Neil Druckmann)",
        generos: ["Ação e Aventura", "Terror e Suspense"],
        idadeMinima: 18,
        ehTrilogia: false,
        franquia: "The Last of Us",
        palavrasChave: ["emocionante", "historia", "cinema", "sobrevivencia", "tensao", "drama", "narrativa"],
        autoresRelacionados: ["neil druckmann", "naughty dog", "stephen king", "cormac mccarthy"],
        resumo: "Narrativa cinematográfica intensa sobre afeto e sobrevivência em um mundo pós-apocalíptico.",
        dificuldade: "media"
    },
    {
        id: "alan-wake-2",
        titulo: "Alan Wake 2",
        criador: "Remedy Entertainment (Sam Lake)",
        generos: ["Terror e Suspense", "Ação e Aventura"],
        idadeMinima: 18,
        ehTrilogia: false,
        franquia: "Alan Wake",
        palavrasChave: ["terror", "misterio", "investigacao", "escritor", "livro", "psicologico", "cinema"],
        autoresRelacionados: ["sam lake", "stephen king", "david lynch", "agatha christie"],
        resumo: "Thriller psicológico digno de um romance de Stephen King, com investigação e terror atmosférico.",
        dificuldade: "media"
    },
    {
        id: "disco-elysium",
        titulo: "Disco Elysium",
        criador: "ZA/UM",
        generos: ["RPG", "Indie e Narrativo", "Puzzle e Estratégia"],
        idadeMinima: 16,
        ehTrilogia: false,
        franquia: "Disco Elysium",
        palavrasChave: ["leitura", "livro", "detetive", "investigacao", "humor", "filosofico", "escolhas", "sem combate"],
        autoresRelacionados: ["za/um", "agatha christie", "dostoievski", "china mieville"],
        resumo: "Um RPG literário brilhante focado em diálogos, investigação policial e construção de mente.",
        dificuldade: "baixa"
    },
    {
        id: "it-takes-two",
        titulo: "It Takes Two",
        criador: "Hazelight Studios (Josef Fares)",
        generos: ["Ação e Aventura", "Puzzle e Estratégia", "Fantasia"],
        idadeMinima: 10,
        ehTrilogia: false,
        franquia: "It Takes Two",
        palavrasChave: ["coop", "amigos", "casal", "divertido", "criativo", "emocionante", "leve"],
        autoresRelacionados: ["josef fares", "pixar", "studio ghibli"],
        resumo: "Aventura cooperativa premiada onde cada fase reinventa a jogabilidade em dupla.",
        dificuldade: "baixa"
    },
    {
        id: "baldurs-gate-3",
        titulo: "Baldur's Gate 3",
        criador: "Larian Studios",
        generos: ["RPG", "Fantasia", "Puzzle e Estratégia"],
        idadeMinima: 18,
        ehTrilogia: true,
        franquia: "Baldur's Gate",
        palavrasChave: ["dnd", "estrategia", "escolhas", "longo", "coop", "amigos", "magia", "historia", "equipe"],
        autoresRelacionados: ["larian studios", "tolkien", "brandon sanderson"],
        resumo: "Liberdade absoluta de RPG de mesa com tática em turnos e história reagente a tudo.",
        dificuldade: "media"
    },
    {
        id: "spiritfarer",
        titulo: "Spiritfarer",
        criador: "Thunder Lotus Games",
        generos: ["Simulação e Cozy", "Indie e Narrativo", "Fantasia"],
        idadeMinima: 10,
        ehTrilogia: false,
        franquia: "Spiritfarer",
        palavrasChave: ["relaxar", "emocionante", "arte", "calmo", "historia", "leve", "sem estresse", "trilha sonora"],
        autoresRelacionados: ["studio ghibli", "hayao miyazaki", "neil gaiman"],
        resumo: "Gerenciamento acolhedor sobre cuidar de espíritos amigos antes de sua despedida final.",
        dificuldade: "baixa"
    }
];

function normalizarTexto(texto) {
    return (texto || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();
}

/**
 * Gerenciamento das listas (Já joguei/assisti, Gostei, Não gostei) no localStorage.
 */
function carregarListas() {
    if (typeof localStorage === "undefined") {
        return { jogados: [], gostei: [], naoGostei: [] };
    }
    try {
        const raw = JSON.parse(localStorage.getItem(STORAGE_LISTAS) || "{}");
        return {
            jogados: Array.isArray(raw.jogados) ? raw.jogados : [],
            gostei: Array.isArray(raw.gostei) ? raw.gostei : [],
            naoGostei: Array.isArray(raw.naoGostei) ? raw.naoGostei : []
        };
    } catch {
        return { jogados: [], gostei: [], naoGostei: [] };
    }
}

function salvarListas(listas) {
    if (typeof localStorage !== "undefined") {
        localStorage.setItem(STORAGE_LISTAS, JSON.stringify(listas));
    }
}

function estaNaLista(lista, titulo) {
    const alvo = normalizarTexto(titulo);
    return lista.some((item) => normalizarTexto(item) === alvo);
}

function removerDaLista(lista, titulo) {
    const alvo = normalizarTexto(titulo);
    return lista.filter((item) => normalizarTexto(item) !== alvo);
}

/**
 * Regra de bloqueio:
 * - Não recomendar jogos em "Não gostei".
 * - Não recomendar jogos em "Já joguei / Assisti", EXCETO se também estiver em "Gostei".
 */
function jogoEstaBloqueado(titulo, listas = carregarListas()) {
    if (estaNaLista(listas.naoGostei, titulo)) {
        return true;
    }
    const jaViu = estaNaLista(listas.jogados, titulo);
    const curtiu = estaNaLista(listas.gostei, titulo);
    return jaViu && !curtiu;
}

function alternarNaLista(titulo, tipo) {
    const listas = carregarListas();
    const jaExiste = estaNaLista(listas[tipo], titulo);

    if (jaExiste) {
        listas[tipo] = removerDaLista(listas[tipo], titulo);
    } else {
        listas[tipo].push(titulo);
        if (tipo === "gostei") {
            listas.naoGostei = removerDaLista(listas.naoGostei, titulo);
        } else if (tipo === "naoGostei") {
            listas.gostei = removerDaLista(listas.gostei, titulo);
        }
    }

    salvarListas(listas);
    return listas;
}

/**
 * Chama a Groq API (Llama 3.3 70B) para recomendar exatamente 3 jogos em JSON.
 */
async function recomendarViaGroq(perfil, apiKey, quantidade = 3, excluirTitulos = []) {
    const listas = carregarListas();
    const jogosBloqueados = [
        ...listas.naoGostei,
        ...listas.jogados.filter((j) => !estaNaLista(listas.gostei, j)),
        ...excluirTitulos
    ];

    const promptSistema = `Você é um especialista em curadoria de videogames.
Sua tarefa é analisar o perfil do usuário e recomendar EXATAMENTE ${quantidade} jogo(s) que combinem com alta precisão com a pessoa, respeitando obrigatoriamente a idade (classificação indicativa) e as listas de restrição.
Responda EXCLUSIVAMENTE em JSON válido no formato:
{
  "jogos": [
    {
      "titulo": "Nome oficial do jogo em inglês (ex: The Witcher 3: Wild Hunt)",
      "criador": "Estúdio / Diretor / Autor de referência",
      "generos": ["Gênero 1", "Gênero 2"],
      "faixaEtaria": "Livre | 10+ | 12+ | 14+ | 16+ | 18+",
      "formato": "Trilogia / Série | Jogo Único",
      "emPortugues": true,
      "compatibilidade": 95,
      "resumo": "Resumo curto em português (1 a 2 frases)",
      "motivos": [
        "Motivo específico 1 ligado ao perfil do usuário",
        "Motivo específico 2 ligado ao perfil do usuário"
      ]
    }
  ]
}`;

    const promptUsuario = `Perfil do usuário:
- Nome: ${perfil.nome}
- Idade: ${perfil.idade} anos
- Gêneros preferidos: ${perfil.generos.join(", ")}
- Preferência de jornada: ${perfil.preferenciaTrilogia}
- Trilogia ou obra favorita: ${perfil.trilogiaFavorita || "Não informado"}
- Autor/diretor/estúdio admirado: ${perfil.autor || "Não informado"}
- Sobre a pessoa e momento atual: ${perfil.sobre || "Não informado"}
- Priorizar jogos em Português (PT-BR): ${perfil.priorizarPtBr ? "Sim, dê preferência a jogos com legendas ou dublagem em PT-BR" : "Indiferente"}
- Jogos que NÃO deve recomendar de jeito nenhum (bloqueados ou já exibidos): ${jogosBloqueados.length ? jogosBloqueados.join(", ") : "Nenhum"}
- Jogos que o usuário GOSTOU (use como referência positiva; se já jogou/assistiu mas gostou, pode até recomendar se fizer sentido e não estiver nos já exibidos): ${listas.gostei.length ? listas.gostei.join(", ") : "Nenhum"}

Recomende ${quantidade} jogo(s) variado(s) e preciso(s) para este perfil.`;

    const response = await fetch(GROQ_ENDPOINT, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
            model: GROQ_MODEL,
            messages: [
                { role: "system", content: promptSistema },
                { role: "user", content: promptUsuario }
            ],
            temperature: 0.6,
            max_completion_tokens: 2048,
            top_p: 0.95,
            stream: false,
            reasoning_effort: "none",
            response_format: { type: "json_object" }
        })
    });

    if (!response.ok) {
        const erroJson = await response.json().catch(() => ({}));
        throw new Error(erroJson.error?.message || `Erro HTTP ${response.status} na Groq API`);
    }

    const data = await response.json();
    const rawContent = data.choices?.[0]?.message?.content || "";
    const jsonLimpo = rawContent
        .replace(/<think>[\s\S]*?<\/think>/gi, "")
        .replace(/```json|```/gi, "")
        .trim();
    const parsed = JSON.parse(jsonLimpo);

    if (!Array.isArray(parsed.jogos) || parsed.jogos.length === 0) {
        throw new Error("A Groq API não retornou a lista esperada de jogos.");
    }

    return parsed.jogos.slice(0, quantidade).map((jogo, idx) => ({
        posicao: idx + 1,
        titulo: jogo.titulo,
        criador: jogo.criador || "Estúdio não informado",
        generos: Array.isArray(jogo.generos) ? jogo.generos : perfil.generos.slice(0, 2),
        faixaEtaria: jogo.faixaEtaria || "Livre",
        formato: jogo.formato || "Jogo",
        emPortugues: jogo.emPortugues !== false,
        compatibilidade: Math.min(99, Math.max(60, Number(jogo.compatibilidade) || (95 - idx * 5))),
        resumo: jogo.resumo || "",
        motivos: Array.isArray(jogo.motivos) ? jogo.motivos : []
    }));
}

/**
 * Fallback local caso não haja chave da Groq API.
 */
function calcularRecomendacoesLocal(perfil, quantidade = 3, excluirTitulos = []) {
    const textoSobre = normalizarTexto(perfil.sobre);
    const autorBusca = normalizarTexto(perfil.autor);
    const trilogiaBusca = normalizarTexto(perfil.trilogiaFavorita);

    const evitaFrustracao =
        textoSobre.includes("frustran") ||
        textoSobre.includes("nao gosto de dificil") ||
        textoSobre.includes("sem estresse") ||
        textoSobre.includes("relaxar") ||
        textoSobre.includes("leve");

    const buscaDesafio =
        textoSobre.includes("desafio") ||
        textoSobre.includes("dificil") ||
        textoSobre.includes("intenso");

    const listas = carregarListas();
    const excluidosNorm = new Set(excluirTitulos.map(normalizarTexto));

    const candidatos = CATALOGO_JOGOS
        .filter(
            (jogo) =>
                jogo.idadeMinima <= perfil.idade &&
                !jogoEstaBloqueado(jogo.titulo, listas) &&
                !excluidosNorm.has(normalizarTexto(jogo.titulo))
        )
        .map((jogo) => {
            let pontos = 0;
            const motivos = [];
            const emPortugues = !JOGOS_SEM_PTBR_OFICIAL.has(jogo.id);

            if (perfil.priorizarPtBr && emPortugues) {
                pontos += 18;
                motivos.push("Disponível com suporte em Português (PT-BR)");
            }

            if (estaNaLista(listas.gostei, jogo.titulo)) {
                pontos += 12;
                motivos.push("Está na sua lista de jogos que você gostou");
            }

            const generosEmComum = jogo.generos.filter((g) => perfil.generos.includes(g));
            if (generosEmComum.length > 0) {
                pontos += generosEmComum.length * 30;
                motivos.push(`Combina com seu gosto por ${generosEmComum.join(" e ")}`);
            }

            if (perfil.preferenciaTrilogia === "trilogia" && jogo.ehTrilogia) {
                pontos += 18;
                motivos.push(`Faz parte da série/trilogia ${jogo.franquia}`);
            } else if (perfil.preferenciaTrilogia === "unico" && !jogo.ehTrilogia) {
                pontos += 15;
                motivos.push("Tem história fechada em um único jogo");
            }

            if (trilogiaBusca) {
                const franquiaNorm = normalizarTexto(jogo.franquia);
                if (franquiaNorm.includes(trilogiaBusca) || trilogiaBusca.includes(franquiaNorm)) {
                    pontos += 35;
                    motivos.push(`Ligação direta com sua obra favorita (${perfil.trilogiaFavorita})`);
                }
            }

            if (autorBusca) {
                const criadorNorm = normalizarTexto(jogo.criador);
                const bateAutor =
                    criadorNorm.includes(autorBusca) ||
                    jogo.autoresRelacionados.some((a) => a.includes(autorBusca) || autorBusca.includes(a));
                if (bateAutor) {
                    pontos += 30;
                    motivos.push(`Afinidade com o estilo de ${perfil.autor}`);
                }
            }

            if (textoSobre) {
                const palavrasEncontradas = jogo.palavrasChave.filter((kw) => textoSobre.includes(kw));
                if (palavrasEncontradas.length > 0) {
                    pontos += Math.min(palavrasEncontradas.length * 10, 30);
                    motivos.push(`Alinhado ao que você descreveu (${palavrasEncontradas.slice(0, 2).join(", ")})`);
                }
            }

            if (evitaFrustracao) {
                if (jogo.dificuldade === "baixa") pontos += 15;
                else if (jogo.dificuldade === "alta") pontos -= 22;
            } else if (buscaDesafio && jogo.dificuldade === "alta") {
                pontos += 15;
            }

            if (motivos.length === 0) {
                motivos.push("Boa variedade para descobrir algo novo dentro da sua faixa etária");
            }

            return { jogo, pontos, motivos };
        })
        .sort((a, b) => b.pontos - a.pontos);

    const selecionados = [];
    const franquiasUsadas = new Set();
    for (const item of candidatos) {
        if (selecionados.length === quantidade) break;
        if (!franquiasUsadas.has(item.jogo.franquia)) {
            franquiasUsadas.add(item.jogo.franquia);
            selecionados.push(item);
        }
    }

    const maxPontos = Math.max(selecionados[0]?.pontos || 1, 60);
    return selecionados.map(({ jogo, pontos, motivos }, idx) => ({
        posicao: idx + 1,
        titulo: jogo.titulo,
        criador: jogo.criador,
        generos: jogo.generos,
        faixaEtaria: jogo.idadeMinima === 0 ? "Livre" : `${jogo.idadeMinima}+`,
        formato: jogo.ehTrilogia ? "Trilogia / Série" : "Jogo Único",
        emPortugues: !JOGOS_SEM_PTBR_OFICIAL.has(jogo.id),
        compatibilidade: Math.min(99, Math.max(55, Math.round((pontos / maxPontos) * 96))),
        resumo: jogo.resumo,
        motivos
    }));
}

/**
 * Busca informações detalhadas do jogo em duas APIs gratuitas e sem chave (CORS-friendly):
 * 1. CheapShark API (preço, thumbnail e Steam App ID)
 * 2. Wikipedia REST API (sinopse detalhada e imagem em alta resolução)
 */
async function buscarDetalhesJogo(titulo) {
    const detalhes = {
        imagem: null,
        precoUsd: null,
        steamUrl: null,
        cheapsharkUrl: null,
        sinopseApi: null,
        wikipediaUrl: null
    };

    const tituloLimpo = titulo.split("(")[0].trim();

    const cheapSharkPromise = fetch(
        `https://www.cheapshark.com/api/1.0/games?title=${encodeURIComponent(tituloLimpo)}&limit=1`
    )
        .then((res) => (res.ok ? res.json() : []))
        .then((lista) => {
            if (Array.isArray(lista) && lista.length > 0) {
                const item = lista[0];
                detalhes.imagem = item.thumb || null;
                detalhes.precoUsd = item.cheapest || null;
                if (item.steamAppID) {
                    detalhes.steamUrl = `https://store.steampowered.com/app/${item.steamAppID}`;
                }
                if (item.cheapestDealID) {
                    detalhes.cheapsharkUrl = `https://www.cheapshark.com/redirect?dealID=${item.cheapestDealID}`;
                }
            }
        })
        .catch(() => {});

    const wikiPromise = async (lang) => {
        const res = await fetch(
            `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(tituloLimpo)}`
        );
        if (!res.ok) return null;
        const data = await res.json();
        if (data.type === "disambiguation" || !data.extract) return null;
        return data;
    };

    const wikipediaFullPromise = wikiPromise("pt")
        .then((ptData) => ptData || wikiPromise("en"))
        .then((wikiData) => {
            if (wikiData) {
                detalhes.sinopseApi = wikiData.extract;
                detalhes.wikipediaUrl = wikiData.content_urls?.desktop?.page || null;
                if (wikiData.originalimage?.source || wikiData.thumbnail?.source) {
                    detalhes.imagem = wikiData.originalimage?.source || wikiData.thumbnail?.source;
                }
            }
        })
        .catch(() => {});

    await Promise.all([cheapSharkPromise, wikipediaFullPromise]);
    return detalhes;
}

/**
 * Abre o modal DaisyUI com os detalhes completos retornados pelas APIs.
 */
function abrirModalDetalhes(jogo, detalhes) {
    const modal = document.getElementById("modal-detalhes");
    const imgEl = document.getElementById("modal-img");
    const tituloEl = document.getElementById("modal-titulo");
    const criadorEl = document.getElementById("modal-criador");
    const badgesEl = document.getElementById("modal-badges");
    const sinopseEl = document.getElementById("modal-sinopse");
    const linksEl = document.getElementById("modal-links");

    tituloEl.textContent = jogo.titulo;
    criadorEl.textContent = jogo.criador;

    if (detalhes?.imagem) {
        imgEl.src = detalhes.imagem;
        imgEl.classList.remove("hidden");
    } else {
        imgEl.classList.add("hidden");
    }

    badgesEl.innerHTML = [
        `<span class="badge badge-primary">${jogo.faixaEtaria}</span>`,
        `<span class="badge badge-neutral">${jogo.formato}</span>`,
        ...(detalhes?.precoUsd ? [`<span class="badge badge-success">Menor preço: US$ ${detalhes.precoUsd}</span>`] : []),
        ...jogo.generos.map((g) => `<span class="badge badge-ghost">${g}</span>`)
    ].join("");

    sinopseEl.textContent =
        detalhes?.sinopseApi ||
        jogo.resumo ||
        "Não foi possível carregar a sinopse estendida deste título via API.";

    const botoes = [];
    if (detalhes?.steamUrl) {
        botoes.push(`<a href="${detalhes.steamUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Ver na Steam</a>`);
    }
    if (detalhes?.cheapsharkUrl) {
        botoes.push(`<a href="${detalhes.cheapsharkUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Ver oferta (CheapShark)</a>`);
    }
    if (detalhes?.wikipediaUrl) {
        botoes.push(`<a href="${detalhes.wikipediaUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Artigo na Wikipedia</a>`);
    }
    linksEl.innerHTML = botoes.join("");

    modal.showModal();
}

const SELOS_POSICAO = [
    { texto: "#1 Melhor Match", classe: "badge-primary" },
    { texto: "#2 Ótima Escolha", classe: "badge-secondary" },
    { texto: "#3 Surpresa para Você", classe: "badge-accent" }
];

function criarHtmlCard(jogo) {
    const selo = SELOS_POSICAO[jogo.posicao - 1] || SELOS_POSICAO[2];
    return `
    <article id="card-jogo-${jogo.posicao}" class="card bg-base-200 shadow-xl border border-base-300 flex flex-col justify-between overflow-hidden">
        <figure id="fig-jogo-${jogo.posicao}" class="bg-base-300 h-40 w-full flex items-center justify-center overflow-hidden">
            <span class="loading loading-dots loading-md text-primary"></span>
        </figure>
        <div class="card-body p-5 space-y-3">
            <div class="flex items-center justify-between gap-2">
                <span class="badge ${selo.classe} font-semibold">${selo.texto}</span>
                <div class="flex items-center gap-1">
                    ${jogo.emPortugues ? `<span class="badge badge-info badge-outline badge-sm">🇧🇷 PT-BR</span>` : ""}
                    <span class="badge badge-outline badge-sm">${jogo.faixaEtaria}</span>
                </div>
            </div>

            <div>
                <h3 class="card-title text-lg leading-snug">${jogo.titulo}</h3>
                <p class="text-xs text-base-content/70 mt-0.5">${jogo.criador}</p>
            </div>

            <div id="badges-jogo-${jogo.posicao}" class="flex flex-wrap gap-1.5">
                ${jogo.generos.map((g) => `<span class="badge badge-ghost badge-sm">${g}</span>`).join("")}
                <span class="badge badge-neutral badge-sm">${jogo.formato}</span>
            </div>

            <p class="text-sm text-base-content/85">${jogo.resumo}</p>

            <div class="space-y-1 pt-1">
                <div class="flex justify-between text-xs font-semibold">
                    <span>Compatibilidade</span>
                    <span class="text-primary">${jogo.compatibilidade}%</span>
                </div>
                <progress class="progress progress-primary w-full" value="${jogo.compatibilidade}" max="100"></progress>
            </div>

            <div class="bg-base-100 rounded-box p-3 text-xs space-y-1 border border-base-300">
                <p class="font-semibold text-secondary">Por que combina com você:</p>
                <ul class="list-disc list-inside space-y-0.5 text-base-content/80">
                    ${jogo.motivos.slice(0, 3).map((m) => `<li>${m}</li>`).join("")}
                </ul>
            </div>

            <div class="space-y-2 pt-1">
                <div id="acoes-lista-${jogo.posicao}" class="grid grid-cols-3 gap-1.5">
                    <button type="button" data-lista="jogados" class="btn btn-xs btn-outline">👁️ Já joguei</button>
                    <button type="button" data-lista="gostei" class="btn btn-xs btn-outline">👍 Gostei</button>
                    <button type="button" data-lista="naoGostei" class="btn btn-xs btn-outline">👎 Não gostei</button>
                </div>
                <div class="grid grid-cols-2 gap-2">
                    <button type="button" id="btn-detalhes-${jogo.posicao}" class="btn btn-outline btn-primary btn-sm">
                        Ver detalhes
                    </button>
                    <button type="button" id="btn-trocar-${jogo.posicao}" class="btn btn-outline btn-secondary btn-sm">
                        🔄 Trocar
                    </button>
                </div>
            </div>
        </div>
    </article>
    `;
}

function atualizarBotoesCard(posicao, titulo) {
    const container = document.getElementById(`acoes-lista-${posicao}`);
    if (!container) return;
    const listas = carregarListas();
    container.querySelector('[data-lista="jogados"]').className =
        `btn btn-xs ${estaNaLista(listas.jogados, titulo) ? "btn-info" : "btn-outline"}`;
    container.querySelector('[data-lista="gostei"]').className =
        `btn btn-xs ${estaNaLista(listas.gostei, titulo) ? "btn-success" : "btn-outline"}`;
    container.querySelector('[data-lista="naoGostei"]').className =
        `btn btn-xs ${estaNaLista(listas.naoGostei, titulo) ? "btn-error" : "btn-outline"}`;
}

function vincularEventosCard(jogo) {
    atualizarBotoesCard(jogo.posicao, jogo.titulo);
    const container = document.getElementById(`acoes-lista-${jogo.posicao}`);
    if (container) {
        container.querySelectorAll("button[data-lista]").forEach((btn) => {
            btn.addEventListener("click", () => {
                alternarNaLista(jogo.titulo, btn.dataset.lista);
                atualizarBotoesCard(jogo.posicao, jogo.titulo);
                document.dispatchEvent(new CustomEvent("listas-atualizadas"));
            });
        });
    }

    const btnTrocar = document.getElementById(`btn-trocar-${jogo.posicao}`);
    if (btnTrocar) {
        btnTrocar.addEventListener("click", () => trocarJogoIndividual(jogo.posicao));
    }
}

async function carregarDetalhesCard(jogo) {
    const detalhes = await buscarDetalhesJogo(jogo.titulo);
    estadoRecomendacao.detalhesPorPosicao[jogo.posicao] = detalhes;

    const figEl = document.getElementById(`fig-jogo-${jogo.posicao}`);
    const badgesEl = document.getElementById(`badges-jogo-${jogo.posicao}`);
    const btnDetalhes = document.getElementById(`btn-detalhes-${jogo.posicao}`);

    if (figEl) {
        figEl.innerHTML = detalhes.imagem
            ? `<img src="${detalhes.imagem}" alt="${jogo.titulo}" class="w-full h-full object-cover" />`
            : `<div class="text-3xl opacity-50">🎮</div>`;
    }

    if (badgesEl && detalhes.precoUsd) {
        badgesEl.insertAdjacentHTML(
            "beforeend",
            `<span class="badge badge-success badge-sm">US$ ${detalhes.precoUsd}</span>`
        );
    }

    if (btnDetalhes) {
        btnDetalhes.addEventListener("click", () => abrirModalDetalhes(jogo, detalhes));
    }
}

/**
 * Substitui apenas 1 card por outro jogo sem repetir os demais já exibidos.
 */
async function trocarJogoIndividual(posicao) {
    if (!estadoRecomendacao.perfil) return;
    const btnTrocar = document.getElementById(`btn-trocar-${posicao}`);
    if (btnTrocar) {
        btnTrocar.disabled = true;
        btnTrocar.innerHTML = `<span class="loading loading-spinner loading-xs"></span> Trocando...`;
    }

    const jogoAtual = estadoRecomendacao.jogos.find((j) => j.posicao === posicao);
    if (jogoAtual) {
        estadoRecomendacao.excluidosNaSessao.push(jogoAtual.titulo);
    }

    const excluirTitulos = [
        ...estadoRecomendacao.jogos.map((j) => j.titulo),
        ...estadoRecomendacao.excluidosNaSessao
    ];

    const groqKey = (localStorage.getItem(STORAGE_GROQ_KEY) || "").trim();
    let novoJogo = null;

    if (groqKey) {
        try {
            const lista = await recomendarViaGroq(estadoRecomendacao.perfil, groqKey, 1, excluirTitulos);
            novoJogo = lista[0] || null;
        } catch {
            novoJogo = null;
        }
    }

    if (!novoJogo) {
        const local = calcularRecomendacoesLocal(estadoRecomendacao.perfil, 1, excluirTitulos);
        novoJogo = local[0] || null;
    }

    if (!novoJogo) {
        if (btnTrocar) {
            btnTrocar.disabled = false;
            btnTrocar.textContent = "Sem mais opções";
        }
        return;
    }

    novoJogo.posicao = posicao;
    const idx = estadoRecomendacao.jogos.findIndex((j) => j.posicao === posicao);
    if (idx !== -1) {
        estadoRecomendacao.jogos[idx] = novoJogo;
    }

    const cardAtual = document.getElementById(`card-jogo-${posicao}`);
    if (cardAtual) {
        cardAtual.outerHTML = criarHtmlCard(novoJogo);
        vincularEventosCard(novoJogo);
        await carregarDetalhesCard(novoJogo);
    }
}

/**
 * Copia o Top 3 formatado para a área de transferência e exibe toast DaisyUI.
 */
async function copiarTop3() {
    if (!estadoRecomendacao.jogos.length) return;
    const nome = estadoRecomendacao.perfil?.nome || "Jogador";
    const linhas = [
        `🎮 Top 3 Jogos para ${nome} (GameMatch):`,
        ""
    ];

    estadoRecomendacao.jogos.forEach((jogo) => {
        const det = estadoRecomendacao.detalhesPorPosicao[jogo.posicao];
        const ptTag = jogo.emPortugues ? " [🇧🇷 PT-BR]" : "";
        linhas.push(`${jogo.posicao}. ${jogo.titulo}${ptTag} (${jogo.compatibilidade}% match)`);
        linhas.push(`   ${jogo.resumo}`);
        if (det?.steamUrl) linhas.push(`   Steam: ${det.steamUrl}`);
        linhas.push("");
    });

    const texto = linhas.join("\n").trim();
    try {
        await navigator.clipboard.writeText(texto);
    } catch {
        const area = document.createElement("textarea");
        area.value = texto;
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        area.remove();
    }

    const toast = document.getElementById("toast-copiado");
    if (toast) {
        toast.classList.remove("hidden");
        setTimeout(() => toast.classList.add("hidden"), 3000);
    }
}

/**
 * Renderiza os 3 cards e enriquece cada um em paralelo com as APIs gratuitas.
 */
async function renderizarResultados(perfil, recomendacoes, origem) {
    estadoRecomendacao.perfil = perfil;
    estadoRecomendacao.jogos = recomendacoes;
    estadoRecomendacao.detalhesPorPosicao = {};
    estadoRecomendacao.origem = origem;
    estadoRecomendacao.excluidosNaSessao = [];

    const containerCards = document.getElementById("cards-jogos");
    const tituloEl = document.getElementById("resultado-titulo");
    const subtituloEl = document.getElementById("resultado-subtitulo");

    const badgeOrigem = origem === "groq" ? `IA Groq (${GROQ_MODEL})` : "Motor Local (Fallback)";
    tituloEl.textContent = `Olá, ${perfil.nome}! Aqui estão seus 3 jogos recomendados`;
    subtituloEl.textContent = `${badgeOrigem} • ${perfil.generos.join(", ")} • Idade ${perfil.idade} anos${
        perfil.priorizarPtBr ? " • 🇧🇷 PT-BR" : ""
    }`;

    containerCards.innerHTML = recomendacoes.map(criarHtmlCard).join("");
    recomendacoes.forEach(vincularEventosCard);

    await Promise.all(recomendacoes.map(carregarDetalhesCard));
}

/**
 * Inicialização da página, etapas do formulário e menu da API.
 */
document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("perfil-form");
    const alertBox = document.getElementById("form-alert");
    const alertText = document.getElementById("form-alert-text");
    const btnLimpar = document.getElementById("btn-limpar");
    const btnRefazer = document.getElementById("btn-refazer");
    const btnVoltarGostos = document.getElementById("btn-voltar-gostos");
    const btnEnviar = document.getElementById("btn-enviar");
    const btnSpinner = document.getElementById("btn-spinner");
    const btnTexto = document.getElementById("btn-texto");

    // Etapas do formulário (1: Pessoal, 2: Gostos, 3: 3 Jogos)
    const etapa1 = document.getElementById("etapa-1");
    const etapa2 = document.getElementById("etapa-2");
    const etapa3 = document.getElementById("etapa-3");
    const stepInd2 = document.getElementById("step-ind-2");
    const stepInd3 = document.getElementById("step-ind-3");
    const btnProximaEtapa = document.getElementById("btn-proxima-etapa");
    const btnVoltarEtapa = document.getElementById("btn-voltar-etapa");

    // Menu da Groq API
    const modalApi = document.getElementById("modal-api");
    const btnAbrirMenuApi = document.getElementById("btn-abrir-menu-api");
    const btnSalvarApi = document.getElementById("btn-salvar-api");
    const btnRemoverApi = document.getElementById("btn-remover-api");
    const statusApiBadge = document.getElementById("status-api-badge");
    const groqKeyInput = document.getElementById("groq-key");

    // Modal Minhas Listas
    const modalListas = document.getElementById("modal-listas");
    const btnAbrirListas = document.getElementById("btn-abrir-listas");
    const contadorListasBadge = document.getElementById("contador-listas-badge");
    const inputNovoJogoLista = document.getElementById("input-novo-jogo-lista");
    const chkNovoJogado = document.getElementById("chk-novo-jogado");
    const chkNovoGostei = document.getElementById("chk-novo-gostei");
    const chkNovoNaoGostei = document.getElementById("chk-novo-nao-gostei");
    const btnAdicionarLista = document.getElementById("btn-adicionar-lista");

    function renderizarListaModal(ulId, countId, itens, tipo) {
        const ul = document.getElementById(ulId);
        const countEl = document.getElementById(countId);
        countEl.textContent = itens.length;

        if (itens.length === 0) {
            ul.innerHTML = `<li class="text-base-content/50 italic py-2">Nenhum jogo adicionado.</li>`;
            return;
        }

        ul.innerHTML = itens
            .map(
                (titulo) => `
                <li class="flex items-center justify-between gap-2 bg-base-200 px-2.5 py-1.5 rounded-btn">
                    <span class="truncate">${titulo}</span>
                    <button type="button" data-remover="${tipo}" data-titulo="${titulo.replace(/"/g, "&quot;")}" class="btn btn-ghost btn-xs text-error">✕</button>
                </li>`
            )
            .join("");

        ul.querySelectorAll("button[data-remover]").forEach((btn) => {
            btn.addEventListener("click", () => {
                alternarNaLista(btn.dataset.titulo, btn.dataset.remover);
                atualizarUIListas();
            });
        });
    }

    function atualizarUIListas() {
        const listas = carregarListas();
        const unicos = new Set([
            ...listas.jogados.map(normalizarTexto),
            ...listas.gostei.map(normalizarTexto),
            ...listas.naoGostei.map(normalizarTexto)
        ]);
        contadorListasBadge.textContent = unicos.size;
        renderizarListaModal("lista-jogados", "count-jogados", listas.jogados, "jogados");
        renderizarListaModal("lista-gostei", "count-gostei", listas.gostei, "gostei");
        renderizarListaModal("lista-nao-gostei", "count-nao-gostei", listas.naoGostei, "naoGostei");
    }

    atualizarUIListas();
    document.addEventListener("listas-atualizadas", atualizarUIListas);

    btnAbrirListas.addEventListener("click", () => {
        atualizarUIListas();
        modalListas.showModal();
    });

    chkNovoGostei.addEventListener("change", () => {
        if (chkNovoGostei.checked) chkNovoNaoGostei.checked = false;
    });
    chkNovoNaoGostei.addEventListener("change", () => {
        if (chkNovoNaoGostei.checked) chkNovoGostei.checked = false;
    });

    btnAdicionarLista.addEventListener("click", () => {
        const titulo = inputNovoJogoLista.value.trim();
        if (!titulo) return;

        const listas = carregarListas();
        if (chkNovoJogado.checked && !estaNaLista(listas.jogados, titulo)) {
            listas.jogados.push(titulo);
        }
        if (chkNovoGostei.checked) {
            if (!estaNaLista(listas.gostei, titulo)) listas.gostei.push(titulo);
            listas.naoGostei = removerDaLista(listas.naoGostei, titulo);
        }
        if (chkNovoNaoGostei.checked) {
            if (!estaNaLista(listas.naoGostei, titulo)) listas.naoGostei.push(titulo);
            listas.gostei = removerDaLista(listas.gostei, titulo);
        }

        salvarListas(listas);
        inputNovoJogoLista.value = "";
        chkNovoJogado.checked = false;
        chkNovoGostei.checked = false;
        chkNovoNaoGostei.checked = false;
        atualizarUIListas();
    });

    function atualizarStatusApi(chave) {
        if (chave) {
            statusApiBadge.textContent = "IA Ativa";
            statusApiBadge.classList.remove("badge-warning");
            statusApiBadge.classList.add("badge-success");
        } else {
            statusApiBadge.textContent = "Local";
            statusApiBadge.classList.remove("badge-success");
            statusApiBadge.classList.add("badge-warning");
        }
    }

    const savedKey = localStorage.getItem(STORAGE_GROQ_KEY) || "";
    groqKeyInput.value = savedKey;
    atualizarStatusApi(savedKey);

    btnAbrirMenuApi.addEventListener("click", () => {
        groqKeyInput.value = localStorage.getItem(STORAGE_GROQ_KEY) || "";
        modalApi.showModal();
    });

    btnSalvarApi.addEventListener("click", () => {
        const chave = groqKeyInput.value.trim();
        if (chave) {
            localStorage.setItem(STORAGE_GROQ_KEY, chave);
        } else {
            localStorage.removeItem(STORAGE_GROQ_KEY);
        }
        atualizarStatusApi(chave);
        modalApi.close();
    });

    btnRemoverApi.addEventListener("click", () => {
        groqKeyInput.value = "";
        localStorage.removeItem(STORAGE_GROQ_KEY);
        atualizarStatusApi("");
        modalApi.close();
    });

    function mostrarErro(mensagem) {
        alertText.textContent = mensagem;
        alertBox.classList.remove("hidden");
        alertBox.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    function limparErro() {
        alertBox.classList.add("hidden");
    }

    function irParaEtapa(numero) {
        limparErro();
        etapa1.classList.toggle("hidden", numero !== 1);
        etapa2.classList.toggle("hidden", numero !== 2);
        etapa3.classList.toggle("hidden", numero !== 3);
        stepInd2.classList.toggle("step-primary", numero >= 2);
        stepInd3.classList.toggle("step-primary", numero >= 3);
        document.getElementById("formulario").scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function validarEtapa1() {
        const nome = document.getElementById("nome").value.trim();
        const idade = parseInt(document.getElementById("idade").value, 10);

        if (!nome) {
            mostrarErro("Por favor, informe o seu nome.");
            return false;
        }
        if (Number.isNaN(idade) || idade < 5 || idade > 120) {
            mostrarErro("Informe uma idade válida (entre 5 e 120 anos).");
            return false;
        }
        return true;
    }

    btnProximaEtapa.addEventListener("click", () => {
        if (validarEtapa1()) {
            irParaEtapa(2);
        }
    });

    btnVoltarEtapa.addEventListener("click", () => {
        irParaEtapa(1);
    });

    function setCarregando(ativo) {
        btnEnviar.disabled = ativo;
        btnSpinner.classList.toggle("hidden", !ativo);
        btnTexto.textContent = ativo ? "Consultando IA e APIs..." : "Descobrir meus 3 jogos";
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        limparErro();

        if (!validarEtapa1()) {
            irParaEtapa(1);
            return;
        }

        const nome = document.getElementById("nome").value.trim();
        const idade = parseInt(document.getElementById("idade").value, 10);
        const generos = Array.from(
            document.querySelectorAll('input[name="generos"]:checked')
        ).map((el) => el.value);
        const preferenciaTrilogia = document.getElementById("preferencia-trilogia").value;
        const trilogiaFavorita = document.getElementById("trilogia-favorita").value.trim();
        const autor = document.getElementById("autor").value.trim();
        const sobre = document.getElementById("sobre").value.trim();
        const priorizarPtBr = document.getElementById("priorizar-ptbr").checked;
        const groqKey = (localStorage.getItem(STORAGE_GROQ_KEY) || "").trim();

        if (generos.length === 0) {
            mostrarErro("Selecione pelo menos 1 gênero de jogo que você curte.");
            return;
        }

        const perfil = {
            nome,
            idade,
            generos,
            preferenciaTrilogia,
            trilogiaFavorita,
            autor,
            sobre,
            priorizarPtBr
        };

        setCarregando(true);
        try {
            let recomendacoes;
            let origem = "local";

            if (groqKey) {
                try {
                    recomendacoes = await recomendarViaGroq(perfil, groqKey);
                    origem = "groq";
                } catch (err) {
                    mostrarErro(`Falha na Groq API (${err.message}). Exibindo recomendações pelo modo local.`);
                    recomendacoes = calcularRecomendacoesLocal(perfil);
                }
            } else {
                recomendacoes = calcularRecomendacoesLocal(perfil);
            }

            irParaEtapa(3);
            await renderizarResultados(perfil, recomendacoes, origem);
        } finally {
            setCarregando(false);
        }
    });

    btnLimpar.addEventListener("click", () => {
        form.reset();
        limparErro();
        irParaEtapa(1);
    });

    btnVoltarGostos.addEventListener("click", () => {
        irParaEtapa(2);
    });

    btnRefazer.addEventListener("click", () => {
        form.reset();
        irParaEtapa(1);
    });

    const btnCopiarTop3 = document.getElementById("btn-copiar-top3");
    if (btnCopiarTop3) {
        btnCopiarTop3.addEventListener("click", copiarTop3);
    }
});
