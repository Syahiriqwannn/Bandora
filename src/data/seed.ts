import type { Album, AlbumType, Band, Genre } from "@/lib/types";
import { slugify } from "@/lib/format";

/**
 * MOCK SEED DATA. Every band, member and album below is fictional, so no
 * real artist is misrepresented. Spotify / MusicBrainz IDs are null on
 * purpose: they get linked from the admin panel or MusicBrainz sync later.
 */

export const genres: Genre[] = [
  { slug: "indie-rock", name: "Indie Rock", hue: 14, blurb: "Guitar-driven songwriting from the independent scene." },
  { slug: "alternative-rock", name: "Alternative Rock", hue: 350, blurb: "Rock that left the mainstream formula behind." },
  { slug: "metal", name: "Metal", hue: 0, blurb: "Heavy riffs, big dynamics, uncompromising sound." },
  { slug: "pop", name: "Pop", hue: 330, blurb: "Hooks, polish and melody at the centre." },
  { slug: "punk", name: "Punk", hue: 40, blurb: "Fast, raw, short and loud." },
  { slug: "jazz", name: "Jazz", hue: 30, blurb: "Improvisation, swing and harmonic adventure." },
  { slug: "shoegaze", name: "Shoegaze", hue: 280, blurb: "Walls of reverb and half-buried melodies." },
  { slug: "post-rock", name: "Post-Rock", hue: 205, blurb: "Slow-building instrumental landscapes." },
  { slug: "electronic", name: "Electronic", hue: 175, blurb: "Synthesisers, sequencers and studio craft." },
];

type B = Omit<Band, "slug" | "spotifyArtistId" | "musicbrainzId" | "imageUrl">;
const mk = (b: B): Band => ({
  ...b, slug: slugify(b.name), spotifyArtistId: null, musicbrainzId: null, imageUrl: null,
});
const m = (name: string, role: string, active = true, years = "") => ({ name, role, active, years });

