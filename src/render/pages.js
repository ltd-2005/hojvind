import { big, serif, btn, decoy, photo, marquee, fold, stage, panel, work, KITE } from './parts.js';
import { KITES } from '../content/kites.js';
import { byKey } from '../content/photos.js';

const windText = (k) => `${k.wind[0]} to ${k.wind[1]} m/s`;
const facts = (rows) => `<dl class="facts">${rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
const hero = (lines, text, extra = '', cls = '') => `<section class="ph-hero ${cls}"><div class="g">${big(lines, 'h1', 'b1')}${extra}<div class="lead">${serif(text)}</div></div></section>`;
const tilt = (keys) => `<div class="tilt" data-tilt>${keys.map((k, i) => photo(k, i ? '' : 'on', i ? '' : 'data-eager')).join('')}</div>`;
const pair = (lines, label, href, key) => `<section class="sec pair g"><div class="card">${big(lines, 'h2', 'b4')}${btn(label, href)}</div>${photo(key, 'pair-p')}</section>`;

/** A child's painted kite: paper, two washes of paint and a few blobs. Sits between the school photos. */
const PAINT = [['#ffb516', '#ff4a22', '#5300ff', '#fff'], ['#5300ff', '#f5a3b5', '#ffb516', '#fff']];
const painted = (i, cls) => { const [a, b, c, d] = PAINT[i]; return `<div class="ph ${cls}" style="--r:1/1" aria-hidden="true"><svg class="sc" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><path d="M0 0H100V100H0Z" fill="${a}"/>${i ? `<path d="M0 62Q24 48 50 60T100 54V100H0Z" fill="${b}"/><circle cx="50" cy="42" r="13" fill="${c}"/><path d="M50 22v-9M66 30l7-7M34 30l-7-7M70 44h9M30 44h-9" stroke="${c}" stroke-width="4.5" stroke-linecap="round"/><path d="M34 80q8-9 16 0t16 0" fill="none" stroke="${d}" stroke-width="5" stroke-linecap="round"/>` : `<path d="M0 0H52Q44 26 54 50T47 100H0Z" fill="${b}"/><path d="M12 70Q30 54 50 68T90 62" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/><circle cx="37" cy="38" r="6" fill="${d}"/><circle cx="63" cy="36" r="6" fill="${d}"/><circle cx="38" cy="39" r="2.4" fill="#062b42"/><circle cx="62" cy="37" r="2.4" fill="#062b42"/>`}</svg></div>`; };

const home = {
  title: 'Højvind, kites from Skarvklit', desc: 'Højvind is a small kite workshop on Denmark’s west coast. Six kites, cut and sewn by hand, and large commissions for open skies.',
  body: `
<section class="hero" data-hero><div class="hero-s"><div class="sun" aria-hidden="true"></div>
  <h1 class="big hero-w" aria-label="Hold tight"><span class="w1" data-kin aria-hidden="true">HOLD</span><span class="w2" data-kin aria-hidden="true">TIGHT</span></h1>
  ${stage('hero')}
  <div class="hero-c">${serif('Kites cut and sewn by hand in a tarred shed behind the dunes at Skarvklit.')}${btn('See the kites', 'kites.html')}</div>
</div></section>
<section class="panel cream intro"><div class="drift"><div class="g">${big(['Six kites', 'one shed', 'no hurry'], 'h2', 'b1')}${tilt(['launch', 'dune', 'wet'])}
  <div class="intro-t">${serif('We are five people with four sewing machines. Since 1987 we have made about eleven thousand kites, and we still fly every one before it goes in the post.')}${btn('Meet the workshop', 'story.html')}</div></div></div></section>
<div class="stack-w">
${work('navy', 'Fyret', 'Thirty white kites tied to a lighthouse for its last night of lamp oil', 'fyret', 'flight.html')}
${work('orange', 'Havnen', 'Two hundred red kites on one line, from the ice house to the harbour mouth', 'havnen', 'flights.html#havnen')}
${work('teal', 'Hallen', 'A flock for a railway hall that had been too quiet since the steam trains left', 'hallen', 'flights.html#hallen')}
</div>
<section class="panel navy give"><div class="drift">
  ${serif('Every tenth kite we sew goes to a school,<br>along with a morning on the beach', 'c ice', 'h2')}
  <div class="split"><div class="vio">${big(['1 {school-sky} in 10'], 'p', 'b3')}<div><p class="lg" data-fade>Last year that made 94 kites for eleven schools between Skarvklit and the fjord. The children paint them. We bring the string and the plasters.</p>${btn('See where they went', 'journal.html')}</div></div>
  <div class="ice" data-cols><div class="col">${photo('school-line', 'sh0')}${painted(0, 'sh1')}</div><div class="col">${painted(1, 'sh2')}${photo('school-sky', 'sh3')}</div></div></div>
  ${marquee(['Skarv', '@p-skarv', 'Terne', '@dune', 'Hejre', '@p-hejre', 'Stork', '@fyret', 'Due', '@p-due', 'Ravn', '@havnen'], 'big')}
