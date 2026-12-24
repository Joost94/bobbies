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
| [4. The playable experiences](#4-the-playable-experiences) | Exact current behavior, tuning, past feedback and superseded requests |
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

**Look.** Long flowing golden-blonde hair, a small pink hair clip, bright expressive eyes, pink or raspberry raincoat with lighter trim, pink leggings and pale trainers. Keep the big open smile, rosy cheeks, soft rounded features and child proportions in the supplied portraits. Her coat hem and hair follow her momentum. In a vehicle, use pink accents and the matching role portrait. In Ballonvliegen she holds the pink cat-unicorn balloon.

**Make her recognizable through motion.** Let her lean into a decision, point to a glint, reach high on tiptoes, glide into a jump or trace a short arc with one raised hand. Her existing cheer is one arm stretched high. A satisfying result could open into a rainbow, light Sterre’s horn or turn the path ahead into flowers. Give her real decisions and moments of discovery.

**Voice examples.** “Ik heb een idee!” · “Volg de glitters!” · “Kijk, daar is Sterre!” · “We helpen je!”

### River • hero 1

**Project direction.** River is the younger brother, portrayed at about three in the original brief. He is curious and loves animals, especially little creatures and insects. He notices things that other people walk past. Give him short, enthusiastic and sometimes funny observations. Let his discoveries solve real problems.

**Look.** Slightly shorter, with a rounder toddler silhouette, chestnut-brown bowl-cut hair, dark brown eyes in the character brief, bright blue hooded raincoat with small dark dinosaur silhouettes, blue jeans and dark blue trainers with light soles. Keep his hair brown and the dinosaur print recognizable. In Ballonvliegen he holds the blue balloon. His vehicle trim is blue.

**Make him recognizable through motion.** He can crouch to eye level with a beetle, point with both feet planted, tuck his knees in the air or fling both arms up when a tiny friend answers. Let the animal respond. A snail peeks out, a rabbit’s ears spring up, or a beetle copies his little hop. A creature that pauses for him is often more rewarding than a large number on a scoreboard.

**Voice examples.** “Een kever!” · “Hij kriebelt!” · “Kijk, die slaapt!” · “Nog eentje!” · “Hihi, Bobbie!”

### Bobbie • hero 2

**Project direction.** Bobbie is the family’s miniature dachshund, a playful, expressive, cookie-loving companion and occasional accidental hero. Keep the spelling **Bobbie**. Bobbie can lead any game.

**Look.** Black-and-tan long-haired miniature dachshund with a long low body, short legs, tan muzzle, eyebrows and paws, floppy feathered ears, expressive tail, dark reddish collar and a round gold name tag reading “Bobbie” when large enough to see. Preserve the long silhouette. Bobbie’s color accents are warm orange and gold. In Ballonvliegen the blue balloon string goes in the mouth.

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

1. **Start generous.** The creator explicitly slowed Bellenpret and later asked for fewer rocks in Ruimtereis. The endless Ruimtereis they requested after that still opens at the old, gentle pace. Vary *what* the player encounters before increasing *how many* or *how fast*. A single memorable moving obstacle can carry a whole lesson.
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

The earlier request to remove in-play text and a progress bar belongs specifically to Ballonvliegen. Other games already show compact status labels. Keep explanations on the guide, use icons first, and let the play area breathe. Use `nl-NL` number formatting and a comma for fractional seconds.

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
| Shared seven-color sequence | `#ff527e` `#ff9629` `#ffde3d` `#4ddd83` `#46cbff` `#7568ff` `#eb6ff3` | `hues` in arcade.js, fireworks, highlights and the sticker brush |
| Painted rainbow | `#ff5679` `#ff9d37` `#ffe355` `#74e779` `#42ceff` `#7875fd` `#db7df5` | Rounded arc strokes and a subtle creamy glow |
| Illustrated prop outlines | `#263260`, `#262353`, `#502352` | Deep indigo and plum preserve color in small shapes |

Game captions have their own identities. Ballonvliegen uses gold, Bellenpret blue, Red de eenhoorn purple, Ruimtereis deep violet, Katapult schieten grass green, Autoracen red, Graven earth brown, Bobbie versieren turquoise and Stickers plakken pink. Give a new tile a color with enough contrast for a white caption. Its picture should still identify the game in grayscale.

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

## 4. The playable experiences

This is the working-tree snapshot. The menu has **scored games, Bouwen, Leren and two creative screens**, Bobbie versieren and Stickers plakken. Each scored game has a numeric game ID. Bouwen and Leren have one too, because they use the hero choice, the guide and the pause menu, but nothing in them is scored. A creative screen has its own name instead, and no hero choice, score or Top 10. Keep the distinction when adding a game. IDs 4 and 5 belonged to removed games and stay unused. Katapult schieten has 6, Autoracen 7, Graven 8, Politie en boefje 10, Glijbaan 13 and Fietsen 14. On 23 December 2026 the numbers 9 to 14 were given to Bobbie versieren, Politie en boefje, Bouwen, the learning game Leren, Glijbaan and Fietsen. New games count on from 15. Bobbie versieren became a creative screen, so 9 is not in use. On 23 December 2026 the creator renamed Ballonpret to **Ballonvliegen**, Katapultpret to **Katapult schieten** and Racepret to **Autoracen**. Only the names that players see have changed. The IDs, file names and storage keys stay, so `ballonpret-muted`, `racepret-v1` and `racepret.webp` are still right. Later that day the creator also renamed Ruimteredding to **Ruimtereis**, Blokkenwereld to **Bouwen**, Stadshelden to **Politie en boefje**, Ruimteglijbaan to **Glijbaan** and Stuntfietsen to **Fietsen**, and in Leren the place Apenstad to **Monkeytown**. There too only the names that players see and hear have changed: `blokkenwereld-`, `stadshelden-v1`, `stuntfietsen-v1`, the place ID `apenstad` and the folder names outside the game must stay.

| Menu title | Entry | File and object | What the player does |
| --- | --- | --- | --- |
| Ballonvliegen | `data-game="0"` | `game.js`, adapter in `main.js` | Steer an endlessly bouncing character from the garden into space |
| Bellenpret | `data-game="1"` | `bubbles.js`, `Bubbles` | Pop bouncing bubbles, alone or with a second player |
| Red de eenhoorn | `data-game="2"` | `rescue.js`, `Rescue` | Cross six platform courses to free the unicorn |
| Ruimtereis | `data-game="3"` | `space.js`, `Space` | Fly the rocket through obstacles and rescue as many animals as possible |
| Katapult schieten | `data-game="6"` | `sling.js`, `Sling`, with `tumble.js` | Launch a hero with a slingshot, topple toy blocks and cheer up every grumpy cloud |
| Autoracen | `data-game="7"` | `circuit.js`, `Circuit`, with four `circuit-*.js` files and `three.min.js` | Race a 3D car to the finish in time and open the next of twelve courses |
| Graven | `data-game="8"` | `dig.js`, `Dig`, with `dig-art.js` and `dig-ground.js` | Dig down with Bobbie, bring treasures home, buy better gear and find the golden bone |
| Bobbie versieren | `data-go="dressup"` | `dressup.js`, `Dressup`, with `dressup-art.js` | Give Bobbie another fur color, other eyes and funny clothes, take him to six places and make photos |
| Bouwen | `data-game="11"` | `blocks.js`, `Blocks`, with twelve other `blocks-*.js` files, `blocks-models.js` and `three.min.js` | Build anything on a floating 3D island, finish an example, walk around in it and discover twelve surprises |
| Politie en boefje | `data-game="10"` | `city.js`, `City`, with nine other `city-*.js` files, seven `weezenhof-*.js` files, `circuit-models.js` and `three.min.js` | Drive through a 3D canal city or a real neighborhood and save animals as Arwen, put out cheeky flames as River or catch thieves as Bobbie |
| Leren | `data-game="12"` | `learn.js`, `Learn`, with five other `learn-*.js` files | Walk around in five places, tap on everything and help Juf Mol, a mole, with questions about counting, letters, animals and traffic |
| Glijbaan | `data-game="13"` | `slide.js`, `SlideGame`, with `slide-track.js`, five other `slide-*.js` files, `slide-models.js`, `circuit-models.js`, `blocks-models.js` and `three.min.js` | Slide from the moon, Saturn or the stars down to a pool on earth, through loops and over jumps |
| Fietsen | `data-game="14"` | `bike.js`, `Bike`, with `bike-ride.js`, `bike-levels.js`, `bike-view.js` and `bike-art.js` | Ride to the finish over hills, holes, loops and boats, as Arwen on a bicycle, River on a tricycle or Bobbie on a skateboard, in sixty rides through ten worlds |
| Stickers plakken | `data-go="studio"` | `stickers.js`, `Stickers` and `album.js` | Place, turn and resize reusable stickers and draw with a soft brush |

### How to interpret earlier game references

Earlier requests used Doodle Jump as shorthand for automatic vertical bouncing, Bubble Trouble for splitting bubbles, classic Mario-style platformers for a journey with jumps and checkpoints, Angry Birds for pulling back, letting go and watching things topple, Trackmania for a simplified time trial with ramps and boosts, Motherlode for digging down, coming home in time and buying better gear, Lego and Minecraft for stacking blocks in a world of your own, Bike Rider for riding from left to right over hills and holes with stars to catch, and *Explore the Farm with Barabas the Book Bee* for looking around in a place and finding questions there. The reusable part is the intuitive action. Build new layouts, art, names, jokes and sound cues around these three heroes. A first-time player should recognize the action from the preview even if they have never played the reference game.

### Ballonvliegen

- Automatic bouncing with horizontal steering. Arwen has the pink balloon. River and Bobbie share the blue design. Bobbie holds its ribbon in the mouth. A distinct hanging pose appears on descent. The camera follows the ascent through the garden, clouds, rainbow and space.
- Keep the in-play view free of explanatory text and a progress bar. Start with several reachable platform routes. Rows through index 32 are deliberately approachable. After that, narrow and moving platforms appear more often. Preserve the endless climb and the route back to safety.
- **Two different thresholds matter.** The visible shield disappears on entering space at **250 m**. The first fall that can cost a heart is at **330 m**, the Moon threshold. There are five hearts. The interval in between is still forgiving. Do not merge the two conditions.
- Rockets and saucers cross the background in space. They are scenery here. Rabbit, squirrel, helicopter, biplane, unicorn and friendly saucer encounters can give three stars. A platform star gives one. Final points are peak meters plus five per star.
- This game has its own vertical world. Logical height 900, floor 756, base gap 146, jump velocity 654, gravity 1020. Peak meters are `floor(high × 10 / 146)`. A moving window keeps two rows behind and seven ahead. The early steering and rescue assistance is intentional.
- **Design lesson.** A visible change of environment can teach progression. The difficulty change can happen later, after the player has settled in.

### Bellenpret

- One or two players on one device. Choose distinct characters for co-op. The team shares five hearts, the score, power-ups and a single end result. Each player has one shot in the air at a time. Holding the action fires the next one by itself. Larger bubbles split into two smaller bubbles. Clear a wave to start another. Levels are endless.
- Preserve `bubbleSpeed = .70`. The simulation scales the bubble time step on both axes to preserve bounce height. Under Trage bellen the step gets an additional factor of .48. Keep player movement, shot speed and the real-world power-up duration independent of the slower bubbles.
- Four radii, 19, 31, 48 and 69 logical units. Start with one modest bubble. The number of initial bubbles is capped at four, and the sky changes every three waves. The first pop and every fifth pop can drop a rainbow power-up.
- Dubbelstraal, Regenboogschild and Trage bellen last nine seconds after pickup. The damage grace period is 2.1 seconds. Recover a heart after every third cleared wave, capped at five.
- **One shot at a time.** The creator asked for this on 23 December 2026. A player can shoot when none of their own rays is in the air, so after a hit or when the ray has left the screen, and never within .28 seconds, the time the arm needs. The two rays of Dubbelstraal count as one shot. A miss takes about .6 seconds on a computer and 1 second on an upright phone, where the sky is higher. Players never wait for each other’s shots. Before this a held button filled the sky with rays and a player could hardly lose.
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

### Ruimtereis

- The selected hero is visible through a rocket porthole. Steering moves left and right. Rescue a rabbit, squirrel or unicorn by touching its glowing pod. On 23 December 2026 the creator asked for an **infinite game with progressive difficulty**. There is no last level and no win. A run ends when all five hearts are gone, and its score can enter the top ten.
- Three rescues complete a level. That gives a heart back, up to five, and shows the new level above the rocket. The status line reads “Level 2 · 4 gered”.
- `pace(level)` holds the numbers that make the flight harder. Tune the game there. The first three levels play at the pace of the earlier nine-animal mission, which the creator had asked to make easier with fewer rocks and more kinds of obstacles. Keep that gentle opening.
- Objects come down in rows. One animal row is followed by two obstacle rows. The spawner plans a route that shifts by at most one of the five lanes per row, and nothing dangerous comes down in it. In the first three levels the lanes of this animal and the next one stay open as well. From level 4 a row can close in around the route. **There are no stars to collect.** The creator had them removed on 24 December 2026.
- The descent speed is `.241 + .024 × level` play heights per second. The time between rows shortens from 1.34 seconds, but never below `.36 / speed`, and steering speeds up along with the descent. That keeps the route flyable at any level. The shield, its recharge and the safe moments after a rescue or a hit become less generous.
- The first levels rotate through a spinning rock, a swaying satellite with solar panels, a slightly faster diagonally drifting icy comet and a purple storm cloud with moving lightning. Level 4 adds a fireball that falls 1.9 times as fast, after a warning sign and a glow in its lane. Level 6 adds a spiked ball that swings between two lanes. A new kind first comes down alone. Background planets are harmless. Collision is with the visible moving object, calculated after its lateral movement.
- The ship is at normalized height 1. A pod has 116 units of collection reach. Unshielded danger radii are 46–56. The shield starts at 2.5 seconds with five seconds between two uses. Show recharge on the pink control.
- A pod gives `100 + 20 × level` points and a shielded obstacle 20. There is no bonus at the end. Each level drifts through a haze of its own color.
- **Design lesson.** Keep one safe route and let everything around it change. Test long runs with no shield. Optional defensive actions should give confidence.

### Katapult schieten

- On 23 December 2026 the creator asked for a game based on Angry Birds in which **the selected hero is shot instead of a bird**, endless, with lives and a hiscore. They described the heroes too. **River sits in a little airplane, Arwen rides a unicorn, and Bobbie hangs upside down while his tail turns like a helicopter rotor.** Keep those three flyers. Later that day they asked to correct Arwen’s legs and Bobbie’s tail. Arwen sits astride, with her thigh forward under the coat, a bent knee and her foot pointing ahead. Bobbie’s tail is one drawing that never leaves his back. The buildings, clouds, art and levels are original. Do not bring in birds, pigs or levels from the reference game.
- Pull the hero back from anywhere on the screen and let go. The dotted line is the real flight path. Throwing forward works too, and a very short pull cancels. A level is cleared when every grumpy cloud is cheered up. The hero can fly through a cloud, bump it off a building or topple something onto it. Nobody gets hurt. A cheered cloud turns white, floats up and keeps watching from the sky.
- Each flight has one extra trick, for a tap before the first bump. Sterre leaps again, the airplane speeds up and Bobbie hovers forward. In the first three levels “Tik!” or “Klik!” flies along until someone has tried it.
- **Every hero has a flight sound**, which the creator asked for on the same day: a helicopter for Bobbie, a propeller plane for River and magic for Arwen. The helicopter speeds up and slows down with the tail, and the airplane rises in pitch with its speed. The magic is a wand along six bells with a trail of fairy dust, and it sounds again, higher, when Sterre leaps once more. The sound dies away after the first bump.
- Keys work as well. ← and → turn, holding Space stretches the band and letting go launches. Pressing again in the air does the trick. There are no buttons over the scene. The module returns `buttons: false` and listens to pointers on `#run` itself.
- There are five hearts. A level gives three to five turns, shown as little heroes waiting on the grass. When the turns are used up and a cloud is still grumpy, one heart goes and the turns come back. **The damage stays**, so every new try is easier. The full dotted line and a light pull toward nearby clouds help along as well. Every third cleared level gives a heart back. The run ends when all hearts are gone.
- `build()` makes each level from `kits`, a list of small buildings with the first level they may appear in. A new building opens on a level of its own. There are fourteen, from a bench in level 1 to a castle in level 13. The simplest ones slowly make room, and from level 12 the first six only fill a spot where nothing else fits. The number of clouds grows from one to about seven.
- New surprises arrive one at a time. Blocks are made of biscuit and wood at first, ice joins in level 5 and stone in level 8. Balloons carry a cloud from level 4 and sway from level 10. Clouds with an acorn cap take two bumps, from level 9. Every fifth level has one giant grump. The dotted line is complete for three levels and then shortens to just under half. The pull toward clouds is gone by level 7. The scenery changes every three levels. A portrait screen stacks floating islands in its extra sky, a landscape screen sets buildings side by side.
- `tumble.js` holds the physics and knows nothing about the game. Its units are the units of the drawing, with y downward, the grass at 0 and gravity 850. The blocks sleep until the first bump. The strength of a full pull follows from the size of the scene, so every corner stays within reach. Rotating the device keeps the level and changes only the scale.
- `flyer()` draws a hero anywhere, also on tiles, cards and stickers. `spin` turns the rotor and the propeller, `step` moves legs and paws. When the power changes, add a little to both in every frame, as `update()` does. A position worked out as clock times speed jumps at every change, and that is what made the tail seem loose before.
- A cloud gives 100 points, and each next one in the same turn 50 more than the one before. Blocks give 10 to 30, an unused turn 75 and a cleared level 25 times its number. **There are no stars to collect.** The creator had them removed on 24 December 2026.
- **Design lesson.** Let a miss change something. A tower that wobbles and falls a moment later is the best joke in the game, and it helps the next try.

### Autoracen

- On 23 December 2026 the creator asked for a **3D single-player racing game like TrackMania Nations Forever**, with simple 3D shapes, in the style of the other games. The player finishes a course within a certain time, and **a course finished in time opens the next one**. The courses, names, cars, animals and worlds are original. Do not bring in track blocks, names, cars or sounds from the reference game.
- Every hero has a car. **Arwen drives a pink unicorn car** with a horn, flower wheels and a rainbow wing. **River drives a blue dinosaur car** with eyes, teeth and spikes. **Bobbie drives an orange dachshund car** with a nose, paw wheels and a bone as its wing, and his ears flap in the wind.
- On the same day the creator asked for **drivers that look closer to the drawn characters, with more detailed faces**. They were made again in Blender after the three racer portraits in `crew.webp`, with the same leather goggles, striped helmets, jackets, freckles, lashes and fur. The enlarged portraits are also the paint on the 3D heads. A shader in `circuit-world.js` moves that paint, so eyes blink, look around and squeeze shut with joy, and mouths open. Hair and ears blow in the wind and the hands follow the steering wheel. The drivers look at the player during the countdown and put their arms up after a cup. Keep that likeness, and do not go back to dolls with dots for eyes.
- After the guide comes the course map, the `#tracks` screen. Each button has an aerial picture and shows a lock, the time to beat or the cup that was won. The bronze time of a course opens the next one. The cup times below are in seconds, for bronze, silver and gold.

| World | Courses and cup times | What is new there |
| --- | --- | --- |
| De bloementuin | Het tuinpad 24, 22, 20 · Het slakkenhuis 32, 30, 28 · De vlinderlooping 26, 24, 23 | Wide roads with soft rails, turbo strips, a spiral, the first looping and the first jump |
| Het herfstbos | De eekhoornsprong 29, 27, 26 · Rondje molen 35, 33, 31 · De bladerglijbaan 33, 31, 29 | Jumps in a row, wooden bridges, a double bend, a slide |
| Het toverbos | De maanboog 32, 30, 29 · Sterrenregen 35, 33, 31 · De kasteeltoren 41, 39, 37 | Night, steep banked bends, corkscrews, two loopings, a climb around a castle |
| Het wolkenrijk | De regenboogbrug 29, 27, 26 · De ijswolk 35, 33, 32 · De eenhoornvlucht 48, 43, 40 | High above the clouds, rainbow roads, ice, pieces without rails |

- The engine is always on. ← and → or A and D steer, ↓, S or Space brakes. On a touch screen each half of the screen steers and both together brake. Braking at speed lets the back wheels slide, which helps in a tight bend. R or Backspace goes back to the last gate. Enter, Delete or the round arrow at the top starts the course again at once.
- **Nobody loses.** There are no hearts. The rails are soft, a fall brings the car back to the last gate and the fourth fall at the same spot carries it on to the next gate. When the time is up the race goes on to the finish, and the result says which time opens the next course.
- **Stuurhulp** is on at first and has a switch on the course map. It follows the bend for a moment after each touch, corrects steering that would leave the road, keeps the nose straight before a jump and blows a flying car back above the road. A correction costs speed. A young child nearly always gets to the finish that way, while holding one button does not win a cup.
- **The hare** runs at the pace of the next cup, so a child can see the time. Every gate says how many seconds the player is ahead of the hare or behind it. Once there is a personal best, a pale car repeats that run. Stars along the road are extra. They give a tiny push and are counted in the result.
- A course is a chain of pieces in `Tracks.levels`, such as `.go(40)`, `.left(120,44,{bank:18})`, `.loop(11,1)`, `.jump({angle:12,speed:43})`, `.on('ice')` and `.gate()`. Lengths are metres and angles degrees. `jump` lays the landing where a car at that speed comes down. After changing a course, drive it with `Drive.pilot` and set the cup times again. Gold is about one second slower than that practised driver. The pictures on the course map are fixed images and need a new screenshot.
- **Design lesson.** Give the clock a face. A child follows a running hare long before reading a stopwatch.

### Graven

- On 23 December 2026 the creator asked for a 2D game **in which Bobbie digs a hole, based on the classic online game Motherlode**. The player digs down, collects what lies there, comes home before the energy is gone, sells it, buys something better and goes deeper. The garden, finds, friends, names and art are original. Do not bring in the machine, minerals, texts or buildings of the reference game.
- **Bobbie always digs**, with a miner’s helmet and a backpack. The hero choice asks “Wie gaat er met Bobbie mee?”. Arwen or River comes along on his red leash, runs behind him, hangs on when he flies and rides on his back in a narrow shaft. Whoever stays at home keeps the shop. Choosing Bobbie means that he goes alone and both children keep the shop. **Every hero has a garden of their own**, and the card shows how deep it is. The creator named only Bobbie as the digger, so this division was worked out while building.
- ← → and ↓ dig, ↑ flies. His tail then turns like a helicopter rotor. He cannot dig upward. Tapping a spot sends him there by himself, along the easiest way, and holding a finger down makes him follow it. The pink button, Space or Enter flies him home through his own tunnels, which costs no energy. At the shop the same button opens it. The buttons stay on the screen with a mouse too.
- **Cookies are his energy.** They take the place of hearts, at the top left. When they are gone he yawns and takes a nap. Half of his finds stay behind in a bundle that he can fetch later, and a balloon brings him home. Nothing else is lost and nobody loses. Cookies also lie in the ground.
- At the shop everything is sold and the cookies are refilled without a button. The shop has five things, each in four steps, and opens by itself the first time that a child can pay for something.

| Shop | What it changes | Values, step 0 to 4 | Prices |
| --- | --- | --- | --- |
| Klauwen | Digging speed. From step 4 he digs through boulders | 1, 1.5, 2.3, 3.4, 5 | 50, 380, 1700, 5800 |
| Koekjes | Energy, five times this number | 6, 9, 14, 21, 32 | 40, 320, 1500, 5200 |
| Rugzak | How many finds he can carry | 6, 8, 11, 15, 20 | 45, 350, 1600, 5500 |
| Staart | Flying speed in tiles per second | 4.6, 6.2, 8.2, 10.8, 14 | 35, 260, 1200, 4400 |
| Helm | Size of the light. Step 2 keeps out stink, step 3 lava | 2.6, 3.3, 4.1, 5, 6.2 | 60, 400, 1800, 6000 |

- The garden is 24 tiles wide and 102 deep, and a tile counts as a metre. The six layers are garden soil, clay from 14, sand from 30, ice from 47, crystal from 64 and fire from 81. The dragon’s cave starts at 96. `hard` holds the seconds per tile and `heavy` the energy. Ten finds, from a bone worth 5 to a diamond worth 500, lie around a depth of their own in `taste`. Every layer has one chest.
- Boulders are in the way, stink clouds and lava cost some energy. Nothing ends the game. `grow(seed)` makes the whole garden from one number, and opens a boulder where a tile would be locked in otherwise.
- **Six friends live in the ground, and each has lost something.** Squirrel wants a golden acorn (8 m), rabbit a carrot (22 m), an egg a warm sunstone (39 m), the little visitor a star (56 m), Sterre a moonflower (73 m) and the little dragon a teddy bear (98 m). Each lost thing lies on the other side of the garden. A sign at the edge of the screen shows the way. A helped friend floats up in a bubble and lives in the garden from then on. The bar at the right shows all six and Bobbie’s depth.
- **The ending.** The little dragon guards the golden bone, a hundred metres down. When it has its teddy back it carries everybody home in a basket, through all the layers, to a party on the grass. That gives 1000 extra points and the results. The next run is a new garden. The pause menu has “Nieuwe tuin” for starting over earlier, with a second tap to confirm.
- The score is everything that was ever earned. One garden is one entry in the top ten, and it grows along with every sale. The stars in the result are the friends that were helped.
- To tune, change `hard`, `heavy`, `shop`, `taste` and `cast` at the top of `dig.js`, and let the robot players dig a few dozen gardens afterwards. See section 12.
- **Design lesson.** Make the way home one button. A child digs deeper when coming back is easy, and a nap that costs half a backpack is a joke instead of a punishment.

### Bobbie versieren

- On 23 December 2026 the creator asked for a game in which **the player changes the color of Bobbie’s fur and of his eyes and gives him funny clothes, like hats, shades and jackets, in the style of his drawing**.
- It became a dressing room that works like Stickers plakken: a screen to make things on, without a hero choice, a goal, points or a Top 10. That was decided while building, and the creator has not confirmed it.
- **Bobbie sits large in front of a mirror.** He is put together from his own drawings: body and tail from the sitting pose in `poses.webp`, face and name tag from `cover.webp`, ears from the astronaut in `crew.webp`. He breathes, blinks, wags, looks at the finger and lets his ears swing after his head. A touch makes his nose squeak, his ears flap, his tail wag and his belly tickle. On his head he barks and gets hearts.
- The wardrobe has six racks. **Vacht** has twelve coats, for all of him or only for his head, ears, body or tail: black with tan, chocolate, blond, white, red, pink, purple, blue, green, rainbow, Dalmatian and tiger. **Ogen** has twelve pairs of eyes. **Hoeden**, **Brillen** and **Jassen** each have eleven things to wear and one tile for nothing. River’s dinosaur coat and Arwen’s pink coat are among the jackets. **Plek** takes him to the dressing room, garden, beach, castle, snow or space.
- A tap puts something on and a second tap takes it off. Dragging it to Bobbie works too, and a pink ring around the stage shows where to let go. “Verras me!” rolls a whole outfit. One button takes a step back, up to sixty of them, and another takes everything off.
- **The camera makes a photo**, with a name after the outfit such as Superbobbie, Dino-Bobbie or Kerstbobbie. In half of them somebody sneaks into the picture: Arwen, River, both of them, the rabbit, the squirrel or the unicorn. The photo book keeps the last twelve. There a child can put an outfit on again, save the photo as a PNG or throw it away.
- The dressed-up Bobbies are for this screen and its stickers. In the other games he stays black and tan.
- **To add clothes**, draw them in `hats.py`, `glasses.py` or `jackets.py` in the folder `versieren-bron`, outside the game, and run `export.py`. Then add the ID and a Dutch name to `racks` in `dressup.js`. A new coat needs no drawing. It is a line in `coats` with six colors from shade to light for his black hair (`dark`) and six for his tan hair (`tan`). Saved outfits contain the IDs, so do not rename them.
- **Design lesson.** Leave out wrong choices. Everything goes with everything, every tap gets a cheer, and the same tap takes it back.

### Bouwen

- On 23 December 2026 the creator asked for **a building game inspired by Lego and Minecraft, in the style of the other games, as a sandbox that leaves room for the creativity of the player**, and said yes to the proposal “Bobbies Blokkenwereld”. The blocks, animals, names and sounds are original. Do not bring in logos, figures, textures or sounds of either toy, and no studs on the blocks.
- **A 3D island floats in the sky and a tap stacks a chunky, rounded block on it.** There is no goal, enemy, clock, heart, score or Top 10, and nothing can go wrong. It has a game ID all the same, because it uses the hero choice, the guide and the pause menu.
- After the guide a child chooses an island on the `#lands` screen. The upper row has new ones of grass, beach, snow or cookie, and the islands that were made before, twelve at most. “Maak het af!” below it has six half-built examples: a doghouse, castle, tree house, rocket, pirate boat and candy house. Islands are saved by themselves, and “Eilanden” in the pause menu leads back here.
- **Five trays.** Blokken has 14 kinds. Dingen has 19 ready-made pieces, such as a door, roof, slide, tree, lamp and cake. Verven has 13 colors and a sponge. Dieren has 12 animals. Graven has a paw for one block and one for a big bite. **Arwen paints, River brings the animals and Bobbie digs**, whoever was chosen. The chosen hero helps with stacking and is the one who walks around.
- A tap or click builds. Dragging turns the island. Holding and then sweeping makes a whole row, which stays in one layer. Two fingers or the wheel zoom. An item can also be dragged out of the tray, and an animal or a hero can be picked up and put down elsewhere. Up to two hundred steps can be taken back.
- **The pieces think along.** A door or window goes into a wall instead of in front of it. Stairs and slides run on until they reach the floor, roofs join, water falls over an edge, and whatever stands on something that is dug away comes down with it. Eggs with a baby dinosaur and treasure chests are hidden in the earth.
- **Twelve surprises come from combining things.** A cloud beside water gives rain and a rainbow, three blocks of snow become a snowman that walks, water beside candy turns into pink lemonade. A waterfall, butterflies, a rainbow piano, a Christmas tree, a cake party, an egg, a treasure, Bobbie in his basket and fireflies are the others. The magic book keeps what was found. A tap on a page with a question mark shows what is needed for it.
- **In an example, lights show where something is missing**, always in the lowest layer that is not finished. The magic block fills in what belongs there, and every other block is right as well. The camera goes along to the next lights. When all are filled there are fireworks, and the island is an ordinary island from then on.
- The boots button lets the chosen hero walk around: through doors, up stairs, down slides, bouncing on a trampoline, playing the rainbow piano and sitting on a chair. A tap sends the hero there, and arrows with the space bar work too. At night windows and lamps glow and everybody goes to sleep. The camera makes a photo with a white frame, which can be saved as a PNG.
- These things were decided while building, and the creator has not confirmed them: the six examples, the magic book, the kinds of island, night, the heroes who help, no place in the Top 10.
- **To add something.** A new block gets a new number in `kinds` in `blocks-world.js`, a painted side in `blocks-paint.js` and a place in `trays` in `blocks.js`. The numbers are saved with every island, so never change or reuse one. Animals are in `species` in `blocks-life.js`, surprises in `list` and `check()` in `blocks-magic.js`, examples in `blocks-plans.js`. Models and pictures are made in the folder `blokken-bron`, outside the game.
- **Design lesson.** Make every tap land somewhere sensible, and let the game do the fiddly half. A child who taps a wall with a door wants a house with a door.

### Politie en boefje

- On 23 December 2026 the creator asked for **a 3D driving game inside a colorful city inspired by old Amsterdam**, with the colors and graphics of the other games. Arwen drives an ambulance and saves animals. River drives a fire engine and puts out fires. Bobbie is a 3D model of himself, a long-haired black-and-tan dachshund, and chases criminals. The creator added that it is **for children aged 3 to 7, so everything stays kid friendly**. Later that day the creator asked for **two maps to choose from: Amsterdam, and the real neighborhood Weezenhof in Nijmegen**, “as close to the real world as possible using these cartoony graphics”.
- **A round has five jobs** and ends with a party, in Amsterdam on the square in front of the church and in Weezenhof on the school yard. A short film shows who needs help. Stars on the road, an arrow and a beam of light lead the way, and the car stops by itself when it arrives. There are no hearts, no clock and no game over, so every child finishes a round. The jobs grow a little: one hurt animal and later two, three flames and at the end seven, one bite and later two.
- **Arwen** strokes a sad animal until it is happy. It hops into the ambulance, and the animal doctor gives it a plaster. There are eight kinds, such as a cat, a duck and an owl. **River** sprays little flames with naughty faces out of the upper windows. No house is damaged, and the neighbors come out to cheer below a rainbow. **Bobbie** runs after a thief who carries the cheese, sausages, cake, stroopwafel or teddy bear on his head, and bites the seat out of his trousers. The thief sits down in underpants with hearts, says “Sorry!”, and the policeman thanks Bobbie. Nobody gets hurt, and nobody is locked up.
- **The driving helps small hands.** Without a press the car follows the way by itself. An arrow turns into a side street if there is one on that side, and otherwise the car only moves over in its lane. It keeps away from the edge, slows down for a bend and finds a new way after a detour. Whoever stays lost for long gets more and more help. Stroking starts by itself after three seconds and spraying after four.
- The pink button gives the siren with extra speed. With Bobbie it is a bark and a sprint, and a thief nearby jumps with fright. Thieves slow down to tease and get tired, so they never escape.
- **Amsterdam is made in code.** `city-map.js` lays out a round town with the church in the middle, three canals, twelve streets and 422 houses with stepped, neck, bell and spout gables. The shops only have ordinary names such as BAKKER and KAAS. There is no real shop, brand or street name in it. Every round has another moment: a sunny day, snow, sunset, or night with lanterns.
- **The choice of maps.** After the explanation the screen `#towns` asks “Waar gaan we heen?” and shows both towns with the chosen hero in front. “Nog eens” stays in the same town. The button “Kaarten” on the pause page and after a round goes back to the choice. Both towns have the same jobs, points, moments and Top 10.
- **Weezenhof is the real place, meter for meter.** Since the evening of 23 December 2026 it follows the official Dutch maps. All 2,251 buildings have their own place, outline, height and roof, with the dormers, chimneys, skylights and solar panels that show on the maps and on a photo from the air. The 24 km of streets and paths have their real width, and pavements, bicycle paths, traffic humps, planted beds, ponds and 1,165 parking places lie where they really lie. So do the gardens, 27 km of hedges and fences, and 5,100 trees and large shrubs with the height that was measured.
- **What a program worked out, so it is not always right:** which wall of a home is the front, whether the line between two gardens is a hedge or a fence, which part of a garden is green, the color of each roof, and which trees blossom or stay green in winter. It looked at measured heights and at a photo from the air of spring 2026. **Made up in the style of the place:** windows and doors, the color of the walls, which cars are parked, the other kinds of trees, and the ordinary shop names. The tallest trees are drawn a little lower than they are, because otherwise they hide the homes. Three photos of the creator were the example for the brick row houses, a playground and the school, and the school yard was laid out after the photo from the air. None of these photos is in the game.
- **It is a neighborhood, not somebody’s address.** There are no addresses, street names, house numbers or number plates in the game or its code, and no mark for any one home. The school only says SCHOOL and the shops have ordinary names. The name Weezenhof itself is there because the creator asked for it. Keep it like that, because the first names of the children are in the game and it may go online. Ask the creator before this version goes online.
- **The jobs find their own place** in Weezenhof with `weezenhof-jobs.js`: a hurt animal at the side of a street, the tent of the animal doctor on one of three public lawns, and 66 homes where the cheeky flames may sit. The party is on the ball court of the school yard. A place only counts when the camera has a free view. Every round starts somewhere else. The school rings a school bell where Amsterdam rings church bells.
- **Real streets are narrow.** With `tight` on the map, `city-drive.js` turns the car on the spot in a narrow lane, keeps the driver from cutting a corner over the grass, and lets the curb give way where the route itself crosses it. Bobbie may also use the footpaths. Amsterdam drives as it did before.
- **A town is a set of answers.** `CityMap.plans` holds the towns and `CityMap.use(name)` puts one in place. Everything else only asks `CityMap`: how much room is here (`edge`), how do I get there (`route`), is this free for the camera (`clear`), where is an animal (`spot`), a fire (`fire`), a meeting with a thief (`meet`) or the party (`stage`). A third town needs the same answers, its own scenery and a picture in `kaarten.webp`.
- **The credits of the open maps are in `kaartbronnen.txt`**, which stays with the game. The creator had them taken off the screen with the maps on 24 December 2026. The ODbL and CC BY licenses ask for a credit that players can find, so put a visible one back before the game goes online. How the streets are connected: © OpenStreetMap contributors, Overture Maps Foundation, under the [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). Buildings and roofs: © Kadaster, [3D Basisvoorziening](https://api.pdok.nl/kadaster/3d-basisvoorziening/ogc/v1), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Colors and what is green: © Beeldmateriaal Nederland, [photo from the air of 2026](https://www.pdok.nl/introductie/-/article/pdok-luchtfoto-rgb-open-), CC BY 4.0. Buildings that have been taken down since: © 3DBAG by tudelft3d and 3DGI, CC BY 4.0. The other official maps are free of conditions (CC0): the [base map BGT](https://api.pdok.nl/lv/bgt/ogc/v1), the measured heights AHN4 and the borders of the land registry. `weezenhof-data.js` is made from an ODbL map, so that one file is under the ODbL itself. Google Earth was not used, because its terms do not allow taking 3D shapes out of it.
- **To change the map of Weezenhof**, go to `stadshelden-bron/weezenhof`, outside the game. The README there tells what is real, how to build `weezenhof-data.js` or fetch a newer map, and which checks to run. Colors, roofs and kinds of homes are at the top of `weezenhof-town.js`, and trees, cars and passers-by in `weezenhof-props.js`.
- **Points go to the Top 10**, from 2 for a star to 250 for a thief. Every ride has a fixed number of stars and turns that count, so driving in circles does not pay, and the three heroes earn about the same in a round.
- These things were decided while building, and the creator has not confirmed them: the name, rounds of five jobs with a party, no hearts, the four moments, how much the car helps, the points, and the thieves with their underpants. In Weezenhof also the tent of the animal doctor, the party on the school yard, another start in every round, and one Top 10 for both towns.
- **The camera of the short films** looks for its own distance, so that the hero and the faces fit on every screen. It stays out of the houses with `open()` and `clear()` of the town, and a lamp post closer than 1.6 m is not drawn. After a change to a film, run `camera.js` in the folder `tests/stadshelden`, outside the game. It plays a whole round and tells when the camera is inside something.
- **To tune it.** Speeds are in `kinds` in `city-drive.js`, and how fast a thief runs is in `flee()` below it. The numbers of animals, flames and bites are the short lists in `help()`, `douse()` and `chase()` in `city.js`, and `jobs` is the length of a round. Models, pictures and sound recipes are made in the folder `stadshelden-bron`, outside the game.
- **Design lesson.** Let the game do the driving and the child do the helping. A three-year-old who presses nothing still arrives, and the seven-year-old beside them can steer every bend.

### Leren

- On 23 December 2026 the creator asked for **a game called “leren” with all kinds of educational questions**, inspired by *Explore the Farm with Barabas the Book Bee* from 1995. The player explores places that look like the ones around their own home: the school, the playground, an indoor playground full of monkeys, the street and a petting farm. Everything had to be drawn in the comic style of the characters.
- The creator sent three photos as examples. The places can be recognized, but **the photos are not in the game, and neither is a real name, logo, house number or licence plate**. The school only says SCHOOL and the indoor playground was called Apenstad, until the creator chose the name Monkeytown. Add no other real names without asking, because the first names of the children are in the game and it may go online.
- **A map with a path leads to five places**, which are all open from the start. Each is a painting, wider than the screen. A child looks around by dragging or with the arrows, and a tap sends the hero there. 81 things answer a tap. Animals make their own sound and tell something about themselves, and the hero goes down the slide, dives into the ball pit, jumps on the trampoline and hops along the numbers of the hopscotch.
- **Juf Mol is a mole and a teacher. She has big red glasses and can’t see well, so she asks the child for help.** She reads the question and then every answer aloud, and the answer she names lights up, so a child who can’t read can play alone. The yellow ear, or a tap on her, repeats it. On a phone held upright she sits in the earth below the painting. On other screens she talks from the top with the stars under or beside her, because at the bottom they hid the trampoline, the puddle and the small animals in front.
- **A balloon with a question mark holds a question.** Three hang in a place at a time. There are 28 kinds. 125 questions were written for the place where they are asked, such as which light means stop or what a sheep’s wool is good for. The game makes up the others itself: counting, sums, the clock, first letters, short words, rhymes, clapping syllables, shapes, colors, patterns, memory, shadows, animal sounds, young animals, and looking for something in the place.
- **The age decides what is asked.** Every hero has an own age, and the first question is how old the child is, with cakes of 3 to 7 candles. The cake on the map changes it later. Four questions in a row without a mistake make the next ones a little harder, and two mistakes in one question make them easier.
- **A mistake costs nothing.** The card turns grey and Juf Mol says to look again. After two mistakes the right answer lights up, so every question ends well. There are no hearts, no clock, no points and no Top 10.
- A question gives a star, and eight stars give the stamp of that place. Five stamps give a diploma with a medal, and then a new stamp card begins. All of it is kept for each hero.
- These things were decided while building, and the creator has not confirmed them: Juf Mol, the computer voice, the question about the age, the stars with stamps and a diploma, and no place in the Top 10.
- **To add a question**, write one line in `pick` in `learn-questions.js`: the ages, the question, the right answer, the wrong ones, what is said afterwards and perhaps a picture beside it. Answers are keys of `words`, and all answers of one question must be of the same sort, pictures or words. **Every text is a recording**, so run the voice script in the folder `leren-bron`, outside the game, after a change. A text without a recording is still shown, for as long as it takes to read. `span` and `weight` in `learn-quiz.js` say which kinds belong to which age and place.
- **To add something to tap**, give it a place, a tap area and a movement in `learn-places.js`, and a name with facts in `facts` in `learn-questions.js`. The paintings and all loose pieces are drawn by scripts in `leren-bron`.
- **Design lesson.** Let the child be the one who knows. A teacher who can’t see well and asks for help turns a test into helping.

### Glijbaan

- On 23 December 2026 the creator asked for **a massive 3D slide that comes down from space to earth**. It should feel really high, with the earth in the distance and stars, the moon and the sun around it. There are jumps and loops in the slide, players choose Arwen, River or Bobbie, the style is that of the other games, and the arrow keys keep a player inside the slide and help to gather enough speed for the jumps.
- **Three heights, one after another.** “Hoe hoog durf je?” begins with the moon. Whoever reaches the pool may start at Saturn, and after that at the stars. A ride takes about a minute and a half from the moon, a little more from Saturn and just over two minutes from the stars, with three, three and four jumps and four, five and nine loops and corkscrews.
- **Everybody gets down.** Before a jump a bar shows the speed, with a star at the speed that is needed. The gate turns green when it is enough, and the pink button blinks as long as it is not. Whoever falls is carried back by a green visitor in his saucer, gets a bit more help and goes on after about three seconds. A child who touches nothing still reaches the pool. On the slide from the moon steering never throws anybody out. On the higher ones it can, in a bend.
- **Arwen** sits on a unicorn ring, **River** on a dinosaur and **Bobbie** on a donut with sprinkles. All three wear a glass helmet that pops like a soap bubble when they reach the air. The other two wait in the pool and float to the winner for the last picture.
- **What makes it feel high.** The earth is a ball that grows during the whole ride, with clouds and countries on it, and only close to the ground it turns into fields with windmills and tulips. Things pass by at every distance: planets with faces, stones, a space station, northern lights, balloons and clouds, and the rest of the slide is visible far below. The distance on the screen falls the way it would in the real sky, from 40 trillion kilometres, “40 biljoen km” in Dutch, to 0 metres.
- Stars lie in rows that swing from side to side. A rainbow star, on the two higher slides only, counts as five. Striped pads give speed, and green slime on the higher slides takes some away.
- **Points go to the Top 10**: 10 for a star, 100 for a jump, 50 for a loop, 200 for a ride without a fall and a little for a quick ride. The higher slides count a quarter and a half more.
- These things were decided while building, and the creator has not confirmed them: the name, three heights that open one after another, the rings, the helmets, the saucer that helps, the planets with faces, the points, and the landing between tulips and windmills.
- **To tune it.** The three slides are at the bottom of `slide-track.js`, written with a pen that goes a few metres further with every word: `go`, `left`, `right`, `waves`, `loop`, `screw`, `jump`, `stars`, `pad`, `slime` and `tube`. `help` there says how firmly a slide holds its rider. The speed is in the first numbers of `slide-ride.js`. After a change run `sim.js maan` in the folder `tests/ruimteglijbaan`, outside the game. It lets seven riders of different skill go down in a second and warns when two parts of a slide come too close. The models, the painted earth and the pictures are made in the folder `glijbaan-bron`, outside the game.
- **Design lesson.** Height needs something to compare with. The earth alone looked like a picture on a wall. Planets, stones and the slide itself far below made it deep, and a camera that looks a little into the next bend lets a child see what is coming.

### Fietsen

- On 23 December 2026 the creator asked for **a game based on “bikerider”, with Arwen on a bicycle, River on a tricycle or Bobbie on a skateboard**, in the comic style for the backgrounds and for the bicycle and the tricycle, and **with a lot of different levels**. The word was read as a game seen from the side, with hills, jumps and keeping your balance, and the creator was told so. Levels, drawings, names and sounds are all original.
- **Ten worlds with six rides each**: Bloemenland, Herfstbos, Strand, Stad, Sneeuwberg, Dinoland, Snoepland, Toverbos, Speelkamer and Ruimte. Every world has its own landscape, its own things to ride through and to jump over, its own animal at the finish and its own vehicle, such as a raft, a big rubber duck, a crane, a ski lift, a long dinosaur, a toy train, a flying carpet or a saucer. A ride takes 25 to 50 seconds.
- **The bike goes by itself.** The space bar or a tap anywhere on the scene jumps, and once more in the air jumps again. → goes faster and ← slower. An arrow in the air makes a somersault.
- **Every ride gets to the finish**, also when nobody touches anything. Whoever falls into a hole floats back in a bubble and tries again, and the second time the bubble goes across. There are no hearts, no clock and no game over. A ball that rolls after the rider only takes them along for a moment. A magnet track in space pulls in whoever jumps towards it, and below every loop the ground goes on. Whoever gets no further for 18 seconds is carried across the next hole.
- **Three gold stars hang in every ride.** A star that was caught once stays on the map. All three in one ride give a crown. The first ride of every world is open, and each finish opens the next one, so a child can go to the dinosaurs or into space straight away.
- **“Zijwieltjes aan” is the help, and it is on at first.** The bike then turns itself the right way in the air. With “Zijwieltjes uit” the arrows really turn the bike, every full turn counts, and a crooked landing ends in a tumble with a jump back on the saddle. That is meant for older players.
- **Arwen** rides a pink bicycle with a basket of flowers and a unicorn horn on her helmet. **River** has a dinosaur tricycle with a tail and a helmet with spikes. **Bobbie** stands on a skateboard shaped like a bone. They are equally good. The two who do not ride wave at the start and cheer behind the finish. The map has the three faces, so another hero is one tap away.
- **Points go to the Top 10**, in one list for all rides: 100 for a star, 5 for a balloon, 10 for something that flies apart, 25 for a somersault and more for the next one in the same jump, and 100 for the finish.
- These things were decided while building, and the creator has not confirmed them: the name, the helmets, the ten worlds, the stars and crowns, the switch with the training wheels, no game over, and the points.
- **To change or add a ride**, write it in `bike-levels.js` with the pen of `bike-ride.js`. Every word goes a bit further to the right: `flat`, `hill`, `waves`, `kick`, `gap`, `loop`, `ribbon` (a magnet track), `spring`, `seesaw`, `boat`, `lift`, `fly`, `pads`, `wheel`, `cannon`, `door`, and `star`, `row` or `hop` for what hangs above it. The pen draws balloons along the path of a jump, so the jump can be read from them. The size of a jump and the speed are the first numbers of `bike-ride.js`. After a change run `passief.js`, `sterren.js` and `vallen.js` in the folder `tests/stuntfietsen`, outside the game. The first lets every ride end without a touch, the second looks for a way to each star, and the third sends wild tappers through every ride and names whoever falls through the ground or does not get there. All drawings are made by scripts in the folder `stuntfietsen-bron`, outside the game.
- **Design lesson.** Let the game ride and the child jump. With one button that works anywhere on the screen, a child of three has something nice happening from the first second, and the stars, the crowns and the somersaults leave something to master.

### Stickers plakken

- A white 1500 × 1000 sheet opens directly from the menu. No character selection, countdown, score or win condition. The starting sticker is the unicorn. The album holds reusable designs from all the games, at most nine to a sheet.
- Choose a sticker, tap empty paper repeatedly to stamp copies, or drag from the tray. Tap and drag a placed sticker to reposition it and bring it forward. Resize with minus and plus. Remove the selection with the bin or drag it to the bin. Repeated copies remain independent objects.
- **Turning a sticker** was a request of 23 December 2026. Drag the round blue knob at the corner of the selection, tap the turn button in the toolbar for 15°, hold it to keep turning, or press R. On a touch screen two fingers turn and resize together. A sticker settles by itself when it is almost upright or at a quarter turn.
- Kwast offers rainbow, pink, orange, yellow, green, blue, purple, lilac and an eraser. On the same day the creator asked for a brush **like the one in Photoshop, with a soft outside and without the stars**. A stroke has a solid heart and fades out at its edge. Keep glitter, gloss and outlines out of the paint. Three stroke widths are 16, 36 and 70 in sheet coordinates. With a mouse the cursor is a ring as wide as the brush. Erasing paint leaves stickers intact. New sheet, undo, redo and local autosave are part of the experience. The download control can export a PNG when the browser permits reading the canvas.
- **Design lesson.** Reuse the world the children already love. A new creature becomes more valuable when a child can also use it in a drawing later.

### Retired content

The creator first described changes to Zwaailicht and then explicitly asked to remove the game and its assets. The removal is the current direction. None of its code, art, sounds or scores are in this snapshot. Politie en boefje has an ambulance and a fire engine too, but the creator asked for it later as a new game, and everything in it was newly made. The shared crew sheet retains astronaut and racer rows only. The red helicopter is still used by Ballonvliegen and the album. Preserve it. Avoid restoring old game code from superseded patches. See section 10 for the old numeric ID.

Sterrensprint, the 2D race with game ID 4, was removed on 23 December 2026 at the creator’s request, together with `race.js` and its stickers. Autoracen took its place with new 3D cars and scenery, and uses the old racing sounds. The scenery in `roadside.webp` is now the background of Katapult schieten. The racer portraits in `crew.webp` are the example for the drivers in Autoracen. The creator also wanted the stickers of that scenery gone, so keep those trees, the windmill, the lighthouse and the castle out of the album. The lightning bolt sticker went too, because it was the turbo sign. Its icon in `index.html` is free for another game. A saved sheet opens without the Sterrensprint stickers it contained. Old Sterrensprint scores stay in the browser and are no longer shown.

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

A static HTML, CSS and JavaScript application using HTML Canvas 2D and Web Audio. Autoracen, Bouwen, Politie en boefje and Glijbaan also use WebGL through three.js, which is included as a local file. The collection can run from a local folder or a static web host such as GitHub Pages. There is no bundler, dependency installation, backend, game engine or remote asset service required to play. Earlier conversations discussed other technologies. The running collection is plain browser JavaScript. Keep the low-friction deployment unless a new request genuinely requires a change.

Paths in this guide are relative to the project root containing `index.html` and `.nojekyll`. Keep references relative so a Pages project in a subdirectory works. Preserve file name case on a case-sensitive host. All scripts and stylesheets in `index.html` share one cache suffix, `?v=kerst40` at inspection. Raise the number on all of them together whenever one of these files changes.

| File | Primary responsibilities | Inspect when adding |
| --- | --- | --- |
| `index.html` | Cover, inline SVG symbol sheet, menu, screens, canvases, touch controls container, score form, script order | New tile, canvas IDs, alternate screen or action icon |
| `style.css` | Shared artwork framing, typography, spacing, HUD, controls, responsive overrides | Tile identity, grid growth, guides, safe areas and touch reach |
| `music.js` | Shared `Sound` engine, music, cues, hero voices, motor, a switch each for music and effects, page visibility | New sounds and stopping loops on exits |
| `game.js` | Global helpers, `art`, `atlas`, `field`, `ctx`, `chosen`, `hero`, `thumbnails` and Ballonvliegen | New sprites, game art, thumbnail ownership |
| `arcade.js` | `arcade` dimensions, fitting, sky themes, paint, particles, hearts, status and `mapControls` | Most new action games |
| `characters.js` | `poses`, `crew`, `frame`, `actor`, `pilot`, `face`, `roadside`, `choiceArt` and path helpers | Hero portraits, poses and prop drawing |
| `bubbles.js` | `Bubbles`, wave physics, cooperative players, orb, ray, gem | Local two-player actions and bounded waves |
| `rescue.js` | `Rescue`, six paths, spring jumps, flags, creatures and magical scenery | Side-scrolling, checkpoints and stage progression |
| `space.js` | `Space`, `pace(level)`, the open route, spawns, shield, rocket and pods | Lane games, controls with cooldowns, endless difficulty |
| `tumble.js` | `Tumble`, a small physics engine with boxes, roofs, balls, friction and sleeping stacks. No drawing and no game rules | Games in which things fall, roll or pile up |
| `sling.js` | `Sling`, the three flyers, `kits`, block materials in `stuff`, the clouds, aiming with a finger and the camera | Pointer input in a scored game, generated levels |
| `circuit-tracks.js` | `Tracks`, the pen that builds a course from pieces, and the twelve courses with their cup times. No drawing | New courses |
| `circuit-drive.js` | `Drive`, rolling, jumping, landing, going back to a gate, the steering help and the practised driver `pilot`. No drawing | Handling and help for young children |
| `circuit-world.js` | `CircuitWorld`, the WebGL renderer, the four worlds, roads, cars, shadows and sparks | 3D scenery and light |
| `circuit.js` | `Circuit`, the game itself. Course map, countdown, camera, clock, hare, ghost, cups, menu pictures and stickers | A game with levels to choose from, or with times instead of points |
| `circuit.css` | Autoracen tile, course map, dashboard and cups | A screen with many buttons |
| `circuit-models.js` | The 3D models, their texture and the painted faces and outfits of the drivers, packed by a script from Blender models. Do not edit it by hand. The sources are outside the game, in the folder `racepret-bron` | New 3D models |
| `dig-art.js` | `DigArt`, every drawing of Graven. Bobbie with moving paws, tail and gear, the finds, friends, shop and basket | Small treasures and props, a character made of loose parts |
| `dig-ground.js` | `DigGround`, the layers, boulders and tunnels with their rounded edges. It keeps the picture in blocks of 6 × 6 tiles and repaints only what changed | A world that the player digs or builds |
| `dig.js` | `Dig`, the game itself. The garden, finding the way, energy, shop, friends, saving, sounds and the ending | A game with progress that is saved, tapping where to go |
| `dig.css` | Tile, cookies, backpack, shop and buttons of Graven | A shop or another card over the scene |
| `dressup.js` | `Dressup`, the dressing room. Coats, eyes and racks, coloring the fur, Bobbie’s movements, the six places, sounds, photos and saving | A character that changes color or clothes, a photo book |
| `dressup-art.js` | All drawings of Bobbie versieren as text: Bobbie in loose parts with maps for his fur, 33 things to wear and the dressing room. Packed by `export.py` in `versieren-bron`. Do not edit it by hand | New clothes |
| `dressup.css` | Tile, stage, wardrobe and photo book | A screen with a stage beside a cupboard, also upright |
| `blocks-world.js` | `BlockWorld`, the island of 24 × 24 columns, all kinds with their fixed numbers, where a piece lands, undo and packing an island for saving. No drawing | New blocks and pieces |
| `blocks-paint.js` | `BlockPaint`, the painted sides of the blocks, drawn in code on one sheet | How a block looks |
| `blocks-mesh.js` | `BlockMesh`, rounded blocks with soft shade in the corners, the loose pieces and the materials | 3D shapes and shaders |
| `blocks-scene.js` | `BlockScene`, the WebGL renderer, sky, water, shadow, night, sparks, the block under a finger and pictures of the island | 3D scenery, light and photos |
| `blocks-dog.js`, `blocks-life.js` | `BlockLife`, the twelve animals, the walking heroes and how they move and look | New animals |
| `blocks-walk.js`, `blocks-herd.js` | `BlockWalk`, walking, climbing, sliding and finding the way over blocks. `BlockHerd`, what heroes and animals do by themselves | Characters that live in a world a child builds |
| `blocks-sound.js` | `BlockSound`, a sound for every kind of block, animal voices, water and bells | Sounds that are calculated |
| `blocks-magic.js` | `BlockMagic`, the twelve surprises, rain and the rainbow | New surprises |
| `blocks-plans.js` | `BlockPlans`, the six examples | New examples |
| `blocks-art.js` | `BlockArt`, the boxes in `blokken.webp`, the menu tile, guide, hero cards, magic book and stickers | Small pictures of blocks and pieces |
| `blocks.js` | `Blocks`, the game itself. Trays, fingers and keys, camera, examples, saving, photos and the choice of islands | Building with touch, several saved worlds |
| `blocks-models.js` | The 3D models of the pieces, animals and heroes, packed by a script from Blender models. Do not edit it by hand. The sources are outside the game, in the folder `blokken-bron` | New 3D models |
| `blocks.css` | Tile, trays, magic book, photo and the choice of islands | A screen with a tray at the bottom |
| `city-map.js` | `CityMap`, the plan of the round town: streets, canals, bridges, houses, and the way to a goal. `use()` puts another town in its place. No drawing | Another street plan, finding a way |
| `city-town.js` | `CityTown`, builds the houses, quays, bridges and squares as triangles from that plan | Gables, shop fronts and buildings |
| `city-props.js` | `CityProps`, trees, lamps, bicycles, stalls, boats, name boards and the people who live there | What stands in the streets |
| `city-world.js` | `CityWorld`, the WebGL renderer, the four moments of the day, water, snow, shadow, sparks, and dissolving whatever comes too close to the camera | 3D scenery and light |
| `city-dog.js` | `BobbieRig`, how the 3D Bobbie stands, walks, runs, sits and barks. It knows nothing about drawing | Bobbie in another 3D game |
| `city-crew.js` | `CityCrew`, the ambulance, the fire engine, Bobbie, the animals, thieves, flames, townspeople and the water jet | Moving characters |
| `city-drive.js` | `CityDrive`, driving with all its help, and how thieves run away. No drawing | Handling, speed and help for young children |
| `city-sound.js` | `CitySound`, animal voices, sirens, water, church bells, a school bell and cheering children, all calculated | Animal voices |
| `city.js` | `City`, the game itself. Loading, rounds, the three missions, the party, camera, words on the screen, menu pictures and stickers | A new mission |
| `city-models.js` | The 3D models, packed by a script from Blender models. Do not edit it by hand. The sources are outside the game, in the folder `stadshelden-bron` | New 3D models |
| `city.css` | Tile, choice of maps, words on the screen and the curtain between scenes | Large, few words over a 3D scene |
| `weezenhof-data.js` | The shapes of the real neighborhood, packed by a script from open maps, 5 cm to a step. Under the ODbL. Do not edit it by hand. The sources are outside the game, in `stadshelden-bron/weezenhof` | Another real neighborhood |
| `weezenhof-map.js` | `CityWeezenhof`, the second town for `CityMap`: what is where, how much room there is, and the way to a goal over streets and footpaths. No drawing | Finding a way through real streets |
| `weezenhof-town.js` | `WeezenhofTown`, builds homes, flats, the school, shops, gardens, streets and ponds as triangles from those shapes | Dutch row houses, roofs, dormers and gardens |
| `weezenhof-props.js` | `WeezenhofProps`, trees, shrubs, parked cars, lamps, playground equipment, the tent and passers-by | What stands in a neighborhood |
| `weezenhof-jobs.js` | `WeezenhofJobs`, places for the jobs, the start and the party, with a free view for the camera. No drawing | Finding a good place for a camera |
| `weezenhof-world.js` | `WeezenhofWorld`, puts the neighborhood on the stage in squares of 60 m, while somebody drives through it | A world that is too large to build at once |
| `weezenhof-models.js` | 44 more 3D models, packed by a script. Do not edit it by hand. The sources are in `stadshelden-bron/models` | New 3D models |
| `learn-questions.js` | `LearnBank`, every Dutch word, question, fact and sentence of Leren. `spoken()` lists what has to be recorded | New questions |
| `learn-quiz.js` | `LearnQuiz`, makes a question that suits the age: 28 kinds with their wrong answers and drawings | A new kind of question |
| `learn-voice.js` | `LearnVoice`, speaks one text after another, plays sounds, tells how far a mouth is open, and waits as long as reading takes when there is no sound | Speech in another game |
| `learn-places.js` | `LearnPlaces`, what stands where in the five places and what it does after a tap | New things to tap |
| `learn-atlas.js` | The boxes of all drawings of Leren, written by `build.py` in the folder `leren-bron`, outside the game. Do not edit it by hand | New drawings |
| `learn.js` | `Learn`, the game itself. Map, walking, balloons, questions, stars, stamps, diploma, saving, menu pictures and stickers | A game with places to walk around in |
| `learn.css` | Tile, question cards, speech balloon and map buttons | Buttons with a picture, a talking helper |
| `slide-track.js` | `Slides`, the three slides and the pen that writes them: bends, loops, corkscrews, jumps, stars, pads and slime. No drawing, so it also runs in Node | A new slide, or a track with loops |
| `slide-ride.js` | `SlideRide`, how a ring slides, flies, falls and floats, and a rider without hands for the tests. No drawing | Handling, speed and help for young children |
| `slide-world.js` | `SlideWorld`, the WebGL renderer, the light, the starry sky, the earth that grows, and the slide itself | A sky from space down to the ground |
| `slide-crew.js` | `SlideCrew`, the three heroes on their rings with moving faces, the helmet, and the visitor in his saucer | Moving characters |
| `slide-sights.js` | `SlideSights`, everything beside the slide: planets, stones, space station, northern lights, clouds, fields, windmills, the garden and the pool, and the glitter | 3D scenery |
| `slide-sound.js` | `SlideSound`, wind, stars, jumps, loops, slime and the splash, all calculated | Wind that follows a speed |
| `slide.js` | `SlideGame`, the game itself. Loading, heights, the camera, words and counters, points, menu pictures and stickers | A game with a chase camera |
| `slide-models.js` | The 3D models and the painted sky and maps, packed by a script. Do not edit it by hand. The sources are outside the game, in the folder `glijbaan-bron` | New 3D models or maps |
| `slide.css` | Tile, choice of heights, counters and words | Counters over a 3D scene |
| `bike-ride.js` | `BikeRide`, the pen that turns a ride into paths and things, and how a rider rolls, jumps, falls and is carried back. No drawing, so it also runs in Node | A track with hills, loops and moving pieces |
| `bike-levels.js` | `BikeLevels`, the ten worlds with their look and their sixty rides | A new ride or a new world |
| `bike-view.js` | `BikeView`, everything that is drawn during a ride: backdrop, ground, bridges, water, plants and the riders | Drawing along a curved path |
| `bike-art.js` | `BikeArt`, where every drawing lies in the sheets. Made by a script, do not edit it by hand. The sources are outside the game, in the folder `stuntfietsen-bron` | New drawings for this game |
| `bike.js` | `Bike`, the game itself: the map, the camera, sounds, dust and confetti, saving, the result, menu pictures and stickers | A game with a map of levels |
| `bike.css` | Tile, map, stars and words | A map that fits every screen |
| `three.min.js` | three.js 0.188.0 under the MIT License. Only the parts that Autoracen uses, as one classic script. Bouwen, Politie en boefje and Glijbaan need no others | Updating the library |
| `album.js` | `makeAlbum()`, named pages and draws keyed by stable ID | Each reusable new element or menu illustration |
| `stickers.js` | `Stickers`, sheet, pointer capture, turning, the brush, layers, history, save, export | Direct manipulation and separate creative screens |
| `stickers.css` | Sticker-specific responsive paper, controls, tray and palette | More pages or altered tray dimensions |
| `scores.js` | `Scores`, local top tens with points or times, who was played, optional names, end image and congratulations | New game score key, prize, victory and board |
| `main.js` | Game registry, state transitions, guides, hero selection, animation, input, asset loading | All modes and screens |
| `assets/` | Thirty-seven current local WebP files and thirty more in `fiets/`, an MP3 for each hero voice, and the voice of Juf Mol with the sounds of Leren in seven scripts | New local images, sheet dimensions, crop references |
| `.nojekyll` | Static Pages deployment marker | Preserve when packaging the project |

**Classic script order in the snapshot**

1. `music.js`
2. `game.js`
3. `arcade.js`
4. `characters.js`
5. `space.js`
6. `tumble.js`
7. `sling.js`
8. `dig-art.js`
9. `dig-ground.js`
10. `dig.js`
11. `album.js`
12. `stickers.js`
13. `bubbles.js`
14. `rescue.js`
15. `scores.js`
16. `circuit-tracks.js`
17. `circuit-drive.js`
18. `circuit-world.js`
19. `circuit.js`
20. `dressup.js`
21. `blocks-world.js`
22. `blocks-paint.js`
23. `blocks-mesh.js`
24. `blocks-scene.js`
25. `blocks-dog.js`
26. `blocks-life.js`
27. `blocks-walk.js`
28. `blocks-herd.js`
29. `blocks-sound.js`
30. `blocks-magic.js`
31. `blocks-plans.js`
32. `blocks-art.js`
33. `blocks.js`
34. `city.js`
35. `learn-atlas.js`
36. `learn-questions.js`
37. `learn-voice.js`
38. `learn-quiz.js`
39. `learn-places.js`
40. `learn.js`
41. `slide-track.js`
42. `slide.js`
43. `bike-art.js`
44. `bike-ride.js`
45. `bike-levels.js`
46. `bike-view.js`
47. `bike.js`
48. `main.js`

`three.min.js` and `circuit-models.js` are together 3.3 MB and are not in this list. `Circuit.load()` adds them to the page the first time someone picks Autoracen, with the same cache suffix. They are ordinary scripts with the texture inside, so they also load when `index.html` is opened straight from a folder. A WebGL texture from a separate image file would be refused there. Bouwen adds `blocks-models.js`, 2 MB, and `three.min.js` in the same way when the choice of islands opens. Politie en boefje needs the same two files, its own `city-models.js` of 4.7 MB and eight small `city-*.js` files. `City` starts fetching them as soon as somebody presses the tile, so most of it is there by the time a hero is chosen. The seven `weezenhof-*.js` files, 1.2 MB, follow when the choice of maps opens. Glijbaan fetches `three.min.js`, the models of Autoracen and Bouwen, its own `slide-models.js` of 1.3 MB and five small `slide-*.js` files in the same way, from the moment its tile is pressed. A game first looks whether another one has already loaded a file, because a second copy would stop on its double name. `dressup-art.js`, 1.5 MB, works the same way. `Dressup.open()` adds it the first time somebody opens the dressing room. Its pictures are inside the script, because a page that is opened from a folder may not read the pixels of a separate image, and coloring the fur needs them.

Fietsen loads the three pictures of a world, about 650 KB, when the map shows that world. The last three worlds stay in memory.

Leren loads its map and its voice when a child starts it, and a painting with its loose pieces and texts when a child walks to a place. Two places stay in memory. The recordings are MP3 written as text in `assets/leren-stem-*.js`, because a page that is opened from a folder may load a script but may not read a sound file.

All scripts load below the DOM. Top-level `const` and `let` names are shared lexical bindings across the classic scripts. For instance, `Space` can be available by name while `window.Space` is undefined. Preserve strict mode, wrap each new game in its own closure and export only the needed methods. A helper declared in a later script is safe to call after initialization. An eager invocation at module definition time can fail. The studio creates the album on first open.

### Startup, menus and navigation

1. `load()` in `main.js` configures the audio icon, loads and decodes each image with `Promise.all`, stores them under `art` and calls `thumbnails()`. The cover and logo use existing DOM images. The remaining images use `new Image()` and relative URLs. A missing, undecodable or badly named asset can block the whole collection. A thrown error in a tile renderer can do the same.
2. After loading, `ready` becomes true, the loader gives way to `#start` and the single animation loop begins. A load failure offers “Opnieuw laden”. Check the browser console and requests before investigating input.
3. Scored flow is `cover → games → heroes → guide → run → end`. Autoracen shows `tracks`, its course map, between `guide` and `run`. Politie en boefje shows `towns`, the choice of maps, in that place. Bouwen shows `lands`, the choice of islands, in that place, and never reaches `end`. Leren has its map inside `run` and never reaches `end` either. Glijbaan shows `heights`, the choice of where to start, between `guide` and `run`. Fietsen shows `stunts`, the map with its rides, in that place. `run → rest → resume` returns to the same run. `resume` is an instruction passed to `go`. It resolves to `run` with a resize instead of a fresh start.
4. `ranking` can open from the game menu or the result. `boardFrom` preserves the way back. Returning to the result redraws it without scoring the run twice. `games → studio → games` and `games → dressup → games` bypass the arcade registry.
5. **The menu shows eight tiles at a time.** `makePages()` in `main.js` deals the tiles in `#games .tiles` out over pages of eight, in the order of `index.html`. With more than eight the arrows and dots of `#pager` appear beside Top 10. `turnPage(n)` shows a page and makes the others `inert`, so a pointer, the arrow keys and a screen reader skip them. A sideways swipe works too. The page is remembered when a child comes back to the menu.
   - **The next games already show at the right edge**, under a pale veil: the first two of the next page in landscape, the first four on an upright screen, one beside each row. `stack()` works out their places and `style.css` moves them there (`.next`). They are the real tiles of the next page, so nothing has to be drawn twice. The last column of the page before shows at the left edge in the same way (`.prev`).
   - `#peek` at the right and `#peekBack` at the left lie on top of them. A click or tap there turns the page, and so does a mouse that rests there for 180 ms. The mouse must come from elsewhere first, so one visit turns one page. Right after a turn, clicks on the tiles are ignored for half a second, so a double click never starts a game by accident.
6. The central `go(name)` releases input, hides the previous section, sets `screenName` and `#app.dataset.screen`, updates overlay visibility, handles audio and calls the right hooks. Use it for transitions. Keep `backTo` and `back()` in sync with any new screen.
7. `data-game` selects a scored game, resets player count and opens the hero picker. `data-hero` sets `chosen`. `data-players` is specific to co-op selection. `data-go` performs named navigation. `data-key` marks live controls and bypasses ordinary button clicks.
8. `isField` currently covers `run`, `rest` and `end`. They share the visible world canvas. Autoracen has a canvas of its own, `#circuit`, and its dashboard `#race` replaces the hearts and points. Bouwen has the canvas `#blocks` and its buttons in `#build`, both made by `blocks.js`. Politie en boefje has the canvas `#city` and its words in `#town`. Leren draws on the shared canvas and has its buttons, question cards and speech balloon in `#learn`, made by `learn.js`. Glijbaan has the canvas `#glide` and its counters and words in `#g-hud`, made by `slide.js`. Fietsen draws on the shared canvas and has its stars, its way to the finish and its words in `#stuntHud`. A resize can call game code while paused or showing results. Drawing must be safe even after a run ends.
9. The `#return` button and `#tools` sit above the active screen. The pause button is `#hold`, `#music` switches the music and `#effects` the sound effects, fullscreen is `#full`, and `#redo` starts a race again. That makes three buttons on most screens and up to four during a game. On an upright phone the title of the menu, the course map, the dressing room and the sticker studio moves aside for them, and Autoracen and Politie en boefje put the two sound buttons on a second row. Measure the space of a new top bar on a phone 320 pixels wide. Keep ordinary exits reachable when fullscreen is unavailable.

### Arcade module contract

| Method | When it is called | Obligations |
| --- | --- | --- |
| `start()` | Each new run or replay | Call `fitArcade()` for an arcade mode, initialize all state fresh, reset status, cooldowns and particle arrays |
| `resize()` | Rotation, browser resize, resume and some returns | Refit, keep progression, remap positions if needed, avoid reinitializing scores or the level |
| `update(dt, inputs)` | Zero or more fixed simulation steps per frame | Advance seconds, handle controls, collect and collide, trigger one-shot effects and one end transition |
| `draw()` | Entry, render frames, resizes and pause/result redraws | Render to shared `ctx`, isolate transforms and keep gameplay state stable |
| `guide(touch)` | Guide for newer modes | Return `[goal, deviceInstruction, hint]` as three Dutch strings |
| `preview(c,t)` | Guide frame, time in seconds | Use the passed 400 × 540 context. No run state, scoring, effects or audio required. Draw a useful frame at zero. |
| `tile(c)` | Thumbnail creation, for every registered game that has one | Use the passed 500 × 452 context. Draw before any character has been selected. |
| `prize(c)` | Results for indices 3 and up | Draw a centered 380 × 300 prize with the actual hero |
| `result()` | Fresh transition to the results | Return `{points, stars, detail, win}`. Leave `stars` out if the game has none, and the result shows no star. Use safe nonnegative integers for counts and a short Dutch string for detail. Optional are `title`, `labels` above the two numbers and `table`, a text such as `7-tuinpad` for a top ten of times in milliseconds in which the lowest wins. |
| Optional `list()` | Entry of the course map | A game that has this method shows the `tracks` screen after the guide. The method fills the screen, and choosing a course calls `go('run')`. |
| Optional `lobby` | Together with `list()` | The name of another screen to show there instead of `tracks`, such as `lands`. The screen also needs a place in `backTo` and in the visibility of `#return` in `main.js`. |
| Optional `hearts: false` | Entry of a run | Hides the heart row for a game without lives |
| Optional `scored: false` | The Top 10 | Leaves a game without points out of the Top 10. If the Top 10 is opened from that game, it starts at Ballonvliegen. |
| Optional `buttons: false` | Entry of a run | Leaves out the on-screen buttons for a game that is played directly on the scene. The module adds its own pointer listeners to `#run` and ignores them while another game is active. |
| Optional drawing helpers | Album, preview, menu and live scene | Accept context, position, size, variant and time explicitly. Keep the same subject recognizable at several scales. |

The oldest modes are specialized. Ballonvliegen is adapted inline. Bellenpret and Red de eenhoorn get guide text and tile art from shared files. Space is the clearest example of the newer contract. A new mode should use the more complete interface.

### Update timing and input

- `animate(now)` clamps the frame gap to .06 seconds, keeps an accumulator and updates at `1/120` second per step. Rendering follows. Use time in seconds rather than frame counts. Keep one animation loop. Avoid starting timers that continue during pause or after changing screens.
- `inputs` is an array of `{axis, fire}`, one object per current player. `axis` is −1, 0 or +1. `fire` includes held controls and short taps. Inputs are sampled once per frame. A single physical press can appear in several simulation steps. Use a cooldown, edge detection or a buffer for discrete actions.
- `held` tracks keyboard codes, `pointers` tracks pointer IDs and `taps` preserves short actions. `#run` captures pointers and uses `document.elementFromPoint` to identify buttons while sliding. Codes `0L`, `0R`, `0F` and `1L`, `1R`, `1F` are scoped to a player. Only Ballonvliegen, Autoracen and Politie en boefje have a whole-screen left/right fallback. In Fietsen a tap anywhere on the scene is the action button, also while another finger rests on the screen, and a finger that slides off an arrow keeps that arrow. Katapult schieten and Graven have their own pointer listeners on `#run`, guarded by `playing()` and `mine()`. Bouwen has them too, guarded by `free()`, and so has Politie en boefje, guarded by a `mine()` of its own, for pointing at a flame. Graven also has buttons of its own, with the codes `0U`, `0D` and `0H`. Clean up on pointer up, cancellation, capture loss, blur and navigation.
- `release()` clears the shared input. Blur or a hidden page automatically pauses active arcade play. `Sound.visibility()` handles background audio. Do not let a key held while leaving the guide immediately trigger a dangerous action.
- An end animation should have its own small state or countdown in `update`. Once the goal is complete, stop counting collisions and score changes, play the celebration once, then call `go('end')` once. Preserve all data needed for `draw()` and `result()` after that call.

| Player or context | Left / right | Action or navigation |
| --- | --- | --- |
| Solo | A / D or ← / → | W, Space, ↑, Enter or numpad Enter in action modes |
| Bellenpret player 1 | A / D | W or Space |
| Bellenpret player 2 | ← / → | ↑, Enter or numpad Enter |
| Autoracen | A / D or ← / → | ↓, S or Space brakes, R or Backspace goes back to the last gate, Enter or Delete starts again |
| Graven | A / D or ← / → | ↓ or S digs, ↑ or W flies, Space or Enter flies home and opens the shop there |
| Bouwen, building | Arrows or W A S D move the pointer | Space or Enter does what a tap does. 1 to 5 choose a tray, comma and period an item. Q and E turn the island, + and − zoom, Z steps through three distances, R turns the last piece, N is night, F makes a photo, L starts walking, Ctrl/Cmd-Z takes a step back |
| Bouwen, walking | Arrows or W A S D | Space jumps, Enter or L goes back to building |
| Politie en boefje | A / D or ← / → | Space, ↑, W or Enter gives the siren or the bark, strokes and sprays. ↓ or S brakes. The arrows choose a flame |
| Glijbaan | A / D or ← / → | ↑, W or Space goes faster, ↓ or S brakes. A key or a tap skips the opening |
| Fietsen | A / D or ← / → goes slower or faster, and makes a somersault in the air | Space, ↑, W or Enter jumps, and jumps again in the air. On the map Enter starts the ride where the rider waits |
| Pointer or touch | Blue directional buttons, the two screen halves in Ballonvliegen, Autoracen, Politie en boefje and Glijbaan, where both halves together go faster, pulling the hero back in Katapult schieten, or tapping the ground in Graven | Pink action button where present, two packs for co-op. A tap in the air in Katapult schieten. A tap anywhere in Fietsen |
| Menus | Arrows move focus | Enter or Space activates, Escape returns, M toggles audio |
| Live play | As above | Escape or P pauses, P or Back can resume from pause |
| Sticker studio | Select a placed item and use arrows, Shift for larger steps | R turns it 15° and Shift-R turns it back, Delete or Backspace removes, Ctrl/Cmd-Z undoes, Shift-Z with modifier or Ctrl/Cmd-Y redoes, Escape returns |
| Bobbie versieren | Arrows move from button to button | Enter or Space puts something on, Ctrl/Cmd-Z takes a step back, Escape closes the photo book and then returns |

Ballonvliegen uses only `axis` in its simulation. Preserve its special run behavior if adjusting the keyboard dispatcher. The existing screen bindings handle input fields separately. A creative screen with keys of its own needs a similar explicit keyboard routing branch so the generic menu shortcuts do not activate the wrong button. Bobbie versieren consists of ordinary buttons, so the generic arrows work there. Bouwen and Glijbaan listen for keys before `main.js` does and stop the ones that they use.

### Coordinates, scale and performance

- `field` is the visible `#world` canvas. `ctx` is its 2D context. `fitArcade()` uses the visible CSS aspect ratio and limits resolution to the smaller of device scale, 2 and `2400 / field.clientWidth`. It resets canvas size and the logical transform. Perform it on start and resize.
- Arcade width `w = clamp(800 × aspect, 580, 2070)`. Height `h = w / aspect`. The logical floor reserves bottom room for the visible controls. Use `arcade.floor`, especially in portrait. The world extends behind the UI.
- Prefer fractions for lanes, route positions, parallax and progress. When storing absolute positions, save the old dimensions before fitting, then remap all players, items, shots and velocities where appropriate. Bellenpret provides a working example. Red de eenhoorn keeps world coordinates and adjusts the camera.
- For direct touch, convert each pointer through the current canvas bounding rectangle. For sheet coordinates, `x = (clientX - rect.left) × sheet.width / rect.width` and similarly for y. For a fitted world, substitute `arcade.w` and `arcade.h`. Do not multiply by device scale again.
- Browser canvas usually increases y downward. Ballonvliegen and the platform adventure use height above a surface for physics. Explicitly convert at rendering time. Rescue particles are flipped with a local transform. A positive jump velocity there is upward.
- Keep an upper bound on spawned objects, particles and cached frames. Cull objects outside the active window. Cache expensive cutouts, avoid repeated DOM writes during 120 Hz steps and keep expensive shadow or filter operations local. Draw data should be independent of refresh rate.
- Autoracen draws with WebGL. `CircuitWorld.build(def)` puts a whole course in a few meshes, uses instances for trees and props, and first clears the previous course from memory. `Circuit` measures the time per frame and lowers the number of pixels on a slow device. Where that does not help, such as on a phone that saves its battery and shows 30 pictures a second anyway, the sharp picture comes back. Without WebGL the course map says so and the other games keep working.
- Bouwen also draws with WebGL. The island is divided into 19 parts, and after a change only the parts around it are made again. Trees, lamps, animals and heroes are instances, the shadow is only drawn again when something has changed, and the picture gets coarser on a slow device. `BlockScene.close()` gives all memory back in the menu. In the test container, without a graphics card, a finished castle with 24 animals took 108 draw calls and 270,000 triangles.
- Politie en boefje draws its whole town with WebGL in a few large meshes, and everything that occurs often as instances. The shadow is drawn once for each moment of the day. `adapt()` in `city.js` makes the picture coarser on a slow device. If that hardly helps, it brings the sharp picture back, because a phone that saves its battery shows 30 pictures a second at any sharpness. A phone gets a smaller shadow and fewer details and draws 341,000 triangles in 93 draw calls, a computer 547,000 in 117. `CityWorld.close()` gives the memory back when another 3D game starts, so there is one 3D world at a time. Weezenhof is too large for that and is cut into 992 squares of 60 m. `weezenhof-world.js` builds them in small steps while somebody drives, a plain version first and a detailed one close by, and the shadow moves along. All squares together are 403,000 triangles in the plain version and 965,000 in the detailed one, and only part of them is in the picture. In the test container a picture of Weezenhof took a third less time than one of Amsterdam.
- Glijbaan draws with WebGL too. The earth, the sky and the northern lights are painted by the shader of one big ball, so they cost the same at any height. The slide is one mesh of long strips, and clouds, trees, houses and stars are instances. A whole ride stays below 345 draw calls and 730,000 triangles, and usually needs about 160 and 380,000. `adapt()` in `slide.js` makes the picture coarser on a slow device and sharp again when that does not help. `SlideWorld.close()` gives the memory back in the menu.
- Fietsen draws with Canvas 2D. A world is a wide painting far away and a wide strip in front of it, which both repeat, and one sheet with loose drawings. The ground is one shape filled with a tile, and grass, boards and rails are strips that are laid along the path in short pieces. Only what is in view is drawn. A picture takes about as long as one of Graven or Katapult schieten. `pace()` in `bike.js` lowers the number of pixels on a slow device and brings the sharp picture back when that does not help.
- **Traps in the 3D games.** Load `three.min.js` and `circuit-models.js` only when `THREE` or `CircuitModels` does not exist yet, because a second load stops on the double name. Wait for the painted sheets in `gl.ready` before the first picture, otherwise the faces are black. An object scaled down to almost nothing leaves a dark dot, because its contour keeps its width, so move it far away instead. On a track with loopings, search for the rider only around the last known place and let the camera follow a smoothed up direction. Lay the landing of a jump where a rider at that speed comes down, a little early and low.
- Save and restore around clipping, mirroring, rotation, transparency, composite modes and shadows. Restore any line styles or transforms a helper is not designed to own. A leaked alpha or clip can make every later sprite seem broken.

## 7. The art inventory

All thirty-four pictures live in `assets/`, next to `arwen.mp3`, `river.mp3`, `bobbie.mp3` and the seven `leren-stem-*.js` from chapter 8. Native dimensions below were read from the working files. The loader keys omit the extension. When handing off to an illustrator, show the supplied cover, players, poses and garden together. Include the relevant cockpit or object sheet when the activity calls for it.

| File | Native pixels | Alpha channel | Contents |
| --- | --- | --- | --- |
| `blokken.webp` | 2048 × 1804 | Yes | Pictures of the 3D models of Bouwen: every block, piece and animal for the trays, the signs of the trays, four islands, six examples, the menu tile, the guide, the hero cards and six stickers. The boxes are at the top of `blocks-art.js`. Made with `pictures/` in `blokken-bron`. |
| `blue.webp` | 470 × 598 | Yes | Blue balloon used by River and Bobbie. Preserve the supplied artwork for the existing design. |
| `cover.webp` | 1672 × 941 | No | Title illustration with the running trio at right and open sky at left. |
| `crew.webp` | 1254 × 815 | Yes | Three astronaut portraits and three racer portraits. No game draws the racers themselves, but the 3D drivers of Autoracen were made after them. The older lower row was removed. |
| `fietsers.webp` | 1500 × 1620 | Yes | The three riders of Fietsen in loose parts: Arwen, River and Bobbie with their helmets, arms, legs, hair and ears, and the bicycle, the dinosaur tricycle and the skateboard. Made from the faces and poses of the other sheets, enlarged and painted by a script. The boxes are in `BikeArt.riders`. |
| `fietskaart.webp` | 1328 × 884 | No | The menu tile of Fietsen, ten round pictures for the worlds, 160 × 160 each, and three scenes behind the riders on the hero cards. Baked from the game itself. |
| `fietsspullen.webp` | 1400 × 1275 | Yes | What every world of Fietsen uses: balloons, the gold star, crown, start, finish, trampoline, cannon, signs, boxes and the bubble. The boxes are in `BikeArt.things`. |
| `fiets/` | Thirty files | | Three for each of the ten worlds. `bloemen-ver.webp` is the painting far away, about 2640 × 1100, `bloemen-midden.webp` the strip in front of it, about 2760 × 920 with a transparent sky, and `bloemen.webp` the sheet with the ground, bridges, plants, animals and vehicles, 1600 wide. The other worlds are `herfst`, `strand`, `stad`, `sneeuw`, `dino`, `snoep`, `tover`, `speelkamer` and `ruimte`. |
| `flyers.webp` | 1400 × 960 | Yes | Heroes for Katapult schieten. Galloping unicorn in four phases, Arwen as its rider and River in his airplane, both also cheering, running Bobbie in four phases and his whole tail, once sharp and once smeared for speed. The cells and anchors are listed at the top of `sling.js`. |
| `friends.webp` | 1280 × 853 | Yes | Rabbit, squirrel, unicorn, red helicopter, yellow biplane and friendly saucer. |
| `garden.webp` | 1672 × 941 | No | Sunlit cottage, birdhouse, flowers, lawn, path, wooden gate and trees. Good home scene. |
| `glijbaan.webp` | 1560 × 1780 | Yes | Pictures of the 3D models of Glijbaan for the menu tile, the hero cards, the explanation, the three heights, the prize and nine stickers, 16 in all. The boxes are in `boxes` in `slide.js`. Made with `pictures/` in `glijbaan-bron`. |
| `graven.webp` | 576 × 422 | Yes | Bobbie for Graven in loose parts, made from his running pose in `poses.webp`. Body, head awake and asleep, tail and two front paws, below a strip of grass that repeats sideways. At the bottom his tail as a helicopter: the upright part, the turning tip and the same tip smeared by its speed. The boxes and joints are at the top of `dig-art.js`. |
| `grond.webp` | 2048 × 1024 | No | Eight textures of 512 × 512 that repeat in both directions. Garden soil, clay, sand, ice, crystal, fire, rock and cave. |
| `kaarten.webp` | 1800 × 564 | No | Pictures of Amsterdam and Weezenhof for the choice of maps in Politie en boefje, 900 × 564 each. Loaded when that choice opens. Made with `cards.sh` in `stadshelden-bron/weezenhof/pictures`. |
| `leren.webp` | 1482 × 1256 | Yes | Juf Mol in loose parts with her molehill, the balloon, the five framed pictures of the map, a few animals and things for the menu tile, the hero cards, the stamps and the stickers. The only sheet of Leren that loads with the menu. |
| `leren-dorp.webp` | 1600 × 1200 | No | The meadow behind the map of Leren. |
| `leren-kaartjes.webp` | 2692 × 2689 | Yes | 163 answer pictures, at most 228 × 228 each: animals, food, clothes, vehicles, tools, weather, faces, shapes and balloons. The wind is the cloud with a face, drawn in code. |
| `leren-straat.webp`, `leren-speeltuin.webp`, `leren-school.webp`, `leren-apenstad.webp`, `leren-boerderij.webp` | 3600 × 1200 each | No | The five places of Leren, for 2400 × 800 units. |
| `leren-dingen-straat.webp`, `-speeltuin`, `-school`, `-apenstad`, `-boerderij` | At most 1484 × 1081 | Yes | What moves in each of the five places. The boxes and joints are in `learn-atlas.js`. |
| `logo.webp` | 1050 × 960 | Yes | Illustrated Dutch wordmark. Keep clear of the main characters. |
| `pink.webp` | 480 × 640 | Yes | Pink cat-unicorn balloon for Arwen. |
| `players.webp` | 1560 × 624 | Yes | The three airborne hero cutouts in Arwen, River, Bobbie order. |
| `poses.webp` | 1254 × 1254 | Yes | Three rows of four full-body action poses. Use native source pixels. |
| `racebanen.webp` | 1600 × 675 | No | Aerial pictures of the twelve courses for the course map, four in a row, 400 × 225 each. Loaded when the course map opens. |
| `racepret.webp` | 2040 × 1478 | Yes | Pictures of the 3D models for menus and stickers. Three cars with their drivers from the front and from behind, the hare, the tile, windmill, looping, finish, balloon, snail and castle. The boxes are in `boxes` in `circuit.js`. |
| `roadside.webp` | 1536 × 1024 | Yes | Three trees above a windmill, lighthouse and castle. |
| `sky.webp` | 1254 × 1254 | Yes | Cloud, grass island, friendly Moon, smiling sun and gold star. |
| `stad.webp` | 2000 × 1850 | Yes | Pictures of the 3D models of Politie en boefje for the menu tile, the hero cards, the explanation, the prize and eighteen stickers, 36 in all. The boxes are in `boxes` in `city.js`. Made with `pictures/` in `stadshelden-bron`. |
| `stars.webp` | 1672 × 941 | No | Painted blue-violet star field and diagonal luminous Milky Way. |
| `versieren.webp` | 1080 × 1080 | Yes | Nine dressed-up Bobbies for the menu tile and the stickers, in cells of 360 × 360. Made with `portraits.cjs` in `versieren-bron`. The large Bobbie, his clothes and the dressing room are not in this folder but in `dressup-art.js`. |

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

The art direction may call for a left-facing pose. Mirror the character around a stable anchor with `translate` and `scale(-1,1)`. Restore any asymmetric detail that should still face the reader. Ballonvliegen handles the balloon separately when flipping the body.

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
| `hero(c,id,x,y,size,t,dir=1,tilt=0,vy=225)` | Ballonvliegen hero and balloon. `size` is a multiplier. Negative `vy` selects the hanging pose. |
| `face(c,id,x,y,size)` | Round portrait from the cover around `x,y`, with a ring in the hero’s color. Without a known `id` it shows a question mark. |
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
| `Space` | `ship(c,x,y,k,id,t,turn,joy)`, `pod(c,x,y,r,id,t)`, `obstacle(c,kind,x,y,t)` and `hazards` | Pod IDs 0, 1, 2 are rabbit, squirrel and unicorn. Ship IDs use hero order. Hazards are `rock`, `satellite`, `comet`, `storm`, `meteor`, `spikes`. |
| `Sling` | `portrait(c,id)` and `stickers`, a list of `[key, label, draw]` | Both work without a running game. The propeller, the tail rotor, the clouds, the slingshot and all blocks are drawn in code. |
| `Circuit` | `portrait(c,id)`, `tile(c)` and `stickers`, a list of `[key, label, draw]` | All work without a running game and without the 3D library, because they use `racepret.webp`. The cup is drawn in code. |
| `DigArt` | `dog(c,x,y,T,{move,dir,tilt,t,gear,fill})`, `finds[n].draw(c)`, `wishes.teddy.draw(c)`, `egg`, `dino`, `dragon`, `chest`, `goldenBone`, `stall`, `basket` | `T` is the size of a tile and Bobbie is about as long. `move` is `sit`, `run`, `dig`, `fly`, `fall`, `sleep` or `cheer`. Finds are drawn around 0,0 in a square of 100, friends stand with their feet at 0,0. |
| `Dig` | `portrait(c,id)`, `tile(c)` and `stickers`, a list of `[key, label, draw]` | All work without a running game. |
| `Dressup` | `tile(c)` and `stickers`, a list of `[key, label, draw]`. Also `portrait(c,look,size,pose)` and `paint(c,look,w,h)` | The first two always work. The last two draw any outfit, without and with the place around it, but only after the dressing room has been opened once. |
| `BlockArt` | `icon(c,key,x,y,size)`, `island(c,soil)`, `plan(c,key)`, `portrait(c,id)`, `tile(c)` and `stickers`, a list of `[key, label, draw]` | All work without a running game and without the 3D library, because they use `blokken.webp`. `icon` takes the keys of `trays` in `blocks.js`, such as `baksteen`, `boom2` or `konijn`. |
| `Learn` | `portrait(c,id)`, `tile(c)` and `stickers`, a list of `[key, label, draw]` | All work without a running game, because they only use `leren.webp`. |
| `SlideGame` | `portrait(c,id)`, `tile(c)` and `stickers`, a list of `[key, label, draw]` | All work without a running game and without the 3D library, because they use `glijbaan.webp`. |
| `BikeView` | `rider(c,id,{t,v,crank,wheel,air,cheer,help})` and `put(c,null,name,x,y,size,turn)` | The rider stands on 0,0 and is 155 to 180 high. `put` draws a thing of `fietsspullen.webp`, such as `ster`, `finish` or `ballon3`. With the sheet of a world from `BikeView.load(id)` instead of `null` it draws what belongs to that world. |
| `Bike` | `portrait(c,id)`, `tile(c)` and `stickers`, a list of `[key, label, draw]` | All work without a running game. |
| `game.js` | `trafficSprite(c,x,y,scale,dir,t,cycle)`, `planets(c,h,t,w)` | Cycle modulo 3 gives red rocket, saucer, blue rocket. Planets are positioned from world height. See the isolated transforms in `album.js`. |

**When sharing a renderer**, make every variable it uses explicit. A prior extraction of the rocket renderer briefly relied on a phase variable defined only in its old caller. Both a later sticker page and high-altitude Ballonvliegen could break while the main menu still looked fine. Test each extracted function in the original game and in an album opened immediately after loading.

### Adding new art without breaking the collection

1. Inspect at least one approved hero and one approved background at the intended display scale. Decide whether an existing cutout plus a new prop and pose is enough.
2. Keep the master art separate from the web-sized image. Give a new game a short, descriptive, lowercase asset name. Avoid introducing extra trailing spaces, case variations or machine paths.
3. For a sprite sheet, record whether its crop table is in native or design coordinates. Preserve full outlines and leave gutters. Check all source bounds programmatically. Verify the actual WebP has transparency where expected.
4. Register the art key in `main.js` loading, define the rectangle or native frame in the appropriate module, then reuse it in the chosen game, guide, tile, prize and album. Remember that a bad load can keep the cover from opening.
5. Check natural height and width, tile crop, in-game footprint, tiny sticker, near-white and night backgrounds, orientation and all three heroes. Test from a Pages-like subpath as well as a local copy.
6. Keep art sources and rights understood. Use only material the creator supplied or approved for this project and suitable original additions. Avoid publishing reference photos, large working files or internal scratch assets.

## 8. Sound, scores and persistence

### The sound of the world

The family requested more effects, and the collection already has a strong musical identity. The current `music.js` describes a locally synthesized 32-bar arrangement at 105 BPM, inspired by the opening motif of “Unity” by TheFatRat. The engine creates its own lead, chord bed, bass and percussion using Web Audio. Only the voices of the heroes are sound files. The creator compared it with a newly written song on 23 December 2026 and chose to keep this one. Preserve the existing player and use original short cues when extending it.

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
- **Music and sound effects have a button each**, which the creator asked for on 23 December 2026. A button turns grey with a cross when its sound is off. With both off the game is silent, and the M key does that in one go and brings back what was on. `Sound.toggle('music')` and `Sound.toggle('effects')` switch one of them, `Sound.isOn(kind)` tells the state.
- **The hero calls when a child picks them for a game**, a request of the same day: Arwen cheers “Jeeeej!”, River says “Wow!” and Bobbie barks happily. `Sound.voice(id)` plays `assets/arwen.mp3`, `river.mp3` or `bobbie.mp3`. It takes the place of the tap sound, because the two together make the word hard to hear. The two voices were made with a computer, not after a real child. Bobbie’s bark is a real miniature dachshund, cut from “Miniature Dachshund Bark - Indoors” by Ligidium (Freesound 192236, CC0) in the collection ESC-10 by Karol J. Piczak (CC BY 3.0). Keep this credit as long as the bark is in the game. **To use a recording, save it as an MP3 under the same name**, about a second long and without silence at the start. `stemmen-bron`, outside the game, has a script that cuts and levels a recording, and the scripts and licenses of the present sounds.
- A game that makes its own sounds connects them to `Sound.effects.out`, on the clock `Sound.effects.audio`, so the button for sound effects works for them too. `Sound.effects` is `null` before the first tap. Do not start another AudioContext.
- `Sound.motor(speed)` controls a continuous engine. Autoracen and Politie en boefje use it for the engine. Set zero on exit or pause. `Sound.quiet(true)` reduces music behind pause, end and ranking. `Sound.visibility()` handles hidden pages.
- If adding a short cue, add a small case to `fx` using its existing slide or note helpers. For instance, an original insect greeting could be two quiet notes rising a third, timed to two antenna movements. A sparkle, flutter or head tilt should carry the same information for a muted device.
- Katapult schieten calculates one short recording for each hero, in `recipes` in `sling.js`, and plays it through `Sound.effects.out`. The two engines repeat. Every step of a flight plans their volume a moment ahead in `engine()`, so they fade out by themselves when the steps stop, on the pause screen for example. Keep the beats of the helicopter round and soft, because sharp ones sound like a machine gun. The last number of `breeze()` picks the noise and keeps it the same every time. With another number the helicopter can still turn into a gun, so listen again after a change.
- Graven makes its own short sounds in `play()` in `dig.js`: digging, different in each layer, crunching cookies, coins, a yawn and the flapping tail. They go to `Sound.effects.out`, so the sound effects button works for them. Each one stops by itself. The tail sounds like a small helicopter: soft beats that flow into each other, planned a tenth of a second ahead on the clock of the sound, so nothing has to be stopped when the game pauses.
- Bobbie versieren makes its own short sounds in `play` in `dressup.js`: a brush for the fur, a zip for a jacket, rolling dice, a camera and a squeaking nose. `LOUD` brings them to the level of the effects in `music.js`, which was measured and not judged by ear. When Bobbie barks, it is his voice from the hero choice.
- Bouwen calculates all its sounds in `blocks-sound.js` and sends them to `Sound.effects.out`. Every kind of block has a sound of its own, and as long as a child keeps building the notes climb a scale that fits the song. The 53 sounds were measured next to the older ones, and not judged by ear.
- Politie en boefje calculates its sounds in `city-sound.js`: eight animal voices, two sirens, water, steam, church bells, a school bell and cheering children. `prepare()` makes them at the start of a round, and they go to `Sound.effects.out`. Only Bobbie’s bark is a recording, the one from the hero choice. The voices were tuned with a program that recognises sounds. It recognises the cat, the puppy, the duck, the owl and the siren of the fire engine, hears a squeak in the rabbit and the squirrel, and is less sure about the ambulance. The hedgehog and the turtle are inventions. Nobody has judged any of them by ear yet.
- **Everything in Leren is read aloud.** The 956 texts were recorded with a computer voice, Supertonic 3 in Dutch, and no person was recorded or imitated. A speech recogniser listened to all of them, and 85 that it misunderstood were recorded again. Nobody has judged the voice by ear yet. Of the 44 sounds, eleven are real recordings, all CC0 on Freesound, taken from the collection ESC-50 by Karol J. Piczak: cow 163727, pig 260640, sheep 200329, rooster 71162, chicken 187549, cat 120160, dog 114587, bee 46938, bird 122616, car horn 125520 and water 51433. The others are calculated. `LearnVoice` sends all of it to `Sound.effects.out`. With the sound effects off, every sentence stays on the screen for as long as it takes to read.
- Glijbaan calculates its sounds in `slide-sound.js` and sends them to `Sound.effects.out`. The stars of one row climb a scale, and the wind follows the speed. `wind()` plans a fifth of a second ahead, so it fades out by itself when the ride pauses. `mix.cjs` in `tests/ruimteglijbaan` measures the wind next to the music. At the usual speed it stays a little softer. Nobody has judged the sounds by ear yet.
- Fietsen calculates its sounds in `bike.js` and sends them to `Sound.effects.out`: the wheels, popping balloons that climb a scale, water, a bicycle bell, a small dinosaur roar, engines for the vehicles and the cannon. The noise of the wheels is planned a sixth of a second ahead, so it fades out by itself when the ride pauses. The levels were measured next to the older sounds, and nobody has judged them by ear yet.
- Programmatic input testing can verify events. Listen on a real speaker when possible before claiming the balance is comfortable. Check rapid repetition, overlapping players, page hiding, replay and turning sound back on.

### Browser storage contract

| Key | Format | Preserve |
| --- | --- | --- |
| `avonturen-top10-` plus the game ID | JSON arrays of `{id,points,name,heroes}`. `heroes` lists who was played, `[1]` for River or `[0,2]` for Arwen with Bobbie. Scores from before 23 December 2026 do not have it. | One board per scored game, sorted high to low, ten entries maximum |
| `avonturen-top10-7-` plus the course ID, such as `avonturen-top10-7-tuinpad` | The same arrays, with the time in milliseconds as `points` | One board per Autoracen course, sorted from short to long |
| `racepret-v1` | JSON with `help`, `best` and `stars` | Steering help on or off, and the best time and most stars per course ID. **The best times decide which courses are open.** |
| `racepret-ghost-` plus the course ID | JSON with `hero` and `path` | The best run, for the pale car. Safe to lose. |
| `graven-v1-` plus the hero ID | JSON with `seed`, `dug`, `got`, place, coins, points, backpack, upgrades, energy, friends and bundles | One garden per hero. `seed` makes the garden again, so **`grow()` has to give the same garden for the same number**. A change there moves the treasures and friends in saved gardens. Give the key a new version if you do that. |
| `avonturen-top10-4`, `avonturen-top10-5` and `sterrensprint-best-time` | May exist on devices that ran the removed Sterrensprint and emergency game | Leave them alone. Never give a new game ID 4 or 5. |
| `ballonpret-endless-highscore` | Legacy numeric string | Read as an anonymous entry for game 0 when its new board is absent |
| `ballonpret-music`, `ballonpret-effects` | `on` or `off` | One preference each across the collection |
| `ballonpret-muted` | `yes` or `no` | The older preference for both. It only counts as long as the two above are missing. |
| `arwen-river-stickers-v1` | JSON with `items` and `lines` arrays | The player’s most recent sticker sheet, including paint and eraser operations |
| `bobbie-versieren-v1` | JSON with `look` and `photos` | What Bobbie wears now, and at most twelve photos. A photo is an outfit and a visitor, and is drawn again when the book opens. Unknown IDs are left out, so an old outfit survives when clothes are added or removed. |
| `blokkenwereld-werelden` | JSON array of `{id,soil,plan,time}` | The list of islands, the last one first, twelve at most |
| `blokkenwereld-` plus the island ID, such as `blokkenwereld-wmbt3x9k2` | JSON with `v`, `soil`, `seed`, `night`, `data`, `beasts`, `used`, `cam` and `plan` | One island. `data` holds the numbers of the blocks from `kinds`, and `seed` makes the rock and the hidden eggs again, so keep both the same. |
| The same key with `-foto` | A small JPEG as a data URL | The picture on the button of that island. Safe to lose. |
| `blokkenwereld-toverboek`, `blokkenwereld-tips` | JSON array of surprises, and `1` | What was found in the magic book, and whether the first tips were shown |
| `stadshelden-v1` | JSON with `round` and `map` | How many rounds were finished on this device, in both towns together, and the town of the last round, `amsterdam` or `weezenhof`. The number chooses the moment of the day and makes the thieves a little quicker. Safe to lose. |
| `leren-v1` | JSON with `heroes`, a list of three with `age`, `lift`, `row`, `stars`, `stamps`, `parties` and `past` | For each hero the age, how much harder or easier than that age the questions are, the stars and stamps, the number of diplomas and the last forty questions. Unknown or odd values are left out one by one. |
| `glijbaan-v1` | JSON with `best` and `stars`, each with a number for `maan`, `saturnus` and `sterren` | The most points and stars on each slide. A slide with points opens the next one, so these IDs must stay the same. Odd values are left out one by one. |
| `stuntfietsen-v1` | JSON with `help`, `last`, `done`, `stars`, `crown` and `best` | The training wheels on or off, the ride that was played last, which rides were finished, which stars were caught, crowns and the most points. The keys are a world and a number, such as `bloemen-3`. **Never rename a world or change the order of its rides**, or a child loses stars. A new world can be added at the end. Odd values are left out one by one. |

Scores live on the current browser and origin. A local file, a localhost port and the hosted version can have different data. Expect each browser and device to keep its own progress. Protect storage access with error handling. `Scores` falls back to in-memory records when saving fails. The studio warns when a drawing can only stay open in the current session.

**Score flow.** `Scores.show` evaluates the result and stores qualifying entries immediately with “Anoniem” or “Team van twee”. Names are optional. Both fields limit input to 16 characters. Typing updates the saved entry by its stable ID. A top ten that requires typing to count would break the creator’s original preference. Render names with `textContent`. Keep the input editable on mobile and do not intercept its keystrokes as game commands.

**Who was played.** The creator asked on 23 December 2026 that a highscore always mentions the character. `Scores.show` takes `heroes` from `chosen`, and from `second` for a team, so a new game gets this without extra work. A row in the Top 10 starts with the face and reads “Papa als Bobbie”. The results show the face of the record holder next to the highscore. Older scores keep their place and get a question mark, with a line under the list that explains it. Do not guess a character for them. A game that calls `keep()` passes `heroes` itself and “Anoniem” as the name.

**One growing score.** A garden in Graven lasts for days and has a single entry. `Scores.keep(game, {id, points, name, heroes})` adds it or raises its points while the game goes on. `show()` accepts the same `id` and then replaces that entry.

**The names of the games.** The Top 10 had room for eight names until 23 December 2026, and more games were coming. On a wide screen the names now stand in a column beside the scores, so a new game adds a row there and all ten scores stay in view. With more than about eleven names the column scrolls, and the chosen one is always scrolled into view. On an upright screen the names stand above the scores, three in a row, and `board()` puts the number of rows in `--rows`, which makes the letters a little smaller when there are many. The names stay in their place when a shorter list opens, so a child can tap them one after another. The panel stays clear of the round buttons in the corners. On a phone held sideways it leaves out Terug, because the arrow at the top left does the same. A game with its own row of choices, like the courses of Autoracen, shows it in `#courses` above the scores.

**Compatibility.** Keep game IDs and storage keys stable or provide a deliberate migration. A lower-is-better time needs a board of its own, as in Autoracen, or can become a nonnegative points bonus. Course IDs such as `tuinpad` are storage keys too. A course can get another name or other pieces under the same ID, but clear or migrate its times if it becomes much shorter or longer. Validate finite values, malformed data, empty storage, a full board, equal scores and a replay that does not score twice. Use an isolated browser context for testing. Leave the family’s actual saved drawings and scores intact.

## 9. Stickers as a shared feature

The creator asked for assets from the other games to be reusable on a white sheet, repeatedly, with move and remove controls and painting. Later requests added turning and a soft brush. Treat sticker availability as part of finishing new game art. Prioritize individual characters, friends, costumes, vehicles, collectibles, props, playful obstacles and scenery. A scene card is a nice addition alongside the separate cutouts.

### Exact sticker index

These are the persistent keys returned by `makeAlbum()` at inspection. Each row is a page, with the three visual rows of its grid reproduced below. Preserve keys across refactors. Names shown to a child can change without rewriting saved drawings.

| Page | Top row | Middle row | Bottom row |
| --- | --- | --- | --- |
| 1. Vriendjes | `arwen` · `river` · `bobbie` | `unicorn` · `rabbit` · `squirrel` | `star` · `rainbow` · `sun` |
| 2. Ballonvliegen | `cat` · `pups` · `cloud` | `up0` · `up1` · `up2` | `down0` · `down1` · `down2` |
| 3. Speelmaatjes | `pose00` · `pose01` · `pose02` | `pose10` · `pose11` · `pose12` | `pose20` · `pose21` · `pose22` |
| 4. Feest | `pose30` · `pose31` · `pose32` | `face00` · `face01` · `face02` | `logo` |
| 5. Dromenland | `turf` · `isle0` · `isle1` | `isle2` · `puff` · `grumpy` | |
| 6. Bellenpret | `bubble0` · `bubble1` · `bubble2` | `bubble3` · `bubble4` · `gem0` | `gem1` · `gem2` · `beam` |
| 7. Toverland | `portal` · `prop0` · `prop1` | `prop2` · `halo` · `shine` | |
| 8. Ruimtereis | `rocket0` · `rocket1` · `rocket2` | `pod0` · `pod1` · `pod2` | `visitor` · `helicopter` · `plane` |
| 9. Actie | `rock` · `satellite` · `comet` | `storm` · `meteor` · `spikes` | `heart` · `guard` |
| 10. Katapult schieten | `flyer0` · `flyer1` · `flyer2` | `slingshot` · `grump` · `capped` | `glad` · `waffle` · `gift` |
| 11. Autoracen | `racer0` · `racer1` · `racer2` | `racehare` · `raceloop` · `racearch` | `racesnail` · `raceballoon` · `racecup` |
| 12. Graven | `digdog` · `digsit` · `digbone` | `digdino` · `digegg` · `digdragon` | `digchest` · `digteddy` · `digstink` |
| 13. Graven 2 | `digfind1` · `digfind2` · `digfind3` | `digfind4` · `digfind5` · `digfind6` | `digfind7` · `digfind8` · `digfind9` |
| 14. Politie en boefje | `cityambulance` · `citytruck` · `citydog` | `citythief` · `cityflame` · `citychurch` | `citymill` · `cityboat` · `citypants` |
| 15. Politie en boefje 2 | `citycat` · `cityrabbit` · `citysquirrel` | `cityhedgehog` · `cityduck` · `citypup` | `cityturtle` · `cityowl` · `citybear` |
| 16. Glijbaan | `glij0` · `glij1` · `glij2` | `glijufo` · `glijmaan` · `glijsaturnus` | `glijraket` · `glijaarde` · `glijeend` |
| 17. Bobbie versieren | `dress0` · `dress1` · `dress2` | `dress3` · `dress4` · `dress5` | `dress6` · `dress7` · `dress8` |
| 18. Bouwen | `bw-huis` · `bw-toren` · `bw-raket` | `bw-dino` · `bw-arwen` · `bw-river` | `bw-wolk` · `bw-ster` · `bw-taart` |
| 19. Leren | `leren-juf` · `leren-koe` · `leren-varken` | `leren-schaap` · `leren-haan` · `leren-poes` | `leren-egel` · `leren-aapje` · `leren-papegaai` |
| 20. Fietsen | `fiets0` · `fiets1` · `fiets2` | `fietsster` · `fietskroon` · `fietsfinish` | `fietskanon` · `fietsveer` · `fietsballon` |
| 21. Planeten | `planet0` · `planet1` · `planet2` | `planet3` · `planet4` · `planet5` | `moon` · `fly0` · `fly2` |
| 22. Prentjes | `garden` · `stars` · `cover` | | |
| 23. Spelletjes | `card0` · `card1` · `card2` | `card3` · `card6` · `card7` | `card8` · `card10` · `card11` |
| 24. Spelletjes 2 | `card12` · `card13` · `card14` | | |

Digits on hero-based sticker keys normally follow the 0, 1, 2 Arwen/River/Bobbie order. `poseXY` puts pose number first and hero ID second. `faceXY` puts role first. `pod0`, `pod1` and `pod2` use animal order. `fly0` and `fly2` are the two rocket colors. `visitor` supplies the saucer. Avoid “cleaning up” these irregular names without a migration.

Sterrensprint took these keys with it: `car0`–`car2`, `turbo0`–`turbo2`, `finish`, `gate`, `arrow`, `ramp`, `boost`, `face10`–`face12`, `place0`–`place5`, `bolt` and `card4`. They can still occur in saved sheets, so do not reuse them for a different drawing.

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

- `image(key)` creates a 320 × 320 cached cutout. Twelve shifted draws and compositing produce the white border. A small 48 × 48 alpha mask supports point selection, and a 180 × 180 canvas displays the picker thumbnail. The editor uses a separate selection box with the turning knob, which stays out of the exported image. `placeKnob` keeps the knob at a corner that lies on the paper.
- `items` contains `{key,x,y,size,turn}` in sheet coordinates. `turn` is a whole number of degrees, clockwise. A sheet from before 23 December 2026 has none, which counts as 0. Normal stamps start at 295, large pictures at 495. Resizing changes the size by 55 and clamps to 115–670. Each drag moves a single item, with the most recently selected item at the front. Hit testing scans from front to back and first turns the tapped point back along with the sticker.
- `lines` contains brush operations such as `{ink,w,xy}`. `xy` is a flat list of x,y pairs. Ink 0 is rainbow, 1–7 follow `hues`, 8 erases. Widths are 16, 36 and 70. Older lines also have a `len` field, which is no longer read. The paint layer lies underneath the individual stickers.
- `stroke(line)` draws the paint, both live and when a sheet is restored, so a reopened drawing is identical. It runs a smooth curve through the points and places a soft round dab every .16 × width. `tip(color,flow)` makes that dab. One dab is see-through, the overlap makes the heart of the stroke solid. Distance along a stroke controls rainbow hue.
- Committed gestures make one undo step. Up to 50 prior states are held in memory. Undo, redo, moving, turning, resizing, deleting and clearing should keep items independent. The latest committed drawing persists across reload. History itself is session data.
- The pointer handler uses `pick`, `stamp`, `move`, `paint`, `turn`, `spin` and `twist` gestures. `turn` is the knob, `spin` the held toolbar button. A second finger changes a `move` or `stamp` into a `twist`, and when one finger lifts, the other keeps hold of the sticker. Preserve pointer capture, cancellation, lost capture, blur cleanup and blocking of extra tool changes mid-gesture. An interrupted drag should roll back to the last good drawing.
- Canvas readback can be blocked for local file URLs or cross-origin assets. The existing studio falls back to rectangle hit tests and hides PNG export when needed. Same-origin hosting allows alpha hit tests and a 1500 × 1000 PNG called `Mijn-stickers.png`. Keep painting and stamping functional in either case.

### Growth hazards

- The `#stamps` grid is three columns by three rows. `add` starts a sheet called “… 2” when a page already has nine stickers, so an extra sticker never breaks the grid. The last page, Spelletjes, has one card per game with an ID. `games.forEach` adds a card when a game is registered and skips unused IDs. Give a new card its own background color there, or it falls back to light blue. All nine places on that sheet are taken, so Leren started a second one, “Spelletjes 2”, and the next games join it. The three scenes are on Prentjes.
- Still choose the page of a new sticker deliberately. A continuation sheet with a single sticker looks unfinished. Use short distinguishable Dutch page labels. Keep original sticker IDs when moving cards to another page.
- `#sheetsList` divides its height over all pages, in two columns or three in portrait. A row is never lower than 29 pixels, because a finger has to hit it. When the pages do not fit, the list scrolls. An ancestor such as `#app` has `touch-action:none`, so the list and its buttons have `touch-action:pan-y`. It was checked with twenty pages and a sliding finger on four phone sizes. Keep the longest names within two lines.
- Validate `catalog.size` against all unique page keys. A repeated key overwrites a Map value silently. A blank drawing can register successfully. Actually render every page, including the last one. Keep an existing saved sheet intact after adding new pages.

## 10. Adding a game without breaking the collection

### Decide which kind of experience you are adding

- Use the **scored arcade path** for a mission, a platformer, a steering game, a timed course or endless play with results. Reuse the character picker, guide, run, pause and result screens. A game that first asks something, such as how high to start, names its own screen in `lobby` and fills it in `list()`. Glijbaan and Fietsen do that.
- Use the **direct screen path** for a drawing table, open-ended playroom, scene builder or other activity that does not benefit from ranking. The sticker studio and Bobbie versieren are the examples.
- Use the **arcade path without a score** when the choice of a hero matters but points do not. Bouwen returns `scored: false`, `hearts: false`, `buttons: false` and a `lobby`, and never calls `go('end')`. Leren does the same without a `lobby`.
- For a **new two-player game**, start from an arcade mode and inspect every Bellenpret-specific branch. The current `inputs` array supports multiple players, but several UI and score decisions still test for mode 1 explicitly.
- For a **point-and-tap game with a score**, you can still use the arcade path. Add appropriate pointer handling for that mode in the run screen. Supply equivalent simple keyboard controls where practical. The existing `axis` and `fire` object alone does not carry a pointer location. Katapult schieten works this way. Leren, without a score, puts real buttons above the canvas for its questions.

### Eight common integration failures

| If you see this | First place to check | How to resolve it |
| --- | --- | --- |
| New game’s tile stays empty, or loading stops | `game.js → thumbnails()` and `index.html` | A scored game draws on the canvas `thumb` plus its game ID, the studio on `thumbStudio` and the dressing room on `thumbDressup`. Check the ID in `index.html`. |
| Hero selection shows astronauts | `characters.js → choiceArt` | That is the fallback for a game without a branch of its own. Add explicit art for the new mode. |
| Start fails or action button is missing | `arcade.js → mapControls` | The lookup for icon and Dutch action name goes by game ID. Add the new ID or deliberately omit fire for the new game. A game without any buttons returns `buttons: false`. |
| Hearts show in a game without lives | The new module | Return `hearts: false`. `main.js → go('run')` then hides the row. Hide other stale controls or indicators too. |
| Results are blank or victory text is missing | `scores.js → show` | Newer modes need `prize(c)`. A game that can be won also needs its text in the lookup by game ID. Return all result fields. |
| The new leaderboard starts with old scores | The registry in `main.js` | IDs 4 and 5 were used by removed games and their scores remain on some devices. The next free ID is 15, because 9 to 14 are taken as well. Never reuse one. |
| An album card is tiny, clipped, missing or broken | `album.js` and `stickers.css` | `games.forEach` adds a card automatically. Set a tile background and check the sheet and the page chooser. |
| A new tile or Top 10 goes below the screen | `makePages()` in `main.js` and the last rules for `#games` in `style.css` | Body scrolling is disabled. Pages of eight are made automatically, so look for a tile that is outside `.tiles` or has another shape. Verify all controls on a small phone. |

### Step-by-step arcade integration

1. **Read the current state.** Inspect the working files and local changes, including untracked assets. Count `titles`, `games`, `[data-game]` and the separate activities. Search for `mode`, `[mode]`, `data-game`, `thumb`, `games.length`, `titles`, `crew` and hard-coded numbers. If another game is already integrated, use its present conventions.
2. **Choose stable names.** Decide on a short Dutch title, a unique CSS class, a unique JS binding and a persistent slug. Example only, `Dauwdans`, `.dew`, `Dew`, `dauwdans`. Append on the arcade side without reordering earlier modes. Keep display order separate from storage identity.
3. **Implement one complete playable loop.** Create the module, give all three heroes appropriate art and animation, and provide `start`, `resize`, `update`, `draw`, `tile`, `preview`, `guide`, `prize` and `result`. Keep game state private and reinitialize it on every new run. Load the script after its dependencies and before `main.js`.
4. **Wire the registry.** Assign the title and module to the same new ID in `main.js`, such as `titles[15] = 'Dauwdans'; games[15] = Dew;`. Unused IDs are holes in both arrays. `forEach` skips them, a counting loop does not. A mode index is used for controls, the guide, scores and the world’s accessible name. Ensure hero selection, return, pause, replay and the top ten all choose the same game.
5. **Add the tile.** The number in `data-game` and in the thumbnail ID is the game ID. A possible new scored tile follows.

```html
<button class="game dew" data-game="15">
  <canvas width="500" height="452" id="thumb15"></canvas>
  <span class="caption"><svg><use href="#play"/></svg>Dauwdans</span>
</button>
```

6. **Leave the layout to the menu.** On 23 December 2026 the creator’s list of new games grew past eight tiles, so the menu got pages. Put the tile inside `#games .tiles` in the place where it should appear. Nothing else is needed. Landscape shows two rows of four and portrait four rows of two. Stickers plakken stays the last tile. Pages were checked with 8, 11 and 16 tiles on eight screen sizes, and the longest caption that fits on a phone of 320 pixels is about as long as “Katapult schieten”.
7. **Draw hero choices.** For a garden game, an explicit branch before the pilot fallback could use `if (mode === 15) return actor(c, id, 240, 516, 380, 1, .2, 0, 'cheer')`. Add a matching activity prop once the basic route works. For a cockpit choose the actual available role or create properly aligned new portraits.
8. **Set input and status.** For the example add `15: ['shoot','Roep de druppel']` to the action lookup. Existing SVG symbol IDs are `heart`, `shield`, `play`, `sound`, `mute`, `expand`, `shrink`, `home`, `back`, `pause`, `shoot`, `left`, `cup`, `bolt`, `brush`, `decal`, `bin`, `clean`, `save`, `rubber`, `again`, `timer`, `lock`, `brake`, `basket`, `dice`, `camera`, `photos`, `shirt`, `cross`. Use a horizontal flip of `left` for right. Add an icon if necessary. Return `hearts: false` for a calm game with no damage. For a game with hearts, show the group and initialize `livesUI(a)`. Ensure `#level`, `#points`, action recharge and any shield start in the intended state.
9. **Protect the board.** The game ID is part of the storage key, so a new ID gets a clean board and existing boards stay as they are. Never renumber a game. **The Top 10 makes room by itself.** Every game with points gets its name there from `titles`, without extra work. Keep that name under about eighteen characters. If the game can be won, add a congratulations message such as “Alle druppels gevangen!” for its ID to the lookup in `scores.js → show`. Keep points integer and names optional.
10. **Extend the album.** Keep existing `card` keys stable. The new card appears by itself. Set its color, and add a few distinct props of the game such as `add('tuinDruppel','Dauwdruppel', c => Dew.drop(c,0,0,2.4))`. Check the page chooser afterwards.
11. **Integrate sound and art.** Register new assets in the loader, share draw functions across contexts, add short action cues to `Sound` where existing events do not fit, and keep processing out of inactive screens. Use a fresh version suffix consistently if needed.
12. **Review and verify.** Start the new game from the cover, complete it, retry, switch hero and return to existing games. Inspect console errors, every album page, local save compatibility and the smallest screens. See section 12.

As more games arrive, consider keeping title, stable ID, module, action icon, HUD policy, hero preview, victory string and tile background together in one registry. This would reduce scattered numeric checks. Migrate incrementally with regression tests. A small request does not require an architecture rewrite.

### A separate creative screen

1. Add a named `section.screen` with a unique ID and `hidden`. Add a tile using `data-go` with a named canvas. Render its art in `thumbnails()`. Keep it outside `games`, `titles` and the score flow.
2. Add the name to `backTo` and the `#return` visibility logic. Decide whether `#magic` belongs over the scene. Wire `open()` and `leave()` to `go`. Reserve Escape and M, the key for all sound. Route other keys to the activity so the generic menu handler does not fire during painting or arranging.
3. Attach listeners once. Capture pointer IDs, release cleanly, handle pointer cancellation and restore the old state when a drag is interrupted. Keep drawing coordinates independent of orientation. Begin with a tap alternative to complex gestures.
4. Store a small versioned, validated document under a new key. Keep the sticker sheet and scores untouched. Add reversible clear, undo and redo if the player creates something valuable. Offer export when browser permissions support it.

### A second local co-op game

Search `main.js` for `mode===1`, `mode!==1`, `playerCount`, `pickingSecond`, `chosen` and `second`. Update `arcade.js` input packs, `scores.js` duo result and names, `style.css` team layout, the guide, preview, reset, game logic and end state together. Check that the selected heroes stay distinct, Back during player two selection returns to player one, and entering a solo game afterwards resets the player count. Default to one player. Keep promises about co-op limited to the modes that support it.

## 11. Working example of the arcade contract

**Dauwdans is an illustrative code sample inside this guide.** The current game collection remains unchanged. This little example uses only the existing art. A player collects five dewdrops for a rabbit. The first is placed above the hero. A drop waits at hand height, and holding the star draws it closer. A child can complete the round by steering or by holding the action. That makes a useful test of a forgiving first interaction.

This is deliberately small. A production version could make each drop open a flower, show which leaf the rabbit needs next and give each friend a unique new gesture. The example uses the standard `actor` animations. It assumes the integration work in section 10. Its `hearts: false` hides the heart row. It can be extracted as `dew.js` inside a temporary test copy.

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
    prize, drop, hearts: false, result: () => ({win: a.stars === route.length,
      stars: a.stars, points: a.points, detail: a.stars + ' druppels'})};
})();
```

**What was checked.** The module above was run with temporary in-memory registration against the snapshot in Chromium. Each hero reached five drops and 100 points through simulated fixed steps with the action held. Pause and resume, the prize and victory text, a clean replay, a separate score key and rendering the extra card and drop were exercised. The test used viewports of 1200 × 750, 390 × 844 and 844 × 390. This verifies the example interface. A polished seventh-tile layout, full page navigation, device testing and playtesting would still be part of a real build.

## 12. Verification and handoff

### First inspect, then change

Work from the directory that actually holds the current `index.html` and assets. The creator’s Windows project folder is named `bobbies_games`. There may also be copies of the game, old archives and earlier patches. A repository with the original three games in Git history may already contain the current collection on disk. Check both the tracked and untracked files. Avoid copying a stale version over a newer working tree.

Useful PowerShell commands, run in the actual game folder when those tools are available, follow. These checks do not modify game files.

```powershell
git status --short --branch
git diff --stat
Get-ChildItem -Force
Get-ChildItem -LiteralPath .\assets
Select-String -Path .\*.js,.\*.css,.\index.html -Pattern 'thumb|data-game|games.length|\[mode\]|mode\s*[=!><]|avonturen-top10|sheetsList'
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
| Menu | Every tile, both arrows, the dots, a swipe, arrow keys, the faded games at both edges with a resting mouse, a click, a double click and a finger, coming back from a game on the second page | Eight tiles per page, nothing cut off, keys skip hidden tiles and the faded ones, one visit to the edge turns one page, a swipe or double click starts no game, the page is remembered |
| Character choice | Arwen, River and Bobbie in every new hero-based game | Correct face, costume, comparative size, movement, input, guide and result |
| Movement | Tap, hold, reverse, release, simultaneous direction and action | No stuck key, delayed surprise action or duplicated discrete event |
| Interruption | Pause, resume, switch tab, blur, cancel a pointer and return | Simulation pauses, looping sounds stop, resume preserves progress, no extra score |
| Rotation | Rotate during play, while paused, on the guide, during a creative interaction and on the result | No reset, teleport, unreachable target or wrong hit area |
| Ballonvliegen | Early fork, friendly encounter, 250 m, 330 m, late platform and flyby | Easy early recovery, correct shield and heart thresholds, rockets and saucers still render |
| Bellenpret | Solo, co-op, two fingers, splitting bubbles, each power-up, next wave | Slower bounces retained, one shot in the air per player, distinct heroes, shared count and usable controls |
| Red de eenhoorn | All six stages, short and held jumps, moving island, fall after a flag, spring gap, finale | Route reachable with all heroes, respawn correct, Sterre appears at the end |
| Ruimtereis | Several levels, each of six hazards, with and without shield, missed pod, last heart, pause and rotate | A route stays open, count advances once per pod, a level gives a heart, a new hazard first comes alone, recharge works, a run ends in the results |
| Katapult schieten | Mouse, touch and keys, tiny pull, throw forward, each hero’s trick, last turn, last heart, levels 1–13, pause during a pull, rotate during a flight, each flight sound with a pause, a bump and the sound effects off | Buildings stand still before the first bump, the hero follows the dots, damage stays after losing a heart, every third level gives a heart, a run ends in the results |
| Autoracen | All twelve courses, steering help on and off, both screen halves, a fall, a missed gate, R and Enter, too late, each cup, a second run with the pale car, the faces at the start and after a cup, rotate, no WebGL, storage denied | Only the first course is open at the start, bronze opens the next, every fall ends on the road, the clock stops at the finish, times sort from short to long, the other games look the same afterwards |
| Graven | Keys, buttons, a tap and a held finger on the ground, home from the depth, full backpack, no energy left, all five upgrades, each friend, the ending, closing the page halfway through the ending, pause with the shop open, rotate, another hero, Nieuwe tuin, a damaged save, storage denied | The garden comes back exactly as it was, every hero keeps a separate garden, a bundle stays where the nap was, he always finds the way home, one entry in the top ten per garden |
| Bobbie versieren | Every rack, a second tap, dragging with finger and mouse, one part of the fur, the surprise, a step back, everything off, a photo in every place, twelve photos and one more, putting an old outfit on, throwing photos away, leaving during the surprise, rotate, reload, opened from a folder, storage denied | Bobbie wears exactly what is marked in the wardrobe, nothing sticks out of the stage, a photo shows the outfit of that moment, the outfit and the photos survive a reload, and the same photo can be saved except from a folder with a place or visitor in it |
| Bouwen | Mouse, touch and keys, a row in every direction, each piece on the ground, against a wall and on a roof, painting, digging down to the rock, animals up to 24, dragging out of the tray, picking up, two hundred steps back, each surprise, all six examples, night, a photo, walking as each hero, twelve islands and one more, throwing one away, leaving in the middle, rotate, reload, a race and back, no WebGL, storage denied, opened from a folder | A block lands where the pale one was shown, an island comes back exactly as it was, no light of an example is out of reach, nobody gets stuck inside a block, the other games look the same afterwards |
| Politie en boefje | Both towns, each hero from the first job to the party, “Nog eens”, “Kaarten” on the pause page and after a round, no press at all, random presses, only one arrow held, both screen halves, a wrong turn, braking and backing up, siren and bark, stroking and spraying with a finger, keys and the pink button, pause during a film, a ride and the party, rotate in each of them, the four moments, another hero, Autoracen or Bouwen and back, less motion, no WebGL, storage denied, opened from a folder | Every round reaches the party, the car always finds the way back, nothing hides the animal, flame or thief of the moment, words and buttons do not overlap, the credits stay on the choice of maps, one entry in the Top 10 per round, the other games look the same afterwards |
| Leren | Every place with each hero, all things that can be tapped, a drag, the arrows, the map, each age, a mistake, two mistakes, the cross, the ear, a balloon under the round buttons, looking for something, a stamp, the diploma, pause in the middle of a sentence, rotate during a question, sound effects off, another game and back, reload, storage denied, opened from a folder | The voice says what the screen shows, a question always has exactly one right answer, cards and faces stay in view on every screen, a tap never falls through to what is below, the stars and stamps come back after a reload, no hero changes the age of another |
| Glijbaan | All three slides with each hero, no press at all, one arrow held, both screen halves, two fingers, the pink button, a fall before every jump, pause in a jump, a loop, a fall and the splash, rotate in each of them, another height, Nog hoger!, leaving halfway, another 3D game and back, less motion, no WebGL, storage denied, opened from a folder | Every ride reaches the pool, only the slide from the moon is open at the start and each one opens the next, the hero stays in the picture, the rider goes on where the pause began, one entry in the Top 10 per ride, the other games look the same afterwards |
| Fietsen | Every world with each hero, no touch at all, a tap in each corner, a double jump, both arrows on the ground and in the air, a finger that rests while another one taps, sliding off an arrow, falling twice into the same hole, each vehicle, a loop, the cannon, the ball that rolls after you, the training wheels off, all three stars, the sixth ride and the very last one, another hero on the map, a swipe over the map, pause in the air and on a boat, rotate during a ride and on the map, reload, less motion, storage denied, opened from a folder | Every ride reaches the finish, the rider stays in the picture, a fall costs nothing, stars stay caught, a finish opens the next ride, the way on after the sixth ride leads to the next world, and one entry goes into the Top 10 per ride |
| Sticker entry | Open immediately after cover before playing another game, visit all pages | Every sticker draws independently, last page reachable, no duplicated or blank keys |
| Sticker manipulation | Tap one design twice, drag a third, move a copy, resize, turn with the knob, the button, R and two fingers, overlap, remove, undo and redo | Every object independent, visible layer order correct, other objects untouched, one undo step per turn, taps follow the turned shape |
| Sticker painting | Rainbow and solid ink, all widths, slow and quick strokes, erase across a sticker, undo, clear and undo, reload | Solid heart, soft edge, no stars, erase affects only paint, last committed state survives reload unchanged |
| Export | Download hosted PNG and reopen it | 1500 × 1000, white background, art intact, no dashed selection or tool UI |
| Results and scores | Optional blank names, two names, ten and eleven records, replay, board then Back, old data | Ten highest entries or ten shortest times, correct game, course and player, the face of the hero that was played, a question mark for old data, no duplicate record or stale emergency score |
| Reduced motion and sound | Reduced motion, each sound button before play and mid-action, both off, M twice, reload, background tab, resume, picking each hero, the game opened from a folder | Informative still preview, visible feedback without sound, no runaway loops, each button leaves the other sound alone, the choice is remembered, the right voice at each hero |
| Failure cases | Denied storage in a disposable context, bad sample JSON, repeated starts | Graceful fallback, no crash, legitimate data protected |

