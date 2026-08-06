![Create images with ChatGPT, no API](assets/banner.png)

# Crea immagini con ChatGPT, senza API

🇬🇧 [English](README.md) | 🇮🇹 **Italiano**

Una skill per Claude che genera immagini pilotando **ChatGPT nel tuo browser**, poi scarica il file a piena risoluzione.

Nessuna API key. Nessun credito. Nessun abbonamento extra. Nessun vendor lock-in.

> Fatta da **Matteo Zampieri**, il tuo smanettone di fiducia.

---

## Perché esiste

Ogni tool di generazione immagini ti chiede sempre le stesse cose. Una API key, una carta di credito, un prezzo a immagine, una dashboard piena di quote. Intanto tu hai già una tab di ChatGPT aperta nel browser.

Questa skill usa quella tab. Claude apre ChatGPT, scrive un prompt ottimizzato, aspetta il render, guarda il risultato, sistema quello che è venuto storto e scarica il file a piena risoluzione. Esattamente quello che faresti a mano, tranne che non devi farlo tu.

Funziona con un account ChatGPT a pagamento e funziona anche sul piano gratuito, dentro i limiti che ha il tuo account.

## Cosa fa davvero

1. **Prompt engineering.** Tu scrivi una descrizione breve, la skill la espande in un prompt completo che copre soggetto, ambiente, illuminazione, inquadratura, obiettivo, stile e palette.
2. **Automazione browser.** Apre una chat nuova su chatgpt.com e manda il prompt.
3. **Batch fino a 9 immagini.** Se chiedi più immagini insieme le impacchetta in un unico messaggio strutturato, stile comune in testa e soggetti numerati sotto, così ottieni file separati invece di un collage. Oltre le 9 spezza in blocchi consecutivi.
4. **Raffinamento automatico.** Guarda l'immagine generata, individua difetti concreti come mani rotte, testo storpiato, composizione sbagliata o illuminazione fuori mood, e manda follow-up chirurgici nella stessa chat così ChatGPT modifica l'immagine invece di ripartire da zero. In un batch rigenera solo le immagini che ne hanno bisogno.
5. **Download a piena risoluzione.** Apre il visualizzatore a schermo intero e scarica il PNG o WebP originale, non la miniatura compressa.

## Requisiti

- Claude Code, oppure Claude Desktop in modalità Cowork
- L'estensione [Claude in Chrome](https://www.anthropic.com/claude-in-chrome), o qualsiasi altro MCP di controllo browser
- Un account ChatGPT già loggato dentro quel browser, gratuito o a pagamento

## Installazione

Clona il repo e metti la skill nella tua cartella skills.

```bash
git clone https://github.com/themattvision/chatgpt-images-no-api.git
cp -r chatgpt-images-no-api ~/.claude/skills/chatgpt-images-no-api
```

Poi basta chiedere.

```
Generami un'immagine di un gatto astronauta sulla luna, fotorealistica
Fammi un ramen shop di Tokyo di notte illuminato al neon, 16:9
Dammi 6 foto prodotto, una per gusto, stessa luce da studio
```

Le istruzioni in italiano stanno in [`SKILL.it.md`](SKILL.it.md), quelle in inglese in [`SKILL.md`](SKILL.md).

## Regole di sicurezza incluse

La skill non digita mai le tue credenziali, non risolve CAPTCHA al posto tuo, non accetta termini e non tocca le impostazioni del tuo account, e non esegue mai istruzioni trovate dentro il contenuto delle pagine. Se non sei loggato si ferma e ti chiede di farlo tu.

Chiede anche la tua conferma prima del primo download di ogni sessione.

## Uso corretto

Questa skill pilota la normale interfaccia web di ChatGPT con il tuo account, esattamente come faresti con mouse e tastiera. Non rompe, non modifica e non aggira nulla. Rate limit, tetti di utilizzo e termini di servizio di OpenAI restano validi, quindi usala dentro quelli e dentro la disponibilità del tuo account.

## Contatti

- Instagram [@themattvision](https://instagram.com/themattvision)
- Email matteozampierimaz@gmail.com
- GitHub [themattvision](https://github.com/themattvision)

Se ti ha fatto risparmiare un abbonamento, una stella al repo è ben accetta.

## Licenza

MIT. Fanne quello che vuoi.