</div></section>
<section class="panel cream list"><div class="drift">
  ${serif('Named after the birds we see from the window', 'c')}
  <div class="kl" data-kl>${KITES.map((k) => `<div class="kr" data-id="${k.id}"><h3><button class="big b3" aria-expanded="false" aria-controls="kr-${k.id}">${k.name}</button></h3><div class="kb" id="kr-${k.id}"><div><div class="kin g"><div class="kst"></div><div class="kt"><p class="serif">${k.line}</p>${facts([['Wind', windText(k)], ['Size', k.size], ['Best for', k.skill], ['Price', k.price]])}${btn(k.id === 'skarv' ? 'Look closer' : 'See all six', k.id === 'skarv' ? 'kite.html' : 'kites.html')}</div></div></div></div></div>`).join('')}</div>
  <div class="k3 kfloat" data-kite="list"><canvas aria-hidden="true"></canvas></div>
</div></section>
<section class="build" data-build><div class="build-s">
  ${big(['Forty parts'], 'h2', 'b2 bl1')}${stage('build')}
  <ol class="steps">${[['Cut', 'Eleven panels of ripstop, cut with a hot knife so the edges seal and never fray.'], ['Sew', 'Flat double seams. The needle goes through each one twice, forty metres of it on a Skarv.'], ['Brace', 'Carbon where it bends, ash where it should not. The cross spar bows eleven centimetres.'], ['Fly', 'Out behind the shed, in whatever the day brings. If it leans, it goes back on the table.']].map(([a, b]) => `<li><h3 class="big b4">${a}</h3><p>${b}</p></li>`).join('')}</ol>
  ${big(['one kite'], 'p', 'b2 bl2')}
</div></section>
<section class="panel ice2 wind" data-wind><div class="drift"><div class="g">
  ${big(['How hard is', 'it blowing?'], 'h2', 'b2 wh')}
  <div class="wv"><svg viewBox="0 0 400 300" aria-hidden="true"><path class="wl" d="" fill="none" stroke="#062b42" stroke-width="2"/><g class="wk"><path d="M0-46 32-14 0 50-32-14Z" fill="#ff4a22"/><path d="M0-46 32-14H0ZM-32-14H0V50Z" fill="#5300ff"/><path class="wt" d="" fill="none" stroke="#ff4a22" stroke-width="5"/></g><path d="M0 286Q90 258 190 278T400 268V300H0Z" fill="#062b42"/></svg></div>
  <div class="wc"><output for="wind" class="big wn">6</output><label for="wind">metres per second</label><input id="wind" type="range" min="0" max="20" value="6"><p class="serif wr" aria-live="polite"></p>${btn('Compare the six', 'kites.html')}</div>
</div></div></section>
<section class="sec team"><div class="g">${big(['We are {bench} a crew', 'of five {p-terne} and one', 'dog who {sew} eats', 'string'], 'h2', 'b2')}<div class="team-b">${btn('Read our story', 'story.html')}</div></div></section>
${marquee(['Cut on Monday', '@seam', 'Sewn on Wednesday', '@sew', 'Flown on Friday', '@look-1', 'Posted on Saturday', '@p-ravn'], 'or')}
${pair(['Bring', 'yours home', 'when it', 'breaks'], 'How repairs work', 'repair.html', 'patch')}` };

const story = {
  title: 'Our story', desc: 'How a sailmaker’s bench in Skarvklit turned into a kite workshop, and who works there now.',
  body: `${hero(['A sailmaker', 'with nothing', 'left to sail'], 'In 1987 the last wooden boat left Skarvklit and Inger Dahlgaard had a bench, a machine and no customers. She made her nephew a kite. Then his whole class wanted one.')}