Use real iOS Safari and Android Chrome when available. Start with a desktop such as 1200 × 750, portrait 390 × 844, small portrait 320 × 568, landscape 844 × 390 and 667 × 375, and a near-square tablet. Test with both mouse and touch. Browser emulation is useful for geometry and pointer paths. It cannot certify actual device color, audio latency, mobile Safari canvas restrictions or comfort for these children.

### Optional browser smoke test

This is a baseline that takes the games from the menu. Run in an isolated browser context with Playwright available and a local Chrome installation. The app itself stays dependency-free. Put the script in a temporary test location, start the static server and pass its URL as the first argument if it differs from the default. Extend the navigation when deliberately adding other kinds of screens. The checks below exercise loading, the sticker catalog, navigation, pause, resume and ranking. Playing through the games and inspecting images remain separate checks.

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
      const games = await p.locator('#games [data-game]')
        .evaluateAll(tiles => tiles.map(tile => Number(tile.dataset.game)));
      // A tile may be on another page of the menu.
      const choose = async tile => {
        await p.evaluate(t => turnPage(shelf.pages.findIndex(q => q.querySelector(t))), tile);
        await p.waitForTimeout(400);
        await press('#games ' + tile);
      };
      assert.ok(games.length >= 4 && !games.includes(4) && !games.includes(5));

      // Open the album before any arcade game can create its state.
      await choose('[data-go="studio"]');
      const info = await p.evaluate(() => {
        const {pages, catalog} = makeAlbum();
        const keys = pages.flatMap(page => page.keys);
        const shown = [];
        for (const page of pages) {
          const tabs = [...document.querySelectorAll('#stamps [data-stamp]')];
          shown.push(...tabs.map(b => b.dataset.stamp));
          document.getElementById('nextSet').click();
        }
        return {all: catalog.size, full: pages.every(p => p.keys.length <= 9),
          counts: [new Set(keys).size, shown.length, new Set(shown).size]};
      });
      assert.ok(info.all >= 90 && info.full);
      assert.deepEqual(info.counts, [info.all, info.all, info.all]);
      await press('#return');

      for (const i of games) {
        await choose('[data-game="' + i + '"]');
        await press('[data-hero="' + i % 3 + '"]');
        await press('#guide [data-go="run"]');
        // Autoracen first shows its courses and then builds the 3D world.
        if (i === 7) await press('[data-course="0"]');
        // Politie en boefje first asks which town.
        if (i === 10) await press('[data-town="weezenhof"]');
        // Bouwen first shows its islands.
        if (i === 11) {
          await press('[data-soil="gras"]');
          await p.waitForSelector('#build .b-wait', {state: 'hidden', timeout: 30000});
        }
        // Glijbaan first asks how high to start.
        if (i === 13) await press('[data-height="0"]');
        // Fietsen first shows its map.
        if (i === 14) await press('[data-ride="0"]');
        await p.waitForSelector('#hold:not([hidden])', {timeout: 30000});
        await press('#hold');
        await press('#rest [data-go="resume"]');
        await press('#hold');
        await press('#rest [data-go="games"]');
      }
      await press('#games [data-go="ranking"]');
      // Bouwen and Leren have no score, so no tab either.
      assert.equal(await p.locator('#charts button').count(), games.filter(i => ![11, 12].includes(i)).length);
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
- For a lane game, check safety at the time objects reach the player. A clear route at spawn can close as an obstacle drifts. Account for the hero’s acceleration, hazard radius and the display’s aspect ratio. On 23 December 2026 a simulated pilot followed the open route of Ruimtereis for 1,080 rows at each of the levels 1, 25, 40 and 80, in four viewport shapes, without the shield and without a hit. That establishes reachability. Age suitability still needs playtesting.
- For a game with generated buildings, let every level stand for a few seconds without a launch and measure how far the blocks move. On 23 December 2026 nothing moved more than half a unit in levels 1–40 of Katapult schieten, in seven screen shapes. Simulated players with a shaky aim ended around level 10 and steadier ones around level 13, which gives a baseline after a change in tuning. How it feels for the children still needs playtesting.
- For a racing game, let simulated drivers of different skill finish every course in fixed steps. `circuit-tracks.js` and `circuit-drive.js` run in Node for this, without a browser. On 23 December 2026 the practised driver won gold on all twelve courses of Autoracen. A childlike driver with late, rough steering and the help on won at least bronze in more than nine out of ten runs. Holding one button or doing nothing never won a cup.
- For a game in which a child drives through an open town, let players of three kinds play full rounds: one that never presses anything, one that presses at random and one that steers well. On 23 December 2026 all 27 rounds of Politie en boefje reached the party, three for each hero and kind. A round took 4 to 6 minutes with Arwen, 2 to 4 with River and 2 to 3 with Bobbie. Random presses made it 10 to 14, 5 to 6 and about 4 minutes. Run them again after a change in `city-map.js` or `city-drive.js`. After the second map another 123 rounds in both towns reached the party. In Weezenhof a round takes 3 to 5 minutes with Arwen, 2 to 4 with River and 1 to 3 with Bobbie.
- For a world that is built from data, look at pictures of the edge as well as the middle, and let a program look for black. A color that does not exist gives no error. It turned the roofs of buildings around Weezenhof black, and no test of driving or camera had noticed. `build.cjs` in `stadshelden-bron/weezenhof/checks` now builds all squares and looks for it. Also compare the map with a recent photo: thirteen buildings on an older map had been taken down.
- For a town that is made from a real map, let a robot take every turn from one street into another, one by one, with nobody at the wheel. Whole rounds had all gone well when `turns.cjs` in `stadshelden-bron/weezenhof/checks` still found one footpath that bends back beside a street, where Bobbie ran back and forth. After the repair on 23 December 2026 all 3,169 turns, 9,000 rides to random places and 1,000 chases ended where they should. The official maps moved the middle of many streets that evening, and after that all 3,168 turns, 900 rides and 250 chases ended well again, and so did 42 full rounds by the three kinds of players.
- For a game with saved progress, let robot players finish it from the first tile to the ending. On 23 December 2026 all of the last 38 gardens of Graven were finished, in about 9 minutes by a quick robot, 10 by a sensible one and 16 by a careless one that took a few naps. A person takes clearly longer. In 3000 gardens every friend and every lost thing could be reached. Run both checks again after a change in `grow()`, the prices or the energy.
- For a building game, play thousands of random taps, rows, bites, animals and steps back with a fixed seed. After each batch, save the island, open it again and compare every cell, and take all steps back until the island is as it was at the start. On 23 December 2026 seven such runs of Bouwen ended without an error or a difference. Also finish every example with taps only, which shows whether each light can be reached from where the camera stands.
- For a game with questions, let the game make thousands of them for every age and place, and check each one: one right answer, no two answers alike, all answers of the same sort, and a recording and a picture for everything. On 23 December 2026 Leren passed this with 18,750 questions, after a robot player had found one that mixed pictures with words and fell apart on the screen. Let robots of each age play until the diploma as well, with mistakes on purpose, and look whether every card is inside the screen. Real taps matter here: a browser gives a tap just beside a button to that button.
- For a slide or another track in 3D, let riders of different skill go down in fixed steps and look for the closest two parts of the track. On 23 December 2026 a childlike rider with late, rough steering made every jump from the moon, two of three from Saturn and all four from the stars. A rider who did nothing fell once, three times and four times, and still reached the pool. Then photograph the whole ride every few seconds with `ride.cjs` in `tests/ruimteglijbaan`. That showed a moon that filled the first picture, and a hero who left the picture while the camera swung round on an upright phone.
- For a game with many short levels, let a script play all of them in fixed steps, once without a touch and once with a robot that looks for a way to every star. `bike-ride.js` and `bike-levels.js` run in Node for this. On 23 December 2026 all sixty rides of Fietsen ended by themselves, in 28 seconds or more, and all 180 stars could be caught, the three of a ride in one go without a fall. The four hardest ones need a double jump at the right moment. Then drive every ride in the real page as well, on an upright and a wide screen, and measure how close the rider comes to the edges. That showed a cannon that shot faster than the camera.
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
