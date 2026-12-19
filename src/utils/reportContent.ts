import {
  CAUSE_CATEGORIES,
  REPORT_IMAGES,
  type CauseCategory,
  type LegacyFormState,
} from '../data/legacyData';

export interface IllustratedReportModel {
  isSample: boolean;
  lastname: string;
  familyLabel: string;
  foundationName: string;
  foundationNameUpper: string;
  familyOfficeName: string;
  foundersFull: string;
  foundersFullUpper: string;
  foundersFirstNames: string;
  founder1Full: string;
  founder2Full: string | null;
  founderRoleLabel: string;
  childrenList: string[];
  grandchildrenList: string[];
  petsList: string[];
  childrenDisplay: string;
  grandchildrenDisplay: string;
  dateStamp: string;
  totalPages: number;
  editionBadge: string;
  editionSubBadge: string;

  // Images
  coverPhoto: string;
  foundersPhoto: string;
  estatePhoto: string;
  boardroomPhoto: string;

  // Cover copy
  coverTagline: string;
  coverMissionSummary: string;

  // Page 2 — Why we built this
  salutation: string;
  whyBuiltParagraphs: string[];
  originParagraphs: string[];
  quotePage2: string;

  // Page 3 — The calling
  callingSubtitle: string;
  callingParagraphs: string[];
  beliefsParagraph: string;
  selectedCauses: CauseCategory[];

  // Page 4 — A family of stewards
  stewardsOpening: string[];
  stewardsGuidance: string[];
  firstStewardsLabel: string;
  nextStewardsLabel: string;
  quotePage4: string;

  // Page 5 — A final word
  finalWordParagraphs: string[];
  mottoLine: string;
  finalWordBannerSubtitle: string;

  // Doc 2 intro
  doc2Cause1Intro: string;
  doc2ContinuedIntro: string;

  // Doc 3 Master Blueprint
  coreMission: string;
  quotePage12: string;
  closingLine: string;
}

export function getFoundationName(form: LegacyFormState): string {
  const last = form.lastname.trim();
  return last ? `${last} Family Foundation` : 'Your Family Foundation';
}

export function getFoundersLine(form: LegacyFormState): string {
  const h = form.husband.trim();
  const w = form.wife.trim();
  const last = form.lastname.trim();
  if (!h && !w) return '—';
  if (h && w) return `${h} & ${w}${last ? ` ${last}` : ''}`;
  return `${h || w}${last ? ` ${last}` : ''}`;
}

export function validateStep1(form: LegacyFormState): { valid: boolean; error?: string } {
  if (!form.husband.trim() || !form.lastname.trim()) {
    return {
      valid: false,
      error: 'Please enter at least a founder first name and family last name.',
    };
  }
  return { valid: true };
}

export function validateStep4(form: LegacyFormState): { valid: boolean; error?: string } {
  if (form.causes.length === 0) {
    return {
      valid: false,
      error: 'Please select at least one cause category (up to 2).',
    };
  }
  return { valid: true };
}

function parseNameList(raw: string): string[] {
  return raw
    .split(/,|&|\band\b/i)
    .map((s) => s.trim())
    .filter(Boolean);
}

