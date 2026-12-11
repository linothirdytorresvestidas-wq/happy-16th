/* =====================================================================
   js/data.js  -  ALL of your story, login and personal text lives here.
   This is the only file you need to edit to change the content.

   HOW TO WRITE A CHAPTER:
     title      = the chapter name
     dateLabel  = a small date or note under the title
     lines      = the story, one sentence or two per line. Each line is one
                  tap of "Continue" in the story.
     image      = (optional) a photo for the chapter's title card, for example
                  image: 'assets/chapter1.jpg'
     closing    = (optional) a sweet sentence shown when the chapter ends.
                  If you leave it out, one from CLOSINGS below is used.
     mood       = the feeling of the chapter. It changes the background colors,
                  the floating bits, the typing speed and the sounds.
                  Pick one name from MOODS below (dawn, spark, night, tender,
                  warm, giddy, storm, hope, bright, sunny, dusk, healing,
                  sunset, playful, fresh, love).
   ===================================================================== */

const SITE = {
  herName: 'Hilary',
  myName: 'Lino',
  titleLines: ['16 Months', 'of Us'],
  subtitle: 'Sixteen chapters, one for every month. A little love story, just for you.',

  // LOGIN: mode 'any' = any name and any password opens the story (cute and forgiving).
  //        mode 'strict' = she must type one of the names and the password below
  //        (not case-sensitive). Either way it is a cute gate, not real security:
  //        anyone who views the page source can read this file.
  login: {
    mode: 'any',
    usernames: ['hilary', 'hilary zaire', 'hilary zaire d. malbasias'],
    password: '16months',
    hint: 'Hint: how long have we been together?  (numbers + word, no spaces)',
    welcome: 'Welcome, {name} \u2665'
  },

  // Blank line = new paragraph. This is the message shown at the very end.
  loveLetter:
    'Hi, Hilary.\n\n' +
    'I just wanted to tell you that I love you very much. We have been through a lot, like a lot, and despite everything, it’s still us, standing together here, sharing love and the passion to grow even more. I love you so much, babyyy, so, so much. Thank you for absolutely everything. I swear I’ll make our lives more beautiful and graceful, for a better future for us, babaa…\n\n' +
    'Happy 16th!!!!',
  sign: '- Lino'
};

/* Introduction cards shown once, right after login.
   type 'scene' = welcome card, 'char' = character card (who: 'hilary' or 'lino'),
   'notes' = a short list of little notes. */
const INTRO = [
  {
    type: 'scene',
    tag: 'WELCOME',
    title: 'Bukidnon National High School',
    text: 'Where it all began. Sixteen chapters of us are waiting, one for every month.'
  },
  {
    type: 'char', who: 'hilary',
    tag: 'HER',
    name: 'Hilary Zaire D. Malbasias',
    role: 'STE, then STEM Plato',
    facts: ['Funky style, laughing smile', 'Deftones, Slipknot, The Marias', 'Edits cute snapshots of her day', 'Dreams of her own DJI camera', 'Loves hotdogs and PDFs']
  },
  {
    type: 'char', who: 'lino',
    tag: 'HIM',
    name: 'Lino T. Vestidas III',
    role: 'Archimedes, then STEM Charles',
    facts: ['Placed top 1 in the STEM exam', 'Video editor and logo animator', 'Puts a price on everything', 'Never skips a good “I love you too”', 'Learned to say sorry the hard way']
  },
  {
    type: 'notes',
    tag: 'BEFORE WE BEGIN',
    title: 'A few little notes',
    notes: [
      'This is our story, told one chapter for every month.',
      'Tap the text to skip the typing, and press Continue to turn the page.',
      'The colors and sounds change with the mood of each chapter, so sound on is best.',
      'Your place saves automatically. Close this and come back anytime.',
      'Take your time. This one is just for you.'
    ]
  }
];

/* Sweet lines shown at the end of each chapter (cycled in order).
   A chapter can use its own with  closing: '...'  */
const CLOSINGS = [
  'One more chapter of us ♥',
  'Every little moment mattered.',
  'And our story goes on...',
  'I’d live this part again, with you.',
  'Look how far we’ve come ♥',
  'Still us, still here.',
  'A little closer to today.',
  'Thank you for being in this chapter with me.'
];

/* ---- moods: the feeling of each chapter ----
   colors   = the wallpaper (sky1/sky2 = the sky, a/b/c = the soft glowing blobs)
   particles = the little things floating by, dir = up | down | rain | twinkle
   speed    = typing speed in ms per letter (smaller = faster)
   sfx      = root (a piano note number, 60 = middle C), scale, tempo, rain
   label    = the small note shown on the chapter card and in the menu bar */