<section class="sec g">${photo('shed', 'c1-5')}<div class="c6-8 end"><p class="lg" data-fade>The shed still stands where it did, 200 metres from the water. The orange door is newer. A storm took the old one in 2013 and somebody found it on the beach at Hvidklit, nine kilometres south.</p></div></section>
<section class="panel teal"><div class="drift"><div class="g">${big(['Year by year'], 'h2', 'b2 c1-8')}<div class="c1-3">${serif('One bench, two owners and a lot of weather', 's2 l')}</div><div class="c4-8">${fold([
    ['1987', 'One kite', 'Red cotton, bamboo and a tail made from a bedsheet. It hangs by the door and still flies, though nobody dares.'],
    ['1994', 'The orange', 'After eleven tries Inger settled on the colour we still use. The cloth has been dyed to that swatch ever since.'],
    ['2003', 'First big job', 'The harbour asked for “something for the fishing fair”. We made a line of sixty kites and nearly lost a rowing boat.'],
    ['2013', 'The storm', 'Water up to the table legs. We dried 800 metres of cloth on the church hedge and opened again in nine days.'],
    ['2021', 'Sofie takes over', 'Inger handed over the keys and kept the bench. She comes in most mornings and disagrees with the radio.']], 'y')}</div></div></div></section>
<section class="sec g ppl">${big(['Who sews', 'who saws', 'who flies'], 'h2', 'b2 c1-8')}${[['Sofie Krogh', 'Runs the place and draws the kites'], ['Inger Dahlgaard', 'Started it all, sews the difficult seams'], ['Mads Bruun', 'Rods, joints and the van'], ['Karen Østergaard', 'Cuts cloth and answers the phone'], ['Jeppe Lund', 'Flies everything first'], ['Sild', 'Dog. Banned from the string shelf']].map(([a, b]) => `<div class="pp" data-fade><h3 class="big b4">${a}</h3><p>${b}</p></div>`).join('')}</section>
${marquee(['Since 1987', '@bench', 'Skarvklit', '@shed', 'Eleven thousand kites', '@look-3'], 'or')}
${pair(['Come and', 'see the', 'shed'], 'Find us', 'contact.html', 'bench')}` };

const workshop = {
  title: 'The workshop', desc: 'From a roll of ripstop to a kite in the air: how a Højvind kite gets made.',
  body: `${hero(['Four days', 'from roll', 'to sky'], 'Cloth comes in on Monday. By Friday afternoon it is somewhere above the shed with Jeppe holding the other end.')}
<div class="stack-w">
${work('orange', 'Cut', 'A hot knife seals the edge as it goes, so the cloth never frays', 'cut', 'kite.html', 'See the pattern')}
${work('navy', 'Sew', 'Two rows of stitches, three millimetres apart, on a machine from 1961', 'sew', 'repair.html', 'What we mend')}
${work('teal', 'Brace', 'Carbon for the parts that bend, ash for the parts that hold', 'spars', 'journal.html', 'Read the journal')}
${work('violet', 'Fly', 'Ten minutes behind the shed. It passes, or it goes back on the table', 'test', 'classes.html', 'Learn to fly')}
</div>
<section class="panel cream spin" data-spin><div class="drift"><div class="g">${big(['What goes', 'into one'], 'h2', 'b2 c1-4')}<div class="c1-4 sp-t">${facts([['Cloth', '1.9 square metres of ripstop, 32 grams each'], ['Thread', '41 metres of bonded polyester'], ['Rods', 'Two carbon, one ash'], ['Joints', 'Six, turned in the shed'], ['Tail', 'Two ribbons, 4 metres each'], ['Time', 'Five hours and ten minutes']])}</div>${stage('spin', 'data-model="skarv"')}</div></div></section>
${marquee(['Ripstop', '@seam', 'Ash', '@spars', 'Carbon', '@p-stork', 'Patience', '@sew'], 'or')}` };

const kites = {
  title: 'The six kites', desc: 'Skarv, Terne, Hejre, Stork, Due and Ravn. Filter by the wind you have.',
  body: `${hero(['Six birds', 'pick one'], 'All six are made to order in Skarvklit and take about two weeks. Tell the filter what the wind does where you live.')}