function formatNaturalList(items: string[], joiner: 'and' | '&' = 'and'): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} ${joiner} ${items[1]}`;
  return `${items.slice(0, -1).join(', ')} ${joiner} ${items[items.length - 1]}`;
}

export function buildIllustratedReportModel(form: LegacyFormState): IllustratedReportModel {
  const husband = form.husband.trim() || 'Founder';
  const wife = form.wife.trim();
  const lastname = form.lastname.trim() || 'Family';
  const hasPartner = Boolean(wife);

  const foundationName = `${lastname} Family Foundation`;
  const familyOfficeName = `${lastname} Family Office`;
  const foundersFull = hasPartner ? `${husband} & ${wife} ${lastname}` : `${husband} ${lastname}`;
  const foundersFirstNames = hasPartner ? `${husband} & ${wife}` : husband;
  const founder1Full = `${husband} ${lastname}`;
  const founder2Full = hasPartner ? `${wife} ${lastname}` : null;
  const founderRoleLabel = hasPartner ? `Co-Founder, ${foundationName}` : `Founder, ${foundationName}`;

  const childrenList = parseNameList(form.children);
  const grandchildrenList = parseNameList(form.grandchildren);
  const petsList = parseNameList(form.pets);

  const childrenNatural = formatNaturalList(childrenList, 'and');
  const grandchildrenNatural = formatNaturalList(grandchildrenList, 'and');
  const petsNatural = formatNaturalList(petsList, 'and');

  const childrenDisplay = childrenList.length
    ? formatNaturalList(childrenList, '&')
    : 'First Generation';
  const grandchildrenDisplay = grandchildrenList.length
    ? formatNaturalList(grandchildrenList, '&')
    : 'Future Generations';

  const causeNames = form.causes.length ? form.causes : ['Animal Welfare', 'Child Protection'];
  const selectedCauses = causeNames
    .map((name) => CAUSE_CATEGORIES.find((c) => c.name === name))
    .filter((c): c is CauseCategory => Boolean(c));

  if (selectedCauses.length === 0) {
    selectedCauses.push(CAUSE_CATEGORIES[0], CAUSE_CATEGORIES[1]);
  }

  const isBobbySample =
    husband.toLowerCase() === 'ricky' &&
    wife.toLowerCase() === 'sue' &&
    lastname.toLowerCase() === 'bobby';

  const isAnimalAndChild =
    selectedCauses.some((c) => c.id === 'animal-welfare') &&
    selectedCauses.some((c) => c.id === 'child-protection');

  const totalPages = selectedCauses.length >= 2 ? 12 : 10;

  // Pick the most fitting founders photo: with golden retrievers if pets mentioned or Animal Welfare selected
  const usePetsPhoto =
    petsList.length > 0 || selectedCauses.some((c) => c.id === 'animal-welfare');

  const coverPhoto = form.customCoverPhoto || REPORT_IMAGES.coverSunset;
  const foundersPhoto = usePetsPhoto
    ? REPORT_IMAGES.foundersCouplePets
    : REPORT_IMAGES.foundersCoupleGeneral;

  // Salutation
  let salutation = 'To our beloved family and every future generation who carries our name —';
  if (childrenList.length && grandchildrenList.length) {
    salutation = `To our children ${childrenNatural}, and our grandchildren ${grandchildrenNatural} —`;
  } else if (childrenList.length) {
    salutation = `To our children ${childrenNatural}, and every generation who will follow you —`;
  } else if (grandchildrenList.length) {
    salutation = `To our grandchildren ${grandchildrenNatural}, and every future steward of our family —`;
  }

  // Pronouns adapted smoothly for solo vs co-founders
  const we = hasPartner ? 'we' : 'I';
  const We = hasPartner ? 'We' : 'I';
  const our = hasPartner ? 'our' : 'my';
  const us = hasPartner ? 'us' : 'me';

  // Page 2 — ON WHY WE BUILT THIS
  const whyBuiltParagraphs = [
    `If you are reading this, then something ${we} built ${hasPartner ? 'together ' : ''}while ${we} ${hasPartner ? 'were' : 'was'} here on this earth has outlived ${us} — and that was always the point.`,
    `${We} did not build wealth for its own sake. ${We} built it because ${we} understood something early on that most people discover too late: when you stop working, your impact stops too — unless you architect it differently. ${We} chose to architect it differently. This foundation is the result of that decision, and it now belongs to all of you.`,
    `But before you steward it, ${we} need you to understand why it exists. Not the legal documents. Not the tax structure. The reason beneath all of that — the reason that has lived in ${our} ${hasPartner ? 'hearts' : 'heart'} since before ${we} had the words for it.`,
  ];

  // Page 2 — WHERE IT BEGAN
  const originParagraphs: string[] = [];
  if (form.storyHusband.trim()) {
    originParagraphs.push(form.storyHusband.trim());
  } else {
    originParagraphs.push(
      `For ${husband}, it started with a quiet realization: hard work alone only lasts as long as your working years. Once ${we} saw how recurring residual income could keep flowing and compounding beyond a single lifetime, everything changed. Every business milestone became a seed for permanent good.`
    );
  }
  if (hasPartner) {
    if (form.storyWife.trim()) {
      originParagraphs.push(form.storyWife.trim());
    } else {
      originParagraphs.push(
        `For ${wife}, the heart of this mission has always been seeing the needs that others walk past — refusing to look away when compassion and steady action could change a life. That instinct shaped our home, and now it anchors the ${foundationName} forever.`
      );
    }
  } else if (petsList.length > 0) {
    originParagraphs.push(
      `Along the way, our faithful companions ${petsNatural} reminded ${us} daily that unconditional love and loyalty are real — and that the truest mark of strength is how gently we care for those who rely on us.`
    );
  }

  // Page 3 — THE CALLING
  let callingSubtitle = `Championing ${selectedCauses.map((c) => c.shortName.toLowerCase()).join(' and ')} for generations`;
  let callingParagraphs: string[];

  if (isAnimalAndChild) {
    callingSubtitle = 'Protecting those who cannot protect themselves';
    callingParagraphs = [
      'Animals and children share something profound. They cannot consent. They cannot escape. They cannot hire a lawyer, write a check, or cast a vote. They depend entirely on the integrity of the adults and systems around them. And when those systems fail them — or worse, prey on them — there is no more defenseless creature alive.',
      `${We} chose to use the wealth ${we} ${hasPartner ? 'were' : 'was'} building as a weapon in their defense. Not a passive donation. A weapon. Deployed strategically, sustained permanently, and growing stronger with every generation that carries this mission forward.`,
      `This is not charity for ${us}. This is a higher calling. It is the most valuable work ${we} believe a family can do — and ${we} believe it is the most meaningful difference the ${lastname} name will ever make in this world.`,
    ];
  } else {
    const callingTargets = selectedCauses.map((c) => c.callingLine).join(' — and ');
    const causeNamesStr = selectedCauses.map((c) => c.shortName).join(' and ');
    callingParagraphs = [
      `Every family must decide what its wealth is actually for. For the ${lastname} family, our calling is clear: standing up for ${callingTargets}. Where systems fall short or resources run dry, purposeful philanthropy steps into the gap with dignity and lasting strength.`,
      `${We} chose to align the wealth ${we} ${hasPartner ? 'were' : 'was'} building directly behind ${causeNamesStr}. Not as an occasional, passive gesture — but as a disciplined, permanent engine deployed strategically and growing stronger with every generation.`,
      `This is not merely charity for ${us}. This is a higher calling. It is the most valuable work ${we} believe a family can do — and the most meaningful difference the ${lastname} name will ever make in this world.`,
    ];
  }

  // Page 3 — WHAT WE BELIEVE
  const petsPhrase = petsList.length ? `to ${petsList.join(', ')}, ` : '';
  const beliefsParagraph =
    form.beliefs.trim() ||
    `${We} do not pretend to have all the answers about what this life means, or what waits on the other side of it. But here is what ${we} do know. ${We} are here now. ${We} are connected to something larger than ourselves — to each other, ${petsPhrase}to this planet, to whatever intelligence set all of this in motion. That connection is not something you can measure in a laboratory, but you can feel it every time you lift up someone who needs a hand. ${We} hope you feel it too.`;

  // Page 4 — WHAT WE EXPECT OF YOU
  const leadStewardsIntro = (() => {
    if (childrenList.length && grandchildrenList.length) {
      return `${childrenList.join(', ')} — you are the first generation of stewards. ${grandchildrenList.join(', ')} — you will carry it further than ${we} can imagine. This is not a passive inheritance. You are not custodians of a bank account. You are stewards of a mission, and there is a profound difference.`;
    }
    if (childrenList.length) {
      return `${childrenList.join(', ')} — you are the first generation of stewards, and the children who follow you will carry it further than ${we} can imagine. This is not a passive inheritance. You are not custodians of a bank account. You are stewards of a mission, and there is a profound difference.`;
    }
    return `Every generation of the ${lastname} family who sits around this table inherits more than assets. This is not a passive inheritance. You are not custodians of a bank account. You are stewards of a mission, and there is a profound difference.`;
  })();

  const stewardsOpening = [
    leadStewardsIntro,
    `A custodian preserves. A steward grows, directs, and protects. ${We} expect you to be stewards.`,
  ];

  const valuesSentence = form.values.trim()
    ? `Hold fast to the values that built this family: ${form.values.trim()}. `
    : '';

  const stewardsGuidance = [
    `${valuesSentence}Study the organizations ${we} fund. Ask hard questions about where the money goes and what it produces. Give generously but wisely. Resist the temptation to redirect this foundation toward comfort or convenience. The mission comes first. It always comes first.`,
    'And bring your own children into this work early. Sit them at the table. Let them grow up understanding that wealth is not just something you accumulate — it is something you aim at a target that matters.',
  ];

  // Page 5 — FOR THE GENERATIONS TO COME
  const grandPara =
    form.grandmessage.trim() ||
    (grandchildrenList.length
      ? `The endowment is designed to support distributions over the long term while seeking to preserve its principal. If you steward it well, ${we} hope the ${foundationName} will be making grants a hundred years from now. ${grandchildrenList.join(', ')} — your grandchildren may sit on this board one day. What you model for them now determines everything.`
      : `The endowment is designed to support distributions over the long term while seeking to preserve its principal. If you steward it well, ${we} hope the ${foundationName} will be making grants a hundred years from now. Future generations of the ${lastname} family will sit on this board one day. What you model for them now determines everything.`);

  const finalHeartPara = isAnimalAndChild
    ? `${We} ${hasPartner ? 'are' : 'am'} proud of what ${we} built. But ${we} ${hasPartner ? 'are' : 'am'} proudest of why ${we} built it. Not for status. Not for recognition. For every creature that gave ${us} love without condition.${petsNatural ? ` For ${petsNatural}, and every companion before them.` : ''} For the child somewhere in the world tonight who has no one in their corner.`
    : `${We} ${hasPartner ? 'are' : 'am'} proud of what ${we} built. But ${we} ${hasPartner ? 'are' : 'am'} proudest of why ${we} built it. Not for status. Not for recognition.${petsNatural ? ` For the quiet joy of ${petsNatural}.` : ''} For every life touched by ${selectedCauses.map((c) => c.shortName.toLowerCase()).join(' and ')}, and for every person somewhere in the world tonight who needs someone in their corner.`;

  const finalClosingPara = `You are ${our} greatest legacy. This foundation is ${our} voice — speaking long after ${hasPartner ? 'ours have' : 'mine has'} gone quiet. It is the ${lastname} family's permanent gift to those who need a champion, sustained forever by the love ${we} put into building it.`;

  // Cover & Blueprint mission
  const defaultCoreMission = isAnimalAndChild
    ? `Build perpetual wealth that funds the protection of those who cannot protect themselves — sustained across generations by the ${lastname} family.`
    : `Build perpetual wealth that funds ${selectedCauses.map((c) => c.shortName.toLowerCase()).join(' and ')} — sustained across generations by the ${lastname} family.`;

  const coreMission = form.mission.trim() || defaultCoreMission;

  const coverMissionSummary = form.mission.trim()
    ? form.mission.trim()
    : `A family's guiding philosophy for building wealth, championing ${selectedCauses.map((c) => c.shortName.toLowerCase()).join(' & ')}, and preparing future stewards.`;

  const doc2Cause1Intro = `The organizations listed below represent our founding charitable partners — the causes and missions we have researched, vetted, and selected as the initial recipients of the ${foundationName}'s grants. Future generations of stewards are encouraged to revisit and update this list, always in service of our core mission.`;

  const doc2ContinuedIntro =
    'Founding partner candidates continued. The mission remains constant; future stewards revisit the organizations, measure results, and update the list responsibly.';

  const dateStamp = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return {
    isSample: isBobbySample,
    lastname,
    familyLabel: `${lastname} Family`,
    foundationName,
    foundationNameUpper: foundationName.toUpperCase(),
    familyOfficeName,
    foundersFull,
    foundersFullUpper: foundersFull.toUpperCase(),
    foundersFirstNames,
    founder1Full,
    founder2Full,
    founderRoleLabel,
    childrenList,
    grandchildrenList,
    petsList,
    childrenDisplay,
    grandchildrenDisplay,
    dateStamp,
    totalPages,
    editionBadge: isBobbySample ? 'SAMPLE EDITION' : 'ILLUSTRATED EDITION',
    editionSubBadge: isBobbySample ? 'Illustrative imagery' : `Prepared ${dateStamp}`,
    coverPhoto,
    foundersPhoto,
    estatePhoto: REPORT_IMAGES.estateOakTree,
    boardroomPhoto: REPORT_IMAGES.familyStewardsBoard,
    coverTagline: 'A lifetime of purpose. A mission for generations.',
    coverMissionSummary,
    salutation,
    whyBuiltParagraphs,
    originParagraphs,
    quotePage2: 'The measure of a person is not what they accumulate. It is what they protect.',
    callingSubtitle,
    callingParagraphs,
    beliefsParagraph,
    selectedCauses,
    stewardsOpening,
    stewardsGuidance,
    firstStewardsLabel: childrenDisplay,
    nextStewardsLabel: grandchildrenDisplay,
    quotePage4:
      'When we stopped working, we still got paid. And when we are gone, the mission still moves. That is the whole idea.',
    finalWordParagraphs: [grandPara, finalHeartPara, finalClosingPara],
    mottoLine: 'Use it well. Use it boldly. Use it with love.',
    finalWordBannerSubtitle: hasPartner
      ? 'The foundation is our voice, speaking long after ours have gone quiet'
      : 'The foundation is my voice, speaking long after mine has gone quiet',
    doc2Cause1Intro,
    doc2ContinuedIntro,
    coreMission,
    quotePage12: 'The family that knows why the wealth exists is the family that keeps it.',
    closingLine: `Three founding documents form the governing philosophy of the ${familyOfficeName}: the Founder's Letter, Founding Charitable Partners addendum, and Master Blueprint.`,
  };
}

