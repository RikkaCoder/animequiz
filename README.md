# Anime Quiz

App web/mobile quiz a tema anime (beta), costruita con Expo + React Native + Supabase.
Architettura **multi-franchise**: pensata per espandersi a Dragon Ball, Naruto e altri
universi semplicemente aggiungendo dati al database.

Demo: **[animequiz-six.vercel.app](https://animequiz-six.vercel.app)**

## Stack

- **Expo SDK 54 / React Native 0.81** — app cross-platform iOS/Android/Web
- **Expo Router 6** — routing file-based
- **React 19** — con Context API per auth e profilo condivisi
- **Supabase** — database PostgreSQL, autenticazione, RLS
- **Zustand** — state management dello stato di gioco (volatile)
- **TypeScript 5.7** — tipizzazione end-to-end (DB → dominio → UI)
- **Vercel** — deploy web (static export)

## Struttura del progetto

```
animequiz/
├── app/                    # schermate (Expo Router)
│   ├── (tabs)/             # Home, Statistiche, Profilo
│   ├── auth/               # Login, Registrazione, Reset password
│   ├── onboarding.tsx      # Scelta nickname e avatar (primo accesso)
│   ├── impostazioni.tsx    # Difficoltà + numero domande
│   ├── quiz.tsx            # Schermata di gioco
│   └── risultato.tsx       # Punteggio + ripasso errori
├── contexts/               # React Context condivisi
│   ├── AuthContext.tsx     # Sessione Supabase (singleton)
│   └── ProfileContext.tsx  # Profilo utente (singleton)
├── components/             # CharacterCard, OptionButton, PixelButton
├── hooks/                  # useAuth, useProfile, useStats, useSound, useGlobalStats
├── lib/                    # client Supabase, data access, mappers
├── store/                  # quizStore (Zustand)
├── utils/                  # difficulty, random (logica pura, testabile)
├── constants/              # theme, config (AVATARS, AVATAR_EMOJI, QUIZ_LENGTHS…)
├── types/                  # tipi di dominio (index.ts) + tipi DB (database.ts)
├── scripts/                # schema.sql, seed, update_difficulties, generate_sounds
└── assets/                 # suoni WAV
```

### Principi di design del codice

- **Separazione netta tra dati e UI**: i componenti non chiamano Supabase direttamente.
- **Contesti React condivisi**: `AuthContext` e `ProfileContext` evitano race condition da stato locale per istanza.
- **Logica pura testabile**: `utils/difficulty.ts` e `utils/random.ts` sono funzioni pure senza side effect.
- **Mapping snake_case → camelCase** in `lib/mappers.ts`: l'app non dipende dalla forma esatta delle tabelle.
- **Multi-franchise dal giorno 1**: nessun riferimento hardcoded ai franchise nella logica.

## Setup (sviluppo locale)

1. Installa le dipendenze:
   ```bash
   npm install --ignore-scripts --legacy-peer-deps
   ```

2. Crea un progetto su [supabase.com](https://supabase.com) ed esegui
   `scripts/schema.sql` nell'SQL Editor.

3. Copia `.env.example` in `.env` e inserisci le credenziali:
   ```
   EXPO_PUBLIC_SUPABASE_URL=...
   EXPO_PUBLIC_SUPABASE_ANON_KEY=...
   SUPABASE_SERVICE_ROLE_KEY=...
   ```

4. Popola i Pokémon Gen 1:
   ```bash
   npm run seed
   ```

5. Aggiorna le difficoltà basate su dati reali di riconoscimento:
   ```bash
   npm run update-difficulties
   ```

6. (Opzionale) Genera i file audio:
   ```bash
   npm run sounds
   ```

7. Avvia l'app:
   ```bash
   npm start          # Expo Go (mobile)
   npm run web        # browser
   ```

## Deploy (Vercel)

```bash
npx expo export --platform web   # genera dist/
```

Vercel legge `vercel.json` automaticamente. Aggiungi le variabili d'ambiente
`EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_ANON_KEY` nelle impostazioni del progetto.

## Sistema di difficoltà

Le difficoltà dei personaggi sono basate su dati reali di riconoscimento (fonte: JetPunk):

| Difficoltà | Soglia riconoscimento | Comportamento pool |
|------------|----------------------|-------------------|
| Facile     | ≥ 75%                | Solo personaggi facili |
| Medio      | 60–74%               | Medio (80%) + facile (20%) |
| Difficile  | 50–59%               | Difficile (70%) + medio (20%) + facile (10%) |
| Estremo    | < 50%                | Estremo (65%) + difficile (20%) + medio (10%) + facile (5%) |

I personaggi di difficoltà superiore non appaiono mai in modalità inferiore.

## Stato attuale (beta)

- [x] Architettura multi-franchise
- [x] Schema database + RLS
- [x] Auth Supabase (login, registrazione, reset password)
- [x] Context React condivisi (AuthContext, ProfileContext)
- [x] Onboarding profilo (nickname + avatar)
- [x] Logica quiz con difficoltà ponderata (facile / medio / difficile / estremo)
- [x] Modalità "Tutti" — run completa senza ripetizioni
- [x] 151 Pokémon Gen 1 con nomi italiani e difficoltà calibrate
- [x] Schermate principali (home, impostazioni, quiz, risultato)
- [x] Salvataggio statistiche personali (partite, % corrette, record)
- [x] Statistiche globali (classifica + Pokémon più difficili)
- [x] Asset audio WAV
- [x] Deploy web su Vercel
- [ ] Animazioni
- [ ] Generazioni Pokémon multiple (Gen 2+)
- [ ] Nuovi franchise (Dragon Ball, Naruto…)

## Espansione futura

Per aggiungere un franchise (es. Dragon Ball):
1. Inserire una riga in `franchises`.
2. Popolare `characters` con i personaggi (script dedicato o inserimento manuale).
3. Nessuna modifica al codice dell'app è necessaria.
