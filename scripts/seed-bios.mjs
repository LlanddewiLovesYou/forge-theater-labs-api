// scripts/seed-bios.mjs
// Run from the project root: npm run seed
import "dotenv/config.js";
import mongoose from "mongoose";
import Bio from "../src/models/bio.js";

// Stand-in images for development. Replace with your real image URLs (e.g. S3).
const placeholder = (seed) => `https://picsum.photos/seed/${seed}/400/400`;

const bios = [
  // Season 0
  {
    name: "Tom Becker",
    season: 0,
    role: "cast",
    category: "cast",
    copy: "Tom is a comedic actor who made his debut in season three.",
    imageUrl: placeholder("tom-becker"),
  },
  {
    name: "Lena Kowalski",
    season: 0,
    role: "cast",
    category: "cast",
    copy: "Lena is a character actor with a background in physical theater.",
    imageUrl: placeholder("lena-kowalski"),
  },
  {
    name: "Omar Haddad",
    season: 0,
    role: "cast",
    category: "cast",
    copy: "Omar is a stage actor who trained in London before joining the company.",
    imageUrl: placeholder("omar-haddad"),
  },
  {
    name: "Grace Nguyen",
    season: 0,
    role: "cast",
    category: "cast",
    copy: "Grace is a young actor who plays the lead in the opening production.",
    imageUrl: placeholder("grace-nguyen"),
  },
  {
    name: "Priya Patel",
    season: 0,
    role: "guest",
    category: "guest",
    copy: "Priya appeared as a guest in season 0.",
    imageUrl: placeholder("priya-patel"),
  },
  {
    name: "Henrik Larsen",
    season: 0,
    role: "guest",
    category: "guest",
    copy: "Henrik is a playwright who appeared as a guest for a talkback.",
    imageUrl: placeholder("henrik-larsen"),
  },
  {
    name: "Amara Johnson",
    season: 0,
    role: "guest",
    category: "guest",
    copy: "Amara is a local radio host who made a guest appearance.",
    imageUrl: placeholder("amara-johnson"),
  },
  {
    name: "Sofia Rossi",
    season: 0,
    role: "guest-artist",
    category: "guest-artist",
    copy: "Sofia is a choreographer who collaborated with the company for one season.",
    imageUrl: placeholder("sofia-rossi"),
  },
  {
    name: "Kenji Watanabe",
    season: 0,
    role: "guest-artist",
    category: "guest-artist",
    copy: "Kenji is a lighting designer who joined for a single production.",
    imageUrl: placeholder("kenji-watanabe"),
  },
  {
    name: "Isabel Moreno",
    season: 0,
    role: "guest-artist",
    category: "guest-artist",
    copy: "Isabel is a puppeteer who built custom pieces for the season.",
    imageUrl: placeholder("isabel-moreno"),
  },
  {
    name: "Felix Aaron",
    season: 0,
    role: "guest-artist",
    category: "guest-artist",
    copy: "Felix is a projection artist who collaborated on the finale.",
    imageUrl: placeholder("felix-aaron"),
  },
  {
    name: "Noor Rahman",
    season: 0,
    role: "guest-artist",
    category: "guest-artist",
    copy: "Noor is a costume maker who worked with the company as a guest artist.",
    imageUrl: placeholder("noor-rahman"),
  },
  {
    name: "Daniel Okafor",
    season: 0,
    role: "creative",
    category: "creative",
    copy: "Daniel is a composer and sound designer.",
    imageUrl: placeholder("daniel-okafor"),
  },
  {
    name: "Beatrice Dumont",
    season: 0,
    role: "creative",
    category: "creative",
    copy: "Beatrice is a dramaturg who shapes the company's new work.",
    imageUrl: placeholder("beatrice-dumont"),
  },
  {
    name: "Be Du",
    season: 0,
    role: "creative",
    category: "creative",
    copy: "Beatrice is a dramaturg who shapes the company's new work.",
    imageUrl: placeholder("beatrice-dumont"),
  },
  {
    name: "Yusuf Demir",
    season: 0,
    role: "creative",
    category: "creative",
    copy: "Yusuf is a stage manager and production designer.",
    imageUrl: placeholder("yusuf-demir"),
  },
  {
    name: "Clara Whitfield",
    season: 0,
    role: "creative",
    category: "creative",
    copy: "Clara is a playwright and the company's resident writer.",
    imageUrl: placeholder("clara-whitfield"),
  },

  // Season 1
  {
    name: "Jane Doe",
    season: 1,
    role: "cast",
    category: "cast",
    copy: "Jane has been acting for ten years.",
    imageUrl: placeholder("jane-doe"),
  },
  {
    name: "Diego Alvarez",
    season: 1,
    role: "cast",
    category: "cast",
    copy: "Diego is a physical comedian who joined the ensemble in season 1.",
    imageUrl: placeholder("diego-alvarez"),
  },
  {
    name: "Hannah Brooks",
    season: 1,
    role: "cast",
    category: "cast",
    copy: "Hannah is a singer and actor known for musical theater.",
    imageUrl: placeholder("hannah-brooks"),
  },
  {
    name: "Tariq Mansour",
    season: 1,
    role: "cast",
    category: "cast",
    copy: "Tariq is an actor who also works as a voice coach.",
    imageUrl: placeholder("tariq-mansour"),
  },
  {
    name: "Elena Petrova",
    season: 1,
    role: "cast",
    category: "cast",
    copy: "Elena is a classically trained actor who recently moved to the city.",
    imageUrl: placeholder("elena-petrova"),
  },
  {
    name: "Priya Patel",
    season: 1,
    role: "guest",
    category: "guest",
    copy: "Priya appeared as a guest in season 1.",
    imageUrl: placeholder("priya-patel"),
  },
  {
    name: "Samuel Ortiz",
    season: 1,
    role: "guest",
    category: "guest",
    copy: "Samuel is a stand-up comic who joined as a one-night guest.",
    imageUrl: placeholder("samuel-ortiz"),
  },
  {
    name: "Mei Lin",
    season: 1,
    role: "guest",
    category: "guest",
    copy: "Mei is a poet who performed a guest reading.",
    imageUrl: placeholder("mei-lin"),
  },
  {
    name: "Olivia Grant",
    season: 1,
    role: "guest",
    category: "guest",
    copy: "Olivia is a journalist who appeared in a panel discussion.",
    imageUrl: placeholder("olivia-grant"),
  },
  {
    name: "Maria Garcia",
    season: 1,
    role: "guest-artist",
    category: "guest-artist",
    copy: "Maria is a visiting set designer who joined for the opening production.",
    imageUrl: placeholder("maria-garcia"),
  },
  {
    name: "Rafael Costa",
    season: 1,
    role: "guest-artist",
    category: "guest-artist",
    copy: "Rafael is a muralist who painted the season's backdrop.",
    imageUrl: placeholder("rafael-costa"),
  },
  {
    name: "Anika Sharma",
    season: 1,
    role: "guest-artist",
    category: "guest-artist",
    copy: "Anika is a dancer who performed in the second production.",
    imageUrl: placeholder("anika-sharma"),
  },
  {
    name: "John Smith",
    season: 1,
    role: "creative",
    category: "creative",
    copy: "John directs and writes.",
    imageUrl: placeholder("john-smith"),
  },
  {
    name: "Nadia Volkov",
    season: 1,
    role: "creative",
    category: "creative",
    copy: "Nadia is a costume designer who has worked on every production.",
    imageUrl: placeholder("nadia-volkov"),
  },
  {
    name: "Thomas Reyes",
    season: 1,
    role: "creative",
    category: "creative",
    copy: "Thomas is a lighting designer and technical director.",
    imageUrl: placeholder("thomas-reyes"),
  },
  {
    name: "Leila Farouk",
    season: 1,
    role: "creative",
    category: "creative",
    copy: "Leila is a composer who writes original scores for the company.",
    imageUrl: placeholder("leila-farouk"),
  },
  {
    name: "L. Farouk",
    season: 1,
    role: "creative",
    category: "creative",
    copy: "Leila is a composer who writes original scores for the company.",
    imageUrl: placeholder("leila-farouk"),
  },
  {
    name: "Leila F.",
    season: 1,
    role: "creative",
    category: "creative",
    copy: "Leila is a composer who writes original scores for the company.",
    imageUrl: placeholder("leila-farouk"),
  },

  // Season 2
  {
    name: "Marcus Lee",
    season: 2,
    role: "cast",
    category: "cast",
    copy: "Marcus is a stage actor known for his work in classical theater.",
    imageUrl: placeholder("marcus-lee"),
  },
  {
    name: "Chloe Bennett",
    season: 2,
    role: "cast",
    category: "cast",
    copy: "Chloe is an actor and improviser who joined in season 2.",
    imageUrl: placeholder("chloe-bennett"),
  },
  {
    name: "Andre Williams",
    season: 2,
    role: "cast",
    category: "cast",
    copy: "Andre is a veteran actor with over twenty years on stage.",
    imageUrl: placeholder("andre-williams"),
  },
  {
    name: "Priya Patel",
    season: 2,
    role: "guest",
    category: "guest",
    copy: "Priya appeared as a guest and now teaches workshops for the company.",
    imageUrl: placeholder("priya-patel"),
  },
  {
    name: "Zara Ahmed",
    season: 2,
    role: "guest",
    category: "guest",
    copy: "Zara is a filmmaker who appeared as a guest speaker.",
    imageUrl: placeholder("zara-ahmed"),
  },
  {
    name: "Peter Novak",
    season: 2,
    role: "guest",
    category: "guest",
    copy: "Peter is a theater critic who joined a post-show conversation.",
    imageUrl: placeholder("peter-novak"),
  },
  {
    name: "Ingrid Svensson",
    season: 2,
    role: "guest",
    category: "guest",
    copy: "Ingrid is a visiting director who led a workshop.",
    imageUrl: placeholder("ingrid-svensson"),
  },
  {
    name: "Luca Bianchi",
    season: 2,
    role: "guest",
    category: "guest",
    copy: "Luca is a musician who played a guest set during the run.",
    imageUrl: placeholder("luca-bianchi"),
  },
  {
    name: "Maria Garcia",
    season: 2,
    role: "guest-artist",
    category: "guest-artist",
    copy: "Maria is a guest artist in season 2.",
    imageUrl: placeholder("maria-garcia"),
  },
  {
    name: "Hana Kim",
    season: 2,
    role: "guest-artist",
    category: "guest-artist",
    copy: "Hana is a scenic painter who joined for the spring production.",
    imageUrl: placeholder("hana-kim"),
  },
  {
    name: "Jonas Weber",
    season: 2,
    role: "guest-artist",
    category: "guest-artist",
    copy: "Jonas is a sound artist who built the season's soundscape.",
    imageUrl: placeholder("jonas-weber"),
  },
  {
    name: "Camille Laurent",
    season: 2,
    role: "guest-artist",
    category: "guest-artist",
    copy: "Camille is a mask maker who collaborated on the closing show.",
    imageUrl: placeholder("camille-laurent"),
  },
  {
    name: "Ada Lovelace",
    season: 2,
    role: "creative",
    category: "creative",
    copy: "Ada joined in season two.",
    imageUrl: placeholder("ada-lovelace"),
  },
  {
    name: "Victor Almeida",
    season: 2,
    role: "creative",
    category: "creative",
    copy: "Victor is the company's artistic director.",
    imageUrl: placeholder("victor-almeida"),
  },
  {
    name: "Ruth Abernathy",
    season: 2,
    role: "creative",
    category: "creative",
    copy: "Ruth is a set designer and builder.",
    imageUrl: placeholder("ruth-abernathy"),
  },
  {
    name: "Dev Malhotra",
    season: 2,
    role: "creative",
    category: "creative",
    copy: "Dev is a sound designer and engineer.",
    imageUrl: placeholder("dev-malhotra"),
  },
  {
    name: "Sasha Ivanova",
    season: 2,
    role: "creative",
    category: "creative",
    copy: "Sasha is a choreographer and movement director.",
    imageUrl: placeholder("sasha-ivanova"),
  },
];

async function seed() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Refusing to seed in production");
  }
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is not set");
  }

  await mongoose.connect(process.env.MONGO_URI);

  await Bio.deleteMany({}); // clears existing bios before inserting

  await Bio.insertMany(bios);
  console.log(`Seeded ${bios.length} bios`);
}

seed()
  .catch((err) => {
    console.error("Seeding failed:", err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