<section class="sec shop" data-shop><div class="chips" role="group" aria-label="Filter by wind">${[['all', 'Any wind'], ['light', 'Light, under 5'], ['mid', 'Fresh, 5 to 10'], ['strong', 'Strong, over 10']].map(([v, t], i) => `<button class="pl chip" data-f="${v}" aria-pressed="${!i}">${t}</button>`).join('')}</div>
<div class="g cards">${KITES.map((k) => `<article class="kc" data-w="${[k.wind[0] <= 3 && 'light', k.wind[0] <= 5 && k.wind[1] >= 9 && 'mid', k.wind[1] > 11 && 'strong'].filter(Boolean).join(' ')}"><a href="kite.html" aria-label="${k.name}, ${k.price}">${photo(k.photo)}<div class="kc-t"><h2 class="big b4">${k.name}</h2><span>${k.price}</span></div><p>${k.line}</p><p class="sm">${windText(k)}. ${k.skill}.</p></a></article>`).join('')}</div><p class="none serif" hidden>Nothing flies in that. Put the kettle on.</p></section>
<section class="panel navy cmp"><div class="drift"><div class="g">${big(['Which wind', 'suits which'], 'h2', 'b2 c1-8')}<div class="c1-8 bars">${KITES.map((k) => `<div class="bar"><b>${k.name}</b><span class="tr"><i style="left:${k.wind[0] * 5}%;width:${(k.wind[1] - k.wind[0]) * 5}%;background:${k.id === 'ravn' ? '#8f7bff' : k.colors[0] === '#f9f0e5' ? '#c9fcff' : k.colors[0] === '#22595c' ? '#4fa3a0' : k.colors[0] === '#5300ff' ? '#f5a3b5' : k.colors[0]}"></i></span><em>${windText(k)}</em></div>`).join('')}<div class="ax"><span>0</span><span>5</span><span>10</span><span>15</span><span>20 m/s</span></div></div></div></div></section>` };

const kite = {
  title: 'Skarv', desc: 'Skarv is our big, patient diamond kite. Turn it round, change its colours and see what is in the bag.',
  body: `<section class="prod" data-prod><div class="g">${big(['Skarv'], 'h1', 'b0')}
<div class="k3 pv" data-kite="prod" data-model="skarv" tabindex="0" role="img" aria-label="3D model of the Skarv kite. Drag, or use the left and right arrow keys, to turn it."><canvas></canvas></div>
<div class="pi">${serif('A big, patient diamond that climbs straight up and stays there. The one we hand to people who have never flown before.')}
<fieldset class="sws"><legend>Colours</legend>${[['Beach', '#ff4a22,#f9f0e5,#5300ff,#ffb516,#ff4a22'], ['Fjord', '#22595c,#c9fcff,#062b42,#ff4a22,#22595c'], ['Dusk', '#5300ff,#f5a3b5,#062b42,#ffb516,#f5a3b5'], ['Gull', '#f9f0e5,#c9fcff,#f9f0e5,#062b42,#ff4a22']].map(([n, c], i) => `<label><input type="radio" name="col" value="${c}" ${i ? '' : 'checked'}><span style="--g:linear-gradient(135deg,${c.split(',')[0]} 50%,${c.split(',')[1]} 50% 75%,${c.split(',')[2]} 75%)"></span>${n}</label>`).join('')}</fieldset>
<p class="price">1,450 kr</p>${decoy('Add to basket')}<p class="sm">Made to order, about two weeks. Drag the kite to turn it.</p></div></div></section>
<section class="sec g">${photo('seam', 'c1-5')}<div class="c6-8 end"><p class="lg" data-fade>Hold the cloth up to a window and you can see the grid that stops a small tear from becoming a large one.</p><p data-fade>Every seam is folded over and sewn twice, three millimetres apart. It adds an hour and saves you a letter to us.</p></div></section>
<section class="panel teal"><div class="drift"><div class="g">${big(['In the bag'], 'h2', 'b2 c1-8')}<div class="c1-3">${serif('Everything you need except the wind', 's2 l')}</div><div class="c4-8">${fold([
    ['The kite', '140 x 175 cm', 'Rolled in a cotton sleeve with the spars alongside. It goes together in under a minute, and there is only one way to do it wrong.'],
    ['Line', '60 metres', 'White polyester, 40 kilo strength, on an ash spool that floats if you drop it off the pier.'],
    ['Two tails', '4 metres each', 'Use both in strong wind, one in fresh wind and none if you like surprises.'],
    ['Repair kit', 'Three patches', 'Self-adhesive cloth in your colours, one spare joint and a needle. For anything bigger, send it home.'],
    ['The guarantee', 'Ten years', 'Seams, joints and rods. Trees, dogs and power lines are your own affair.']], 'bag')}</div></div></div></section>
${marquee(['Hejre', '@p-hejre', 'Stork', '@p-stork', 'Terne', '@p-terne', 'Ravn', '@p-ravn', 'Due', '@p-due'], 'or')}` };

const smallJob = (id, name, place, text) => `<article class="job g" id="${id}">${big([name], 'h3', 'b2 c1-5')}<div class="c6-8 job-t"><p class="serif s2 l" data-fade>${text}</p><p class="sm">${place}</p></div></article>`;
const flights = {
  title: 'Flights', desc: 'Large kites and flocks made for lighthouses, harbours, halls and squares.',
  body: `${hero(['See what', 'we put up', 'there'], 'Now and then somebody rings and asks for something larger. These are the ones we would do again.')}