const MOODS = {
  home: {
    label: 'sixteen months of us',
    colors: { sky1: '#d6ecff', sky2: '#b9ddff', a: '#96d2ff', b: '#ffcde1', c: '#46a8ff' },
    particles: ['♥', '✦', '♡', '✧'], dir: 'up', count: 18, speed: 24,
    sfx: { root: 72, scale: 'pent', prog: [0, 3, 4, 2], tempo: 1 }
  },
  dawn: {
    label: 'a quiet beginning',
    colors: { sky1: '#e6f3ff', sky2: '#ffe9d8', a: '#bfe0ff', b: '#ffd3b8', c: '#8fc7ff' },
    particles: ['✦', '✧', '·'], dir: 'up', count: 16, speed: 26,
    sfx: { root: 72, scale: 'pent', prog: [0, 2, 3, 1], tempo: 0.8 }
  },
  spark: {
    label: 'nervous and shy',
    colors: { sky1: '#dff3ff', sky2: '#c9e8ff', a: '#a8e0ff', b: '#ffc6dc', c: '#7fd0ff' },
    particles: ['✦', '✧', '♡'], dir: 'up', count: 20, speed: 22,
    sfx: { root: 76, scale: 'lydian', prog: [0, 4, 2, 5], tempo: 1.2 }
  },
  night: {
    label: 'late-night talks',
    colors: { sky1: '#bccaf2', sky2: '#93a9de', a: '#a8b8ff', b: '#d2b8ff', c: '#6483d8' },
    particles: ['✦', '✧', '★'], dir: 'twinkle', count: 26, speed: 30,
    sfx: { root: 69, scale: 'dorian', prog: [0, 3, 5, 2], tempo: 0.8 }
  },
  tender: {
    label: 'trusting each other',
    colors: { sky1: '#ffe5ef', sky2: '#d9e5ff', a: '#ffc2d8', b: '#d7c4ff', c: '#a9c8ff' },
    particles: ['♡', '✿', '❀', '♥'], dir: 'down', count: 16, speed: 30,
    sfx: { root: 70, scale: 'sus', prog: [0, 3, 2, 4], tempo: 0.75 }
  },
  warm: {
    label: 'café afternoons',
    colors: { sky1: '#fff1de', sky2: '#d8ecff', a: '#ffd9a8', b: '#ffc4b0', c: '#9fd0ff' },
    particles: ['♥', '✧', '✦'], dir: 'up', count: 16, speed: 24,
    sfx: { root: 67, scale: 'major', prog: [0, 3, 4, 1], tempo: 1 }
  },
  giddy: {
    label: 'butterflies',
    colors: { sky1: '#ffdaed', sky2: '#d0e7ff', a: '#ffb3d6', b: '#ffe0a8', c: '#8fd0ff' },
    particles: ['♥', '♡', '✦'], dir: 'up', count: 28, speed: 17,
    sfx: { root: 79, scale: 'lydian', prog: [0, 4, 5, 2], tempo: 1.5, bright: 1.2 }
  },
  storm: {
    label: 'a gray stretch',
    colors: { sky1: '#b4c1d2', sky2: '#92a7c0', a: '#9db3cc', b: '#b9c1d8', c: '#6a86a8' },
    particles: ['♡', '✦'], dir: 'rain', count: 48, speed: 34,
    sfx: { root: 69, scale: 'minor', prog: [0, 5, 3, 2], tempo: 0.65, rain: true, bright: 0.8 }
  },
  hope: {
    label: 'clearing skies',
    colors: { sky1: '#fff6dc', sky2: '#d0eaff', a: '#ffeaa8', b: '#ffd6c4', c: '#8fd0ff' },
    particles: ['✦', '✧', '♡'], dir: 'up', count: 18, speed: 26,
    sfx: { root: 74, scale: 'pent', prog: [2, 0, 3, 4], tempo: 0.9 }
  },
  bright: {
    label: 'busy and bright',
    colors: { sky1: '#d6f7ff', sky2: '#baedf8', a: '#9be8ff', b: '#c0f0d8', c: '#4fc3ee' },
    particles: ['✦', '✧', '♡'], dir: 'up', count: 22, speed: 20,
    sfx: { root: 76, scale: 'pent', prog: [0, 4, 3, 2], tempo: 1.3 }
  },
  sunny: {
    label: 'golden days',
    colors: { sky1: '#fff4c8', sky2: '#c0e4ff', a: '#ffe27a', b: '#ffc58a', c: '#5fb6ff' },
    particles: ['✦', '✧', '✺'], dir: 'up', count: 20, speed: 22,
    sfx: { root: 72, scale: 'lydian', prog: [0, 3, 4, 5], tempo: 1.2 }
  },
  dusk: {
    label: 'ups and downs',
    colors: { sky1: '#e2d4ff', sky2: '#ffd4c6', a: '#c8b2ff', b: '#ffb59e', c: '#8aa8ff' },
    particles: ['✦', '✧', '♥'], dir: 'twinkle', count: 22, speed: 28,
    sfx: { root: 71, scale: 'dorian', prog: [0, 2, 4, 3], tempo: 0.8 }
  },
  healing: {
    label: 'mending, slowly',
    colors: { sky1: '#dcf8ee', sky2: '#cee9ff', a: '#a6f0d2', b: '#c9f0ff', c: '#7fc9e8' },
    particles: ['✿', '♡', '✧'], dir: 'down', count: 16, speed: 28,
    sfx: { root: 72, scale: 'sus', prog: [0, 3, 4, 2], tempo: 0.75 }
  },
  sunset: {
    label: 'golden-hour goodbyes',
    colors: { sky1: '#ffd8cb', sky2: '#e5c9ff', a: '#ffb8a0', b: '#ffa8c4', c: '#c9a2ff' },
    particles: ['♥', '✦', '♡'], dir: 'up', count: 16, speed: 28,
    sfx: { root: 68, scale: 'pent', prog: [0, 4, 2, 3], tempo: 0.8 }
  },
  playful: {
    label: 'silly and sweet',
    colors: { sky1: '#ffe6f4', sky2: '#e0f1ff', a: '#ffc9e6', b: '#fff0a8', c: '#b2e0ff' },
    particles: ['♥', '♡', '✦', '✿'], dir: 'up', count: 24, speed: 18,
    sfx: { root: 77, scale: 'pent', prog: [0, 2, 4, 1], tempo: 1.4 }
  },
  fresh: {
    label: 'something new',
    colors: { sky1: '#d9fbff', sky2: '#c9e7ff', a: '#9ee8ff', b: '#d8f5b8', c: '#6bb8ff' },
    particles: ['✦', '✧', '♡'], dir: 'up', count: 20, speed: 22,
    sfx: { root: 74, scale: 'lydian', prog: [0, 2, 4, 5], tempo: 1.1 }
  },
  love: {
    label: 'all the love',
    colors: { sky1: '#ffd6e7', sky2: '#bcdeff', a: '#ffa8cc', b: '#ff8fb1', c: '#6cbcff' },
    particles: ['♥', '♥', '♡', '✦'], dir: 'up', count: 30, speed: 26,
    sfx: { root: 72, scale: 'pent', prog: [0, 3, 4, 2, 5], tempo: 0.9, bright: 1.2 }
  }
};