export const bands: Band[] = [
  mk({ name: "Hollow Season", country: "United Kingdom", city: "Manchester", formed: 2014, genres: ["Indie Rock"], hue: 14,
    tagline: "Rain-soaked anthems from the north of England.", addedAt: "2026-11-20",
    bio: "Four friends, one rehearsal room above a tyre garage, and a catalogue of songs about leaving and returning.",
    history: ["Hollow Season formed in 2014 after meeting at a Manchester open-mic night. Their first self-released EP was recorded in a single weekend.", "The debut album Weather Maps brought national radio attention, followed by sold-out tours across the UK and Ireland.", "Their later records widened the palette with strings and brass while keeping the jangling guitars at the core."],
    members: [m("Eli Hartnett", "Vocals, guitar", true, "2014–present"), m("Priya Danvers", "Bass", true, "2014–present"), m("Tom Wickersley", "Drums", true, "2015–present"), m("Noor Aldred", "Keys", false, "2014–2019")],
    related: ["rust-and-rivers", "ashfall-parade"] }),
  mk({ name: "Velvet Static", country: "United States", city: "Portland", formed: 2011, genres: ["Shoegaze"], hue: 285, tagline: "Beautiful noise, built in a basement.", addedAt: "2026-11-02",
    bio: "A Pacific Northwest quartet known for layered guitars, whispered vocals and unusually patient songwriting.",
    history: ["Formed in Portland in 2011, Velvet Static recorded their first demos on a borrowed four-track.", "Their breakthrough record Soft Collisions was praised for turning feedback into melody.", "They continue to tour small venues, preferring intimate rooms over festival stages."],
    members: [m("Maren Oyelaran", "Vocals, guitar", true, "2011–present"), m("Dax Fielding", "Guitar", true, "2011–present"), m("Ines Calloway", "Bass", true, "2013–present"), m("Rui Tanaka", "Drums", false, "2011–2016")],
    related: ["glasshouse-tide", "korin"] }),
  mk({ name: "Kōrin", country: "Japan", city: "Kyoto", formed: 2009, genres: ["Post-Rock"], hue: 205, tagline: "Instrumental storms with a Kyoto stillness.", addedAt: "2026-10-18",
    bio: "A four-piece instrumental band shaping long, cinematic crescendos from two guitars, bass and drums.",
    history: ["Kōrin began as a university project in Kyoto in 2009, writing pieces to accompany student films.", "Their international profile grew through word of mouth among post-rock listeners and a run of European festival dates.", "Live, they perform with minimal lighting and no spoken introductions."],
    members: [m("Haruto Seki", "Guitar", true, "2009–present"), m("Mio Fujimaki", "Guitar", true, "2009–present"), m("Daichi Aono", "Bass", true, "2010–present"), m("Sora Nitta", "Drums", true, "2009–present")],
    related: ["velvet-static", "glasshouse-tide"] }),
  mk({ name: "Iron Meridian", country: "Sweden", city: "Gothenburg", formed: 2005, genres: ["Metal"], hue: 0, tagline: "Melodic heaviness from the Swedish coast.", addedAt: "2026-09-30",
    bio: "A melodic metal band balancing crushing riffs with big, singable choruses.",
    history: ["Founded in Gothenburg in 2005, Iron Meridian built their following through relentless touring.", "Black Harbour, their third album, became a staple of European metal festivals.", "The band still records live to tape with minimal overdubs."],
    members: [m("Anders Vik", "Vocals", true, "2005–present"), m("Lina Sjöberg", "Guitar", true, "2005–present"), m("Mattias Rudh", "Guitar", true, "2007–present"), m("Olle Brandt", "Drums", true, "2005–present"), m("Petter Lund", "Bass", false, "2005–2012")],
    related: ["broken-alphabet", "ashfall-parade"] }),
  mk({ name: "Paper Lanterns", country: "South Korea", city: "Seoul", formed: 2017, genres: ["Pop"], hue: 330, tagline: "Bright, bittersweet pop with live instruments.", addedAt: "2026-12-05",
    bio: "A band-format pop group writing glossy hooks around real guitars, bass and drums.",
    history: ["Paper Lanterns formed in Seoul in 2017 after a shared songwriting camp.", "Their debut EP charted domestically, with the follow-up album reaching listeners across Asia and Europe.", "The group writes and produces most of its own material."],
    members: [m("Seo-yeon Park", "Vocals", true, "2017–present"), m("Min-jae Choi", "Guitar", true, "2017–present"), m("Hana Yoon", "Bass", true, "2017–present"), m("Jiho Kang", "Drums", true, "2018–present")],
    related: ["lumen-arcade", "hollow-season"] }),
  mk({ name: "Rust & Rivers", country: "Australia", city: "Melbourne", formed: 2012, genres: ["Alternative Rock"], hue: 22, tagline: "Big-sky rock with dust on its boots.", addedAt: "2026-08-14",
    bio: "A Melbourne band mixing roots storytelling with the volume of alternative rock.",
    history: ["Formed in 2012 by two songwriters who met busking on the Yarra.", "They became a festival regular across Australia and New Zealand, then toured North America in 2019.", "Their sound has grown steadily heavier with each album."],
    members: [m("Callum Reyes", "Vocals, guitar", true, "2012–present"), m("Tess Hollander", "Guitar", true, "2012–present"), m("Wyatt Marsh", "Bass", true, "2014–present"), m("Ola Brennan", "Drums", true, "2012–present")],
    related: ["hollow-season", "ashfall-parade"] }),
  mk({ name: "Sable Choir", country: "Germany", city: "Berlin", formed: 2013, genres: ["Electronic"], hue: 175, tagline: "Club pulse, choral heart.", addedAt: "2026-07-22",
    bio: "A trio combining modular synthesis with layered, choir-like vocal arrangements.",
    history: ["Sable Choir started as a Berlin studio experiment in 2013.", "Their live shows pair hardware synthesis with a rotating guest vocal ensemble.", "They have scored two independent films."],
    members: [m("Katrin Lauer", "Vocals, synthesiser", true, "2013–present"), m("Jonas Brehm", "Modular synthesis", true, "2013–present"), m("Yara Osei", "Production", true, "2016–present")],
    related: ["lumen-arcade", "the-midnight-ledger"] }),
  mk({ name: "The Midnight Ledger", country: "France", city: "Lyon", formed: 2008, genres: ["Jazz"], hue: 32, tagline: "Late-night jazz, written in the margins.", addedAt: "2026-06-10",
    bio: "A jazz quartet drawing on cool-era melodies and modern rhythmic ideas.",
    history: ["Formed in 2008 as a house band at a Lyon club.", "Their records are tracked live in a single room, with no click track.", "They teach regular workshops for young improvisers."],
    members: [m("Étienne Marchetti", "Piano", true, "2008–present"), m("Salomé Diallo", "Saxophone", true, "2008–present"), m("Baptiste Roux", "Double bass", true, "2009–present"), m("Camille Faure", "Drums", true, "2011–present")],
    related: ["sable-choir"] }),
  mk({ name: "Broken Alphabet", country: "Canada", city: "Winnipeg", formed: 2016, genres: ["Punk"], hue: 42, tagline: "Two minutes. No encore.", addedAt: "2026-12-01",
    bio: "A fast, politically-minded punk trio with songs rarely longer than two minutes.",
    history: ["Formed in Winnipeg in 2016, releasing cassettes at local shows.", "A tour van and a stack of seven-inches later, they became a fixture of the North American DIY circuit.", "All their shows are all-ages."],
    members: [m("Jess Okafor", "Vocals, guitar", true, "2016–present"), m("Mikey Dufresne", "Bass", true, "2016–present"), m("Ravi Sandhu", "Drums", true, "2017–present")],
    related: ["iron-meridian", "ashfall-parade"] }),
  mk({ name: "Lumen Arcade", country: "Brazil", city: "São Paulo", formed: 2015, genres: ["Indie Rock", "Electronic"], hue: 160, tagline: "Neon guitars, tropical machines.", addedAt: "2026-10-05",
    bio: "A São Paulo band stitching indie guitars to electronic rhythm sections.",
    history: ["Lumen Arcade formed in 2015 around a shared love of 80s synth-pop and Tropicália.", "Their second album brought their first international tour.", "Songs are written in Portuguese and English."],
    members: [m("Beatriz Camargo", "Vocals, synths", true, "2015–present"), m("Thiago Leme", "Guitar", true, "2015–present"), m("Rafa Duarte", "Bass", true, "2016–present"), m("Gui Nakamura", "Drums, electronics", true, "2015–present")],
    related: ["sable-choir", "paper-lanterns"] }),
  mk({ name: "Glasshouse Tide", country: "Ireland", city: "Galway", formed: 2019, genres: ["Shoegaze"], hue: 255, tagline: "Atlantic reverb, new-generation noise.", addedAt: "2026-11-28",
    bio: "A young Galway quartet pairing hazy guitar walls with plain-spoken lyrics.",
    history: ["Formed in 2019 in a Galway secondary school music room.", "Their debut EP was recorded in a converted church hall.", "They are quickly building a following among shoegaze fans."],
    members: [m("Aoife Brennan", "Vocals, guitar", true, "2019–present"), m("Cian Walsh", "Guitar", true, "2019–present"), m("Roisin Keane", "Bass", true, "2019–present"), m("Eoin Nolan", "Drums", true, "2020–present")],
    related: ["velvet-static", "korin"] }),
  mk({ name: "Ashfall Parade", country: "Mexico", city: "Guadalajara", formed: 2010, genres: ["Alternative Rock"], hue: 8, tagline: "Alternative rock with a brass-band swagger.", addedAt: "2026-05-17",
    bio: "A Guadalajara band whose alternative rock leans on horns, percussion and sing-along choruses.",
    history: ["Ashfall Parade formed in 2010, mixing rock with street-parade brass.", "They have headlined major Latin American festivals.", "Their live show features a rotating horn section."],
    members: [m("Diego Villaseñor", "Vocals, guitar", true, "2010–present"), m("Lucía Montoya", "Trumpet, keys", true, "2010–present"), m("Fernando Ibarra", "Bass", true, "2011–present"), m("Cata Robles", "Drums", true, "2010–present")],
    related: ["rust-and-rivers", "hollow-season"] }),
];