<div class="g toc sec0">${[['Fyret', 'Skarvklit lighthouse', 'flight.html'], ['Havnen', 'Two hundred kites on one line', '#havnen'], ['Hallen', 'A flock for a railway hall', '#hallen'], ['Scenen', 'Birds for a stage', '#scenen'], ['Færgen', 'Towed by the island ferry', '#faergen'], ['Torvet', 'A square with a cloth roof', '#torvet']].map(([a, b, h]) => `<a class="c1-8 tr-l" href="${h}"><span class="big b3">${a}</span><span>${b}</span>${KITE}</a>`).join('')}</div>
<section class="panel navy txt" id="havnen"><div class="drift"><div class="g">${big(['Havnen'], 'h2', 'b2 c1-8')}${photo('havnen', 'c1-5')}<div class="c6-8 end lg"><p data-fade>The harbour turned a hundred and wanted something you could see from the motorway. We ran a single line from the roof of the ice house to the end of the pier, with a kite every metre and a half.</p><p data-fade>It took six people to let it up and eleven to bring it down. The gulls stayed away for two days.</p></div></div></div></section>
<section class="panel orange txt" id="hallen"><div class="drift"><div class="g">${big(['Hallen'], 'h2', 'b2 c1-8')}${photo('hallen', 'c4-8')}<div class="c1-3 end lg fl"><p data-fade>There is no wind in a railway hall until the 8.14 arrives. Then there is plenty. Twenty-six kites hang on lines cut to different lengths, so the draught passes through them like a rumour.</p><p data-fade>We hung them at night, between the last train and the first.</p></div></div></div></section>
<section class="panel cream jobs"><div class="drift">${smallJob('scenen', 'Scenen', 'Aarbæk Theatre, 2022', 'Nineteen paper birds, lowered by hand from the wings')}${smallJob('faergen', 'Færgen', 'The Ramsholm ferry, 2023', 'One purple kite, eleven metres across, for a boat that is always late')}${smallJob('torvet', 'Torvet', 'Market square, Hvidklit, 2024', 'Four hundred metres of cloth to keep the sun off the strawberries')}</div></section>
${marquee(['Lighthouses', '@fyret', 'Harbours', '@havnen', 'Railway halls', '@hallen', 'Yours', '@dune'], 'or')}` };

const flight = {
  title: 'Fyret', desc: 'Thirty white kites tied to Skarvklit lighthouse for its last night of lamp oil.',
  body: `<section class="ph-hero case"><div class="g">${big(['Fyret'], 'h1', 'b0')}<div class="lead">${serif('On 14 October the lamp at Skarvklit went from oil to electric light. The keeper wanted to say goodbye with something that could be seen from the sea.')}</div></div></section>
<section class="g wide">${photo('fyret', 'c1-8', 'data-eager')}</section>
<section class="sec g"><div class="c1-3">${facts([['For', 'The Skarvklit lighthouse friends'], ['Kites', 'Thirty, all white'], ['Line', '5.4 kilometres'], ['Wind', '7 m/s from the west'], ['In the air', 'Four hours and ten minutes']])}</div><div class="c4-8 lg"><p data-fade>We chose Hejre because it does not need a tail, and tails catch on railings. The cloth is undyed, the thinnest we could get, so the beam would go through it.</p><p data-fade>Each kite was tied to an iron ring that used to hold the foghorn in place. When the light swept round, every kite in its path lit up and then went out again.</p></div></section>
<section class="g sec0"><div class="c1-3 end">${serif('The cloth is thin enough to read a newspaper through', 's2 l')}</div>${photo('fyret-close', 'c4-8')}</section>
<section class="panel navy quote"><div class="drift">${big(['People stood', 'on the dune', 'until the oil', 'ran out'], 'p', 'b2 c')}${serif('Poul Agger, keeper from 1979 to the last night', 'c ice')}</div></section>
<section class="panel violet next"><div class="drift">${serif('The next one', 'c')}${big(['Havnen'], 'h2', 'b0 c')}<div class="ctr">${btn('Read about Havnen', 'flights.html#havnen')}</div></div></section>` };

const lookbook = {
  title: 'Lookbook', desc: 'One September with the six kites, from low sun to last light.',
  body: `${hero(['One', 'September'], 'Karen took the week off to fly and brought a camera. We asked for product photos. We got these.')}
