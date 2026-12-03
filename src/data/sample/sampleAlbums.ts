import type { Album, AlbumKind, FuzzyDate, Photo } from '../../domain/types';
import { hashString, sampleThumbnail, type Motif } from './sampleThumbnail';

/**
 * Made-up albums for a fictional family (parents Dana and Chris, kids Emma,
 * Jack and Lily, dogs Biscuit and Pepper), 2008-2026. Everything here is
 * invented; thumbnails are generated locally from each photo id.
 */

type DateTuple = [number, number?, number?];

export interface SampleAlbumDef {
  n: number;
  kind?: AlbumKind;
  name: string;
  description: string;
  /** YYYY-MM-DD */
  uploaded: string;
  happened?: DateTuple;
  location?: string;
  count: number;
  motifs: Motif[];
  captions: string[];
  /** Tags the sample user has already applied (seeds the starting user state). */
  tags?: string[];
  suggest?: { tags?: string[]; happened?: DateTuple; location?: string };
  /** For "Photos of you": who posted each photo (cycled). */
  postedBy?: string[];
}

export const SAMPLE_ALBUM_DEFS: SampleAlbumDef[] = [
  // ---------------------------------------------------------------- 2008-2009
  {
    n: 1,
    name: 'Our Wedding',
    description: 'June 14, 2008. The best day. Thank you to everyone who danced with us until the lights came on.',
    uploaded: '2008-07-02',
    happened: [2008, 6, 14],
    location: 'Cedar Grove Barn, Wisconsin',
    count: 142,
    motifs: ['heart', 'music', 'cake', 'star'],
    captions: [
      'First look by the old oak tree',
      'Grandma Rose stealing the dance floor',
      'Cutting the cake (and getting frosting everywhere)',
      'The whole crew on the hay bales',
      'Sparkler send-off!',
      'Rings on the barn door',
      'Our first dance song: still makes us cry',
    ],
    tags: ['Wedding', 'Family'],
  },
  {
    n: 2,
    name: 'Honeymoon in Maui',
    description: 'Ten days of snorkeling, shave ice and the Road to Hana.',
    uploaded: '2008-09-10',
    happened: [2008, 6],
    location: 'Maui, Hawaii',
    count: 96,
    motifs: ['wave', 'sun', 'mountain'],
    captions: [
      'Sunrise at the top of the volcano. So cold!',
      'Sea turtle came right up to us',
      'Shave ice, rainbow flavor obviously',
      'Waterfall number 9 of about 40',
      'Last sunset on the beach',
    ],
    tags: ['Vacation'],
  },
  {
    n: 4,
    name: 'Christmas 2009',
    description: 'Our first Christmas hosting both families. Nobody got food poisoning!',
    uploaded: '2009-12-28',
    happened: [2009, 12, 25],
    count: 58,
    motifs: ['tree', 'gift', 'snow'],
    captions: [
      'A very crooked tree that we love anyway',
      'Ugly sweater lineup',
      'Dad and Uncle Ray arguing over the board game rules',
      'Snow on Christmas morning!',
      'Stockings on the radiator',
    ],
    tags: ['Christmas', 'Holidays', 'Family'],
  },
  // ---------------------------------------------------------------- 2010-2011
  {
    n: 5,
    name: 'Welcome, Emma!',
    description: 'Emma Grace arrived April 22, 2010. 7 lbs 3 oz of pure perfect.',
    uploaded: '2010-04-25',
    happened: [2010, 4, 22],
    count: 74,
    motifs: ['heart', 'star', 'person'],
    captions: [
      'Hello world',
      'Big yawn',
      'Grandpa meeting his first grandbaby',
      'Going home outfit',
      'Tiny toes',
      'Daddy duty, night one',
    ],
    tags: ['Kids', 'Family'],
  },
  {
    n: 6,
    name: 'Christmas 2010',
    description: "Emma's first Christmas. She mostly liked the wrapping paper.",
    uploaded: '2010-12-30',
    happened: [2010, 12, 25],
    count: 61,
    motifs: ['tree', 'gift', 'star'],
    captions: [
      'Baby in a stocking',
      'Wrapping paper > actual presents',
      'Santa photo: zero tears, a Christmas miracle',
      'Grandma Rose and Emma matching pajamas',
    ],
    tags: ['Christmas', 'Holidays', 'Kids'],
  },
  {
    n: 7,
    name: 'Misc 2011',
    description: 'Random pictures from the old camera card.',
    uploaded: '2011-11-03',
    count: 37,
    motifs: ['camera', 'sun', 'wave', 'person'],
    captions: [
      'Emma on the dock in her big floppy hat',
      'Campfire marshmallows',
      'Somebody found the sprinkler',
      '',
      'Fireworks over the lake',
      'Blurry but cute',
    ],
    suggest: { tags: ['Kids', 'Family', 'Vacation'], happened: [2011, 7], location: 'Lake Geneva, Wisconsin' },
  },
  {
    n: 8,
    name: 'Emma Turns 1',
    description: 'Smash cake! Smash everything!',
    uploaded: '2011-04-24',
    happened: [2011, 4, 23],
    count: 45,
    motifs: ['cake', 'star', 'heart'],
    captions: [
      'Smash cake in progress',
      'Blue frosting in her ears somehow',
      'Cousins in party hats',
      'Nap after the party',
    ],
    tags: ['Birthday', 'Kids'],
  },
  {
    n: 9,
    name: 'Lake House Summer 2011',
    description: "A week at Aunt Kate's lake house. Fishing, swimming and way too many s'mores.",
    uploaded: '2011-08-14',
    happened: [2011, 8],
    location: 'Lake Geneva, Wisconsin',
    count: 88,
    motifs: ['wave', 'sun', 'mountain'],
    captions: [
      'Chris caught a fish! (It was tiny)',
      "Emma's first time in the lake",
      'Sunset from the pier',
      'Paddle boat races',
      "S'mores station",
    ],
    tags: ['Vacation', 'Family'],
  },
  // ---------------------------------------------------------------- 2012-2013
  {
    n: 10,
    name: 'Welcome, Jack!',
    description: 'Jack Thomas joined the family August 9, 2012. Emma is a big sister!',
    uploaded: '2012-08-12',
    happened: [2012, 8, 9],
    count: 66,
    motifs: ['heart', 'person', 'star'],
    captions: [
      'Big sister meets baby brother',
      'Jack already has opinions',
      'Coming home',
      'Sibling snuggles',
    ],
    tags: ['Kids', 'Family'],
  },
  {
    n: 11,
    name: 'Christmas 2012',
    description: 'Two kids, one tree, a lot of new ornaments.',
    uploaded: '2012-12-29',
    happened: [2012, 12],
    count: 70,
    motifs: ['tree', 'gift', 'elf'],
    captions: [
      'Our Elf on the Shelf arrived! Emma named him Pip',
      'Pip the elf hiding in the flour jar',
      "Jack's first Christmas: mostly napping",
      'Christmas Eve candlelight service',
      'Cookies for Santa, carrots for the reindeer',
      'Emma opening the dollhouse',
    ],
    tags: ['Christmas', 'Holidays'],
  },
  {
    n: 12,
    name: 'Elf on the Shelf 2013',
    description: 'Pip returns! Every morning in December, a new hiding spot.',
    uploaded: '2013-12-26',
    happened: [2013, 12],
    count: 25,
    motifs: ['elf', 'tree', 'star'],
    captions: [
      'Pip zip-lining across the kitchen on a candy cane',
      'Pip made snow angels in the powdered sugar',
      'Caught reading bedtime stories to the stuffed animals',
      'Pip fishing in the sink',
      'Goodbye Pip, see you next year!',
    ],
    tags: ['Christmas', 'Kids'],
  },
  {
    n: 13,
    name: 'Disney World 2013',
    description: 'Emma met every princess. Jack met every nap.',
    uploaded: '2013-10-20',
    happened: [2013, 10],
    location: 'Orlando, Florida',
    count: 152,
    motifs: ['star', 'sun', 'music'],
    captions: [
      'In front of the castle!',
      'Emma and Cinderella. Speechless.',
      'Jack asleep in the stroller, again',
      'Fireworks at night',
      'Mouse ears for everybody',
    ],
    tags: ['Vacation', 'Kids'],
  },
  {
    n: 14,
    name: 'First Day of Preschool',
    description: 'Emma, age 3, ready with her lunchbox and zero nerves. Mom: all nerves.',
    uploaded: '2013-09-04',
    happened: [2013, 9, 3],
    count: 19,
    motifs: ['book', 'person'],
    captions: [
      'Backpack bigger than she is',
      'Waving goodbye without looking back',
      'Pickup time: "Can I go again tomorrow?"',
    ],
    tags: ['School', 'Kids'],
  },
  // ---------------------------------------------------------------- 2014-2015
  {
    n: 15,
    name: 'Elf on the Shelf 2014',
    description: 'Pip gets more mischievous every year.',
    uploaded: '2014-12-27',
    happened: [2014, 12],
    count: 24,
    motifs: ['elf', 'gift', 'snow'],
    captions: [
      'Pip toilet-papered the tree',
      'Marshmallow bubble bath',
      'Pip and the dinosaurs had a standoff',
      'Pip wrote the kids a note in sprinkles',
    ],
    tags: ['Christmas', 'Kids'],
  },
  {
    n: 17,
    name: 'Beach Week 2014',
    description: 'Outer Banks with the whole extended family.',
    uploaded: '2014-07-20',
    happened: [2014, 7],
    location: 'Outer Banks, North Carolina',
    count: 110,
    motifs: ['wave', 'sun', 'star'],
    captions: [
      'Sandcastle engineering team',
      'Cousins jumping waves',
      'Lighthouse climb: 257 steps!',
      'Crab hunting with flashlights',
      'Family photo in matching white shirts',
    ],
    tags: ['Vacation', 'Family'],
  },
  {
    n: 18,
    name: 'Biscuit Comes Home',
    description: 'We adopted a goofy golden retriever puppy from the shelter.',
    uploaded: '2015-05-03',
    happened: [2015, 5, 2],
    count: 52,
    motifs: ['paw', 'heart', 'house'],
    captions: [
      'Meet Biscuit!',
      'First night: nobody slept',
      'Biscuit vs. the vacuum',
      'Emma reading to Biscuit',
      'Already bigger than last week',
    ],
    tags: ['Pets', 'Family'],
  },
  {
    n: 19,
    name: 'Kindergarten Graduation',
    description: 'Caps, gowns and a song about the days of the week.',
    uploaded: '2015-06-12',
    happened: [2015, 6, 10],
    location: 'Maple Street Elementary',
    count: 33,
    motifs: ['book', 'star', 'music'],
    captions: [
      'Tiny cap and gown',
      'Singing the days-of-the-week song',
      'Diploma!',
      'Celebration ice cream',
    ],
    tags: ['School', 'Kids'],
  },
  {
    n: 20,
    name: 'Christmas 2015',
    description: 'Snowy Christmas at Grandma and Grandpa’s farmhouse.',
    uploaded: '2015-12-29',
    happened: [2015, 12, 25],
    location: 'Grandma’s farmhouse',
    count: 64,
    motifs: ['tree', 'snow', 'elf'],
    captions: [
      'Sledding hill behind the barn',
      'Pip the Elf on the Shelf rode along in the car!',
      'Biscuit’s first Christmas: he ate a bow',
      'Gingerbread house disaster',
      'Cousins in matching pajamas',
    ],
    suggest: { tags: ['Christmas', 'Holidays', 'Family'] },
  },
  // ---------------------------------------------------------------- 2016-2017
  {
    n: 21,
    name: 'Elf on the Shelf 2016',
    description: 'Pip brought a friend this year (her name is Twinkle).',
    uploaded: '2016-12-26',
    happened: [2016, 12],
    count: 27,
    motifs: ['elf', 'tree', 'gift'],
    captions: [
      'Pip and Twinkle having a tea party',
      'Mini snowball fight on the counter',
      'They raided the cereal cupboard',
      'Pip on the ceiling fan. How?!',
    ],
    tags: ['Christmas', 'Kids'],
  },
  {
    n: 22,
    name: 'Grand Canyon Road Trip',
    description: 'Two weeks, six states, one minivan.',
    uploaded: '2016-07-30',
    happened: [2016, 7],
    location: 'Grand Canyon, Arizona',
    count: 187,
    motifs: ['mountain', 'sun', 'plane'],
    captions: [
      'First view of the canyon. Nobody talked for a full minute.',
      'Route 66 diner milkshakes',
      'Jack’s junior ranger badge',
      'Sunset at Hopi Point',
      'Minivan snack inventory',
      'Mule ride, mule had opinions',
    ],
    tags: ['Vacation', 'Family'],
  },
  {
    n: 23,
    name: 'Fall Soccer 2016',
    description: "Emma's first season with the Lightning. Undefeated in snack quality.",
    uploaded: '2016-11-06',
    happened: [2016, 9],
    count: 48,
    motifs: ['ball', 'sun', 'star'],
    captions: [
      'Team photo',
      'Emma’s first goal!!',
      'Orange slices at halftime',
      'Muddy cleats',
    ],
    tags: ['Sports', 'Kids'],
  },
  {
    n: 24,
    name: 'Welcome, Lily!',
    description: 'Lily Mae arrived March 3, 2017. Now we’re outnumbered.',
    uploaded: '2017-03-06',
    happened: [2017, 3, 3],
    count: 81,
    motifs: ['heart', 'star', 'person'],
    captions: [
      'Three kids. Three!',
      'Emma insists on holding her',
      'Jack is unsure but supportive',
      'Biscuit guarding the bassinet',
    ],
    tags: ['Kids', 'Family'],
  },
  {
    n: 25,
    name: 'Halloween 2017',
    description: 'A unicorn, a dinosaur and a very small pumpkin.',
    uploaded: '2017-11-01',
    happened: [2017, 10, 31],
    count: 39,
    motifs: ['pumpkin', 'star', 'person'],
    captions: [
      'Pumpkin carving night',
      'Trick-or-treat crew',
      'Lily the pumpkin, asleep by 7',
      'Candy trade negotiations',
    ],
    suggest: { tags: ['Holidays', 'Kids'] },
  },
  {
    n: 26,
    name: 'Christmas 2017',
    description: 'Lily’s first Christmas, lots of snow, and the Elf on the Shelf hid in the tree all week.',
    uploaded: '2017-12-28',
    happened: [2017, 12, 25],
    count: 72,
    motifs: ['tree', 'gift', 'snow'],
    captions: [
      'Lily in a reindeer onesie',
      'Snow fort in the backyard',
      'Christmas morning chaos',
      'Grandpa reading the Christmas story',
    ],
    tags: ['Christmas', 'Holidays'],
  },
  // ---------------------------------------------------------------- 2018-2019
  {
    n: 27,
    name: 'Thanksgiving at Grandma’s',
    description: 'Twenty-two people, two turkeys, one very full table.',
    uploaded: '2018-11-25',
    happened: [2018, 11, 22],
    location: 'Grandma’s farmhouse',
    count: 44,
    motifs: ['house', 'heart', 'pumpkin'],
    captions: [
      'Kids’ table (the fun table)',
      'Grandpa carving',
      'Annual touch football game',
      'Pie lineup: 7 pies',
    ],
    tags: ['Holidays', 'Family'],
  },
  {
    n: 29,
    name: "Emma's 8th Birthday",
    description: 'Slumber party with a craft table and way too much glitter.',
    uploaded: '2018-04-23',
    happened: [2018, 4, 21],
    count: 50,
    motifs: ['cake', 'star', 'heart'],
    captions: [
      'Glitter everywhere. Everywhere.',
      'Rainbow layer cake',
      'Pillow fort city',
      'Pancake breakfast for eleven girls',
    ],
    tags: ['Birthday', 'Kids'],
  },
  {
    n: 30,
    name: 'Yellowstone 2019',
    description: 'Geysers, bison and a very patient minivan.',
    uploaded: '2019-07-28',
    happened: [2019, 7],
    count: 164,
    motifs: ['mountain', 'sun', 'wave'],
    captions: [
      'Old Faithful right on time',
      'Bison traffic jam',
      'Grand Prismatic Spring from the overlook',
      'Lily’s first hike (in the carrier)',
      'Campfire stories',
    ],
    tags: ['Vacation', 'Family'],
    suggest: { location: 'Yellowstone National Park, Wyoming' },
  },
  {
    n: 31,
    name: 'Science Fair 2019',
    description: 'Jack’s volcano and Emma’s plant experiment.',
    uploaded: '2019-03-15',
    happened: [2019, 3, 14],
    location: 'Maple Street Elementary',
    count: 21,
    motifs: ['book', 'star'],
    captions: [
      'The volcano erupted a bit early',
      'Emma’s bean plants: music vs. no music',
      'Blue ribbon!',
    ],
    tags: ['School', 'Kids'],
  },
  {
    n: 32,
    name: 'Elf on the Shelf 2019',
    description: 'Pip and Twinkle’s best year yet, according to Lily.',
    uploaded: '2019-12-27',
    happened: [2019, 12],
    count: 26,
    motifs: ['elf', 'snow', 'gift'],
    captions: [
      'Pip and Twinkle roasting mini marshmallows',
      'Elf-sized snowman on the windowsill',
      'They wrapped the TV remote',
      'Lily wrote Pip a thank-you note',
    ],
    suggest: { tags: ['Christmas', 'Kids'] },
  },
  // ---------------------------------------------------------------- 2020-2021
  {
    n: 33,
    name: 'Mexico Trip 2020',
    description: 'Our last big trip before the world shut down. Cenotes, tacos and turquoise water.',
    uploaded: '2020-02-24',
    happened: [2020, 2],
    count: 133,
    motifs: ['wave', 'sun', 'plane'],
    captions: [
      'Swimming in a cenote, the water was SO clear',
      'Taco night by the pool',
      'Mayan ruins with the kids',
      'Jack learning to snorkel',
      'Sunset dinner on the beach',
      'Lily’s sandcastle kingdom',
    ],
    suggest: { tags: ['Vacation', 'Family'], location: 'Playa del Carmen, Mexico' },
  },
  {
    n: 35,
    name: 'Christmas 2020',
    description: 'A quiet one at home, with video calls to everyone.',
    uploaded: '2020-12-27',
    happened: [2020, 12, 25],
    count: 47,
    motifs: ['tree', 'gift', 'elf'],
    captions: [
      'Video call with Grandma and Grandpa',
      'Pip the elf wore a tiny mask this year',
      'Matching pajamas, take 14',
      'Homemade cinnamon rolls',
    ],
    tags: ['Christmas', 'Holidays'],
  },
  {
    n: 36,
    name: "Jack's Little League",
    description: 'Go Cardinals! Jack played second base all season.',
    uploaded: '2021-07-11',
    happened: [2021, 6],
    count: 58,
    motifs: ['ball', 'sun', 'flag'],
    captions: [
      'Jack’s first hit',
      'Dugout high fives',
      'Team pizza party',
      'Rain delay dance-off',
    ],
    tags: ['Sports', 'Kids'],
  },
  {
    n: 37,
    name: 'Misc pics',
    description: 'Phone cleanup.',
    uploaded: '2021-09-30',
    count: 42,
    motifs: ['camera', 'paw', 'person'],
    captions: [
      'Biscuit in his Halloween costume',
      '',
      'Lily lost her first tooth',
      'Leaf pile jump',
      'Driveway chalk art',
    ],
    suggest: { tags: ['Pets', 'Kids'], happened: [2021, 10] },
  },
  // ---------------------------------------------------------------- 2022-2026
  {
    n: 39,
    name: 'Hawaii 2022',
    description: 'Back to Maui, this time with three kids.',
    uploaded: '2022-07-17',
    happened: [2022, 7],
    location: 'Maui, Hawaii',
    count: 175,
    motifs: ['wave', 'sun', 'mountain'],
    captions: [
      'Same beach as our honeymoon, 14 years later',
      'Emma surfing!',
      'Lily and the sea turtle',
      'Shave ice tradition continues',
    ],
    tags: ['Vacation', 'Family'],
  },
  {
    n: 40,
    name: 'Lily Turns 5',
    description: 'Mermaid party at the community pool.',
    uploaded: '2022-03-06',
    happened: [2022, 3, 5],
    count: 40,
    motifs: ['cake', 'wave', 'star'],
    captions: [
      'Mermaid tail cake',
      'Pool party chaos',
      'Lily’s wish (top secret)',
    ],
    tags: ['Birthday', 'Kids'],
  },
  {
    n: 41,
    name: 'Ski Trip 2023',
    description: 'Everyone on skis for the first time. Mostly upright.',
    uploaded: '2023-02-12',
    happened: [2023, 2],
    location: 'Breckenridge, Colorado',
    count: 92,
    motifs: ['snow', 'mountain', 'sun'],
    captions: [
      'Ski school graduates',
      'Hot cocoa break',
      'Chris vs. the bunny hill',
      'View from the gondola',
    ],
    tags: ['Vacation', 'Sports'],
  },
  {
    n: 42,
    name: 'Elf on the Shelf 2023',
    description: 'Pip’s farewell tour. Lily is the last believer and she’s holding strong.',
    uploaded: '2023-12-26',
    happened: [2023, 12],
    count: 22,
    motifs: ['elf', 'tree', 'star'],
    captions: [
      'Pip built a LEGO sleigh',
      'Pip and Pepper’s chew toy',
      'Hot cocoa bath for Pip',
      'Final note from Pip',
    ],
    tags: ['Christmas'],
  },
  {
    n: 43,
    name: 'Pepper the Puppy',
    description: 'Biscuit got a little sister: a very wiggly beagle mix.',
    uploaded: '2024-04-14',
    happened: [2024, 4],
    count: 64,
    motifs: ['paw', 'heart', 'house'],
    captions: [
      'Pepper meets Biscuit',
      'Already chewed a shoe',
      'Puppy class graduate',
      'Nap pile: two dogs, one Lily',
    ],
    tags: ['Pets'],
  },
  {
    n: 45,
    name: 'Christmas 2024',
    description: 'Whole family home for the holidays, and two dogs under the tree.',
    uploaded: '2024-12-28',
    happened: [2024, 12, 25],
    count: 59,
    motifs: ['tree', 'gift', 'paw'],
    captions: [
      'Dogs in matching sweaters',
      'Cookie decorating contest',
      'Board game marathon',
      'Christmas morning',
    ],
    tags: ['Christmas', 'Holidays', 'Family'],
  },
  {
    n: 46,
    name: 'Summer Stuff',
    description: '',
    uploaded: '2025-09-02',
    count: 34,
    motifs: ['sun', 'wave', 'ball'],
    captions: [
      'Pool day',
      'Jack’s summer league trophy',
      'Ice cream truck finally came down our street',
      'County fair Ferris wheel',
    ],
    suggest: { tags: ['Kids', 'Sports'], happened: [2025, 7], location: 'Springfield County Fair' },
  },
  {
    n: 47,
    name: "Emma's Sweet 16",
    description: 'Sixteen! Dinner, friends, and a surprise.',
    uploaded: '2026-04-26',
    happened: [2026, 4, 22],
    count: 55,
    motifs: ['cake', 'star', 'heart'],
    captions: [
      'Surprise!',
      'Sweet 16 cake with sparklers',
      'Emma and her friends',
      'Driving lesson #1 present',
    ],
    tags: ['Birthday', 'Family'],
  },
  {
    n: 48,
    name: 'Spring Break 2026',
    description: 'A week at the beach in Florida.',
    uploaded: '2026-03-29',
    happened: [2026, 3],
    count: 77,
    motifs: ['wave', 'sun', 'plane'],
    captions: [
      'First swim of the year',
      'Pelicans!',
      'Mini golf champions',
      'Sunset walk',
    ],
    suggest: { tags: ['Vacation'], location: 'Clearwater Beach, Florida' },
  },

  // ---------------------------------------------------------------- automatic
  {
    n: 90,
    kind: 'automatic',
    name: 'Timeline Photos',
    description: 'Photos you shared directly to your timeline.',
    uploaded: '2026-10-18',
    count: 312,
    motifs: ['camera', 'person', 'sun', 'heart'],
    captions: [
      'Throwback to our first apartment',
      'Lily’s school picture day',
      'Emma got her learner’s permit!',
      'Biscuit turned 11 today',
      'Fall colors on our street',
    ],
  },
  {
    n: 91,
    kind: 'automatic',
    name: 'Mobile Uploads',
    description: 'Photos uploaded from your phone.',
    uploaded: '2026-11-22',
    count: 1284,
    motifs: ['camera', 'paw', 'sun', 'house'],
    captions: [
      'Coffee and a quiet morning',
      'Pepper stole a sock again',
      'Soccer Saturday',
      'Lunch with Kate',
      'Look at this sunset',
      'Elf hat on the dog. He hated it.',
    ],
  },
  {
    n: 92,
    kind: 'automatic',
    name: 'Profile Pictures',
    description: 'Your profile pictures over the years.',
    uploaded: '2025-11-30',
    count: 37,
    motifs: ['person', 'heart'],
    captions: ['New year, new picture', 'Wedding day', 'Family selfie at the lake', 'With the kids'],
  },
  {
    n: 93,
    kind: 'automatic',
    name: 'Cover Photos',
    description: 'Your cover photos.',
    uploaded: '2024-07-04',
    count: 14,
    motifs: ['mountain', 'wave'],
    captions: ['Grand Canyon sunrise', 'Maui beach', 'Snowy backyard'],
  },

  // ---------------------------------------------------------------- tagged
  {
    n: 99,
    kind: 'tagged',
    name: 'Photos of you',
    description: 'Photos friends and family posted and tagged you in.',
    uploaded: '2026-11-15',
    count: 486,
    motifs: ['person', 'heart', 'star', 'music'],
    captions: [
      'Book club night!',
      'Reunion: class of 2002',
      'Girls’ weekend in Chicago',
      'Thanksgiving crew',
      'Kate and Dana, sisters forever',
      'Soccer moms of the year',
    ],
    postedBy: ['Sarah', 'Megan', 'Kate', 'Grandma Rose', 'Kate', 'Megan'],
  },
];

