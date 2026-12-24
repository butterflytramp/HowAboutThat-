// Each project has a stable hash link and an assets/sticker-{id}.webp.
// Add a new entry here. Extra projects get their own spaces in the room.
export const projects = [
  {
    id: 'config', title: 'HAT! @ Config', kind: 'Studio notes',
    description: 'What sticks with you after a day of design talks? Mallika collected the things we heard at Figma Config India that we’ll still be thinking about when the next Config rolls around.',
    link: 'https://www.instagram.com/p/DevvTaeo-JJAZdEWhV6stHHmar_N7V4ZcugGgY0/', action: 'Read the notes',
    credit: 'Mallika · Bengaluru', art: 'config', size: 1.13, turn: -8
  },
  {
    id: 'out-of-office', title: 'Out of office', kind: 'Travelogues',
    description: 'Places we find ourselves in, and the little things that catch our eye. Travel stories from the HAT! team.',
    size: 1.17, turn: 8,
    // Add each new trip here. Stories get their own shareable hash links.
    travelogues: [
      {
        id: 'bombay', place: 'Bombay', title: 'Bombay, not Lucknow', date: 'Nov 2026',
        description: 'The team was in Bombay. Mallika thought we were in Lucknow. A little film from our trip, seen through the HAT! lens.',
        link: 'https://www.instagram.com/p/DfrIHnQSidH/', action: 'Watch on Instagram',
        still: 'bombay-title', alt: 'Bombay in golden cursive lettering over rippling water.', credit: 'HAT! × Krishna Rangan', format: 'Travel film'
      },
      {
        id: 'pune', place: 'Pune', title: 'Quiet Days in Pune', date: 'Oct 2026',
        description: 'A parakeet drops in for a snack in Nanapeth. In October, Krishna, Neethi and Mallika took a trip to Pune and sent back a video postcard of the little things that caught their eye.',
        link: 'https://www.instagram.com/p/DfCkd3UTtEV/', action: 'Watch on Instagram',
        still: 'postcard', alt: 'A green parakeet perched on a feeder in Nanapeth, Pune.', credit: 'Pune · October 2026', format: 'Video postcard'
      }
    ]
  },
  {
    id: 'what-if', title: 'What If AI?', kind: 'Interactive story',
    description: 'What if a robot that cooks and cleans cost less than a second-hand car? Would you buy one? Pick a question, make seven decisions and watch the future you chose take shape on a map.',
    link: 'https://whatif.howaboutthat.in/', action: 'Draw your future',
    picture: 'futures', alt: 'What if AI doesn’t need humans anymore? A question from the interactive map.',
    size: 1.13, turn: -9
  },
  {
    id: 'podcast', title: 'This & That!', kind: 'Studio conversations',
    description: 'A series of conversations with curious, creative people about what they make, how they think and everything in between.',
    size: 1.28, turn: 9,
    // Add each conversation here; the sticker and archive URL remain the same.
    interviews: [
      {
        id: 'nikunj-patel', guest: 'Nikunj Patel', title: 'Memory in Motion', edition: 'Edition 07',
        description: 'When you remember an animated scene, do you hear the music too? For the seventh edition of This & That!, Nikunj Patel, founder of Studio Moebius, joined us to talk about how sound and movement work together.',
        link: 'https://www.instagram.com/p/DUVlZWrknEt/', action: 'Watch the full reel',
        video: 'motion', still: 'nikunj', alt: 'Nikunj Patel discusses animation and music in This & That!',
        slate: 'Memory in Motion', credit: 'With Nikunj Patel', duration: '00:18'
      },
      {
        id: 'anant-ahuja', guest: 'Anant Ahuja', title: 'First in-person session', date: 'Sep 2025',
        description: 'We took This & That! offline for our first in-person session, with Anant Ahuja (@typethug). Kale Salad Symphony was our location partner.',
        link: 'https://www.instagram.com/p/DPBsQd-kkwP/', action: 'Watch on Instagram',
        still: 'anant-ahuja', alt: 'Anant Ahuja speaking into a microphone during the in-person This & That! session.',
        credit: 'Captured by @yasar_ta'
      }
    ]
  },
  {
    id: 'roach', title: 'The Persistent Cockroach', kind: 'Browser game',
    description: 'Steer the cockroach into everything falling from the sky. Every hit makes it bigger, until even the screen can’t hold it. We made this game in solidarity with students who keep asking questions.',
    link: 'https://roach.howaboutthat.in/', action: 'Play the game',
    picture: 'game', alt: 'The Persistent Cockroach, a black-and-white game by Studio How About That!',
    size: 1.04, turn: 11
  },
  {
    id: 'neckflix', title: 'Neckflix', kind: 'Awareness campaign',
    description: 'How long have you been sitting like that? For Halloween, we turned bad posture at work into seven horror posters. The Silence of the Limbs and Thoracic Park might feel a little too familiar.',
    link: 'https://www.instagram.com/p/DBwCQ35v1jl/', action: 'See the Halloween campaign',
    gallery: [['limbs','The Silence of the Limbs'],['hurts','It Hurts'],['nightmare','A Nightmare on Ham String'],['scary','Scary Moov-ie'],['park','Thoracic Park'],['getup','Get Up!'],['exercise','The Last Exercise']],
    size: 1.25, turn: -4
  },
  {
    id: 'backspace', title: 'BackSpace, Pune', kind: 'Murals with Kneethee',
    description: 'At BackSpace, you can see Pune from your seat before the show even starts. Neethi painted a row of windows behind the microphone. Each one looks out on a different era in the city’s history.',
    link: 'https://www.instagram.com/p/DO_PDtBkleA/?img_index=9', action: 'View the mural',
    gallery: [['pune','The stage at BackSpace'],['tree','A tree framed by a painted arch'],['arch','A window into Pune’s past']],
    size: 1, turn: -9
  },
  {
    id: 'fabric', title: 'The Social Fabric', kind: 'Textiles with Kneethee',
    description: 'Look closely at Neethi’s print and you’ll find a crowd. For Absolut Creative Commune, she drew on Andy Warhol’s use of repetition to turn people and Indian motifs into a pattern. Dirty Hands Company screen-printed it on unstitched fabric.',
    link: 'https://www.instagram.com/p/DH--vPty21Y/', action: 'View the textile',
    video: 'fabric', still: 'fabric-still', alt: 'Neethi’s blue pattern of people in clothing decorated with Indian motifs.',
    slate: 'Born Colourless', credit: 'Absolut Creative Commune', duration: '00:15',
    artistLink: 'https://www.instagram.com/reel/DH-k8yrMv0q/',
    size: 1, turn: 9
  },
  {
    id: 'yatra', title: 'Yatra: Woven Through Time', kind: 'Murals with Kneethee',
    description: 'At MUDEC in Milan, Neethi painted a shrine to the textiles carried on pilgrimages across India. Waves curl past the Tree of Life. Above the mountains, the sun, moon and stars trace their own paths.',
    link: 'https://www.instagram.com/p/DHgFmawIhEC/', action: 'Explore the installation',
    picture: 'milan', alt: 'Three walls painted like woven textiles in black, red and blue at MUDEC in Milan.',
    companion: ['yatra-detail','Detail of Yatra showing a window, floral motifs and patterned textile borders.'],
    size: 0.96, turn: -7
  },
  {
    id: 'cinema', title: 'A Cinema in Evere', kind: 'Murals with Kneethee',
    description: 'The birds have taken the best seats in the house. For the Racines Festival, Lucile Van Laecken and Neethi painted a giant cinema audience on the compound wall of the Marie Popelin School in Evere, Brussels.',
    link: 'https://www.instagram.com/p/DCehpCCou-4/', action: 'Watch the mural take shape',
    credit: 'Brussels · September 2024', still: 'evere', alt: 'Birds in rows of cinema seats painted on the school wall in Evere.',
    size: 1.2, turn: 6
  },
  {
    id: 'molitor', title: 'Molitor, Paris', kind: 'Murals with Kneethee',
    description: 'For the second edition of Molitor’s Artist Cabins in Paris, Neethi turned a former pool changing room into a little dreamscape. A blue vessel with a tiger’s face spills from the wall onto the bench, surrounded by stars.',
    link: 'https://www.instagram.com/p/DAIz_6NIQVS/?img_index=4', action: 'View the project',
    gallery: [['molitor-room','Inside the artist cabin'],['molitor-detail','The finished mural'],['molitor-process','Sketching the mural']],
    size: 0.94, turn: -8
  }
];