<section class="look"><div class="g">${photo('look-1', 'c1-8', 'data-par')}<p class="c1-2 cap" data-fade>Ravn, Monday, half past seven</p>${photo('look-2', 'c4-6', 'data-par')}<p class="c7-8 cap end" data-fade>Three for the neighbours</p>${photo('look-3', 'c1-4', 'data-par')}<div class="c5-8 mid">${big(['Grass 1', 'tail 0'], 'p', 'b2')}</div>${photo('look-4', 'c3-8', 'data-par')}<p class="c1-2 cap end" data-fade>Terne over the bathing huts</p>${photo('look-5', 'c1-3', 'data-par')}<div class="c5-8 mid">${serif('Hejre with the sun behind it. You can see every seam, which keeps us honest.', 's2 l')}${btn('See the six kites', 'kites.html')}</div></div></section>
${marquee(['Low sun', '@look-1', 'Long shadows', '@look-3', 'Sandy sandwiches', '@look-4'], 'or')}` };

const journal = {
  title: 'Journal', desc: 'Notes from the shed: tails, dye, knots and weather.',
  body: `${hero(['Notes from', 'the shed'], 'Written on rainy days, so there is always more on the way.')}
<section class="g jr sec0"><a class="c1-5" href="entry.html">${photo('j-dye', 'jd')}</a><div class="c6-8 end">${big(['Getting', 'the orange', 'right'], 'h2', 'b4')}<p data-fade>Eleven oranges, one window and a very patient dye house.</p>${btn('Read it', 'entry.html')}</div></section>
<section class="panel ice2"><div class="drift"><div class="g jr3">${[['Why a kite needs a tail', 'It is a brake, mostly. A tail holds the lower end back so the nose keeps pointing at the wind. Five kinds, tried on the same afternoon.', 'M20 20C120 20 90 70 170 62S250 110 330 92M112 30l10 26M124 28l-14 28M196 52l10 26M208 50l-14 28M282 84l10 26M294 82l-14 28'], ['Three knots', 'A lark’s head for the bridle, a figure eight for the end, a bowline for everything else.', 'M20 70H110C190 70 190 20 150 20S110 70 180 74S260 120 220 122S170 74 240 70H340'], ['The February storm', 'Thirty-one metres per second on the harbour gauge. We stayed in and sewed, with one eye on the door.', 'M20 118C60 118 70 100 90 100S120 112 140 86S170 60 186 26S214 20 226 62S250 96 270 88S310 112 340 112M20 130H340']].map(([h, t, d]) => `<article class="note"><svg viewBox="0 0 360 140" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg><h2 class="big b3">${h}</h2><p>${t}</p></article>`).join('')}</div></div></section>
<section class="panel violet next"><div class="drift">${serif('Schools we visited last year', 'c')}${big(['Hvidklit', 'Aarbæk', 'Ramsholm', 'Nørre Lyng'], 'h2', 'b3 c')}<p class="c lg">and seven more. Eleven schools, 94 kites, two lost over the fjord.</p></div></section>` };

const entry = {
  title: 'Getting the orange right', desc: 'How Højvind settled on its orange after eleven tries in 1994.',
  body: `<article class="art"><section class="ph-hero"><div class="g">${big(['Getting', 'the orange', 'right'], 'h1', 'b1')}<div class="lead">${serif('By Sofie Krogh, who found the notebook behind the stove')}</div></div></section>
<section class="g wide">${photo('j-dye', 'c1-8', 'data-eager')}</section>
<section class="g sec prose"><div class="c3-6"><p class="serif s2 l">A kite is only orange when the sky is behind it. On the table it can look like almost anything.</p><p>Inger learned this in the spring of 1994, when the first roll arrived from the dye house and everybody in the shed liked it. Then Jeppe’s father took it outside. Forty metres up it was brown.</p><p>The trouble is the light. On a table you see the colour that bounces off the cloth. In the air you see what comes through it, and thin nylon lets through a good deal more yellow than you would think. So she went the other way and asked for a red that looked wrong indoors.</p></div><div class="c5-8"><p>The dye house sent eleven swatches over four months. Each was taped into a notebook with the date and the weather, since the weather mattered as much as the dye. Number seven was good in sun and dull in cloud. Number nine was good in cloud and looked like a road cone in sun.</p></div><div class="c3-6"><p>Number eleven came on a grey Tuesday. Inger held it against the north window and called the others over. Nobody said anything, which in our shed counts as applause.</p><p>We have used it ever since. When a new roll comes in, we still hold it up to that window next to the scrap from 1994. Two rolls have gone back.</p></div></section></article>
<section class="panel teal next"><div class="drift">${serif('It looks best from underneath', 'c')}${big(['Fly the', 'orange one'], 'h2', 'b2 c')}<div class="ctr">${btn('See Skarv', 'kite.html')}</div></div></section>` };

const classes = {
  title: 'Classes', desc: 'Make a kite on Saturday morning and fly it in the afternoon.',
  body: `${hero(['Sew', 'at ten', 'fly by two'], 'Classes run on Saturdays from April to October. Eight people at one long table, soup at noon.', tilt(['class-table']), 'has-tilt')}