function toFuzzy(t: DateTuple | undefined): FuzzyDate | undefined {
  if (!t) return undefined;
  const [year, month, day] = t;
  return { year, ...(month ? { month } : {}), ...(day ? { day } : {}) };
}

function sampleSourceUrl(def: SampleAlbumDef): string {
  if (def.kind === 'tagged') return 'https://www.facebook.com/profile.php?sk=photos_of';
  return `https://www.facebook.com/media/set/?set=a.${100000000000 + def.n}`;
}

/** Sample albums list at least this many photos (extras are uncaptioned, as many real photos are). */
const MIN_SAMPLE_PHOTOS = 8;

function buildPhotos(def: SampleAlbumDef, albumId: string): Photo[] {
  const total = Math.min(def.count, Math.max(MIN_SAMPLE_PHOTOS, def.captions.length));
  const captions = Array.from({ length: total }, (_, i) => def.captions[i] ?? '');
  return captions.map((caption, i) => {
    const id = `${albumId}-p${i + 1}`;
    const h = hashString(id);
    const motif = def.motifs[i % def.motifs.length] ?? 'camera';
    const postedBy = def.postedBy?.[i % def.postedBy.length];
    return {
      id,
      albumId,
      caption,
      // Uncaptioned extras get fewer reactions, so captioned photos usually make the top five.
      likeCount: caption ? 4 + (h % 90) : h % 40,
      commentCount: caption ? (h >>> 8) % 24 : (h >>> 8) % 6,
      imageUrl: sampleThumbnail(id, motif),
      ...(postedBy ? { postedBy } : {}),
    };
  });
}

export function sampleAlbumId(def: SampleAlbumDef): string {
  return `sample-${def.n}`;
}

export function buildSampleAlbums(defs: SampleAlbumDef[] = SAMPLE_ALBUM_DEFS): Album[] {
  return defs.map((def) => {
    const id = sampleAlbumId(def);
    const happenedAt = toFuzzy(def.happened);
    const suggested = def.suggest;
    const suggestedHappened = toFuzzy(suggested?.happened);
    return {
      id,
      kind: def.kind ?? 'user',
      name: def.name,
      description: def.description,
      photoCount: def.count,
      uploadedAt: `${def.uploaded}T18:00:00Z`,
      ...(happenedAt ? { happenedAt } : {}),
      ...(def.location ? { location: def.location } : {}),
      sourceUrl: sampleSourceUrl(def),
      photos: buildPhotos(def, id),
      ...(suggested
        ? {
            suggestions: {
              ...(suggested.tags ? { tags: suggested.tags } : {}),
              ...(suggestedHappened ? { happenedAt: suggestedHappened } : {}),
              ...(suggested.location ? { location: suggested.location } : {}),
            },
          }
        : {}),
    };
  });
}
