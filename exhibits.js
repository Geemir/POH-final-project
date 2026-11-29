'use strict';
const exhibitsLinks={
  mystery:'https://www.ebay.com/itm/127456406000',
  power:'https://www.brandsmartusa.com/products/toys-scooters-drones-toys-games-puzzles-40-count-power-pack',
  report:'https://www.gamesindustry.biz/new-york-sues-valve-over-loot-boxes-alleges-gambling-law-violations',
  complaint:'https://ag.ny.gov/sites/default/files/court-filings/new-york-v-valve-corporation-complaint-2026.pdf',
  valve:'https://help.steampowered.com/en/faqs/view/6300-A6C4-519D-A3F5'
};
function exhibitLink(name,label,fragment=''){
  return `<a href="${exhibitsLinks[name]}${fragment}" target="_blank" rel="noopener noreferrer">${label}</a>`;
}
function cardGuide(){
  return `<section class="field-guide" aria-labelledby="guide-title"><h2 id="guide-title">Three cards you could pull</h2>
  <p>Each fictional pack holds one card. You’re looking for the signature.</p>
  <div class="specimens">${[
    ['signed','Signed','Look for the ink signature on the cream strip. Count a signed card here even if it also shines.'],
    ['foil','Foil only','The surface reflects a band of color. There’s no signature.'],
    ['normal','Ordinary','Standard printed stock, with neither a foil finish nor a signature.']
  ].map(([kind,label,caption])=>`<figure><div class="sample-card sample-${kind}" aria-hidden="true"><img src="assets/signed-card.webp" alt="">${kind==='signed'?'':`<span class="sample-band">Comet series</span>`}</div><figcaption><strong>${label}</strong>${caption}</figcaption></figure>`).join('')}</div></section>`;
}
function sourcedFigure(file,alt,caption,credit){
  return `<figure class="source-figure"><img src="assets/${file}.webp" alt="${alt}" loading="lazy"><figcaption>${caption}<small>${credit}</small></figcaption></figure>`;
}
function retailExamples(){
  return `<section class="activity documentary"><h2>What do real wrappers promise?</h2><p>Read the guarantees on these two retail packs. Could either front tell you the chance of getting one particular Pokémon?</p><div class="picture-pair">
  ${sourcedFigure('mystery-pack','Front of a 20-card Pokémon mystery pack promising one foil card and mentioning randomly inserted ultra rares.','One foil is guaranteed among twenty cards. The front also mentions randomly inserted ultra rares, without giving a rate for them.',exhibitLink('mystery','Listing photo from Geneson on eBay'))}
  ${sourcedFigure('power-pack','Front of a 40-card Power Pack labeled Guaranteed Holo Rare.','The forty-card pack promises a holo rare. A collector looking for one specific holo still needs more information.',exhibitLink('power','Product photo from BrandsMart USA'))}</div></section>`;
}
function screenExample(){
  return `<section class="activity documentary"><h2>What can you see before opening a case?</h2>${sourcedFigure('counter-strike-case','A yellow Counter-Strike Revolution Case above a grid of possible cosmetic items.','The Revolution Case screen shows a row of possible finishes. Seeing a finish among the choices tells you it can appear. Its picture alone gives you no way to calculate how often it appears.',`Image by Valve, reproduced in ${exhibitLink('report','Sophie McEvoy’s GamesIndustry.biz report, 26 February 2026')}.`)}</section>`;
}
function valveCase(){
  return `<section class="activity documentary"><h2>Who governs the market after the draw?</h2>
  <p>Suppose the odds were printed perfectly. There would still be a question about the prize: what can its owner do with it? In February 2026, New York sued Valve over paid random items in games including Counter-Strike 2. Two screens from the state’s complaint show why the market after the draw matters. ${exhibitLink('report','Read Sophie McEvoy’s report.')}</p>
  <div class="picture-pair case-figures">
  ${sourcedFigure('valve-key-receipt','Counter-Strike 2 key authorization screen showing a price, tax, and total.','Before the draw, the player can see the cost of the key. The state uses this payment step to identify what the player puts at risk.',exhibitLink('complaint','Valve interface in New York’s complaint, fig. H, p. 15','#page=18'))}
  ${sourcedFigure('valve-market-listing','Steam listing screen with an item price chart, a seller amount and a buyer price that includes fees.','After the draw, the owner can offer an item for sale. Steam credits the seller’s wallet. The buyer’s price includes fees.',exhibitLink('complaint','Valve interface in New York’s complaint, fig. P, p. 21','#page=24'))}</div>
  <details class="case-reading"><summary>Why do New York and Valve disagree?</summary>
  <p><strong>New York’s argument.</strong> The attorney general alleges that paying for a chance at a valuable, tradable item constitutes illegal gambling. The complaint points to resale as evidence of value. It describes an investigator selling a skin for Steam Wallet funds, buying a Steam Deck with the funds, then selling the hardware for $180 in cash. Those are three separate transactions. ${exhibitLink('complaint','Complaint, paragraphs 76–81.','#page=24')}</p>
  <p><strong>Valve’s response.</strong> In its March 10 statement, Valve disputes that its boxes violate New York law. It compares an unwanted digital item with a baseball or Pokémon card: the ability to trade it or sell it gives the collector another choice. ${exhibitLink('valve','Read Valve’s statement.')}</p>
  <p><strong>Back to the shelf.</strong> A collector can take a physical card to a different shop. In the Steam market, Valve operates the marketplace and defines what wallet credit can buy. The same power to transfer an item figures in both arguments: for the state it helps explain the prize’s value, and for Valve it protects an owner’s choice.</p>
  <small>This comparison examines the February complaint and March response. Both describe a party’s position in the dispute.</small></details></section>`;
}
function documentarySources(){
  return `<h3>Photographs and case documents</h3><ul>
  <li>Geneson. Pokémon mystery pack listing photograph, item 127456406000. ${exhibitLink('mystery','eBay listing.')}</li>
  <li>BrandsMart USA. “40-Count Power Pack.” Product photograph. ${exhibitLink('power','Retail listing.')}</li>
  <li>McEvoy, Sophie. “New York sues Valve over loot boxes, alleges gambling law violations.” <em>GamesIndustry.biz</em>, 26 Feb. 2026. Revolution Case screenshot credited to Valve. ${exhibitLink('report','Article and image credit.')}</li>
  <li>People of the State of New York v. Valve Corporation. Complaint, New York County Supreme Court, index 450952/2026, 25 Feb. 2026. Figures H and P reproduce Valve interfaces. ${exhibitLink('complaint','Filed complaint.')}</li>
  <li>Valve. “About the New York Attorney General lawsuit against Valve.” <em>Steam Support</em>, 10 Mar. 2026. ${exhibitLink('valve','Company statement.')}</li></ul>`;
}