<section class="panel violet"><div class="drift"><div class="g">${big(['Pick a', 'Saturday'], 'h2', 'b2 c1-8')}<div class="c1-3">${serif('Tools, cloth and soup are ours. Bring warm socks.', 's2 l')}</div><div class="c4-8">${fold([
    ['First kite', '10.00 to 15.00', '<p>You cut, sew and fly a small Due in the colours you like. No experience needed. If you can thread a needle you are ahead of most of us.</p><p>750 kr with soup and kite. From ten years, with an adult.</p>'],
    ['Two lines', '13.00 to 16.00', '<p>Learn to steer a Ravn without hitting the shed. We bring the kites and the sand anchors.</p><p>520 kr. Bring gloves.</p>'],
    ['Mend your own', '10.00 to 12.00', '<p>Come with a broken kite of any make and leave with a working one. Mads does the rods and Inger does the seams until you can.</p><p>300 kr, patches included.</p>'],
    ['Build a Hejre', 'Two Saturdays', '<p>For people who have made a kite before and want a harder one. Six sides, two bowed spars, a lot of measuring.</p><p>2,400 kr with all materials.</p>']], 'cl')}</div></div></div></section>
<section class="sec ctr2">${serif('Groups of six or more can have the shed on a weekday', 'c')}${decoy('Ask for a date')}</section>
${marquee(['Thread', '@sew', 'Knife', '@seam', 'Soup', '@bench', 'Wind', '@dune'], 'or')}` };

const repair = {
  title: 'Repairs', desc: 'Send a broken kite home and we mend it, whatever its age.',
  body: `${hero(['Send it', 'home'], 'Kites break. We mended 612 of them last year, and the oldest was from 1991. Most went back out within the week.')}
<section class="g sec0">${photo('patch', 'c1-5')}<div class="c6-8 end"><p class="lg" data-fade>Put it in any box with a note that says what happened. We enjoy the notes. “Cow” was a good one.</p>${decoy('Start a repair')}</div></section>
<section class="panel orange"><div class="drift"><div class="g">${big(['What it costs'], 'h2', 'b2 c1-8')}<div class="c1-8 pr">${[['A small tear', '60 kr'], ['A long one', '140 kr'], ['A new rod', '95 kr'], ['A new tail', '120 kr'], ['A joint', '25 kr'], ['Bad luck, all of it', '390 kr at most']].map(([a, b]) => `<div data-fade><span class="big b4">${a}</span><span class="serif">${b}</span></div>`).join('')}</div></div></div></section>
<section class="panel cream"><div class="drift"><div class="g">${big(['Nothing goes', 'in the bin'], 'h2', 'b2 c1-8')}<div class="c4-8"><p class="lg" data-fade>Offcuts turn into tails, tails turn into patches, and patches that are too small go in the cushion the dog sleeps on. In 2025 the shed filled one rubbish bag with cloth. We weighed it: 3.2 kilos.</p>${facts([['Kites mended', '612'], ['Mended twice', '48'], ['Beyond saving', '9'], ['Oldest', 'Skarv, 1991']])}</div></div></div></section>
${marquee(['Patched', '@patch', 'Restrung', '@spars', 'Back in the air', '@look-5'], 'or')}` };

const contact = {
  title: 'Visit us', desc: 'Find the shed with the orange door in Skarvklit, or write to us.',
  body: `${hero(['Last road', 'before', 'the sea'], 'Drive west until the asphalt gives up. The shed has an orange door, and there is usually something flying over it.')}
