# De avonturen van Arwen & River

**A handoff for the next game designer, illustrator, developer or coding LLM**

Project • `bobbies_games` · Family comic project • `strip` · Snapshot • 23 December 2026

Player-facing language • Dutch (Netherlands) · Engineering notes • English

## Start here

The children should recognize themselves and Bobbie before they read a word. Think of one beautiful double-page spread in a picture book that starts playing when someone touches it. Put one obvious thing within reach. Let the first touch produce a little piece of magic. Give the player time to notice who they helped.

This is a collection of small browser games made for the creator’s niece Arwen, her younger brother River and the family’s miniature dachshund Bobbie. The title on the cover stays **De avonturen van Arwen & River**. Bobbie is a full playable hero. All three are the emotional center of the series. A child should be able to pick Bobbie for the unicorn adventure, Arwen for the insect game or River for the race.

**If you have only one minute**, read sections 1, 2 and 3. **If you will change code**, also read sections 6 through 11 before adding a menu tile. **If you have no repository**, the story, art, play and language notes still stand on their own. Request the current game files and approved artwork before claiming an integrated implementation.

### A prompt to give the next LLM

> Read this guide and inspect the current working tree, including untracked files. Follow the newest user request first. Build the requested game as an original playable part of De avonturen van Arwen & River. Keep all player-facing copy in simple Dutch. Preserve Arwen’s pink, confident, unicorn-loving personality, River’s blue dinosaur jacket and delight in small creatures, and Bobbie’s long black-and-tan body, gold tag and playful nose-first reactions. Give each a pose and response suited to this activity. Show the goal through motion. Make the first success easy, the controls forgiving, and failure gentle. Reuse the local art, Canvas 2D helpers, glossy controls, music, sound effects and save conventions. Check the game menu, character selection, tutorial, play, pause, replay, scores where relevant, and sticker album. Test desktop, portrait and landscape with touch and keyboard. Preserve existing drawings, scores and unrelated edits. Report what actually changed and what you tested. Treat optional examples in this document as ideas awaiting a request.

### Where to look