const dur = (seed: string, i: number) => {
  let h = 0; for (const c of seed + i) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return 150 + (h % 190);
};

const al = (bandName: string, title: string, year: number, mmdd: string, type: AlbumType, genre: string, label: string, hue: number, tracks: string, addedAt: string): Album => {
  const slug = `${slugify(bandName)}-${slugify(title)}`;
  return {
    slug, bandSlug: slugify(bandName), title, year, releaseDate: `${year}-${mmdd}`, type, genre, hue, label, addedAt,
    tracks: tracks.split("|").map((t, i) => ({ slug: slugify(t), number: i + 1, title: t, durationSec: dur(slug, i), spotifyTrackId: null })),
    spotifyAlbumId: null, imageUrl: null,
  };
};

export const albums: Album[] = [
  al("Hollow Season", "Weather Maps", 2016, "03-11", "Album", "Indie Rock", "Northern Static", 14, "Tyre Garage|Weather Maps|Last Train Home|Small Hours|Salford Light|Paper Anchors|Rooftops in Rain|Leaving Again", "2026-11-20"),
  al("Hollow Season", "Brass Weather", 2021, "09-24", "Album", "Indie Rock", "Northern Static", 24, "Open Window|Brass Weather|Second Spring|Borrowed Coat|Nowhere Special|Homecoming", "2026-11-20"),
  al("Velvet Static", "Soft Collisions", 2014, "10-07", "Album", "Shoegaze", "Basement Tapes Co.", 285, "Halation|Soft Collisions|Violet Hour|Underwater Radio|Static Bloom|Drift Notes|Afterimage", "2026-11-02"),
  al("Velvet Static", "Low Light EP", 2019, "04-19", "EP", "Shoegaze", "Basement Tapes Co.", 300, "Low Light|Dim|Pale Signal|Hum", "2026-11-02"),
  al("Kōrin", "Paper Mountains", 2012, "06-02", "Album", "Post-Rock", "Quiet Hall", 205, "Dawn Procession|Paper Mountains|Lantern Road|The Long Exhale|Snowfall Over Water|Return", "2026-10-18"),
  al("Kōrin", "Tidal Memory", 2018, "11-16", "Album", "Post-Rock", "Quiet Hall", 195, "Tidal Memory|Salt Garden|Ninefold|Evening Bell|Afterglow", "2026-10-18"),
  al("Iron Meridian", "Black Harbour", 2011, "02-25", "Album", "Metal", "Nordvind Records", 0, "Anchor Chain|Black Harbour|Northern Lights Burn|Saltwater Hymn|Iron Tide|Last Light on the Fjord|Meridian", "2026-09-30"),
  al("Paper Lanterns", "First Light", 2019, "05-08", "Album", "Pop", "Lantern Co.", 330, "Glow|First Light|Midnight Bus|Sugar Paper|Say It Twice|Lantern Season|Soft Landing", "2026-12-05"),
  al("Rust & Rivers", "Red Dust Road", 2015, "08-21", "Album", "Alternative Rock", "Yarra Sound", 22, "Red Dust Road|Cracked Earth|River Rising|Stray Dogs|Big Sky Static|Ghost Gums", "2026-08-14"),
  al("Sable Choir", "Choral Machine", 2017, "03-31", "Album", "Electronic", "Kreuzberg Tapes", 175, "Intro Voices|Choral Machine|Night Shift|Patch 7|Harmonic Series|Dawn Chorus", "2026-07-22"),
  al("The Midnight Ledger", "Blue Margins", 2013, "01-18", "Album", "Jazz", "Rhône Records", 32, "Blue Margins|After Closing|Slow Ledger|Walking Bass Home|Quarter to Four|Last Set", "2026-06-10"),
  al("Broken Alphabet", "Letters Out of Order", 2018, "07-13", "Album", "Punk", "Prairie Fire", 42, "Wrong Number|Letters Out of Order|No Encore|Van Life|Shut the Door|Loud Enough|Exit", "2026-12-01"),
  al("Lumen Arcade", "Neon Tropico", 2020, "02-14", "Album", "Indie Rock", "Farol Discos", 160, "Neon Tropico|Avenida|Luz Fria|Sunday Synth|Rio Escuro|Fim de Tarde", "2026-10-05"),
  al("Glasshouse Tide", "Salt & Static EP", 2022, "10-28", "EP", "Shoegaze", "Atlantic Hum", 255, "Church Hall|Salt and Static|Galway Bay Haze|Slow Tide", "2026-11-28"),
  al("Ashfall Parade", "Fanfare for Embers", 2016, "09-09", "Album", "Alternative Rock", "Tapatío Sound", 8, "Fanfare for Embers|Parade Route|Ceniza|Horns at Dawn|Calle Ocho|Last Candle", "2026-05-17"),
];