<section class="g sec0">${photo('shed', 'c1-5')}<div class="c6-8 end">${facts([['Address', 'Klitvejen 41, Skarvklit'], ['Phone', '+45 55 50 14 87'], ['Post', 'hej@hojvind.example'], ['Bus', 'Line 27, last stop, then five minutes on foot']])}<p class="hours" data-open></p></div></section>
<section class="panel ice2 map"><div class="drift"><div class="g">${big(['Four good', 'places to fly'], 'h2', 'b2 c1-8')}<div class="c1-5 mp"><svg viewBox="0 0 640 460" role="img" aria-label="Drawn map of the coast at Skarvklit with four flying spots"><path d="M0 0H640V460H0Z" fill="#8fd3dc"/><path d="M250 0C210 60 280 110 236 170S180 260 226 320 190 420 240 460H640V0Z" fill="#f9f0e5"/><path d="M300 0C262 62 328 112 286 172S232 262 278 322 244 420 292 460H640V0Z" fill="#cfd59a"/><path class="rd" d="M640 250C540 230 470 300 400 250S330 230 292 236" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M640 60C560 90 540 160 470 170S430 240 420 256" fill="none" stroke="#fff" stroke-width="5"/><path d="M286 216h30v18h-30z" fill="#1c2227"/><path d="M298 222h8v12h-8z" fill="#ff4a22"/><path d="M243 60h12v26h-12z" fill="#fff"/><path d="M241 60l8-9 8 9z" fill="#ff4a22"/>${[[250, 178], [226, 318], [360, 380], [470, 110]].map(([x, y], i) => `<g class="pin" data-i="${i}" transform="translate(${x} ${y})"><path d="M0-30 17-14 0 6-17-14Z" fill="#5300ff"/><text y="-9" text-anchor="middle" fill="#fff" font-size="15" font-weight="800">${i + 1}</text></g>`).join('')}</svg></div>
<ol class="c6-8 spots">${[['North beach', 'Wide and firm. Best when the wind is from the west.'], ['The breakwater', 'Clean air from the sea, and a bench.'], ['Church field', 'Sheltered. Good for Due and small children.'], ['The hill', 'Only for Stork, only if you mean it.']].map(([a, b], i) => `<li data-i="${i}" tabindex="0"><h3 class="big b4">${a}</h3><p>${b}</p></li>`).join('')}</ol></div></div></section>
<section class="panel cream"><div class="drift"><div class="g">${big(['Write', 'to us'], 'h2', 'b1 c1-4')}<form class="c5-8 form" data-form novalidate>${[['name', 'Your name', 'text', 'name'], ['mail', 'Your email', 'email', 'email']].map(([id, l, t, a]) => `<div><label for="${id}">${l}</label><input id="${id}" type="${t}" autocomplete="${a}"></div>`).join('')}<div><label for="msg">What is on your mind?</label><textarea id="msg" rows="4"></textarea></div>${decoy('Send', '', 'submit')}</form></div></div></section>` };

export const PAGES = { index: home, story, workshop, kites, kite, flights, flight, lookbook, journal, entry, classes, repair, contact };
const NAV = [['Kites', 'kites.html', ['kites', 'kite']], ['Flights', 'flights.html', ['flights', 'flight']], ['Workshop', 'workshop.html', ['workshop', 'repair']], ['Classes', 'classes.html', ['classes']]];
const FOOT = [[['Kites', 'kites.html'], ['Flights', 'flights.html'], ['Workshop', 'workshop.html'], ['Classes', 'classes.html']], [['Our story', 'story.html'], ['Lookbook', 'lookbook.html'], ['Journal', 'journal.html'], ['Repairs', 'repair.html']]];

export const bodyOf = (id) => {
  const p = PAGES[id];
  const links = NAV.map(([t, h, on]) => `<a href="${h}" ${on.includes(id) ? 'aria-current="page"' : ''}><span class="roll"><span>${t}</span><span aria-hidden="true">${t}</span></span></a>`).join('');
  return `<a class="skip" href="#main">Skip to content</a>
<div class="cover" aria-hidden="true"><div class="cv-w">${KITE}<span>HØJVIND</span></div></div>
<header class="hd"><a class="pl logo" href="index.html" aria-label="Højvind, home">HØJVIND</a><nav class="pl nav" aria-label="Main">${links}</nav>${btn('Visit us', 'contact.html', 'hb')}<button class="pl mb" aria-expanded="false" aria-controls="menu">Menu</button></header>
<div class="menu" id="menu" inert><nav aria-label="Menu">${[['Home', 'index.html'], ...FOOT[0], ...FOOT[1], ['Visit us', 'contact.html']].map(([t, h]) => `<a class="big" href="${h}">${t}</a>`).join('')}</nav></div>
<div class="sb" aria-hidden="true"><i></i></div>
<main id="main" tabindex="-1" class="pg-${id}">${p.body}</main>
<footer class="ft" data-foot><div class="ft-s">${stage('foot')}
<div class="ft-q" data-exit="up">${big(['Wind’s up', 'coming out?'], 'h2', 'b2')}${btn('Visit the shed', 'contact.html')}</div>
<div class="ft-g"><p class="serif" data-exit="left">A kite workshop<br>on the west coast</p>${FOOT.map((c, i) => `<ul data-exit="left">${c.map(([t, h]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul>`).join('')}<p class="sm" data-exit="left">Klitvejen 41, Skarvklit<br>A fictional company, made for show</p></div>
<div class="wm big" aria-hidden="true">HØJVIND</div></div></footer>
<div class="toast" role="status" aria-live="polite"></div>`;
};
export const usedPhotos = () => { const m = {}; Object.entries(PAGES).forEach(([id, p]) => [...p.body.matchAll(/data-ph="(\d+)"/g)].forEach(([, n]) => (m[n] ||= []).push(id))); return m; };
void byKey;