| Section | Use it for |
| --- | --- |
| [1. The people and the world](#1-the-people-and-the-world) | Character identity, personalities, preferences and comic continuity |
| [2. How a game should feel](#2-how-a-game-should-feel) | First interaction, age-sensitive tuning, cooperation and Dutch copy |
| [3. The visual language](#3-the-visual-language) | Shapes, color values, typography, scene layers, animation and sound direction |
| [4. The six playable experiences](#4-the-six-playable-experiences) | Exact current behavior, tuning, past feedback and superseded requests |
| [5. Story material for future games](#5-story-material-for-future-games) | Original pitches and an example playthrough |
| [6. The codebase](#6-the-codebase) | File map, loading, screens, loop, input, coordinates and rendering contracts |
| [7. The art inventory](#7-the-art-inventory) | Every current WebP file, sprite rectangle, pose and drawing helper |
| [8. Sound, scores and persistence](#8-sound-scores-and-persistence) | Audio cues, local data formats, backward compatibility and mobile behavior |
| [9. Stickers as a shared feature](#9-stickers-as-a-shared-feature) | Complete sticker key list and how to extend it safely |
| [10. Adding a game](#10-adding-a-game-without-breaking-the-collection) | Integration checklist, index collisions, menu growth, creative tools and co-op |
| [11. Working example](#11-working-example-of-the-arcade-contract) | Small reusable JavaScript example of the arcade contract |
| [12. Verification and handoff](#12-verification-and-handoff) | Test cases, browser checks, commands and an update template |

### How much authority does each note have?

- **Project direction** comes from the creator’s requests and the established family characters. Preserve it unless the creator changes it.
- **Snapshot** describes what the local working files do on the date above. Recheck the live files if the project has moved on. A numeric constant explains today’s behavior. It need not become a universal rule.
- **Suggestions and pitches** are design starting points. They do not establish new facts about the children, new requirements or permission to publish.
- The family project also contains comics. Their story beats and character designs transfer beautifully. Panel numbering, balloon limits and printed-page layout belong to the comics.
- The repository’s current files take precedence over older archives, patches and screenshots when determining what runs. At inspection the working tree already contained the sticker update. It included modified and untracked files beyond the last local commit, `c83b71f`. A clean checkout of that commit alone would omit several games and shared assets. Do not reset the working tree or reapply an earlier patch to recover context.

## 1. The people and the world

### Arwen • hero 0

**Project direction.** Arwen is the older sister, portrayed at about five in the original brief. She is a little taller than River. She is clever, brave, imaginative, often the first to make a plan, and especially fond of unicorns. Pink is her visual signature. She sees a way forward when someone needs help.

**Look.** Long flowing golden-blonde hair, a small pink hair clip, bright expressive eyes, pink or raspberry raincoat with lighter trim, pink leggings and pale trainers. Keep the big open smile, rosy cheeks, soft rounded features and child proportions in the supplied portraits. Her coat hem and hair follow her momentum. In a vehicle, use pink accents and the matching role portrait. In Ballonpret she holds the pink cat-unicorn balloon.

**Make her recognizable through motion.** Let her lean into a decision, point to a glint, reach high on tiptoes, glide into a jump or trace a short arc with one raised hand. Her existing cheer is one arm stretched high. A satisfying result could open into a rainbow, light Sterre’s horn or turn the path ahead into flowers. Give her real decisions and moments of discovery.

**Voice examples.** “Ik heb een idee!” · “Volg de glitters!” · “Kijk, daar is Sterre!” · “We helpen je!”

### River • hero 1

**Project direction.** River is the younger brother, portrayed at about three in the original brief. He is curious and loves animals, especially little creatures and insects. He notices things that other people walk past. Give him short, enthusiastic and sometimes funny observations. Let his discoveries solve real problems.

**Look.** Slightly shorter, with a rounder toddler silhouette, chestnut-brown bowl-cut hair, dark brown eyes in the character brief, bright blue hooded raincoat with small dark dinosaur silhouettes, blue jeans and dark blue trainers with light soles. Keep his hair brown and the dinosaur print recognizable. In Ballonpret he holds the blue balloon. His vehicle trim is blue.

**Make him recognizable through motion.** He can crouch to eye level with a beetle, point with both feet planted, tuck his knees in the air or fling both arms up when a tiny friend answers. Let the animal respond. A snail peeks out, a rabbit’s ears spring up, or a beetle copies his little hop. A creature that pauses for him is often more rewarding than a large number on a scoreboard.

**Voice examples.** “Een kever!” · “Hij kriebelt!” · “Kijk, die slaapt!” · “Nog eentje!” · “Hihi, Bobbie!”

### Bobbie • hero 2

**Project direction.** Bobbie is the family’s miniature dachshund, a playful, expressive, cookie-loving companion and occasional accidental hero. Keep the spelling **Bobbie**. Bobbie can lead any game.

**Look.** Black-and-tan long-haired miniature dachshund with a long low body, short legs, tan muzzle, eyebrows and paws, floppy feathered ears, expressive tail, dark reddish collar and a round gold name tag reading “Bobbie” when large enough to see. Preserve the long silhouette. Bobbie’s color accents are warm orange and gold. In Ballonpret the blue balloon string goes in the mouth.

**Make Bobbie recognizable through motion.** Nose first, body follows, ears trail, paws scurry, tail gives away the discovery. Try a play bow before a leap, a low sniff while searching, a quick rear-up when cheering, or a confused head tilt followed by a bark. Attach props to muzzle, collar, paws or a small harness. A cockpit can have a lower seat opening and room for ears. Keep the tag visible whenever framing allows.

**Voice and jokes.** “Woef!” · “Snuf, snuf…” · a tail that suddenly turns pink · a cookie crumb giving away the hiding spot · a snail riding on Bobbie’s nose. Make Bobbie the reason the friends succeed at least as often as the source of mischief.

### What the preferences mean for design

| Interest or personality | A satisfying action | A visible response | A trap to avoid |
| --- | --- | --- | --- |
| Arwen’s imagination and love of unicorns | Choose a path, restore a color, wave a wand, solve a simple visual clue | Sterre’s horn lights up and a new piece of rainbow appears | Reducing her role to wearing pink |
| River’s love of animals and insects | Find, match, feed, guide or gently observe a creature | It waves, stretches, wakes, chirps or brings a friend | Tiny targets, reading animal names, frantic chasing |
| Bobbie’s curiosity and cookie obsession | Sniff a trail, carry a ribbon, fetch, dig, nudge a gate | Ears bounce, nose twitches, tail wags, a funny reveal follows | Giving the dog a human body or making the dog a passive accessory |
| Playing together | Work on the same garden, rescue count or collection | Both friends celebrate the last discovery | Counting only the fastest player’s contribution |
| Creative play | Stamp, rearrange, paint, choose the order or decorate a scene | The creation remains visible and can be revisited | A timer, mandatory score or irreversible mistake |

Those are routes into an activity. Keep the basic controls and chance of succeeding comparable for all three heroes. A child should never need to switch away from a favorite to finish a level. The user asked for distinct stances and animations appropriate to each game. A palette swap alone will miss that request.

### Shared story continuity

The sunny back garden is home base. A little glow under a leaf, an open gate or a trail of cookie crumbs can lead to the clouds, the Moon, a magical wood or a distant planet. Friends can return across games. Familiarity is part of the surprise.

- **Sterre** is the established unicorn in the comic. White coat, golden horn and hooves, soft multicolored mane and tail. The game calls the asset `unicorn`. The comic name can appear in new dialogue. The current menu title is **Red de eenhoorn**.
- **De eenhoorn in de achtertuin.** Bobbie finds a pink glow. Sterre’s horn has lost its magic. A trail leads to glitter-loving beetles who needed a little light. The friends give them sparkling dew and restore the magic. Sterre creates a rainbow. Bobbie goes through the pink magic and comes out with a pink tail. This is a useful story pattern for kind problem solving.
- **De Grote Slakkenrace.** The snails are Sloom, Snoep and Suus. One sleeps, one eats and one goes backwards. A fourth, Ziggy, gets a ride on Bobbie. Lettuce on the podium and a snail on the nose make the ending. A slow race can genuinely be the joke.
- **Bobbie en het Koekjesmysterie.** An empty tin, a detective hat, a crumb trail and a squirrel, rabbit and pigeon with their own snacks lead toward Bobbie’s basket. Use visual clues. Keep any new ending clearly a new interpretation.
- Other established story titles include **Het geheim van de kleine deur**, **Het draakje dat niet kon brullen**, **River en het insectenhotel**, **De verdwenen regenboog**, **De Kikkerkoning en zijn Kwijte Kroon**, **Het wolkje dat niet kon regenen** and **Het grote magische dierenfeest**. These are story seeds. Check the creator’s latest scripts for exact titles or dialogue before adapting a specific page.
- Familiar animals include a rabbit and a red squirrel. The illustrations also allow playful machines, a biplane, a helicopter, rockets and a friendly visitor in a flying saucer. A particular interest in those machines has not been assigned to either child.
- Avoid putting personal photos, private family details, analytics or real names entered on score screens into new repositories, prompts or online services. The illustrated cast and the already established first names provide the context a game needs.

## 2. How a game should feel

### Design for a player who cannot read yet

As a starting point, describe the game out loud in one short Dutch sentence. “Breng de slak naar de sla.” If that sentence needs a list of rules, simplify the first round. Richness can come from the creatures, places, jokes and reactions the child discovers.

**A suggested first half-minute**

| Moment | What the player sees | What the game does |
| --- | --- | --- |
| Before input | The selected hero looks at one nearby goal. The goal pulses or waves. | Show the real movement in the guide. Make its first still frame readable. |
| First action | A tiny step, paw tap or reach happens immediately. | Acknowledge the press with motion and a short pitched sound. Accept an imprecise tap. |
| First success | One unmistakable change, such as a flower opening or a rabbit hopping aboard. | Give a sparkle, a little musical response, and a moment to see the result. |
| Second action | A familiar goal appears slightly farther away. | Repeat the same rule with one small variation. |
| First mistake | The target rests, floats back or reappears. | Preserve progress. Give a gentle visual hint and space to recover. |
| First delight | Bobbie’s nose gets glittery or River notices a second creature. | Reward curiosity, including actions unrelated to score. |

These timings are suggestions. Introduce the first interaction right away, aim for a visible success in the first few seconds and leave time for a child to point something out to an adult.

### Difficulty choices that fit this family

1. **Start generous.** The creator explicitly slowed Bellenpret and later asked for fewer rocks in Ruimteredding. Vary *what* the player encounters before increasing *how many* or *how fast*. A single memorable moving obstacle can carry a whole lesson.
2. **Ask for one intentional action at a time.** Automatic jumping, automatic acceleration, a guided trajectory or pieces that snap into place leave attention free for the interesting choice. A left/right pair plus one large action button is familiar. Free touch, tap-to-place and drag are natural for making things.
3. **Support small hands.** A useful starting target is around 48–64 CSS pixels when space permits, with gaps between unrelated actions. Keep interactive art and invisible hit areas closely aligned. Give collectibles a generous reach and dangers a slightly smaller contact area. Try tapping the edge, hovering a finger over the target and holding a button too long.
4. **Treat delayed reactions kindly.** Leave a clear route to the next safe object. Reserve neighboring lanes during spawns, buffer a jump slightly before landing, accept it a moment after an edge, or let a missed target come around again. Introduce movement slowly enough for a child to change their mind.
5. **Make the next safe move visible.** A row of stars can draw an arc. A glint can travel from a bug to a matching flower. A companion can glance toward the goal. A simple demonstration beats a paragraph of instructions.
6. **Let both ages enjoy the same round.** The youngest player can finish by following an obvious path. Add optional stars, alternate routes, gentle time challenges or hidden jokes for an older or more practiced player. Avoid locking the next scene behind perfect performance.
7. **Protect progress.** Existing games use five hearts where lives make sense, nearby checkpoints and recovery time. Other games have no hearts at all. Prefer slowing, bouncing, briefly drifting back, or a second try. A missed collectible need not be a loss.
8. **Separate challenge from punishment.** Use kind result text and a quick replay. Avoid frightening effects, a loud buzzer, shaming, paywalls, login prompts and waiting for a countdown to end after every mistake.
9. **Make local cooperation genuinely shared.** For a two-player activity, accept simultaneous inputs, distinguish the players with shapes, numerals and colors, let either player get the final item, and celebrate together. Test two fingers on the same display. Preserve solo play.
10. **Keep open-ended play open.** Give a creative activity a blank starting space, a way to undo, and a clear way home. The player chooses when the creation is finished.

### Language and presentation

Use warm, everyday Dutch from the Netherlands. Talk directly to the player. Keep nouns concrete, verbs active, and lines short enough to say in one breath. Adults can read the guide aloud. The action should make sense with the sound off and the text ignored.

| Situation | Example Dutch wording | Visual support |
| --- | --- | --- |
| Choose a hero | “Wie speelt er mee?” | Three large portraits showing the activity |
| Show the goal | “Help de slak naar de sla!” | Snail with a spiral shell, leafy finish and dotted trail |
| Show a tap | “Tik op de bloem.” | A softly expanding ring at the flower |
| Show a drag | “Sleep het blaadje naar de slak.” | The leaf drifts partway along the intended route |
| Show a hold | “Houd de ster vast.” | The control fills as the star lights up |
| Keyboard alternative | “Stuur met de pijltjes. Druk op de spatiebalk.” | Matching arrows or an action icon |
| A small success | “Gevonden!” · “Daar is hij!” | The creature looks at the player and waves |
| A gentle retry | “Probeer het nog eens!” | The next target slows and glows |
| Finish | “Alle vriendjes zijn thuis!” | Everyone gathers around the chosen hero |
| Next choice | “Nog eens” · “Ander vriendje” · “Spelletjes” | Replay, character and home symbols |

The existing guide has three short fields. Write the goal, the input for this device and one helpful hint. Use `navigator.maxTouchPoints > 0` for the text choice, while keeping keyboard and pointer input working together. Avoid controls that depend on reading a color word. Pair a green pad with chevrons, a jump with an upward arrow, and a shield with a shield shape.

The earlier request to remove in-play text and a progress bar belongs specifically to Ballonpret. Other games already show compact status labels. Keep explanations on the guide, use icons first, and let the play area breathe. Use `nl-NL` number formatting and a comma for fractional seconds.

## 3. The visual language

### What the screen should look like

A cheerful European children’s comic with a painted storybook finish. Clear contours, rounded cheeks, lively eyes, expressive hands and paws, soft shaded volume, rich highlights, warm sunlight and jewel-like color. The creator’s original comic reference was the lively tradition of Suske en Wiske. The cast, settings, compositions and adventures here have their own identity.

The current cover offers a useful model. A sunny garden and a luminous blue sky leave quiet space on the left for an illustrated logo and gold Spelen button. Arwen, River and Bobbie run toward the viewer on the right, with flowers, butterflies, a small rainbow and golden sparkles. On narrow phones the title rises above the group. Preserve that sense of movement, light, depth and joy.

**Build a playable scene in layers.**

1. Start with a clear sky, painted garden or blue-violet Milky Way. Put the richest texture at the edges. Leave some room for the hearts, pause button, score and the child’s thumb.
2. Add distant trees, cloud puffs, a rainbow, a windmill, a little gate or a friendly planet. Distant forms move more slowly and use lighter contrast.
3. Make the traversable surface unmistakable. Use a grass-and-flower lip, white cloud edge, strongly outlined track or catch area. A platform’s visual top should agree with the landing test.
4. Keep nearby rewards bright and distinct. A gold star has a soft halo and white shine. An animal has a clear silhouette. A hazard should move differently from a decoration. Never make an attractive new friend look like a trap.
5. Anchor characters at the feet or wheels. Add a soft oval shadow near the contact point. Let props overlap hands or paws naturally. Save the highest contrast for the face and the object that needs attention.
6. Put short-lived sparkles, little trails and reactions at the point of contact. The world change should remain readable after particles fade. Avoid dense effects covering the next target.
7. Keep interface elements in the shared HTML layer where possible. Buttons look like glossy sweets with a white rim, rounded edges, inset highlight, darker lower edge and a small cast shadow.

### Color reference from the running project

| Use | Colors | How to apply |
| --- | --- | --- |
| Sky and page | `#5ab7fe`, `#4fbaff`, `#46b8ff` → `#98e4ff` → `#fff8c6` | Bright sky-blue base, pale warm horizon |
| Body text and title | `#13467c`, `#0752af` | Deep friendly blue, exceptionally heavy titles |
| Title rim and low highlight | `#fffdf2`, `#ffbb38` | White outline behind the fill and a gold edge below |
| Paper | `#ffffff` → `#fff9e3`, `#ffba26`, `#da810a` | Warm paper, gold border, white outer rim, orange depth |
| Main action | `#ffe44e` → `#ffc70e` → `#ffab00` → `#ff9302` | The most important button, usually Spelen or Start! |
| Navigation | `#4ee3ff` → `#149bfa` → `#0765db`, `#063e90` | Round blue buttons, white pictograms, deep lower edge |
| Special action | `#ff89bc` → `#f12070`, `#65588b` | Pink when available, muted purple while recharging |
| Hero accents in ID order | `#ff3883` · `#1889fa` · `#ff8316` | Arwen, River, Bobbie. Use for suits, vehicle trim or trails. |
| Shared seven-color sequence | `#ff527e` `#ff9629` `#ffde3d` `#4ddd83` `#46cbff` `#7568ff` `#eb6ff3` | `hues` in arcade.js, fireworks, highlights and glitter paint |
| Painted rainbow | `#ff5679` `#ff9d37` `#ffe355` `#74e779` `#42ceff` `#7875fd` `#db7df5` | Rounded arc strokes and a subtle creamy glow |
| Illustrated prop outlines | `#263260`, `#262353`, `#502352` | Deep indigo and plum preserve color in small shapes |

Game captions have their own identities. Ballonpret uses gold, Bellenpret blue, Red de eenhoorn purple, Ruimteredding deep violet, Sterrensprint teal, and Stickers plakken pink. Give a new tile a color with enough contrast for a white caption. Its picture should still identify the game in grayscale.

### Layout and type

- The CSS stack starts with `"Comic Sans MS", "Chalkboard SE", "Trebuchet MS", system-ui, sans-serif`. Canvas labels use a related bold stack. Headings use weight 900, tight letter spacing and a white stroke with `paint-order: stroke fill`. Keep text as text. The existing hand-painted logo is a special asset.
- A game tile is a rounded framed illustration with an attached saturated caption strip and play triangle. Compose one miniature scene with one big subject. The canvas is 500 × 452. The menu displays a cropped aspect ratio of 500 / 405. Keep faces, eyes, ears and key objects away from the top and bottom edges.
- Hero canvases are 480 × 604, the guide demo is 400 × 540 and the end prize is 380 × 300. Show the selected character in the guide and the result. The preview should demonstrate the actual rule, including where the child should move.
- Use the existing `.main`, `.secondary`, `.round`, `.paper`, `.caption`, `.game` and `.hero` classes. Preserve native buttons, accessible labels, explicit pressed and disabled states, large hit targets, visible keyboard focus and tactile press depth. Keep icon artwork consistent with the inline SVG symbols.
- Keep the interface bright in a system dark theme. Retain the light color-scheme declarations, explicit button colors, `appearance: none`, `-webkit-appearance: none`, `-webkit-text-fill-color: currentColor` and text-size adjustment rules. The creator specifically requested menu color parity on iOS Safari, Android Chrome and desktop.
- The app fills the viewport with a `100vh` fallback and `100dvh`. Respect `viewport-fit=cover` and `env(safe-area-inset-…)`. Small landscape phones, square tablets, browser toolbars and the on-screen keyboard need individual checks. Preserve reduced-motion handling. Make the guide’s frame at time zero informative even when animation is disabled.

### Motion direction

Use authored poses for changes of action, then small physically motivated offsets for breathing, bobbing, leaning, recoil and follow-through. A planted foot, wheel or hand should stay attached to what supports it. A new prop needs a believable attachment point. When a character turns, check whether a symbol, text or balloon also needs to stay readable.

| Beat | Arwen | River | Bobbie |
| --- | --- | --- | --- |
| Waiting | Weight on one leg, hands at waist, hair settles | Curious forward lean, little bounce | Sits low, nose up, ears relax |
| Moving | Long purposeful stride, coat trails | Short springy steps, knees high | Quick low gallop, ears and tail lag |
| Interacting | One hand reaches or draws a curve | Two hands reach or point at a small detail | Sniff, nudge, paw or mouth grip |
| Missing | Looks toward the next chance | Curious head turn | Tilts head, ears flop |
| Winning | One arm raised, little glide | Both arms up, delighted hop | Bounces on hind legs, gold tag catches the light |
| In a vehicle | Looks ahead and leans into the turn | Small excited nod and steering reaction | Shorter seated pose, ear bounce and wheel movement |

This table mixes existing poses with directions for future animation. Check the actual sheets before assuming a missing gesture exists. The current `actor` function varies idle rhythm, stride, jump tilt, casting and cheer by hero. Use a new authored frame for a materially different pose, such as kneeling or holding a net sideways. Avoid stretching a standing drawing into that pose.

### Reusable briefs for new original art

**Character sheet brief**

> Match the supplied Arwen, River and Bobbie game sheets. Draw the same faces, hair, coats, shoes, patterns, proportions, collar and tag. Arwen is slightly taller in pink, River is a smaller boy in a blue dinosaur-print raincoat, Bobbie is a low black-and-tan long-haired miniature dachshund. For [activity], make separate full-body poses for anticipation, action, recovery and delight. Give each hero a different natural gesture. Keep the same viewing angle and light from the upper left. Keep feet on a consistent baseline. Leave clear transparent gutters between cells and enough space for all hair, fingers, paws, ears, props and tails. No captions, grid lines, watermarks or ground baked into the sprites.

**Background brief**

> Create a wide, sunny, softly painted European children’s comic scene for [place]. Match the approved garden’s warm colors, flower detail and depth. Frame the scene with [two familiar details]. Keep the middle uncluttered for [play action], a readable horizontal surface near the lower part and open sky for the controls. Compose a strong central portrait crop as well as a landscape view. Separate collectible objects and characters into other assets. No writing or UI.

**Object sheet brief**

> Create [objects] as individual rounded, dimensional comic illustrations with expressive silhouettes, warm shading, colored outlines and tiny reflected highlights. Match the game’s rabbit, squirrel and smiling star. Light from upper left. Readable at small sticker size. Clean transparent background, generous gaps, one whole object per cell. Keep glows, motion streaks and shadows separate so the same art works in play, the guide, a menu card and a sticker.

Use the actual supplied illustrations with these briefs. Text alone cannot reproduce a family likeness reliably. Inspect transparency on light and dark backgrounds, edge contamination from neighboring cells, face consistency and the smallest phone preview. For new work, use original designs and assets the creator has provided or cleared. A familiar game reference can describe a mechanic without borrowing a logo, character, level or soundtrack.

## 4. The six playable experiences

This is the working-tree snapshot. The menu has **five scored games and one creative studio**. The first five have numeric game IDs. The sixth opens a separate screen. Keep the distinction when adding a game.

| Menu title | Entry | File and object | What the player does |
| --- | --- | --- | --- |
| Ballonpret | `data-game="0"` | `game.js`, adapter in `main.js` | Steer an endlessly bouncing character from the garden into space |
| Bellenpret | `data-game="1"` | `bubbles.js`, `Bubbles` | Pop bouncing bubbles, alone or with a second player |
| Red de eenhoorn | `data-game="2"` | `rescue.js`, `Rescue` | Cross six platform courses to free the unicorn |
| Ruimteredding | `data-game="3"` | `space.js`, `Space` | Fly the rocket through obstacles and rescue nine animals |
| Sterrensprint | `data-game="4"` | `race.js`, `Race` | Steer an automatically accelerating car through three courses |
| Stickers plakken | `data-go="studio"` | `stickers.js`, `Stickers` and `album.js` | Place reusable stickers and draw with glitter paint |

### How to interpret earlier game references

Earlier requests used Doodle Jump as shorthand for automatic vertical bouncing, Bubble Trouble for splitting bubbles, classic Mario-style platformers for a journey with jumps and checkpoints, and Trackmania for a simplified time trial with ramps and boosts. The reusable part is the intuitive action. Build new layouts, art, names, jokes and sound cues around these three heroes. A first-time player should recognize the action from the preview even if they have never played the reference game.

### Ballonpret

- Automatic bouncing with horizontal steering. Arwen has the pink balloon. River and Bobbie share the blue design. Bobbie holds its ribbon in the mouth. A distinct hanging pose appears on descent. The camera follows the ascent through the garden, clouds, rainbow and space.
- Keep the in-play view free of explanatory text and a progress bar. Start with several reachable platform routes. Rows through index 32 are deliberately approachable. After that, narrow and moving platforms appear more often. Preserve the endless climb and the route back to safety.
- **Two different thresholds matter.** The visible shield disappears on entering space at **250 m**. The first fall that can cost a heart is at **330 m**, the Moon threshold. There are five hearts. The interval in between is still forgiving. Do not merge the two conditions.
- Rockets and saucers cross the background in space. They are scenery here. Rabbit, squirrel, helicopter, biplane, unicorn and friendly saucer encounters can give three stars. A platform star gives one. Final points are peak meters plus five per star.
- This game has its own vertical world. Logical height 900, floor 756, base gap 146, jump velocity 654, gravity 1020. Peak meters are `floor(high × 10 / 146)`. A moving window keeps two rows behind and seven ahead. The early steering and rescue assistance is intentional.
- **Design lesson.** A visible change of environment can teach progression. The difficulty change can happen later, after the player has settled in.

### Bellenpret

- One or two players on one device. Choose distinct characters for co-op. The team shares five hearts, the score, power-ups and a single end result. Hold the action to keep shooting upward. Larger bubbles split into two smaller bubbles. Clear a wave to start another. Levels are endless.
- Preserve `bubbleSpeed = .70`. The simulation scales the bubble time step on both axes to preserve bounce height. Under Trage bellen the step gets an additional factor of .48. Keep player movement, shot speed and the real-world power-up duration independent of the slower bubbles.
- Four radii, 19, 31, 48 and 69 logical units. Start with one modest bubble. The number of initial bubbles is capped at four, and the sky changes every three waves. The first pop and every fifth pop can drop a rainbow power-up.
- Dubbelstraal, Regenboogschild and Trage bellen last nine seconds after pickup. The ordinary shot interval is .45 seconds, or .22 with the double shot. The damage grace period is 2.1 seconds. Recover a heart after every third cleared wave, capped at five.
- Each popped bubble gives `10 × (tier + 1)` points and one star in the result. A collected power-up gives 25 points. A cleared wave gives `25 × level`.
- **Design lesson.** An older player can chase the smaller pieces while a younger one holds fire. Shared success is easier to understand than two competing score panels.

### Red de eenhoorn

- A side-scrolling garden-to-magic adventure. Follow star arcs, jump across gaps, bounce on purple cloud creatures, use flags as checkpoints, ride moving islands and launch from yellow chevrons. Portals lead onward. The last course frees the unicorn with a rainbow celebration.
- Six courses in order. **De bloementuin**, **De wolkentrap**, **De sterrenbrug**, **De springweide**, **Het snoepjesbos**, **Het kristalpaleis**. Their platform counts are 9, 11, 12, 12, 13 and 15. The later stages introduce oversized flowers, lollipops and castle towers.
- Each `stages` path entry is `[gapFromPreviousRightEdge, width, baseHeight, optionalType]`. Types include `cloud` for a patrolling purple creature, `flag`, `lift` and `spring`. Platforms grow rightward and positive height is upward. The rendered top uses `floor - ground(platform)`.
- Horizontal top speed 355, normal jump 799, spring jump 1040, gravity 1630. Allow .16 seconds of buffered jump and .14 seconds of grace after leaving a ledge. Holding jump while moving right helps near edges and cloud creatures. A short release can cut a normal ascent. Test both a careful tap and the assisted held input.
- Start each stage with five hearts. A flag can restore one. After a hit the player reappears at the checkpoint. Stars give ten points, bouncing on a creature gives 50, crossing an ordinary portal gives 150, and the finale gives 500 plus 40 per heart.
- If adding stages, inspect the hard-coded decoration themes for levels 4–6, `enchanted` overlay colors, `decoration` fallbacks, the final portal condition, guide and results. A new stage needs a tested route from every checkpoint. A longer list alone does not ensure a playable level.
- **Design lesson.** Add a new interaction or a distinctive landscape when increasing length. Keep generous timing and recognizable rules.

### Ruimteredding

- The selected hero is visible through a rocket porthole. Steering moves left and right. Rescue a rabbit, squirrel or unicorn by touching its glowing pod. Save nine animals to win. A star points to the next rescue lane.
- The latest request was to make it easier, with fewer rocks and more kinds of obstacles. Each group consists of **one clear animal row and two rows with one obstacle each**. There is also a bonus star in the first obstacle row. Obstacle lanes exclude the current and next animal lanes. The first animal is centered. Later lanes are chosen from five positions, no more than half the full span away from the previous one.
- Rotate through a spinning rock, a swaying satellite with solar panels, a slightly faster diagonally drifting icy comet and a purple storm cloud with moving lightning. Background planets are harmless. Collision is with the visible moving object, calculated after its lateral movement.
- The normalized descent speed starts at .265 per second and increases by .024 per group of three rescues. Comets multiply this by 1.09. Spawn interval starts at 1.34 seconds and shortens by .06 per three rescues. The ship is at normalized height 1. A pod has 116 units of collection reach. Unshielded danger radii are 46–56.
- Five hearts. The shield lasts 2.5 seconds and is available five seconds after activation. Show recharge on the pink control. A hit grants two seconds of safety. A rescue grants at least 1.55 seconds of safety. Restore a heart on every third rescue up to five.
- A pod gives 120 points, a bonus star 15, and a shielded obstacle 20. The successful finish adds 40 per remaining heart. Collected stars and rescued animals have separate counters.
- **Design lesson.** Reserve a safe route before spawning threats. Test a successful run with no shield. Optional defensive actions should give confidence.

### Sterrensprint

- A simplified original race with the feel of a time trial. The player steers and chooses when to boost. The car accelerates automatically. A little portrait above the track shows who is driving. The chase camera, bends, perspective road strips and scenery are drawn in 2D.
- The three courses are **Bloemenbocht**, **Zonsondergang** and **Sterrennacht**. Course lengths are 485, 580 and 680 internal units. Each has a 2.5-second start wait. The combined timer excludes countdowns and finish celebrations.
- Collect stars, use green-turquoise boost pads, take orange ramps, pass gates near one-third and two-thirds, then cross the checkered finish. Going wide slows the car and helps steer it back. There are no lost hearts or elimination. This is a useful template for a gentle noncombat challenge.
- Manual turbo lasts 1.48 seconds and recharges in 4.4. A pad gives 1.7 seconds of boost and resets the charge. Ramps give a one-second jump. Gate, star, pad and ramp values are 100, 20, 40 and 60 points respectively. Add `max(0, round((150 - totalSeconds) × 55))` at the finish. The best elapsed time has a separate storage key.
- **Design lesson.** A child can finish through persistence. More experienced hands can find a faster line, take a jump and improve a time.

### Stickers plakken

- A white 1500 × 1000 sheet opens directly from the menu. No character selection, countdown, score or win condition. The starting sticker is the unicorn. The current album has 108 reusable designs from the five games, spread over 12 sheets.
- Choose a sticker, tap empty paper repeatedly to stamp copies, or drag from the tray. Tap and drag a placed sticker to reposition it and bring it forward. Resize with minus and plus. Remove the selection with the bin or drag it to the bin. Repeated copies remain independent objects.
- Kwast offers rainbow, pink, orange, yellow, green, blue, purple, lilac and an eraser. Three stroke widths are 16, 36 and 70 in sheet coordinates. Paint has shine and little star glints. Erasing paint leaves stickers intact. New sheet, undo, redo and local autosave are part of the experience. The download control can export a PNG when the browser permits reading the canvas.
- **Design lesson.** Reuse the world the children already love. A new creature becomes more valuable when a child can also use it in a drawing later.

### Retired content

The creator first described changes to Zwaailicht and then explicitly asked to remove the game and its assets. The removal is the current direction. There is no emergency-vehicle game, city background, rescue-uniform sheet, siren, score tab or help module in this snapshot. The shared crew sheet retains astronaut and racer rows only. The red helicopter is still used by Ballonpret and the album. Preserve it. Avoid restoring old game code from superseded patches. See section 10 for the old numeric ID.

## 5. Story material for future games

**Ideas only.** These activities have not been added to the menu. Use them if the creator asks for a suitable new game. If the creator gives a different idea, adapt the character motivations and interaction patterns to that idea.

### River en het insectenhotel

A quiet matching game. A ladybird peeks out from a flower. Three little rooms show a leaf, a hollow stem and a bark pattern. Match the mark on the visitor’s luggage to the room. Make the matching rule a playful visual convention. A room glows when the creature approaches. The first visitor has just one open choice. Later visitors can choose between two and then three.

- Arwen opens a flower-shaped door. River bends down and waves the visitor in. Bobbie follows a tickly trail and sneezes a puff of pollen.
- Use tap-then-tap as well as dragging. On a near miss, let the insect pause and point. Give every guest a tiny bedtime animation. The last guest turns on the hotel lights.
- Optional co-op gives one player the visitor and the other the doors. Keep a single-player route. Reusable stickers include the hotel, three door shapes, visitors, lantern and leaf key.
- Guide text could be “Breng de beestjes naar hun kamer.” · “Tik op een beestje en dan op de deur.” · “Kijk naar het plaatje op de koffer!”

### Sterre en de verdwenen regenboog

A calm exploration and coloring game. Sterre’s horn is dim. Each patch of the garden contains a creature carrying a missing color. Find it by following shimmering footprints, then guide a ribbon of light onto the matching white arc.

- Arwen traces the shape in the air. River finds a beetle hiding behind a petal. Bobbie sniffs the last color and ends up with the pink tail from the comic.
- A child can tap instead of drawing a precise curve. Reveal each recovered color permanently. At the end, Sterre trots along the complete rainbow. Optional stars reward finding hidden animal pairs.
- Guide text could be “Geef de regenboog zijn kleuren terug!” · “Tik op de glitters.” · “Kijk ook onder de blaadjes.”

### De grote slakkenrace

A deliberately slow comic race. Guide a snail past distractions with a leaf, a soft wake-up chime or an arrow. Sloom naps, Snoep finds a snack and Suus turns around. Each interruption is a little joke with an obvious remedy.

- Choose the regular hero as the helper. The snail can have its own personality independently. Give each snail the same chance to finish. Finish with all the snails on lettuce and a surprise ride for Ziggy.
- Make timing optional. A held button or patient tap should keep things moving. Let two children move the same leaf or guide two snails toward a shared finish.
- Guide text could be “Help de slakken naar de sla!” · “Tik op het blaadje.” · “Slaapt je slak? Laat het belletje rinkelen.”

### Bobbie en het koekjesmysterie

A hidden-object adventure with three scenes. An open tin leads to crumbs, then a tree with a squirrel, then the garden basket. A magnifying glass can be dragged or moved with arrows. Sniff marks or a pulsing handle help if the player waits.

- Arwen compares shapes. River asks the animals for clues. Bobbie follows scents and keeps trying to sit on the answer. A possible new ending is a cookie picnic arranged for everyone under a blanket.
- Give each scene a distinct silhouette clue. No countdown. Keep found objects visible in a little tray. Let the tray become the final picnic picture.
- Guide text could be “Waar zijn de koekjes?” · “Tik op een kruimel.” · “Kijk goed waar Bobbie snuffelt!”

### Three lighter alternatives

| Pitch | Core action | Personal payoff |
| --- | --- | --- |
| Het wolkje dat niet kon regenen | Guide a soft cloud over thirsty flowers and hold to sprinkle | River spots who lives underneath. Arwen turns the droplets into a rainbow. Bobbie shakes off a surprise shower. |
| Het geheim van de kleine deur | Fit three large, forgiving shapes into a garden gate | Arwen recognizes a star key. River spots a tiny doorkeeper. Bobbie fits through first. |
| Het grote magische dierenfeest | Arrange friends and decorations, then play each animal’s sound | Build on the sticker gestures. Sterre lights the scene. The snails arrive after the music starts. |

### Worked example of a first playable minute

For a garden rescue, start with one rabbit waving at the center. Show a dew drop over an open flower. The chosen character looks up. The first drop drifts directly into reach even if the player hesitates. The flower opens, a single note rings, and the rabbit wiggles its ears. A second drop rests a little to the right. One large arrow pulses. Moving toward it is enough to collect it. The next one sits to the left. The action button can gently call a distant drop closer. The final flower reveals a hidden friend. Arwen reaches up, River hops or Bobbie rears onto the hind paws. Keep the completed garden visible for a moment before offering another turn.

### Brief to fill in before implementing a new request

- What is the one child-sized sentence that explains the goal?
- Who needs help or what can the player create?
- What happens on the first input, on doing nothing for five seconds and on a near miss?
- Which movement, pose, sound and punchline belong to each of the three heroes?
- Can the goal be understood without sound, color naming or reading?
- What makes the later round interesting while preserving the original interaction?
- Which existing art can be reused and which new drawings deserve stickers?
- Is this scored arcade play, local cooperation or a separate creative screen?
- What persists across sessions, what resets on retry and what happens on rotation?
- Which exact action proves the game works, from the cover to a successful ending or saved creation?

## 6. The codebase

### Architecture at a glance

A static HTML, CSS and JavaScript application using HTML Canvas 2D and Web Audio. It can run from a local folder or a static web host such as GitHub Pages. There is no bundler, dependency installation, backend, game engine or remote asset service required to play. Earlier conversations discussed other technologies. The running collection is plain browser JavaScript. Keep the low-friction deployment unless a new request genuinely requires a change.

Paths in this guide are relative to the project root containing `index.html` and `.nojekyll`. Keep references relative so a Pages project in a subdirectory works. Preserve file name case on a case-sensitive host. The last inspected script/cache suffix is `?v=stickers1`. Update changed resource URLs together when a release needs fresh caches.

| File | Primary responsibilities | Inspect when adding |
| --- | --- | --- |
| `index.html` | Cover, inline SVG symbol sheet, menu, screens, canvases, touch controls container, score form, script order | New tile, canvas IDs, alternate screen or action icon |
| `style.css` | Shared artwork framing, typography, spacing, HUD, controls, responsive overrides | Tile identity, grid growth, guides, safe areas and touch reach |
| `music.js` | Shared `Sound` engine, music, cues, motor, mute and page visibility | New sounds and stopping loops on exits |
| `game.js` | Global helpers, `art`, `atlas`, `field`, `ctx`, `chosen`, `hero`, `thumbnails` and Ballonpret | New sprites, game art, thumbnail ownership |
| `arcade.js` | `arcade` dimensions, fitting, sky themes, paint, particles, hearts, status and `mapControls` | Most new action games |
| `characters.js` | `poses`, `crew`, `frame`, `actor`, `pilot`, `roadside`, `choiceArt` and path helpers | Hero portraits, poses and prop drawing |
| `bubbles.js` | `Bubbles`, wave physics, cooperative players, orb, ray, gem | Local two-player actions and bounded waves |
| `rescue.js` | `Rescue`, six paths, spring jumps, flags, creatures and magical scenery | Side-scrolling, checkpoints and stage progression |
| `space.js` | `Space`, safe lanes, spawns, shield, rocket and pods | Lane games, controls with cooldowns, mission completion |
| `race.js` | `Race`, road projection, courses, boost, time and motor | Vehicle motion, timed performance with no hearts |
| `album.js` | `makeAlbum()`, named pages and draws keyed by stable ID | Each reusable new element or menu illustration |
| `stickers.js` | `Stickers`, sheet, pointer capture, layers, history, save, export | Direct manipulation and separate creative screens |
| `stickers.css` | Sticker-specific responsive paper, controls, tray and palette | More pages or altered tray dimensions |
| `scores.js` | `Scores`, local top tens, optional names, end image and congratulations | New game score key, prize, victory and board |
| `main.js` | Game registry, state transitions, guides, hero selection, animation, input, asset loading | All modes and screens |
| `assets/` | Twelve current local WebP files | New local images, sheet dimensions, crop references |
| `.nojekyll` | Static Pages deployment marker | Preserve when packaging the project |

**Classic script order in the snapshot**

1. `music.js`
2. `game.js`
3. `arcade.js`
4. `characters.js`
5. `space.js`
6. `race.js`
7. `album.js`
8. `stickers.js`
9. `bubbles.js`
10. `rescue.js`
11. `scores.js`
12. `main.js`

All scripts load below the DOM. Top-level `const` and `let` names are shared lexical bindings across the classic scripts. For instance, `Space` can be available by name while `window.Space` is undefined. Preserve strict mode, wrap each new game in its own closure and export only the needed methods. A helper declared in a later script is safe to call after initialization. An eager invocation at module definition time can fail. The studio creates the album on first open.

### Startup, menus and navigation

1. `load()` in `main.js` configures the audio icon, loads and decodes each image with `Promise.all`, stores them under `art` and calls `thumbnails()`. The cover and logo use existing DOM images. The remaining images use `new Image()` and relative URLs. A missing, undecodable or badly named asset can block the whole collection. A thrown error in a tile renderer can do the same.
2. After loading, `ready` becomes true, the loader gives way to `#start` and the single animation loop begins. A load failure offers “Opnieuw laden”. Check the browser console and requests before investigating input.
3. Scored flow is `cover → games → heroes → guide → run → end`. `run → rest → resume` returns to the same run. `resume` is an instruction passed to `go`. It resolves to `run` with a resize instead of a fresh start.
4. `ranking` can open from the game menu or the result. `boardFrom` preserves the way back. Returning to the result redraws it without scoring the run twice. `games → studio → games` bypasses the arcade registry.
5. The central `go(name)` releases input, hides the previous section, sets `screenName` and `#app.dataset.screen`, updates overlay visibility, handles audio and calls the right hooks. Use it for transitions. Keep `backTo` and `back()` in sync with any new screen.
6. `data-game` selects a scored game, resets player count and opens the hero picker. `data-hero` sets `chosen`. `data-players` is specific to co-op selection. `data-go` performs named navigation. `data-key` marks live controls and bypasses ordinary button clicks.
7. `isField` currently covers `run`, `rest` and `end`. They share the visible world canvas. A resize can call game code while paused or showing results. Drawing must be safe even after a run ends.
8. The `#return` button and `#tools` sit above the active screen. The pause button is `#hold`, the audio toggle `#music` and fullscreen `#full`. Keep ordinary exits reachable when fullscreen is unavailable.

### Arcade module contract

| Method | When it is called | Obligations |
| --- | --- | --- |
| `start()` | Each new run or replay | Call `fitArcade()` for an arcade mode, initialize all state fresh, reset status, cooldowns and particle arrays |
| `resize()` | Rotation, browser resize, resume and some returns | Refit, keep progression, remap positions if needed, avoid reinitializing scores or the level |
| `update(dt, inputs)` | Zero or more fixed simulation steps per frame | Advance seconds, handle controls, collect and collide, trigger one-shot effects and one end transition |
| `draw()` | Entry, render frames, resizes and pause/result redraws | Render to shared `ctx`, isolate transforms and keep gameplay state stable |
| `guide(touch)` | Guide for newer modes | Return `[goal, deviceInstruction, hint]` as three Dutch strings |
| `preview(c,t)` | Guide frame, time in seconds | Use the passed 400 × 540 context. No run state, scoring, effects or audio required. Draw a useful frame at zero. |
| `tile(c)` | Thumbnail creation for indices 3 and up | Use the passed 500 × 452 context. Draw before any character has been selected. |
| `prize(c)` | Results for indices 3 and up | Draw a centered 380 × 300 prize with the actual hero |
| `result()` | Fresh transition to the results | Return `{points, stars, detail, win}`. Use safe nonnegative integers for counts and a short Dutch string for detail. |
| Optional drawing helpers | Album, preview, menu and live scene | Accept context, position, size, variant and time explicitly. Keep the same subject recognizable at several scales. |

The oldest modes are specialized. Ballonpret is adapted inline. Bellenpret and Red de eenhoorn get guide text and tile art from shared files. Space and Race are the clearest examples of the newer contract. A new mode should use the more complete interface.

### Update timing and input

- `animate(now)` clamps the frame gap to .06 seconds, keeps an accumulator and updates at `1/120` second per step. Rendering follows. Use time in seconds rather than frame counts. Keep one animation loop. Avoid starting timers that continue during pause or after changing screens.
- `inputs` is an array of `{axis, fire}`, one object per current player. `axis` is −1, 0 or +1. `fire` includes held controls and short taps. Inputs are sampled once per frame. A single physical press can appear in several simulation steps. Use a cooldown, edge detection or a buffer for discrete actions.
- `held` tracks keyboard codes, `pointers` tracks pointer IDs and `taps` preserves short actions. `#run` captures pointers and uses `document.elementFromPoint` to identify buttons while sliding. Codes `0L`, `0R`, `0F` and `1L`, `1R`, `1F` are scoped to a player. Only Ballonpret has a whole-screen left/right fallback. Clean up on pointer up, cancellation, capture loss, blur and navigation.
- `release()` clears the shared input. Blur or a hidden page automatically pauses active arcade play. `Sound.visibility()` handles background audio. Do not let a key held while leaving the guide immediately trigger a dangerous action.
- An end animation should have its own small state or countdown in `update`. Once the goal is complete, stop counting collisions and score changes, play the celebration once, then call `go('end')` once. Preserve all data needed for `draw()` and `result()` after that call.

| Player or context | Left / right | Action or navigation |
| --- | --- | --- |
| Solo | A / D or ← / → | W, Space, ↑, Enter or numpad Enter in action modes |
| Bellenpret player 1 | A / D | W or Space |
| Bellenpret player 2 | ← / → | ↑, Enter or numpad Enter |
| Pointer or touch | Blue directional buttons, or the two screen halves in Ballonpret | Pink action button where present, two packs for co-op |
| Menus | Arrows move focus | Enter or Space activates, Escape returns, M toggles audio |
| Live play | As above | Escape or P pauses, P or Back can resume from pause |
| Sticker studio | Select a placed item and use arrows, Shift for larger steps | Delete or Backspace removes, Ctrl/Cmd-Z undoes, Shift-Z with modifier or Ctrl/Cmd-Y redoes, Escape returns |

Ballonpret uses only `axis` in its simulation. Preserve its special run behavior if adjusting the keyboard dispatcher. The existing screen bindings handle input fields separately. An additional creative screen needs a similar explicit keyboard routing branch so the generic menu shortcuts do not activate the wrong button.

### Coordinates, scale and performance

- `field` is the visible `#world` canvas. `ctx` is its 2D context. `fitArcade()` uses the visible CSS aspect ratio and limits resolution to the smaller of device scale, 2 and `2400 / field.clientWidth`. It resets canvas size and the logical transform. Perform it on start and resize.
- Arcade width `w = clamp(800 × aspect, 580, 2070)`. Height `h = w / aspect`. The logical floor reserves bottom room for the visible controls. Use `arcade.floor`, especially in portrait. The world extends behind the UI.
- Prefer fractions for lanes, route positions, parallax and progress. When storing absolute positions, save the old dimensions before fitting, then remap all players, items, shots and velocities where appropriate. Bellenpret provides a working example. Red de eenhoorn keeps world coordinates and adjusts the camera.
- For direct touch, convert each pointer through the current canvas bounding rectangle. For sheet coordinates, `x = (clientX - rect.left) × sheet.width / rect.width` and similarly for y. For a fitted world, substitute `arcade.w` and `arcade.h`. Do not multiply by device scale again.
- Browser canvas usually increases y downward. Ballonpret and the platform adventure use height above a surface for physics. Explicitly convert at rendering time. Rescue particles are flipped with a local transform. A positive jump velocity there is upward.
- Keep an upper bound on spawned objects, particles and cached frames. Cull objects outside the active window. Cache expensive cutouts, avoid repeated DOM writes during 120 Hz steps and keep expensive shadow or filter operations local. Draw data should be independent of refresh rate.
- Save and restore around clipping, mirroring, rotation, transparency, composite modes and shadows. Restore any line styles or transforms a helper is not designed to own. A leaked alpha or clip can make every later sprite seem broken.

## 7. The art inventory

All twelve files live in `assets/`. Native dimensions below were read from the working files. The loader keys omit the extension. When handing off to an illustrator, show the supplied cover, players, poses and garden together. Include the relevant cockpit or object sheet when the activity calls for it.

| File | Native pixels | Alpha channel | Contents |
| --- | --- | --- | --- |
| `blue.webp` | 470 × 598 | Yes | Blue balloon used by River and Bobbie. Preserve the supplied artwork for the existing design. |
| `cover.webp` | 1672 × 941 | No | Title illustration with the running trio at right and open sky at left. |
| `crew.webp` | 1254 × 815 | Yes | Three astronaut portraits and three racer portraits. The older lower row was removed. |
| `friends.webp` | 1280 × 853 | Yes | Rabbit, squirrel, unicorn, red helicopter, yellow biplane and friendly saucer. |
| `garden.webp` | 1672 × 941 | No | Sunlit cottage, birdhouse, flowers, lawn, path, wooden gate and trees. Good home scene. |
| `logo.webp` | 1050 × 960 | Yes | Illustrated Dutch wordmark. Keep clear of the main characters. |
| `pink.webp` | 480 × 640 | Yes | Pink cat-unicorn balloon for Arwen. |
| `players.webp` | 1560 × 624 | Yes | The three airborne hero cutouts in Arwen, River, Bobbie order. |
| `poses.webp` | 1254 × 1254 | Yes | Three rows of four full-body action poses. Use native source pixels. |
| `roadside.webp` | 1536 × 1024 | Yes | Three trees above a windmill, lighthouse and castle. |
| `sky.webp` | 1254 × 1254 | Yes | Cloud, grass island, friendly Moon, smiling sun and gold star. |
| `stars.webp` | 1672 × 941 | No | Painted blue-violet star field and diagonal luminous Milky Way. |

### Finding references when an art sheet is missing

The project grew from the family comic. Useful older reference titles include *Kinderkarakterblad met vrolijke regenoutfits*, *Bobbie de Teckel_ Karakterblad & Modelstudies*, *Springende helden: Arwen, River en Bobbie*, *Drie helden, twaalf levendige poses*, *Betoverde zomertuin met poort en bloemen*, *Vrolijke dieren en vliegende voertuigen* and *Magische Melkweg in aquarel*. These are clues for finding the creator’s original materials when available. They are separate from the deployed WebP filenames. Use the actual currently approved game sheets for measurements and consistency. An older combined uniform sheet may still contain artwork that was deliberately removed.

If the next model accepts images, the smallest useful visual handoff is a screenshot of the current menu together with `cover.webp`, `players.webp`, `poses.webp` and the most relevant environment. Include `crew.webp` for vehicles and `friends.webp` for animals. When only text is available, describe the pose, anchor and silhouette explicitly. Never claim to have checked a design against an image you cannot see.

### Two different ways to crop

**Scaled atlas.** `sprite(c,key,x,y,w,h)` looks up `atlas[key]`. It rescales the source rectangle from the design canvas to the actual WebP size. Position is the center. Omitting `h` preserves the source aspect ratio. The following table uses the **design coordinates**, which may be larger than the stored file. Do not copy these numbers straight into a raw `drawImage` call on the smaller image.

| Sprite key | Art key | Reference width × height | Source x, y, width, height |
| --- | --- | --- | --- |
| `arwen` | `players` | 1983 × 793 | `32, 1, 584, 791` |
| `river` | `players` | 1983 × 793 | `690, 77, 492, 702` |
| `bobbie` | `players` | 1983 × 793 | `1264, 216, 689, 493` |
| `cat` | `pink` | 1086 × 1448 | `65, 0, 873, 1187` |
| `pups` | `blue` | 1112 × 1414 | `74, 8, 950, 1070` |
| `rabbit` | `friends` | 1536 × 1024 | `65, 0, 412, 489` |
| `squirrel` | `friends` | 1536 × 1024 | `542, 26, 464, 456` |
| `unicorn` | `friends` | 1536 × 1024 | `1034, 29, 498, 414` |
| `helicopter` | `friends` | 1536 × 1024 | `8, 565, 493, 383` |
| `plane` | `friends` | 1536 × 1024 | `518, 574, 499, 414` |
| `visitor` | `friends` | 1536 × 1024 | `1030, 564, 499, 429` |
| `cloud` | `sky` | 1254 × 1254 | `0, 164, 1254, 221` |
| `turf` | `sky` | 1254 × 1254 | `10, 467, 1236, 237` |
| `moon` | `sky` | 1254 × 1254 | `0, 754, 396, 416` |
| `sun` | `sky` | 1254 × 1254 | `397, 728, 455, 443` |
| `star` | `sky` | 1254 × 1254 | `854, 754, 400, 404` |

**Native frames.** `frame(c,file,box,x,y,h)` uses `[sx,sy,sw,sh]` directly against `art[file]`, computes width from the aspect ratio and anchors at **bottom center**. This is the usual choice for a standing figure. Changing the native pixel dimensions of these sheets requires recomputing the rectangles.

| Hero | `poses[id][0]` ready | `[1]` extended stride | `[2]` step | `[3]` cheer or reach |
| --- | --- | --- | --- | --- |
| Arwen | `46, 24, 215, 390` | `315, 60, 338, 308` | `668, 51, 237, 361` | `973, 12, 249, 404` |
| River | `71, 443, 193, 381` | `306, 460, 327, 317` | `691, 457, 206, 363` | `977, 445, 232, 381` |
| Bobbie | `14, 925, 266, 267` | `300, 951, 329, 197` | `646, 931, 286, 243` | `960, 872, 273, 350` |

| Role | `crew[role][0]` Arwen | `[1]` River | `[2]` Bobbie |
| --- | --- | --- | --- |
| 0 · astronaut | `6, 6, 412, 402` | `446, 4, 363, 404` | `831, 24, 405, 385` |
| 1 · racer | `0, 423, 427, 390` | `439, 425, 375, 388` | `816, 438, 438, 375` |

For `roadside(c,x,base,h,n,building)`, `n` is 0, 1 or 2. Trees use `[n × 512, 0, 512, 453]`. Buildings use `[n × 512, 504, 512, 515]`. They pair as apple tree and windmill, autumn tree and lighthouse, magical purple tree and castle. These are native pixels too.

The art direction may call for a left-facing pose. Mirror the character around a stable anchor with `translate` and `scale(-1,1)`. Restore any asymmetric detail that should still face the reader. Ballonpret handles the balloon separately when flipping the body.

### Drawing helper reference

In the signatures below, `c` is the supplied CanvasRenderingContext2D. Use the context given by the caller so the same function can draw to the game, guide, tile or a sticker.

| Helper | Use and common mistake |
| --- | --- |
| `$(id)`, `clamp(x,a,b)`, `mix(a,b,f)`, `smooth(x)`, `TAU` | DOM lookup, range clamp, linear interpolation, eased 0–1 fraction and full turn |
| `scenery(c,img,w,h,y=0)` | Cover a scene, horizontally centered and bottom aligned |
| `skyScene(c,w,h,t,theme,pan=0)` | 0 sunny garden, 1 sunset, 2 starry sky. Applies moving atmospheric details. |
| `star(c,x,y,size,angle=0)` and `sparkle(c,x,y,r,color)` | Illustrated reward star with a glow, or small four-point shine |
| `rainbow(c,x,y,r,alpha=1)` and `puff(c,x,y,w,alpha)` | Rounded rainbow arch and atmospheric cloud. Supply cloud opacity. |
| `band(c,x1,y1,x2,y2,colors=hues)` | Returns a linear gradient for fill or stroke |
| `oval(c,x,y,rx,ry,fill,stroke,width=2)` | Ellipse. Use a translucent dark blue for a ground shadow. |
| `panel(c,x,y,w,h,r,fill,stroke,width)` | Rounded rectangle with top-left origin and outline |
| `shape(c,d,fill,stroke,width)` | Draw a small original SVG-style path using Path2D. Pass null for a fill-only detail. |
| `label(c,text,x,y,size,color)` | Centered bold comic text with a pale rim |
| `actor(c,id,x,y,size,dir,t,walk=0,state='ground',power=0)` | Feet anchor. `dir` should be 1 or −1. Walk is an accumulating phase. Use zero for idle. |
| `hero(c,id,x,y,size,t,dir=1,tilt=0,vy=225)` | Ballonpret hero and balloon. `size` is a multiplier. Negative `vy` selects the hanging pose. |
| `pilot(c,role,id,x,y,h,t,turn=0,joy=0)` | Cockpit portrait, nod, tilt, hand or paw at the wheel. Only roles 0 and 1 exist. Clip to the actual window. |
| `halo(c,x,y,r,t)` | Rainbow shield and moving sparkles |
| `fireworks(a,x,y,count=15)`, `tickBits(a,dt)`, `drawBits(c,a)` | Add, advance and render particles. The state object must own `bits: []`. |
| `livesUI(a)`, `scoreUI(a)`, `actionReady(fraction)` | Five-heart HUD, generic Level and points, and action fill from 0 to 1. Custom goals can write `#level` and `#points` directly. |

**Animation arguments.** `actor` multiplies base height by 1, .93 and .69 for the three heroes. The idle rhythms are 3.7, 4.7 and 6.1 radians per second. States are `ground`, `jump`, `cast` and `cheer`. Jump power is a vertical velocity used to shape lift and tilt. Cast power is the remaining part of a .28-second response. Use a stable `chosen` and pass the simulated game clock. A useful pattern is to increment walk phase in proportion to distance and pass zero whenever the hero stops.

### Shared artwork drawn by the game modules

| Owner | Callable pieces | Specifics |
| --- | --- | --- |
| `Bubbles` | `orb(c,x,y,r,index)`, `gem(c,x,y,i,size)`, `ray(c,x,y,base)` | Five bubble colors, three rainbow power-ups, a star-tipped upward beam |
| `Rescue` | `puffling(c,x,y,dir,t)`, `island(c,p,top,t,level)`, `portal(c,x,y,t,final)`, `decoration(c,level,n,x,y,base,h)` | Use an explicit level and `final=false` for a standalone portal. The finale reads live state. Decorations 4, 5 and 6 are flowers, lollipops and turrets. |
| `Space` | `ship(c,x,y,k,id,t,turn,joy)`, `pod(c,x,y,r,id,t)`, `obstacle(c,kind,x,y,t)` and `hazards` | Pod IDs 0, 1, 2 are rabbit, squirrel and unicorn. Ship IDs use hero order. Hazards are `rock`, `satellite`, `comet`, `storm`. |
| `Race` | `car(c,x,y,k,id,t,steer,turbo,front)`, `gate(c,x,y,r,end)`, `pad(c,x,y,r,ramp)`, `arrow(c,x,y,sign)` | Set `front=true` for a face-on car with driver. The other view shows the back of the car. |
| `game.js` | `trafficSprite(c,x,y,scale,dir,t,cycle)`, `planets(c,h,t,w)` | Cycle modulo 3 gives red rocket, saucer, blue rocket. Planets are positioned from world height. See the isolated transforms in `album.js`. |

**When sharing a renderer**, make every variable it uses explicit. A prior extraction of the rocket renderer briefly relied on a phase variable defined only in its old caller. Both a later sticker page and high-altitude Ballonpret could break while the main menu still looked fine. Test each extracted function in the original game and in an album opened immediately after loading.

### Adding new art without breaking the collection

1. Inspect at least one approved hero and one approved background at the intended display scale. Decide whether an existing cutout plus a new prop and pose is enough.
2. Keep the master art separate from the web-sized image. Give a new game a short, descriptive, lowercase asset name. Avoid introducing extra trailing spaces, case variations or machine paths.
3. For a sprite sheet, record whether its crop table is in native or design coordinates. Preserve full outlines and leave gutters. Check all source bounds programmatically. Verify the actual WebP has transparency where expected.
4. Register the art key in `main.js` loading, define the rectangle or native frame in the appropriate module, then reuse it in the chosen game, guide, tile, prize and album. Remember that a bad load can keep the cover from opening.
5. Check natural height and width, tile crop, in-game footprint, tiny sticker, near-white and night backgrounds, orientation and all three heroes. Test from a Pages-like subpath as well as a local copy.
6. Keep art sources and rights understood. Use only material the creator supplied or approved for this project and suitable original additions. Avoid publishing reference photos, large working files or internal scratch assets.

## 8. Sound, scores and persistence

### The sound of the world

The family requested more effects, and the collection already has a strong musical identity. The current `music.js` describes a locally synthesized 32-bar arrangement at 105 BPM, inspired by the opening motif of “Unity” by TheFatRat. The engine creates its own lead, chord bed, bass and percussion using Web Audio. No recorded track is loaded. Preserve the existing player and use original short cues when extending it.

A useful sound sequence is a physical response to the press, a brighter pitched response to success, and a short musical answer at the end of a scene. A child should be able to tell the difference between picking up a star and rescuing a friend. Associate each cue with a visible response. Silence can give the best joke room to land.

| Event | Existing `Sound.fx` names |
| --- | --- |
| Move and jump | `bounce`, `jump`, `land`, `spring`, `lift` |
| Bubbles and contact | `pop`, `boing`, `beam`, `squish`, `impact`, `lost` |
| Exploration and milestones | `tap`, `star`, `bonus`, `moon`, `flag`, `rescue`, `shield`, `bark` |
| Racing and launch | `launch`, `boost`, `brake`, `tick`, `go`, `gate` |
| Creative gestures | `paste`, `peel`, `paint` |
| End of run | `record`, `finish` |

- The first user gesture initializes or resumes `Sound.init()`. Keep the existing shared AudioContext. Some mobile browsers wait for interaction. Test with audio initially muted as well as enabled.
- Call `Sound.fx(type,id)` from the action or transition. Pass a hero ID for jump variants, the bubble tier for pops, or ink index for paint. The engine limits repeats per type. Triggering a cue every frame can still overwhelm the music.
- `Sound.motor(speed)` controls a continuous race engine. Set zero on exit or pause. `Sound.quiet(true)` reduces music behind pause, end and ranking. `Sound.visibility()` handles hidden pages. Route new sounds through the existing mute path. The current preference key is `ballonpret-muted`.
- If adding a short cue, add a small case to `fx` using its existing slide or note helpers. For instance, an original insect greeting could be two quiet notes rising a third, timed to two antenna movements. A sparkle, flutter or head tilt should carry the same information for a muted device.
- Programmatic input testing can verify events. Listen on a real speaker when possible before claiming the balance is comfortable. Check rapid repetition, overlapping players, page hiding, replay and turning sound back on.

### Browser storage contract

| Key | Format | Preserve |
| --- | --- | --- |
| `avonturen-top10-0` to `avonturen-top10-4` | JSON arrays of `{id,points,name}` | One board per scored game, sorted high to low, ten entries maximum |
| `avonturen-top10-5` | May exist on devices that ran the removed emergency game | Reserve this legacy key. Assign the next scored game a new stable storage key. |
| `ballonpret-endless-highscore` | Legacy numeric string | Read as an anonymous entry for game 0 when its new board is absent |
| `ballonpret-muted` | `yes` or `no` | One preference across the collection |
| `sterrensprint-best-time` | Total race time in seconds stored as a number string | A lower time is better. Independent of points. |
| `arwen-river-stickers-v1` | JSON with `items` and `lines` arrays | The player’s most recent sticker sheet, including paint and eraser operations |

Scores live on the current browser and origin. A local file, a localhost port and the hosted version can have different data. Expect each browser and device to keep its own progress. Protect storage access with error handling. `Scores` falls back to in-memory records when saving fails. The studio warns when a drawing can only stay open in the current session.

**Score flow.** `Scores.show` evaluates the result and stores qualifying entries immediately with “Anoniem” or “Team van twee”. Names are optional. Both fields limit input to 16 characters. Typing updates the saved entry by its stable ID. A top ten that requires typing to count would break the creator’s original preference. Render names with `textContent`. Keep the input editable on mobile and do not intercept its keystrokes as game commands.

**Compatibility.** Keep game order and persistence IDs stable or provide a deliberate migration. A lower-is-better time should be shown separately or turned into a nonnegative points bonus, as in Sterrensprint. Validate finite values, malformed data, empty storage, a full board, equal scores and a replay that does not score twice. Use an isolated browser context for testing. Leave the family’s actual saved drawings and scores intact.

## 9. Stickers as a shared feature

The creator asked for assets from the other games to be reusable on a white sheet, repeatedly, with move and remove controls and shiny painting. Treat sticker availability as part of finishing new game art. Prioritize individual characters, friends, costumes, vehicles, collectibles, props, playful obstacles and scenery. A scene card is a nice addition alongside the separate cutouts.

### Exact sticker index

These are the persistent keys returned by `makeAlbum()` at inspection. Each row is a page, with the three visual rows of its grid reproduced below. Preserve keys across refactors. Names shown to a child can change without rewriting saved drawings.

| Page | Top row | Middle row | Bottom row |
| --- | --- | --- | --- |
| 1. Vriendjes | `arwen` · `river` · `bobbie` | `unicorn` · `rabbit` · `squirrel` | `star` · `rainbow` · `sun` |
| 2. Ballonpret | `cat` · `pups` · `cloud` | `up0` · `up1` · `up2` | `down0` · `down1` · `down2` |
| 3. Speelmaatjes | `pose00` · `pose01` · `pose02` | `pose10` · `pose11` · `pose12` | `pose20` · `pose21` · `pose22` |
| 4. Feest | `pose30` · `pose31` · `pose32` | `face00` · `face01` · `face02` | `face10` · `face11` · `face12` |
| 5. Dromenland | `turf` · `place0` · `place1` | `place2` · `place3` · `place4` | `place5` · `puff` · `grumpy` |
| 6. Bellenpret | `bubble0` · `bubble1` · `bubble2` | `bubble3` · `bubble4` · `gem0` | `gem1` · `gem2` · `beam` |
| 7. Toverland | `portal` · `isle0` · `isle1` | `isle2` · `prop0` · `prop1` | `prop2` · `halo` · `shine` |
| 8. Ruimteredding | `rocket0` · `rocket1` · `rocket2` | `pod0` · `pod1` · `pod2` | `visitor` · `helicopter` · `plane` |
| 9. Actie | `rock` · `satellite` · `comet` | `storm` · `bolt` · `ramp` | `boost` · `heart` · `guard` |
| 10. Planeten | `planet0` · `planet1` · `planet2` | `planet3` · `planet4` · `planet5` | `moon` · `fly0` · `fly2` |
| 11. Sterrensprint | `car0` · `car1` · `car2` | `turbo0` · `turbo1` · `turbo2` | `finish` · `gate` · `arrow` |
| 12. Prentjes | `garden` · `stars` · `cover` | `logo` · `card0` · `card1` | `card2` · `card3` · `card4` |

Digits on hero-based sticker keys normally follow the 0, 1, 2 Arwen/River/Bobbie order. `poseXY` puts pose number first and hero ID second. `faceXY` puts role first. `pod0`, `pod1` and `pod2` use animal order. `fly0` and `fly2` are the two rocket colors. `visitor` supplies the saucer. Avoid “cleaning up” these irregular names without a migration.

### Registration recipe

`makeAlbum()` constructs `pages` and `catalog`. `page(title)` opens a new group. `add(key,label,draw)` stores a Dutch accessible name with a drawing function. `picture` uses the scaled atlas. `portrait` uses a native crop. `people` registers all three heroes. The following illustrates a reusable renderer inside an appropriate page.

```js
// Example inside makeAlbum(), after page(...) and before the return.
add('tuinDruppel', 'Dauwdruppel', c => {
  shape(c, 'M0 -100 Q76 -9 76 25 A76 76 0 1 1 -76 25 Q-76 -9 0 -100Z',
    band(c, 0, -100, 0, 100, ['#d7ffff', '#4ad7ff', '#357af6']),
    '#24519b', 5);
  oval(c, -24, -2, 12, 21, '#ffffffbb');
  sparkle(c, 28, 38, 17, '#fff');
});
```

In production put the actual drop drawing in a reusable game function and call it from both sites. The example uses only collection helpers. Keep the illustration centered at (0,0) in a 256 × 256 logical square. Aim for about 210–220 units across the longest dimension so the white cut edge and small shadow have room. Account for antennae, trails and tilted props. Avoid relying on a global game state that may never have been initialized. A child can open the sticker album as the very first activity.

### What the studio saves and draws

- `image(key)` creates a 320 × 320 cached cutout. Twelve shifted draws and compositing produce the white border. A small 48 × 48 alpha mask supports point selection, and a 180 × 180 canvas displays the picker thumbnail. The editor uses a separate selection box, which stays out of the exported image.
- `items` contains `{key,x,y,size}` in sheet coordinates. Normal stamps start at 295, large pictures at 495. Resizing changes the size by 55 and clamps to 115–670. Each drag moves a single item, with the most recently selected item at the front. Hit testing scans from front to back.
- `lines` contains brush operations such as `{ink,w,xy,len}`. `xy` is a flat list of x,y pairs. Ink 0 is rainbow, 1–7 follow `hues`, 8 erases. Widths are 16, 36 and 70. Distance along a stroke controls rainbow hue. The ink layer is reconstructed on restore and painted underneath the individual stickers.
- Committed gestures make one undo step. Up to 50 prior states are held in memory. Undo, redo, moving, trimming, deleting and clearing should keep items independent. The latest committed drawing persists across reload. History itself is session data.
- The pointer handler uses `pick`, `stamp`, `move` and `paint` gestures. Preserve pointer capture, cancellation, lost capture, blur cleanup and blocking of extra tool changes mid-gesture. An interrupted drag should roll back to the last good drawing.
- Canvas readback can be blocked for local file URLs or cross-origin assets. The existing studio falls back to rectangle hit tests and hides PNG export when needed. Same-origin hosting allows alpha hit tests and a 1500 × 1000 PNG called `Mijn-stickers.png`. Keep painting and stamping functional in either case.

### Growth hazards

- The current `#stamps` grid is three columns by three rows. The last page, Prentjes, currently has four scene pictures and one card per scored game. The existing `games.forEach` automatically adds a card when a game is registered, but its original background-color array has only five entries. An extra game can create a **tenth stamp** in a grid intended for nine.
- A robust extension builds logical groups, then splits any oversize group into pages of at most nine. Use short distinguishable Dutch page labels for continuations. Keep original sticker IDs when moving cards to another page. Make a missing thumbnail color explicit.
- `#sheetsList` currently assumes twelve pages, two columns by six rows or three by four in portrait. Adding a thirteenth requires testing its height and navigation. Try paginating the index or allowing its own touch scrolling while keeping the sheet stable. An ancestor such as `#app` has `touch-action:none`, so verify gestures on a phone. Tiny compressed text is a poor trade.
- Validate `catalog.size` against all unique page keys. A repeated key overwrites a Map value silently. A blank drawing can register successfully. Actually render every page, including the last one. Keep an existing saved sheet intact after adding new pages.

## 10. Adding a game without breaking the collection

### Decide which kind of experience you are adding

- Use the **scored arcade path** for a mission, a platformer, a steering game, a timed course or endless play with results. Reuse the character picker, guide, run, pause and result screens.
- Use the **direct screen path** for a drawing table, open-ended playroom, scene builder or other activity that does not benefit from ranking. The sticker studio is the example.
- For a **new two-player game**, start from an arcade mode and inspect every Bellenpret-specific branch. The current `inputs` array supports multiple players, but several UI and score decisions still test for mode 1 explicitly.
- For a **point-and-tap game with a score**, you can still use the arcade path. Add appropriate pointer handling for that mode in the run screen. Supply equivalent simple keyboard controls where practical. The existing `axis` and `fire` object alone does not carry a pointer location.

### Eight common integration failures

| If you see this | First place to check | How to resolve it |
| --- | --- | --- |
| New game shows Bobbie’s sticker notebook, or the studio tile disappears | `game.js → thumbnails()` and `index.html` | The studio currently owns `thumb5`. Give it a stable ID such as `thumbStudio` in both files before assigning index 5. |
| Hero selection fails before the guide | `characters.js → choiceArt` | The fallback uses `pilot(c, mode - 3, …)`. Mode 5 would request missing crew row 2. Add explicit art for the new mode. |
| Start fails or action button is missing | `arcade.js → mapControls` | The lookup for icon and Dutch action name ends at mode 4. Extend it or deliberately omit fire for the new game. |
| Hearts are wrong or score overlaps the header | `main.js → go('run')` | The HUD hides for every mode ≥ 4. Set a per-mode HUD policy and hide stale controls or indicators. |
| Results are blank or victory text is missing | `scores.js → show` | Newer modes need `prize(c)` and a matching congratulations string. Return all result fields. |
| The new leaderboard starts with old scores | `scores.js → rows` and `save` | A removed game once used number 5. Use a fresh persistent ID in both paths and leave existing keys intact. |
| An album card is tiny, clipped, missing or broken | `album.js` and `stickers.css` | `games.forEach` adds a card automatically. Split pages, set a tile background and grow the page chooser. |
| Seventh game or Top 10 goes below the screen | Final rules for `#games .tiles` in `style.css` | Body scrolling is disabled. Plan for more than six choices before shrinking anything. Verify all controls on a small phone. |

### Step-by-step arcade integration

1. **Read the current state.** Inspect the working files and local changes, including untracked assets. Count `titles`, `games`, `[data-game]` and the separate activities. Search for `mode`, `[mode]`, `data-game`, `thumb`, `games.length`, `titles`, `crew` and hard-coded numbers. If another game is already integrated, use its present conventions.
2. **Choose stable names.** Decide on a short Dutch title, a unique CSS class, a unique JS binding and a persistent slug. Example only, `Dauwdans`, `.dew`, `Dew`, `dauwdans`. Append on the arcade side without reordering earlier modes. Keep display order separate from storage identity.
3. **Implement one complete playable loop.** Create the module, give all three heroes appropriate art and animation, and provide `start`, `resize`, `update`, `draw`, `tile`, `preview`, `guide`, `prize` and `result`. Keep game state private and reinitialize it on every new run. Load the script after its dependencies and before `main.js`.
4. **Wire the registry.** Append a title and module in the same position in `main.js`. A mode index is used for controls, the guide, scores and the world’s accessible name. Ensure hero selection, return, pause, replay and the top ten all choose the same game.
5. **Add the tile.** Rename the studio canvas and its renderer lookup before reusing `thumb5`. Numeric thumbnail IDs should correspond to numeric modes. A possible new scored tile for the snapshot follows.

```html
<button class="game dew" data-game="5">
  <canvas width="500" height="452" id="thumb5"></canvas>
  <span class="caption"><svg><use href="#play"/></svg>Dauwdans</span>
</button>
```

6. **Plan grid growth.** Today landscape shows a 3 × 2 grid and portrait a 2 × 3 grid. A gentle default as the library grows is pages of up to six large cards with clear previous and next arrows, page dots and a remembered page when going back. Another layout is fine if it keeps art, captions, navigation and Top 10 reachable. The generic arrow-key navigation needs to skip off-page controls. Do not rely on swiping alone.
7. **Draw hero choices.** For a garden game, an explicit branch before the pilot fallback could use `if (mode === 5) return actor(c, id, 240, 516, 380, 1, .2, 0, 'cheer')`. Add a matching activity prop once the basic route works. For a cockpit choose the actual available role or create properly aligned new portraits.
8. **Set input and status.** For the example append `['shoot','Roep de druppel']` to the action lookup. Existing SVG symbol IDs are `heart`, `shield`, `play`, `sound`, `mute`, `expand`, `shrink`, `home`, `back`, `pause`, `shoot`, `left`, `cup`, `bolt`, `brush`, `decal`, `bin`, `clean`, `save`, `rubber`, `again`. Use a horizontal flip of `left` for right. Add an icon if necessary. Hide live hearts for a calm game with no damage. For a game with hearts, show the group and initialize `livesUI(a)`. Ensure `#level`, `#points`, action recharge and any shield start in the intended state.
9. **Protect the board.** Use a stable key helper for reads and writes. Keep old 0–4 keys. Add a congratulations message such as “Alle druppels gevangen!” to the victory logic for the new mode. Keep points integer and names optional.

```js
// Example inside Scores for this five-game snapshot.
// Use scoreKey(game) in both rows(game) and save(game,list).
const scoreIds = ['0', '1', '2', '3', '4', 'dauwdans'];
const scoreKey = game => 'avonturen-top10-' + scoreIds[game];
```

10. **Extend the album.** Keep `card0`–`card4` stable. Add the new card and set its color. A sixth scored card can start a new page with an extra stamp such as `add('tuinDruppel','Dauwdruppel', c => Dew.drop(c,0,0,2.4))` and other distinct props. Make the chooser scale past twelve pages. Give the studio its own stable canvas ID and leave it out of the scored registry.
11. **Integrate sound and art.** Register new assets in the loader, share draw functions across contexts, add short action cues to `Sound` where existing events do not fit, and keep processing out of inactive screens. Use a fresh version suffix consistently if needed.
12. **Review and verify.** Start the new game from the cover, complete it, retry, switch hero and return to existing games. Inspect console errors, every album page, local save compatibility and the smallest screens. See section 12.

As more games arrive, consider keeping title, stable ID, module, action icon, HUD policy, hero preview, victory string and tile background together in one registry. This would reduce scattered numeric checks. Migrate incrementally with regression tests. A small request does not require an architecture rewrite.

### A separate creative screen

1. Add a named `section.screen` with a unique ID and `hidden`. Add a tile using `data-go` with a named canvas. Render its art in `thumbnails()`. Keep it outside `games`, `titles` and the score flow.
2. Add the name to `backTo` and the `#return` visibility logic. Decide whether `#magic` belongs over the scene. Wire `open()` and `leave()` to `go`. Reserve Escape and the sound toggle. Route other keys to the activity so the generic menu handler does not fire during painting or arranging.
3. Attach listeners once. Capture pointer IDs, release cleanly, handle pointer cancellation and restore the old state when a drag is interrupted. Keep drawing coordinates independent of orientation. Begin with a tap alternative to complex gestures.
4. Store a small versioned, validated document under a new key. Keep the sticker sheet and scores untouched. Add reversible clear, undo and redo if the player creates something valuable. Offer export when browser permissions support it.

### A second local co-op game

Search `main.js` for `mode===1`, `mode!==1`, `playerCount`, `pickingSecond`, `chosen` and `second`. Update `arcade.js` input packs, `scores.js` duo result and names, `style.css` team layout, the guide, preview, reset, game logic and end state together. Check that the selected heroes stay distinct, Back during player two selection returns to player one, and entering a solo game afterwards resets the player count. Default to one player. Keep promises about co-op limited to the modes that support it.

## 11. Working example of the arcade contract

**Dauwdans is an illustrative code sample inside this guide.** The current game collection remains unchanged. This little example uses only the existing art. A player collects five dewdrops for a rabbit. The first is placed above the hero. A drop waits at hand height, and holding the star draws it closer. A child can complete the round by steering or by holding the action. That makes a useful test of a forgiving first interaction.

This is deliberately small. A production version could make each drop open a flower, show which leaf the rabbit needs next and give each friend a unique new gesture. The example uses the standard `actor` animations. It assumes the integration work in section 10, including that its HUD has no hearts. It can be extracted as `dew.js` inside a temporary test copy.

```js
'use strict';
const Dew = (() => {
  const route = [0, .28, -.25, .16, -.33];
  let a;

  function drop(c, x, y, size = 1) {
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    shape(c, 'M0 -46 Q32 -9 32 7 A32 32 0 1 1 -32 7 Q-32 -9 0 -46Z',
      band(c, 0, -46, 0, 40, ['#deffff', '#35dcff', '#357af6']),
      '#24519b', 3);
    oval(c, -10, -1, 5, 9, '#ffffffcc');
    sparkle(c, 11, 12, 8, '#fff');
    c.restore();
  }

  function progress() {
    $('level').textContent = 'Druppels ' + a.stars + ' / ' + route.length;
    $('points').textContent = a.points.toLocaleString('nl-NL');
  }

  function start() {
    fitArcade();
    a = {x: 0, dir: 1, walk: 0, t: 0, age: 0, joy: 0, done: 0,
      target: route[0], stars: 0, points: 0, bits: []};
    progress();
    actionReady(1);
  }

  function update(dt, [input]) {
    a.t += dt;
    tickBits(a, dt);
    if (a.done > 0) {
      a.done -= dt;
      if (a.done <= 0) go('end');
      return;
    }
    const {w, floor} = arcade;
    const axis = input.axis;
    const previous = a.x;
    a.x = clamp(a.x + axis * .47 * dt, -.40, .40);
    if (axis) a.dir = axis;
    a.walk += Math.abs(a.x - previous) * w * .045;
    a.moving = a.x !== previous;
    a.age += dt;
    a.joy = Math.max(0, a.joy - dt);

    // Hold the star to call the drop. It waits at hand height.
    if (input.fire) a.target = mix(a.target, a.x, 1 - Math.exp(-3.2 * dt));
    const dx = (a.target - a.x) * w;
    if (a.age < 1.15 || Math.abs(dx) > 85) return;
    a.stars++;
    a.points += 20;
    a.joy = .44;
    fireworks(a, (.5 + a.target) * w, floor - 74, 22);
    Sound.fx('star');
    progress();
    if (a.stars === route.length) {
      a.done = 1.6;
      Sound.fx('bonus');
    } else {
      a.target = route[a.stars];
      a.age = 0;
    }
  }

  function draw() {
    const {w, h, floor} = arcade;
    const x = (.5 + a.x) * w;
    ctx.save();
    skyScene(ctx, w, h, a.t, 0);
    for (let u = 0; u < w; u += 330)
      sprite(ctx, 'turf', u + 165, floor + 24, 344, 62);
    for (let i = 0; i < a.stars; i++)
      star(ctx, w / 2 + (i - 2) * 55, floor * .34, 43);
    oval(ctx, x, floor, 43, 7, '#25438150');
    const cheer = a.done > 0 || a.joy > 0;
    actor(ctx, chosen, x, floor, 106, a.dir, a.t,
      a.moving ? a.walk : 0, cheer ? 'cheer' : 'ground');
    if (a.stars < route.length) {
      const y = mix(floor * .39, floor - 74, smooth(a.age / 1.15));
      drop(ctx, (.5 + a.target) * w, y + 4 * Math.sin(a.t * 4));
    } else {
      rainbow(ctx, w / 2, floor * .84, Math.min(.38 * w, .4 * floor));
      sprite(ctx, 'rabbit', w / 2, floor * .61, 96);
    }
    drawBits(ctx, a);
    ctx.restore();
  }

  function tile(c) {
    skyScene(c, 500, 452, 0, 0);
    actor(c, 1, 170, 408, 295, 1, .2, 0, 'cheer');
    drop(c, 367, 154, 2.2);
    sprite(c, 'rabbit', 375, 337, 136);
  }

  function preview(c, t) {
    const f = (t / 2.6) % 1;
    skyScene(c, 400, 540, t, 0);
    sprite(c, 'turf', 200, 465, 394, 64);
    actor(c, chosen, mix(95, 283, smooth(f * 1.4)), 440,
      136, 1, t, f < .72 ? t * 11 : 0, f >= .72 ? 'cheer' : 'ground');
    if (f < .72) drop(c, 283, mix(118, 350, f / .72), 1.2);
    else star(c, 283, 228, 87);
  }

  function guide(touch) {
    return ['Vang vijf druppels voor het konijn!',
      touch ? 'Loop met de pijltjes.' : 'Loop met de pijltjestoetsen.',
      touch ? 'Houd de ster vast om de druppel te roepen.' :
        'Houd de spatiebalk vast om de druppel te roepen.'];
  }

  function prize(c) {
    actor(c, chosen, 115, 277, 206, 1, .3, 0, 'cheer');
    sprite(c, 'rabbit', 266, 192, 138);
    drop(c, 267, 58, 1.03);
  }

  return {start, resize: fitArcade, update, draw, tile, preview, guide,
    prize, drop, result: () => ({win: a.stars === route.length,
      stars: a.stars, points: a.points, detail: a.stars + ' druppels'})};
})();
```

**What was checked.** The module above was run with temporary in-memory registration against the snapshot in Chromium. Each hero reached five drops and 100 points through simulated fixed steps with the action held. Pause and resume, the prize and victory text, a clean replay, a separate score key and rendering the extra card and drop were exercised. The test used viewports of 1200 × 750, 390 × 844 and 844 × 390. This verifies the example interface. A polished seventh-tile layout, full page navigation, device testing and playtesting would still be part of a real build.

## 12. Verification and handoff

### First inspect, then change

Work from the directory that actually holds the current `index.html` and assets. The creator’s Windows project folder is named `bobbies_games`. There may also be copies of the game, old archives and earlier patches. A repository with the original three games in Git history may already contain the current six on disk. Check both the tracked and untracked files. Avoid copying a stale version over a newer working tree.

Useful PowerShell commands, run in the actual game folder when those tools are available, follow. These checks do not modify game files.

```powershell
git status --short --branch
git diff --stat
Get-ChildItem -Force
Get-ChildItem -LiteralPath .\assets
Select-String -Path .\*.js,.\*.css,.\index.html -Pattern 'thumb5|thumbStudio|data-game|games.length|\[mode\]|mode\s*[=!><]|avonturen-top10|sheetsList'
Get-ChildItem -File -Filter *.js | ForEach-Object {
  node --check $_.FullName
  if ($LASTEXITCODE) { throw "Syntax error in $($_.Name)" }
}
git diff --check
```

Node is useful for checks. It is not required by the game. If a static server is helpful and Python is available, run `python -m http.server 8000 --bind 127.0.0.1` in the game directory and use `http://127.0.0.1:8000/`. Keep local previews local. Test a host subpath for Pages. Also open the local HTML when offline use is relevant. Retain the expected differences in canvas export and origin-specific storage.

If you have read-only access to the primary checkout, accurately identify the writable copy, protect the original and make any requested patch against the **actual current files**. A diff against an old HEAD may duplicate earlier work or miss untracked files. Include binary assets and deletions when needed. Verify application with `git apply --check` against the intended baseline and compare a patched disposable copy with the intended output. Do not assume a patch was applied, a commit exists or a site was published. Pushing and publishing are separate actions that require the creator’s authorization.

### Minimum regression matrix

| Area | What to exercise | Expected behavior |
| --- | --- | --- |
| Loading | Hard reload, cold cache, repeated navigation, hosted subdirectory | Art decodes, Spelen appears, all tiles render, no uncaught error or missing relative asset |
| Visibility | Bright and dark device themes, large and small screens | Same bright palette, visible text, faces unclipped, controls inside safe areas |
| Character choice | Arwen, River and Bobbie in every new hero-based game | Correct face, costume, comparative size, movement, input, guide and result |
| Movement | Tap, hold, reverse, release, simultaneous direction and action | No stuck key, delayed surprise action or duplicated discrete event |
| Interruption | Pause, resume, switch tab, blur, cancel a pointer and return | Simulation pauses, looping sounds stop, resume preserves progress, no extra score |
| Rotation | Rotate during play, while paused, on the guide, during a creative interaction and on the result | No reset, teleport, unreachable target or wrong hit area |
| Ballonpret | Early fork, friendly encounter, 250 m, 330 m, late platform and flyby | Easy early recovery, correct shield and heart thresholds, rockets and saucers still render |
| Bellenpret | Solo, co-op, two fingers, splitting bubbles, each power-up, next wave | Slower bounces retained, distinct heroes, shared count and usable controls |
| Red de eenhoorn | All six stages, short and held jumps, moving island, fall after a flag, spring gap, finale | Route reachable with all heroes, respawn correct, Sterre appears at the end |
| Ruimteredding | Nine rescues, each of four hazards, with and without shield, missed pod | Clear approach, count advances once per pod, recharge works, later animals still available |
| Sterrensprint | All three tracks, turning, going wide, pad, ramp, gates, finish | Auto-acceleration, recoverable steering, stable time and best record, engine silent on exit |
| Sticker entry | Open immediately after cover before playing another game, visit all pages | Every sticker draws independently, last page reachable, no duplicated or blank keys |
| Sticker manipulation | Tap one design twice, drag a third, move a copy, resize, overlap, remove, undo and redo | Every object independent, visible layer order correct, other objects untouched |
| Sticker painting | Rainbow and solid ink, all widths, erase across a sticker, undo, clear and undo, reload | Glitter follows strokes, erase affects only paint, last committed state survives reload |
| Export | Download hosted PNG and reopen it | 1500 × 1000, white background, art intact, no dashed selection or tool UI |
| Results and scores | Optional blank names, two names, ten and eleven records, replay, board then Back, old data | Ten highest entries, correct game and player, no duplicate record or stale emergency score |
| Reduced motion and sound | Reduced motion, mute before play, toggle mid-action, background tab, resume | Informative still preview, visible feedback without sound, no runaway loops |
| Failure cases | Denied storage in a disposable context, bad sample JSON, repeated starts | Graceful fallback, no crash, legitimate data protected |

Use real iOS Safari and Android Chrome when available. Start with a desktop such as 1200 × 750, portrait 390 × 844, small portrait 320 × 568, landscape 844 × 390 and 667 × 375, and a near-square tablet. Test with both mouse and touch. Browser emulation is useful for geometry and pointer paths. It cannot certify actual device color, audio latency, mobile Safari canvas restrictions or comfort for these children.

### Optional browser smoke test

This is a baseline for the six-game version. Run in an isolated browser context with Playwright available and a local Chrome installation. The app itself stays dependency-free. Put the script in a temporary test location, start the static server and pass its URL as the first argument if it differs from the default. Change the expected counts and navigation when deliberately adding pages or modes. The checks below exercise loading, the sticker catalog, navigation, pause, resume and ranking. Playing through the games and inspecting images remain separate checks.

```js
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({channel: 'chrome', headless: true});
  try {
    for (const [width, height] of [[1200,750], [390,844], [844,390]]) {
      const touch = width < 1000;
      const p = await browser.newPage({
        viewport: {width, height}, isMobile: touch, hasTouch: touch,
        reducedMotion: 'reduce'
      });
      const errors = [];
      p.on('pageerror', e => errors.push(e.message));
      p.on('response', r => { if (r.status() >= 400) errors.push(r.url()); });
      p.setDefaultTimeout(6000);
      const press = s => touch ? p.tap(s) : p.click(s);
      await p.goto(process.argv[2] || 'http://127.0.0.1:8000/');
      await press('#start');
      assert.equal(await p.locator('#games button.game').count(), 6);

      // Open the album before any arcade game can create its state.
      await press('[data-go="studio"]');
      const info = await p.evaluate(() => {
        const {pages, catalog} = makeAlbum();
        const keys = pages.flatMap(page => page.keys);
        const shown = [];
        for (const page of pages) {
          const tabs = [...document.querySelectorAll('#stamps [data-stamp]')];
          shown.push(...tabs.map(b => b.dataset.stamp));
          document.getElementById('nextSet').click();
        }
        return [pages.length, catalog.size, new Set(keys).size,
          shown.length, new Set(shown).size, pages.every(p => p.keys.length <= 9)];
      });
      assert.deepEqual(info, [12,108,108,108,108,true]);
      await press('#return');

      for (let i = 0; i < 5; i++) {
        await press('#games [data-game="' + i + '"]');
        await press('[data-hero="' + i % 3 + '"]');
        await press('#guide [data-go="run"]');
        await p.waitForSelector('#world');
        await press('#hold');
        await press('#rest [data-go="resume"]');
        await press('#hold');
        await press('#rest [data-go="games"]');
      }
      await press('#games [data-go="ranking"]');
      assert.equal(await p.locator('#charts button').count(), 5);
      assert.deepEqual(errors, []);
      console.log('Passed', width, height);
      await p.context().close();
    }
  } finally {
    await browser.close();
  }
})().catch(err => { console.error(err); process.exitCode = 1; });
```

### Deeper checks for animated games

- Separate simulation and rendering. With a disposable copy or test harness, use fixed steps and synthetic input objects to exercise a difficult section repeatedly. Verify the starting state on retry, whether movement reaches the intended target and whether an end result is recorded exactly once. Keep debug controls out of the shipped game.
- For a jumping game, test the widest gap, highest rise and worst moving-platform phase as a combination. Plot takeoff position, early-release jump and maximum travel. Verify the path by playing it. Test after losing a heart as well as from the initial spawn.
- For a lane game, check safety at the time objects reach the player. A clear route at spawn can close as an obstacle drifts. Account for the hero’s acceleration, hazard radius and the display’s aspect ratio. A previous regression check completed 18 simulated nine-animal missions across three viewport shapes without relying on the shield. That establishes reachability. Age suitability still needs playtesting.
- For a new album page, render every key to a transparent canvas, count nontransparent pixels when allowed, and inspect a contact sheet. A populated canvas can still contain the wrong crop. Verify that every cutout belongs to the right label and that no neighboring limbs enter the frame.
- For a new creative mode, drag once, leave halfway through the second drag, re-enter and compare with the last committed state. Verify memory use with a busy drawing, history limits and undo after clearing. Keep a versioned test fixture when changing the save schema.

### What to observe during family play

Let each child try the first interaction without giving away the solution. Watch where the first finger lands, which objects they think can move and whether they recognize themselves. If the player taps the rabbit instead of an arrow, consider making the rabbit tappable. If someone holds the action for the whole round, decide whether that can still be joyful. If a player wants to replay only the funny ending, consider giving that interaction a spot on a creative screen.

Prefer observations over assumptions. “River tapped the butterfly three times and waited for it to answer” is more useful than “the game is too hard.” Record the device, the game event and the smallest change that would help. Keep personal notes private and out of a public game build.

### What to leave for the next person

At the end of a new feature, describe the playable change in the creator’s terms and update only the parts of this guide that became stale. Preserve the difference between confirmed feedback, code behavior, design suggestions and proposed stories.

| Handoff field | What to record |
| --- | --- |
| Snapshot | Date, working version, new files, existing edits that must be retained |
| New activity | Dutch title, one-sentence goal, entry route, hero choice, controls |
| Family connection | One concrete moment each for Arwen, River and Bobbie |
| Difficulty | First success, help after a miss, later variation, win and replay |
| Art | New files, reference dimensions, crop boxes, anchors and sticker IDs |
| Audio | New cue names, when they fire, mute behavior and loop cleanup |
| Storage | New keys, format, fallback and migration choices |
| Validation | Scenarios, input types, viewport sizes, actual devices versus emulation |
| Delivery | What is in the checkout, what is in a separate copy, what was deployed only if verified |
| Open questions | Facts or choices the creator still needs to confirm, if any |

**Final design check.** Can a child recognize the hero, choose what to do, make something lovely happen and start again without an adult navigating a complicated menu? Can Arwen find a little magic, River discover a creature worth watching and Bobbie get a laugh? Those are the moments that make a new game belong in this collection.
