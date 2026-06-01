/**
 * Seed Gen 2 (152–251) e Gen 3 (252–386).
 * Stesso pattern di seed_pokemon.ts: scarica da PokéAPI, carica su Storage,
 * inserisce in characters con la difficoltà ricavata dai dati JetPunk.
 *
 * Eseguire con:  npm run seed-gen23
 * Richiede in .env: EXPO_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY
 */
import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const admin = createClient(url, serviceKey);

const TIPI_IT: Record<string, string> = {
  fire: 'Fuoco', water: 'Acqua', grass: 'Erba', electric: 'Elettro',
  poison: 'Veleno', flying: 'Volante', bug: 'Coleottero', normal: 'Normale',
  ground: 'Terra', rock: 'Roccia', fighting: 'Lotta', psychic: 'Psico',
  ghost: 'Spettro', ice: 'Ghiaccio', dragon: 'Drago', fairy: 'Folletto',
  steel: 'Acciaio', dark: 'Buio',
};

// Difficoltà dai dati JetPunk (difficolta_game_bilanciata, lowercase)
const DIFFICULTY: Record<number, 'facile' | 'medio' | 'difficile' | 'estremo'> = {
  // Gen 2
  152:'facile', 153:'facile', 154:'facile', 155:'facile', 156:'medio',  157:'facile',
  158:'facile', 159:'difficile', 160:'medio',  161:'medio',  162:'medio',  163:'facile',
  164:'medio',  165:'medio',  166:'estremo', 167:'difficile', 168:'estremo', 169:'facile',
  170:'estremo', 171:'difficile', 172:'facile', 173:'facile', 174:'medio',  175:'facile',
  176:'medio',  177:'facile', 178:'facile', 179:'facile', 180:'difficile', 181:'medio',
  182:'estremo', 183:'facile', 184:'medio',  185:'facile', 186:'estremo', 187:'difficile',
  188:'estremo', 189:'estremo', 190:'medio',  191:'difficile', 192:'difficile', 193:'difficile',
  194:'facile', 195:'medio',  196:'facile', 197:'facile', 198:'medio',  199:'facile',
  200:'difficile', 201:'facile', 202:'medio',  203:'difficile', 204:'difficile', 205:'estremo',
  206:'difficile', 207:'difficile', 208:'facile', 209:'estremo', 210:'estremo', 211:'estremo',
  212:'medio',  213:'difficile', 214:'medio',  215:'difficile', 216:'medio',  217:'difficile',
  218:'medio',  219:'estremo', 220:'difficile', 221:'estremo', 222:'estremo', 223:'estremo',
  224:'estremo', 225:'difficile', 226:'estremo', 227:'difficile', 228:'difficile', 229:'facile',
  230:'difficile', 231:'difficile', 232:'estremo', 233:'medio',  234:'estremo', 235:'estremo',
  236:'estremo', 237:'medio',  238:'estremo', 239:'difficile', 240:'estremo', 241:'medio',
  242:'estremo', 243:'difficile', 244:'medio',  245:'medio',  246:'difficile', 247:'estremo',
  248:'medio',  249:'facile', 250:'facile', 251:'medio',
  // Gen 3
  252:'facile', 253:'facile', 254:'facile', 255:'facile', 256:'facile', 257:'facile',
  258:'facile', 259:'medio',  260:'facile', 261:'facile', 262:'facile', 263:'facile',
  264:'medio',  265:'facile', 266:'medio',  267:'medio',  268:'medio',  269:'medio',
  270:'facile', 271:'difficile', 272:'medio',  273:'facile', 274:'medio',  275:'difficile',
  276:'medio',  277:'difficile', 278:'facile', 279:'medio',  280:'facile', 281:'facile',
  282:'facile', 283:'difficile', 284:'estremo', 285:'medio',  286:'difficile', 287:'medio',
  288:'difficile', 289:'facile', 290:'difficile', 291:'difficile', 292:'difficile', 293:'difficile',
  294:'medio',  295:'difficile', 296:'difficile', 297:'difficile', 298:'difficile', 299:'facile',
  300:'facile', 301:'difficile', 302:'facile', 303:'medio',  304:'facile', 305:'difficile',
  306:'medio',  307:'medio',  308:'difficile', 309:'difficile', 310:'estremo', 311:'facile',
  312:'facile', 313:'estremo', 314:'estremo', 315:'medio',  316:'difficile', 317:'estremo',
  318:'estremo', 319:'facile', 320:'facile', 321:'facile', 322:'medio',  323:'medio',
  324:'medio',  325:'medio',  326:'estremo', 327:'difficile', 328:'medio',  329:'estremo',
  330:'medio',  331:'difficile', 332:'difficile', 333:'medio',  334:'medio',  335:'difficile',
  336:'difficile', 337:'difficile', 338:'medio',  339:'estremo', 340:'estremo', 341:'estremo',
  342:'estremo', 343:'difficile', 344:'estremo', 345:'estremo', 346:'estremo', 347:'estremo',
  348:'estremo', 349:'medio',  350:'medio',  351:'difficile', 352:'estremo', 353:'difficile',
  354:'estremo', 355:'difficile', 356:'difficile', 357:'estremo', 358:'estremo', 359:'facile',
  360:'estremo', 361:'estremo', 362:'estremo', 363:'medio',  364:'estremo', 365:'estremo',
  366:'estremo', 367:'estremo', 368:'estremo', 369:'estremo', 370:'difficile', 371:'difficile',
  372:'estremo', 373:'difficile', 374:'estremo', 375:'estremo', 376:'medio',  377:'facile',
  378:'facile', 379:'medio',  380:'facile', 381:'facile', 382:'medio',  383:'medio',
  384:'facile', 385:'difficile', 386:'medio',
};

