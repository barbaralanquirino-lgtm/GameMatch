# 🎮 GameMatch — Recomendador Inteligente de Jogos

Aplicação web responsiva estilizada inteiramente com **DaisyUI v5** (tema `synthwave`) e **Tailwind CSS v4**, que coleta o perfil e os gostos do jogador em **3 etapas** e recomenda **3 jogos personalizados** utilizando Inteligência Artificial (**Groq API**) com enriquecimento automático via **APIs gratuitas de jogos**.

---

## ✨ Funcionalidades

### 1. Formulário em 3 Etapas (`steps` do DaisyUI)
- **Etapa 1 — Dados Pessoais:**
  - **Nome** (ex.: *Roubinson*) e **Idade** (usada para respeitar a classificação indicativa dos jogos).
  - **Texto livre sobre você e seu momento:** espaço para descrever tempo livre, humor, nível de desafio desejado, cooperação, entre outros.
- **Etapa 2 — Seus Gostos:**
  - **16 gêneros de jogos** (RPG, Ação / Aventura, Terror / Suspense, Puzzle / Estratégia, Sci-Fi / Cyberpunk, Fantasia, Indie / Narrativo, Simulação / Cozy, Mundo Aberto, Plataforma / Metroidvania, Sobrevivência / Crafting, FPS / Tiro, Corrida / Esportes, Luta / Beat 'em Up, Roguelike / Roguelite, Cooperativo / Multiplayer).
  - **Preferência de jornada:** trilogias/sagas longas, histórias fechadas (jogo único) ou indiferente.
  - **Trilogia ou obra favorita** e **Autor, diretor ou estúdio admirado** (com sugestões rápidas via `datalist`, aceitando referências de jogos, livros e filmes).
  - **Toggle 🇧🇷 Priorizar jogos em Português (PT-BR):** dá preferência a títulos com legendas ou dublagem em português.
- **Etapa 3 — Seus 3 Jogos:**
  - Exibe **3 cards** classificados como `#1 Melhor Match`, `#2 Ótima Escolha` e `#3 Surpresa para Você`, com barra de compatibilidade, motivos personalizados, selo `🇧🇷 PT-BR` e preço mínimo quando disponível.

### 2. Menu de Configuração da Groq API (`🔑 Chave API`)
- Acessível diretamente pela barra superior (`navbar`), abrindo o modal **Menu da Groq API**.
- A chave (`gsk_...`) é salva apenas localmente no `localStorage` do navegador (`gamematch_groq_key`).
- Caso nenhuma chave seja informada (ou ocorra erro de rede), o sistema aciona automaticamente o **motor local de recomendação** como fallback.

### 3. Sistema de Listas (`📋 Minhas Listas`)
- Três listas persistidas no `localStorage` (`gamematch_listas`), gerenciáveis pelo menu superior ou diretamente pelos botões rápidos nos cards recomendados:
  - **👁️ Já joguei / Assisti**
  - **👍 Gostei**
  - **👎 Não gostei**
- **Regra de filtragem aplicada tanto na IA quanto no modo local:**
  - Jogos marcados em **Não gostei** nunca são recomendados.
  - Jogos marcados em **Já joguei / Assisti** não são recomendados, **exceto se também estiverem marcados como Gostei** (nesse caso podem ser recomendados normalmente e servem como referência positiva).

### 4. Troca Individual de Jogo (`🔄 Trocar`)
- Cada card da Etapa 3 possui um botão **🔄 Trocar** para substituir apenas aquela recomendação por outro título compatível com o perfil, evitando repetir os outros jogos já exibidos ou descartados na sessão.

### 5. Detalhes via APIs Gratuitas & Compartilhamento (`📋 Copiar Top 3`)
- Botão **Ver detalhes** abre um modal do DaisyUI com imagem em alta resolução, sinopse detalhada, menor preço encontrado e links diretos para a **Steam**, **CheapShark** e **Wikipedia**.
- Botão **📋 Copiar Top 3** formata o resumo dos 3 jogos (com compatibilidade, descrição e link da Steam) e copia para a área de transferência exibindo um `toast` de confirmação.

---

## 🧠 Tecnologias e APIs Utilizadas

| Tecnologia / API | Finalidade | Autenticação / CORS |
| :--- | :--- | :--- |
| **HTML5 + Vanilla JS (ES6+)** | Estrutura, etapas, estado e lógica de recomendação | Roda direto no navegador |
| **Tailwind CSS v4 (CDN)** | Utilitários de layout e responsividade | CDN público |
| **DaisyUI v5 (`synthwave`)** | Componentes visuais (`navbar`, `hero`, `steps`, `card`, `modal`, `alert`, `progress`, `toast`) | CDN público |
| **Groq API (`qwen/qwen3.8-27b`)** | Geração inteligente das 3 recomendações em JSON estruturado | Chave gratuita via [console.groq.com](https://console.groq.com/keys) (CORS habilitado) |
| **CheapShark API** | Thumbnail do jogo, menor preço atual em USD e `steamAppID` | Gratuita, sem chave, CORS habilitado |
| **Wikipedia REST API** | Sinopse detalhada (`pt.wikipedia.org` com fallback `en.wikipedia.org`) e imagem | Gratuita, sem chave, CORS habilitado |

---

## 📁 Estrutura do Projeto

```text
Aula 10/
├── index.html   # Interface completa em DaisyUI v5 (Navbar, Hero, Wizard 3 etapas e Modais)
├── app.js       # Integração com Groq API, CheapShark, Wikipedia, motor local e listas
└── README.md    # Documentação do projeto
```

---

## 🚀 Como Executar

1. **Abrir direto no navegador:**
   - Dê um duplo clique no arquivo `index.html` para abrir no seu navegador padrão.
2. **Ou usando um servidor local (opcional):**
   ```bash
   python -m http.server 8080
   ```
   Depois acesse `http://localhost:8080`.
3. **Configurar a IA (opcional, recomendado):**
   - Crie uma chave gratuita em [console.groq.com/keys](https://console.groq.com/keys).
   - Clique em **🔑 Chave API** no menu superior da página, cole sua chave e clique em **Salvar chave**.
   - Sem chave, você ainda pode testar todo o fluxo normalmente pelo modo local.