/* ---- the 16 chapters ---- */
const CHAPTERS = [

  {
    title: "A Custom Story",
    mood: "dawn",
    dateLabel: "August 2024",
    lines: [
      "Everything started when Lino took the STEM examination at BNHS. Not expecting anything, he ended up placing top 1 in the examination.",
      "Then Lino posted a custom My Day on his story, just to express how he felt about the exam.",
      "Out of nowhere, someone he didn’t know replied to his story. He took a look at it and thought, “Yaga, taga Plato mana ni bay.”",
      "For context, Plato, the first section of STEM, had people coming from STE, both Zara and Cantoria. They had a reputation of being among the best students BNHS had ever produced, mostly because of their grades, research, and the contests they joined, which dominated the whole school.",
      "Lino took a glance and saw the Facebook name “Hilary Zaire D. Malbasias.” He already knew of people in STE, mostly through his fellow Grade 10 SPJ classmates, such as Dirk, Eljean, Ivan, and the like.",
      "The name “Hilary” didn’t ring a bell, so he started asking his friends if they knew a girl named Hilary from STE. All of them said no. She had replied to his story on August 8, 2024.",
      "After further conversation, Lino assumed that Hilary had started seeing him as a fellow friend. She sent him videos, talked about random stuff, and shared stories with him.",
      "That was absolutely okay with Lino, since he also wanted to diversify and get to know the different people in STEM.",
      "After even more conversations, they decided to meet in real life on August 12. Lino was kind of scared and started to wonder what she really looked like in person."
    ]
  },

  {
    title: "The Meetup",
    mood: "spark",
    dateLabel: "August 2024",
    lines: [
      "It was a plain day. The sun was mildly shining, but no rain was expected. Lino patiently waited for his Oral Communication class to end. The only thing bugging his mind was a certain Earth Science activity he planned to answer later that night.",
      "After class ended, Lino unexpectedly bumped into the girl from upside down: Hilary.",
      "Hilary was like “Hiiii” with a laughing smile. Lino was awkwardly shocked and confused, and said, “Hii, ikaw diay si Hilary?” Hilary laughed and said, “Oo.”",
      "At first, Lino was shocked. He had expected Hilary to be like those typical girls. He didn’t expect her to have such a style, a funky, edgy kind of look.",
      "After a seemingly awkward yet interesting first conversation, they eventually parted ways. Lino thought of it as a nice meetup, since he had made a new friend along his senior high school journey.",
      "For context, Lino had shifted from Archimedes to Charles, which made the transfer more awkward. He wasn’t familiar with any of the faces there, since all of them were former STE students, so he felt a little put off and dominated by the aura they gave off.",
      "But as the days went by, Lino began to get along with some of them. One of the boys there had very similar interests to Lino’s and was incredibly smart, though with some major controversial history. His name is Christian.",
      "Lino considered Christian one of the first friends he made in the class. Hilary was close with him too, which made talking to and getting to know Hilary easier through Christian.",
      "It was the fresh start of the first quarter, and Lino had so many things left to discover."
    ]
  },

  {
    title: "Getting to Know Each Other",
    mood: "night",
    dateLabel: "First quarter",
    lines: [
      "Every night, Lino made time to talk to Hilary. He considered it “getting to know a fellow schoolmate while also adjusting to being with former STE students.”",
      "Since it was just a fresh start, Lino was still dominated by the aura they gave off. The Charles people probably knew each other since day one, and they had shared history.",
      "Lino would ask Hilary about his classmates and let her tell him who they really were. “Justine is a quiet yet approachable boy, Jann is very lively yet serious about life, Christel is this and that,” and so on. He asked especially about those he would be in a group project with.",
      "Well, Lino didn’t always ask about his classmates. He’d also ask typical things like “What music do you listen to the most?” This was when he started taking a dive into the iceberg, so to speak.",
      "After that, Hilary gave him one of her Spotify playlists. Lino was intrigued that Hilary listened to this kind of music. Most of it he hadn’t seen before, like Deftones, Slipknot, The Marias, and more.",
      "Then Hilary sent him a link inviting him to be her Spotify Duo. Without a doubt, Lino accepted instantly.",
      "They began talking about interests and passions. Hilary shared one of her creative stories, an edited snapshot of her day that she said she made on a certain website. Lino thought, “Wow, this is actually so cool and well put.”",
      "Then he shared that he edits videos from time to time and loves doing it.",
      "After much talking, Hilary reached her curfew, 9:45 PM. It meant she couldn’t chat or be online anymore, since the Wi-Fi would be turned off. So they said their goodbyes.",
      "Lino then went on with his night and went to sleep."
    ]
  },

  {
    title: "Vulnerable",
    mood: "tender",
    dateLabel: "First quarter",
    lines: [
      "Hilary and I made it a routine to talk about random stuff every night. She would share her day, like “Ugh, samok kayo si AJ, mao na among leader sa ETech unya grabi ka specific sa mga angles and quality.”",
      "I actively listened to her rants and gave her casual pieces of advice. I shared some of mine too, like how our KomPan presentation went and other academic stuff. It was just casual chats between two friends.",
      "Along the way, she mentioned that she was friends with Ericka and Gwen. I was like, “Really??” Ericka was one of my former classmates and a friend of mine too, while Gwen was literally just my neighbor. I realized that it’s really a small world we live in.",
      "Then she shared some of her past traumas with me, and I began to take the conversation seriously. She shared serious things about her family, her titas, her papa, her cousin, past relationships, and even her past self.",
      "I empathized with her and just listened attentively. She was one of those people who just say “it happens” after going through some of the toughest things in life.",
      "This made me feel more caring, more serious, and more empathetic toward her. And that’s where our relationship began to develop."
    ]
  },

  {
    title: "Slowly but Surely",
    mood: "warm",
    dateLabel: "Two months in",
    lines: [
      "Two months into being friends, we started to feel more comfortable and approachable with each other. There were times we argued, but we always made amends the next day.",
      "I know that was when she started to like getting to know me more, which led her to know more about my flaws and weaknesses. But even so, we still made a great connection.",
      "One day, she invited me to a group study at Dunkin. She also invited July, Christian, and Jhudy. She said she needed help with PreCal and would kill me if I didn’t come, and being the typical boy I was, I came right away.",
      "I hadn’t had lunch yet, since I still didn’t have enough money to buy some, so I was kind of low on energy. But I still wanted to come by and help her.",
      "I arrived and saw the three of them, sat beside Hilary, chatted for a while, then began teaching her. I tried my best, but she had a hard time getting it. I pushed through and tried other techniques, and eventually she learned it.",
      "During those times I was sitting so physically close to her, which made me kilig for a short while. I guess that was when she lit the spark inside me, and I developed a crush on her.",
      "After teaching her, we went outside Dunkin and I offered to hatod her home. She said no, which was understandable, and that she could handle it on her own. I agreed and went on my way home.",
      "I had started to have a crush on her and took a liking to her. Being the clueless boy I was, I just went with the flow and continued the journey.",
      "After a week or so, I noticed our STEM GC was unusually active. I took a peek and saw that they were shipping Hilary with one of my friends from my SPJ days, Keith. Everyone jokingly shipped them and made a tag called “#HilaK.”",
      "It made me laugh for a while, but deep inside it sparked a sense of jealousy, which was so out of place since she and I weren’t together. Besides that, it made me feel out of energy.",
      "A day or so after, we had an activity at ETech held at the lab beside Ma’am Yen’s office. I was so luya, and it was explicitly shown on my face. Hilary saw me in the single-file line from Charles, and I guess she noticed my lack-of-energy expression.",
      "After that day, one of my classmates, Angle, asked me if I was okay for no reason. I was like, “Yeah, why?” and confused by the sudden, out-of-nowhere question. She said, “Ayawg saba ha, pero ana si Hilary kay luya daw ka tungod atong giship sila duha ni Keith.”",
      "In my mind I was like, “How did she even know?” But I replied, “Huy wala man, luya lang ko kay wala kayo koy tulog.” She nodded and we went our separate ways.",
      "I was kind of shocked after that, wondering how she knew I was luya and a little jealous. But I kept it in my mind and went on with my business."
    ]
  },

  {
    title: "Mwa",
    mood: "giddy",
    dateLabel: "2024 STEM Olympics",
    lines: [
      "By this time, the 2024 STEM Olympics had been held, and every STEM student was actively participating. Teams battled for the crown, while the only thing on my mind was finding where Hilary was and whether she was okay.",
      "I kept looking amid the crowd for her, and when I saw that she was okay, I felt glad and continued with the contest.",
      "During the contest, Hilary approached and asked to touch palms to “measure” them. I was like, “O-okay, suree…” Then I touched her palm with mine. I felt kilig again and was kind of shocked by the size difference between our palms.",
      "After a week or two, we talked as usual, though we faced arguments along the way, like “Unsa mani akong nadunggan nga naka crush daw ko nimo?” or “Dili ko ganahag ing-ana.” I didn’t know how to answer properly, since most of it wasn’t in my control. But it was eventually resolved.",
      "She later asked me questions like “Maunsa man ka if mawala nako sa imong life?”, “What if makakita kog uyab?”, and “Mawala rana lin, ayaw ka attach.”",
      "These were serious statements and questions I couldn’t answer casually, so I collected my thoughts and answered truthfully and respectfully. She understood my answers and we went on with our business.",
      "After a while, she started messaging me things like “I love you” or “mwa,” which she said were just jokes. I was so shocked and just replied “I love you too” and “mwamaaa” as a “joke” as well.",
      "This was when I had high hopes that our relationship would develop into a real one. I was bouncing and kind of happy. But I needed to consider a lot of things before stepping into such a responsibility, and ask myself if I was really prepared for it. It was a risk I was willing to take."
    ]
  },

  {
    title: "Downfall",
    mood: "storm",
    dateLabel: "Before Christmas break",
    lines: [
      "After chatting for a while, saying things like “I love you” and “mwa,” she told me on a random day that she had a crush… I began speculating who it was.",
      "I asked, “Taga Charles?” and she said no. I began pointing out names like Gab, Keith, Ivan, and so on, and she said no to all of them. I knew she was being honest, and that was when I started questioning things about myself.",
      "One day during class, I overheard one of the boys say that Hilary’s crush was from Archimedes. I began thinking about who it could really be.",
      "Later that night, I asked her about it. She didn’t reveal the name, but said things like taas siya, kabalo mog guitar, and very religiously devoted to his church. I was like, “Who is this guy?”",
      "She also said things like “Crush nako siya, pero if magkita mi irl, wala koy gakafeel.” That statement really rubbed a nerve in me. I ghosted her for the night and busied myself with other things to distract me.",
      "After a while, she shared posts on Facebook about him. One said “I love boys who love chess,” and another was a song by Earl Agustin called “Tibok,” with comments filled with talk about him. It put me off even more and made me question myself. I simply avoided talking to her in the following days.",
      "It felt like I was making a clown of myself. Before all this, I had made efforts like giving her Jollibee and those comfort cards. She even showed them to her mom and her friends, which made me feel more secure and, I guess, cherished in a way. But after all that, she decided to pull the trigger and shoot me in the head.",
      "It was two or three days without us messaging each other. I felt so miserable in the following days. I ranted to my friends about what happened, and they revealed who the boy really was. His name was Kelly.",
      "From the looks of it, I perfectly understood why she would develop a crush on him, since he was one of the directors of the film that placed first in our 21st Century subject.",
      "But what really bugged me was that she had messaged me that she loved me and sent kisses on chat, even while she had a crush on someone else.",
      "It felt like a knife was stabbed not behind my back, but right in front of my face. I questioned myself, “Was she just making a clown out of me?” Even with all of this, I knew I had no place to judge, since she and I had no proper label to begin with, which I eventually accepted.",
      "To completely end things and put peace on my end, I sent a final message in PDF form, since she loves PDFs so much. I poured all my heart and sweat into that message, and the only response I got was “Hilary reacted ‘heart’ to your message,” which just made me feel “ok.”",
      "A couple of days after that, I blocked her and tried to move on with my life. It was Christmas break, which I guess gave me plenty of time to do so.",
      "Over all of these things, I wondered: is this really it? Is this really how it ends?"
    ]
  },

  {
    title: "Resolve",
    mood: "hope",
    dateLabel: "Second quarterly exam",
    lines: [
      "After Christmas break came our second quarterly exam. I went to school early since the exams were scheduled at 6 AM. As I was sharpening my pencil and preparing myself for a GenMath exam, I noticed in my peripheral vision that she was standing outside our room door.",
      "I was shocked but kept my composure and just ignored her. I heard things like “Lino oh…” and noticed that Angle approached Hilary outside. After that, Hilary left and the exams started.",
      "When I was about to head home, she approached me out of nowhere and asked, “Huy, ngano imo man kong giblock?” I was put on the spot and explained myself awkwardly yet truthfully. After that, I went home and she said goodbye to me.",
      "On the way home on the rela, I unblocked her and told her I was sorry. She understood, and explained that she never really had a crush on him in the first place. To summarize, I guess the conflict was caused by a mere misunderstanding between both parties.",
      "After a while, we started talking again and picked up our pace, like everything was the same as before. She mentioned that she had a crush on Haven from Archimedes, but this time it never made me feel anything, nothing like with Kelly. I just said “okay” to myself, since I had no proper position in her life at that time.",
      "Everyone was busy during that time because it was research time. She was busy on her side too, especially with managing Ezra, who contributed very little to their sailing group.",
      "Even so, I tried my best to help her. I still remember she needed help with one of her statistics assignments, and I helped her without hesitation.",
      "Along the way, she asked me, “Lin, what if makakita gyud kog lain or makakita kag lain?” I responded, “If makakita kag lain, then okay ra and I’ll take my leave. And if ever makakita kog lain, I think that’s not a possibility yet, since mag focus sa ko sa akong self.”",
      "She understood my answer, and we just talked more and more about everything."
    ]
  },

  {
    title: "The SPC Season",
    mood: "bright",
    dateLabel: "March to NSPC",
    lines: [
      "It was March, which meant RSPC season, so we hadn’t interacted a lot since things were slowly becoming busy. But I still made time to talk to her.",
      "During the contest proper, she sent me a long, sweet message that helped calm me down. I really appreciated her for putting in the time and effort to craft such a message.",
      "After the contest, she said she had watched it live, and she congratulated me and us for a job well done. I was so thankful. I was really happy that she supported me on my journey.",
      "After going home, we met again and I gave her a small keepsake with her name on it that said “Feature Writer.” She said thank you and we went to our classes that day.",
      "When classes were vacant, we sometimes spent our time talking on the porch outside our room. Some of our classmates, even Ma’am Q herself, began speculating that we were a couple, lol. Besides all the kilig, I was happy because our relationship was slowly developing into something greater.",
      "When Grade 11 was over, she went home to Kadingilan and we began training for the NSPC. We kept talking like most of our days, and sometimes we called endlessly. There was a time we called from 12 AM until 5 AM, the first time I ever called someone for that long. We chikad about so many things, like Ate Charise baguhin, basta daghan.",
      "When NSPC season finally came, our relationship took a turn. During my stay in Vigan, we spent some time talking. She sometimes messaged me that she missed me, and I said I missed her too. That was when I considered our relationship “more than friends, but kind of less than lovers.”",
      "But during my stay there, she noticed that I started to change, and not in a good way. I became colder and my messages went bland. She ranted to Christian about it.",
      "After the contest ended and we went home, brigada season was blooming and Grade 12 was slowly approaching. We were still kind of off back then, and she asked to settle things together in real life. I agreed.",
      "We went to Jollibee and ate together. I told her my side, explained myself, and said I was sorry. She understood, but she didn’t fully forgive me yet.",
      "Before leaving, I gave her the gifts I bought during my stay in Vigan, mostly souvenirs and cute stuff. But the gift that struck her most was a Cinnamoroll plushie from Miniso. She never expected it. She felt so cherished that she posted it on her story and thanked me for it, which made me feel awwww and hehehe.",
      "That was when she let herself loose, and maybe considered giving me a chance."
    ]
  },

  {
    title: "Fresh Start of Grade 12",
    mood: "sunny",
    dateLabel: "Grade 12",
    lines: [
      "Before Grade 12, I was already an appointee of the school’s SSLG, and one of my main tasks was editing same-day edits for the brigada. I still had no proper equipment, so I borrowed my kuya’s laptop.",
      "I did my best to edit four brigada outputs, and safe to say, I was proud of them. Hilary even said she kind of liked them, which made me happy and made me reconsider developing my video editing skills.",
      "When Grade 12 started, I was introduced to a bunch of new people. I had met most of them before, but sharing a class with them made me feel intimidated. Even so, I knew that I had Hilary and she had me, which made the start of Grade 12 easier, knowing I had someone to approach and rant to when things got rough.",
      "After a week or two, we started arguing frequently. I remember one time she asked me to go to the Solace office and asked for Jabi. I complied and went to her, we made amends there, and we shared a hug.",
      "It was the first time she hugged me so tightly, and I felt that I should take both of us more seriously.",
      "Then an upcoming charity event called “Magbuligay Kuy” was slowly approaching, where we would give relief goods to flood victims in different barangays near MC through Valencia. One of our tasks together was to make a video: she filmed, and I edited.",
      "Editing became simpler since I finally had my own laptop, and I took a liking to it and grew from it.",
      "After making the video, we gained a lot of praise together and even saw our video played on the LED wall at the school’s main building, which made us feel inspired and motivated to create more.",
      "Every event after that, filming and editing was our main task together: Mr. and Ms. Nationalista, STEM Olympics, Mini Expo, and so many others. As our skills developed, our relationship slowly developed too."
    ]
  },

  {
    title: "Ups and Downs",
    mood: "dusk",
    dateLabel: "Grade 12",
    lines: [
      "After making such videos, our relationship slowly grew. I started making logo animations and earning money from them. She was inspired by the news, and we would eat out, from Jabi to katsu to Chowking and more.",
      "After a while, we slowly talked about spicy things. I was cautious at first, but it was consensual, so I went with the flow.",
      "Then Alxer asked Hilary to ask me to make a logo animation for their section, Maxwell. Being someone who puts a price on everything, I asked what the budget was. They said, “Libre ra uy, si Hilary biya,” and I was like, “No way.” Then they said, “Kiss daw, Lins, HAHAHAH,” and I was like, “Err, okay.”",
      "Honestly, I was fine receiving nothing, since I knew it was for Hilary.",
      "After I made the animation, I hatod her home, and out of the blue she kissed me. She really kissed me, for real, huhu…",
      "I was so shocked yet so happy. After she got home, she said, “I want a full on explanation on how it felt,” and I explained my side. It felt so sudden yet so slow. My world stopped for a second. It felt real, it felt different, it felt new.",
      "A week or two later, the two of us walked to the Capitol and settled things about making it official. Both of us knew that neither of us was ready, so we agreed on a plan: “If a week passes and neither of us faces any problems or conflict, then let’s make it official.” I agreed to the plan.",
      "During that week, no conflict arose and no problems came up, so we followed the plan and made our relationship official. We promised to take it slow, keep it lowkey, and see our relationship as something where we could grow together. I agreed to that.",
      "After making it official, I felt glad and secure that she was mine. We went on dates outside after school, I sent her LSMs every night before she slept, and we built a bond together.",
      "But as time passed, not everything was sunshine and rainbows. After a month, we faced a huge conflict. She was really disappointed and angry about it, and so was I.",
      "It led to the point where I planned to break up with her. I felt lost and out of energy, and I just wanted it to be over, which was very unhealthy. So I broke up with her, and she was left very, very devastated."
    ]
  },

  {
    title: "Resolution",
    mood: "healing",
    dateLabel: "Grade 12",
    lines: [
      "After things began to cool down, I chatted her.",
      "“Hey, are you okay?”",
      "She replied and we started talking things through. She said she was very disappointed with how it had led to this, and that she had shared it with her friends and everything. I was emotionally and socially lost at that point, and I explained my side to her.",
      "We both agreed to try again, but as friends this time, which I accepted. She would only come back if I proved myself again and made up for it, which I understood.",
      "After that, we minded our own studies and lives, but we still talked and helped each other as usual, for Physics, GenBio, and the like.",
      "After a week or two, Teachers’ Day was coming up, and as usual we were tasked to cover the event and edit it. She said my angles and shots were bad, which I denied, but deep down it actually did suck. I was tasked with editing the videos, and it turned out to be a huge success.",
      "Most people praised us for it. Slowly but surely, we were making a name for ourselves in our school.",
      "It was a chill ride after that. I was making money from my commissions, bought a phone with it, and just ate outside. I took her to a batchoy place, to Jollibee, and to unli wings. It was also when I finally got to talk to Ashe, which made me so happy.",
      "My mama also got to know her, and gave her chocolates together with her friends. Although we still argued a lot back then, we resolved things with respect.",
      "We went on a lot of dates, mostly after school. We would go to MC2 together, sometimes with Althea, Christel, and the others, or to Alberto’s to buy ice cream and munch on it at the Capitol. It was a blast spending time with her.",
      "We shared our aspirations and dreams for college. She mentioned she hadn’t fully decided on a course yet but was leaning toward nursing. Both of us planned to go to CMU together, and I was mostly leaning toward Civil Engineering.",
      "It was just us talking about anything. She said she dreamed of having her own DJI camera, and planned to keep developing her skills."
    ]
  },

  {
    title: "Before and After Graduation",
    mood: "sunset",
    dateLabel: "End of Grade 12",
    lines: [
      "After a few months of a shared bond and a built-in plan for our future together, everything started to fall apart when RSPC season arrived and our schedules conflicted.",
      "Hilary didn’t want me working with most of the people at the pub, since she hated most of them there and said they were just using me as stepping stones to get what they wanted. I was aware of this and very conflicted, but I was too scared to make a proper choice, so I just went with the flow.",
      "When RSPC season came, that was when the both of us hit a downfall. It was entirely my fault for not sending her updates or making time for her. I used my business as an excuse, which was very cowardly of me.",
      "After going home, she heard the news that we only placed 5th. She made the effort to come by our house and brought me a donut and a Chuckie.",
      "I was still off at that time, but I loved her so much for this. I felt so cared for and appreciated. It was one of the moments I realized I needed to step up and work harder to show her that I also love her back.",
      "During the final moments of Grade 12, it was mostly about settling final projects. One I really enjoyed was Ma’am Shenna’s final project (I forgot the subject name). We interviewed one of the owners of our favorite matcha bar in MC, “The Whisk Room,” and borrowed a camera from Angle. Overall, it was a really fun and new experience for both of us.",
      "After that, I edited the project. She liked most of it, but some of the footage seemed grainy or like it was lacking something. Overall, it was a huge success.",
      "After graduation day, I went to Hilary’s home and we chatted for a bit, then went to 7/11 together. I asked her when she was going back to Kadingilan, and she said in about a week, or a few days after the CMU results came out. We shared a hotdog, which Hilary loved, then I hatod her home.",
      "After two days or so, we patiently waited for the CMU exam results. We talked about what course to take, and she convinced me to take IT since it aligned with my passions, saying that Civil Engineering destroys lives, like Ate Jireh’s. I wasn’t convinced at first, since I was really leaning toward Civil Engineering, but I took her advice into account.",
      "We went to MC2 together, bought yogurt cream and salted caramel, and sat at our spot on the second floor. Out of nowhere, the CMU results were posted, and good news: both of us passed! We didn’t expect it, since it was a hard exam, and we were both really happy.",
      "We planned our future and where to stay. She said I should stay at College Park and not at Summit, so we could be close together and not be influenced by them. I took her suggestion into account too.",
      "Days passed, and Hilary officially went home to Kadingilan. The day before her departure, we sang “This Is Not Goodbye.” It was emotional, and I teared up when we shared one final hug outside her boarding house."
    ]
  },

  {
    title: "Meetups",
    mood: "playful",
    dateLabel: "The break",
    lines: [
      "During the break, I was occupied with my commissions, YouTube, and going to the gym as my routine, while Hilary was stuck at her house cooking, playing Roblox with me, and watching shows or so.",
      "We kept great contact throughout the break and played ML and other games together, which was a very fun experience.",
      "When our monthsary came, we met at Robinsons and spent time there. Our typical routine started at Daiso, then Watsons, then we explored different stores around Robinsons.",
      "One time, we watched a movie together called Ready or Not 2, and we loved it so much.",
      "It was nice catching up with her amid the break. She had her own things going on too, like her YFC work and other stuff. We continued developing and honing our skills during the break, which was very productive for both of us, and we were proud of it."
    ]
  },

  {
    title: "First Year of College",
    mood: "fresh",
    dateLabel: "College",
    lines: [
      "Before college, I officially moved into my boarding house. It was the first time I had ever lived and survived on my own. I was kind of scared at first, but eventually I got used to it.",
      "Hilary and I met up, and we were very happy to have the freedom and time to spend together, as classmates and as partners. On our first day at Musuan, we went to Lokal Kitchen, which was cute. We then met Prynze Lee, Jemima, and Zhoey, and some other people.",
      "On the first day of college, both of us were interviewed at CSCO for the creatives committee, and thankfully both of us got accepted!! It was a huge step for us, to finally share productive work and work together at last.",
      "We studied together, ranted about how our boarding houses had bad water and slow internet, ate together, and just were with each other.",
      "After I received my first-ever paycheck from YouTube, we instantly went to Robinsons to buy an iPad, which made her so happy. Then we went to Penshoppe and went shopping! It was a blast for us, together."
    ]
  },

  {
    title: "My Final Message",
    mood: "love",
    dateLabel: "16 months",
    lines: [
      "Hi, Hilary.",
      "I just wanted to say to you that I love you very much. We have been through a lot, like a lot, and despite everything, it’s still us, standing together here, sharing love and the passion to grow even more.",
      "I love you so much, babyyy, so, so much.",
      "Thank you for absolutely everything.",
      "I swear I’ll make our lives more beautiful and graceful, for a better future for us, babaa…",
      "Happy 16th!!!!"
    ]
  }
];