export function buildClaudePrompt(form: LegacyFormState): string {
  const h = form.husband.trim() || 'Founder';
  const w = form.wife.trim();
  const last = form.lastname.trim() || 'Family';
  const children = form.children.trim();
  const grand = form.grandchildren.trim();
  const pets = form.pets.trim();
  const sh = form.storyHusband.trim();
  const sw = form.storyWife.trim();
  const mission = form.mission.trim();
  const beliefs = form.beliefs.trim();
  const values = form.values.trim();
  const gm = form.grandmessage.trim();
  const causes = form.causes.length
    ? form.causes.join(' and ')
    : 'Animal Welfare and Child Protection';
  const foundation = `${last} Family Foundation`;
  const founders = w ? `${h} and ${w} ${last}` : `${h} ${last}`;

  return (
    `You are the Family Legacy Builder. Please create three permanent legacy documents for the ${foundation}.\n\n` +
    `=== FAMILY INFORMATION ===\n` +
    `Foundation Name: ${foundation}\n` +
    `Founders: ${founders}\n` +
    (children ? `Children: ${children}\n` : '') +
    (grand ? `Grandchildren: ${grand}\n` : '') +
    (pets ? `Pets: ${pets}\n` : '') +
    `Chosen Cause Categories: ${causes}\n\n` +
    (sh ? `=== ${h.toUpperCase()}'S STORY ===\n${sh}\n\n` : '') +
    (sw && w ? `=== ${w.toUpperCase()}'S STORY ===\n${sw}\n\n` : '') +
    (mission ? `=== FAMILY MISSION ===\n${mission}\n\n` : '') +
    (beliefs ? `=== SPIRITUAL & PHILOSOPHICAL FOUNDATION ===\n${beliefs}\n\n` : '') +
    (values ? `=== VALUES TO PASS DOWN ===\n${values}\n\n` : '') +
    (gm ? `=== MESSAGE TO GRANDCHILDREN ===\n${gm}\n\n` : '') +
    `=== DOCUMENTS TO CREATE ===\n\n` +
    `Please write all three of the following documents in full, formatted beautifully and ready to save as a PDF. Use formal, elevated language befitting a permanent family document. Address the children and grandchildren by name throughout.\n\n` +
    `DOCUMENT 1 — THE FOUNDER'S LETTER\n` +
    `A permanent declaration written to future generations explaining why the ${foundation} was built, what the family stands for, and what is expected of future stewards. Open with 'To our children [names] and grandchildren [names]...' and write in first person from the founders.\n\n` +
    `DOCUMENT 2 — THE CHARITABLE PARTNERS ADDENDUM\n` +
    `A vetted giving roadmap listing the top 15 independently rated charities for each of the two chosen cause categories (${causes}). Include Charity Navigator ratings, mission summaries, and giving notes for each organization.\n\n` +
    `DOCUMENT 3 — THE MASTER BLUEPRINT\n` +
    `The complete 5-layer wealth-to-philanthropy architecture for the ${foundation}. Layer 1 is the DBR (Dreams Business Resources) residual income engine — recurring insurance premium income that funds the legacy permanently. Layers 2-5 cover traditional wealth building, real estate, investment portfolio, and family office structure. Include the Vanderbilt cautionary tale and the 3-phase build sequence.\n\n` +
    `Begin writing Document 1 now.`
  );
}

export function getClaudeUrl(form: LegacyFormState): string {
  return `https://claude.ai/new?q=${encodeURIComponent(buildClaudePrompt(form))}`;
}