async function fetchPokemon(id: number) {
  const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
  if (!res.ok) throw new Error(`PokéAPI ${id}: ${res.status}`);
  const data = await res.json();
  const artwork: string =
    data.sprites.other['official-artwork'].front_default ?? data.sprites.front_default;
  const tipoEn: string = data.types[0]?.type?.name ?? 'normal';
  // Nome inglese (= nome italiano per Gen 2/3)
  const nome: string = data.name.charAt(0).toUpperCase() + data.name.slice(1);
  return { artwork, tipo: TIPI_IT[tipoEn] ?? 'Normale', nome };
}

async function uploadImage(id: number, sourceUrl: string): Promise<string> {
  const img = await fetch(sourceUrl);
  const buffer = Buffer.from(await img.arrayBuffer());
  const path = `pokemon/${id}.png`;
  const { error } = await admin.storage
    .from('characters')
    .upload(path, buffer, { contentType: 'image/png', upsert: true });
  if (error) throw error;
  const { data } = admin.storage.from('characters').getPublicUrl(path);
  return data.publicUrl;
}

async function main() {
  console.log('Seed Gen 2+3 avviato…');

  const { data: franchise, error: fErr } = await admin
    .from('franchises')
    .select('id')
    .eq('slug', 'pokemon')
    .single();
  if (fErr || !franchise) { console.error('Franchise pokemon non trovato'); process.exit(1); }

  const ids = Object.keys(DIFFICULTY).map(Number).sort((a, b) => a - b);
  let ok = 0;
  let skip = 0;

  for (const id of ids) {
    try {
      const { artwork, tipo, nome } = await fetchPokemon(id);
      const immagineUrl = await uploadImage(id, artwork);

      const { error } = await admin.from('characters').upsert(
        {
          franchise_id: franchise.id,
          nome_it: nome,
          nome_originale: nome,
          immagine_url: immagineUrl,
          tipo,
          difficolta: DIFFICULTY[id],
          numero_ordine: id,
          attivo: true,
        },
        { onConflict: 'franchise_id,numero_ordine' }
      );
      if (error) throw error;
      console.log(`#${id} ${nome} [${DIFFICULTY[id]}] ✓`);
      ok++;
    } catch (e) {
      console.error(`#${id} FALLITO:`, e instanceof Error ? e.message : e);
      skip++;
    }
  }

  console.log(`\nCompletato: ${ok} inseriti/aggiornati, ${skip} falliti su ${ids.length} totali.`);
}

main().catch((e) => {
  console.error('Seed fallito:', e);
  process.exit(1);
});
