// Curated Canadian Law Enforcement Lexicon, Spelling, Vocabulary, Analogies, Grammar, Report Editing & Witness Summaries
import { buildShuffledMcq, pick, shuffle } from './utils.mjs';

/**
 * 195+ Correct Canadian Law-Enforcement & Legal Report Words (excluding existing 5 seeded words:
 * SURVEILLANCE, HARRASSMENT, SUBPOENA, ALLEDGEDLY, PERPETRATOR)
 */
const CORRECT_WORDS = [
  ['ACCOMMODATE', 'Double C and double M (ac-com-mo-date) — top spelling trap on Ontario SSPO.'],
  ['AFFIDAVIT', 'Sworn written statement used in Canadian search warrant applications (aff-i-da-vit).'],
  ['ALLEGATION', 'Formal claim of wrongdoing requiring corroboration (double L, single G).'],
  ['AMMUNITION', 'Double M, single N (am-mu-ni-tion).'],
  ['APPREHENSION', 'Lawful arrest or capture of a suspect (double P, -sion).'],
  ['ARRAIGNMENT', 'Formal reading of criminal charges in court (double R, silent G).'],
  ['ASSAULT', 'Double S, -ault ending — core Criminal Code offence term.'],
  ['AUTHORIZATION', 'Canadian spelling accepts -zation; single T, -hor- before -ization.'],
  ['BAILIFF', 'Court enforcement officer (ai-l-i-ff, double F).'],
  ['BALLISTICS', 'Forensic firearm projectile science (double L).'],
  ['BARRICADE', 'Double R, single C — common tactical containment term.'],
  ['BEHAVIOUR', 'Standard Canadian English spelling uses -our (behaviour).'],
  ['BUREAUCRACY', 'French-origin -eau- cluster plus -cracy.'],
  ['BURGLARY', 'Ends in -ary, not -ery (burg-la-ry).'],
  ['CALIBRE', 'Canadian English spelling for firearm bore diameter uses -re (calibre).'],
  ['CAMOUFLAGE', 'Includes the silent U after O (cam-ou-flage).'],
  ['CENTRE', 'Standard Canadian English spelling uses -re (Community Police Centre).'],
  ['CHRONOLOGY', 'Exact time-ordered sequence of incident events (ch-ro-no-lo-gy).'],
  ['CIRCUMSTANTIAL', 'Indirect evidence supporting an inference (-tial, not -cial).'],
  ['COLLISION', 'Motor vehicle crash report term (double L, single S, -ion).'],
  ['COLLUSION', 'Secret unlawful cooperation (double L, -sion).'],
  ['COMMISSIONER', 'Double M and double S (OPP Commissioner).'],
  ['COMPLAINANT', 'Person initiating a police report (-ant, not -ent).'],
  ['CONCEALMENT', 'Retains the E before -ment (con-ceal-ment).'],
  ['CONCUSSION', 'Head injury term (double S, -ion).'],
  ['CONFIDENTIAL', 'Restricted disclosure classification (-tial).'],
  ['CONFISCATE', 'Lawfully seize property or contraband (con-fis-cate).'],
  ['CONSCIENTIOUS', 'Diligent and thorough (-scien-tious).'],
  ['CONSENSUS', 'General agreement (spelled with S, never C, in -sensus).'],
  ['CONTAMINATE', 'Compromise forensic evidence integrity (-min-ate).'],
  ['CONTRABAND', 'Prohibited smuggled goods (con-tra-band).'],
  ['CONTROVERSY', 'Public dispute or disagreement (-versy, not -vercy).'],
  ['CONVEYANCE', 'Legal term for any motor vehicle, vessel, or aircraft (-ance).'],
  ['CORROBORATE', 'Confirm with independent evidence (double R, single B).'],
  ['COUNTERFEIT', 'Exception to i-before-e rule: -feit (counterfeit currency).'],
  ['CREDIBILITY', 'Reliability of witness testimony (cred-i-bil-i-ty).'],
  ['DECEASED', 'Legally preferred term for a dead person in incident reports (-ea-sed).'],
  ['DEFENCE', 'Standard Canadian English legal spelling uses -ce (Defence Counsel).'],
  ['DEFENDANT', 'Accused party in proceedings (-ant, not -ent).'],
  ['DELINQUENT', 'Ends in -quent (de-lin-quent).'],
  ['DEMEANOUR', 'Canadian English uses -our for outward conduct/bearing.'],
  ['DEPOSITION', 'Sworn out-of-court testimony (de-po-si-tion).'],
  ['DETERRENT', 'Double R, -ent ending (deterrent patrol).'],
  ['DILIGENCE', 'Careful persistent effort (single L, -gence).'],
  ['DISCREPANCY', 'Inconsistency between statements or documents (-pancy).'],
  ['DISORDERLY', 'Disturbing public peace (dis-or-der-ly).'],
  ['DISTURBANCE', 'Public peace call classification (-ance, not -ence).'],
  ['EMBEZZLEMENT', 'Double Z, retains silent E before -ment.'],
  ['ENDEAVOUR', 'Canadian English spelling retains -our (endeavour).'],
  ['EQUIPMENT', 'Single P, no T before -ment (e-quip-ment).'],
  ['ESPIONAGE', 'Covert intelligence gathering (es-pi-o-nage).'],
  ['EXAGGERATE', 'Double G, single R (ex-ag-ger-ate).'],
  ['EXONERATE', 'Clear from criminal blame (ex-on-er-ate).'],
  ['EXTORTION', 'Coercive demand under threat (-tion, not -sion).'],
  ['EXTRADITION', 'Formal handover of a fugitive between jurisdictions.'],
  ['EYEWITNESS', 'Closed compound word, double S (eye-wit-ness).'],
  ['FABRICATE', 'Invent false evidence or testimony (fab-ri-cate).'],
  ['FACILITATE', 'Assist or make easier (single C, single L).'],
  ['FALSIFICATION', 'Deliberate alteration of official records (-fi-ca-tion).'],
  ['FATALITY', 'Death resulting from a collision or incident (fa-tal-i-ty).'],
  ['FAVOURABLE', 'Standard Canadian English uses -our- (favourable).'],
  ['FLUORESCENT', 'Contains -uo- and -sc- (fluorescent vest).'],
  ['FORENSIC', 'Scientific crime investigation (single R, -sic).'],
  ['FORFEITURE', 'Loss of property under court order (-feit-ure).'],
  ['FRAUDULENT', 'Deceptive financial conduct (-u-lent, not -a-lent).'],
  ['FUGITIVE', 'Person fleeing lawful custody (fu-gi-tive).'],
  ['GRIEVANCE', 'I before E, ends in -ance (grie-vance).'],
  ['GUARANTEE', 'Starts with GU- and ends with double E.'],
  ['GUARDIAN', 'Starts with GU- and ends in -ian (legal guardian).'],
  ['HAEMORRHAGE', 'Canadian/Commonwealth medical spelling with double R and silent H.'],
  ['HARASSMENT', 'Single R, double S — one of the most tested Canadian police words.'],
  ['HAZARDOUS', 'Dangerous materials classification (haz-ard-ous).'],
  ['HEARSAY', 'Second-hand statement generally inadmissible as proof (hear-say).'],
  ['HEINOUS', 'Shockingly wicked crime (e-i-nous).'],
  ['HOMICIDE', 'Unlawful killing of a human being (hom-i-cide).'],
  ['HONOURABLE', 'Canadian English retains U in honourable.'],
  ['HYPOTHETICAL', 'Based on an assumed scenario (hy-po-thet-i-cal).'],
  ['IDENTIFICATION', 'Double I pattern: i-den-ti-fi-ca-tion.'],
  ['ILLEGITIMATE', 'Double L, -ti-mate.'],
  ['IMMEDIATE', 'Double M, -di-ate (immediate threat).'],
  ['IMMIGRATION', 'Double M — CBSA & IRCC enforcement term.'],
  ['IMPARTIAL', 'Unbiased and fair (-tial, not -cial).'],
  ['INADVERTENT', 'Unintentional oversight (-ent, not -ant).'],
  ['INCENDIARY', 'Arson/fire-starting device (-di-ary).'],
  ['INCRIMINATE', 'Implicate in a criminal offence (-min-ate).'],
  ['INDICTMENT', 'Formal serious criminal charge with silent C (in-dict-ment).'],
  ['INFRACTION', 'Minor regulatory or bylaw violation (-tion).'],
  ['INJUNCTION', 'Court order prohibiting specific conduct (-ction).'],
  ['INNOCENCE', 'Double N, single C, -ence.'],
  ['INSUBORDINATION', 'Refusal to obey a lawful command (-di-na-tion).'],
  ['INTELLIGENCE', 'Double L, -gence (criminal intelligence).'],
  ['INTERROGATE', 'Double R, single G (in-ter-ro-gate).'],
  ['INTIMIDATION', 'Coercing a witness or victim (-mi-da-tion).'],
  ['IRRELEVANT', 'Double R, single L, -vant (irrelevant hearsay).'],
  ['IRRESISTIBLE', 'Double R, single S, ends in -ible.'],
  ['ITINERARY', 'Planned travel schedule (i-tin-er-ary).'],
  ['JEOPARDY', 'Contains -eo- (double jeopardy).'],
  ['JURISDICTION', 'Geographic or legal authority of a police service.'],
  ['JUVENILE', 'Youth justice terminology (ju-ve-nile).'],
  ['KILOMETRE', 'Canadian metric spelling uses -re (kilometre).'],
  ['LACERATION', 'Deep skin tear noted in assault reports (la-cer-a-tion).'],
  ['LEGISLATION', 'Enacted statutory law (leg-is-la-tion).'],
  ['LEGITIMATE', 'Lawful or authentic (-ti-mate).'],
  ['LENIENCY', 'Merciful treatment (-en-cy).'],
  ['LIABILITY', 'Legal responsibility (li-a-bil-i-ty).'],
  ['LIAISON', 'Contains -iai- (Community Liaison Officer).'],
  ['LICENCE', 'Canadian English noun spelling uses -ce (driver’s licence).'],
  ['LITIGATION', 'Formal court dispute process (lit-i-ga-tion).'],
  ['MAGISTRATE', 'Judicial officer (mag-is-trate).'],
  ['MAINTENANCE', 'Spelled main-ten-ance, NOT maintain-ance.'],
  ['MALICIOUS', 'Intentional harmful act (-cious).'],
  ['MANOEUVRE', 'Canadian English spelling uses -oeu- and -re (tactical manoeuvre).'],
  ['MANSLAUGHTER', 'Unlawful killing without premeditated murder intent.'],
  ['MEMORANDUM', 'Official internal directive (mem-o-ran-dum).'],
  ['MISCELLANEOUS', 'Includes -sc- and double L (-cell-a-neous).'],
  ['MISDEMEANOUR', 'Canadian spelling uses -our (misdemeanour).'],
  ['MITIGATING', 'Circumstances reducing severity (mit-i-gat-ing).'],
  ['MUNICIPAL', 'Local city police governance (-pal, not -ple).'],
  ['NECESSARY', 'One C, two S’s — classic police spelling staple.'],
  ['NEGLIGENCE', 'Failure to exercise reasonable care (-gence).'],
  ['NEIGHBOURHOOD', 'Canadian English retains -our- (Neighbourhood Patrol).'],
  ['NOTORIOUS', 'Widely known for criminal acts (-rious).'],
  ['NUISANCE', 'Contains -ui- and -ance (public nuisance).'],
  ['OBSTRUCTION', 'Interfering with a peace officer (-struction).'],
  ['OCCURRENCE', 'Double C, double R, -ence (Occurrence Report #).'],
  ['OFFENCE', 'Canadian Criminal Code spelling uses -ce (offence).'],
  ['OMISSION', 'Single M, double S (o-mis-sion).'],
  ['OPPORTUNITY', 'Double P, single T (op-por-tu-ni-ty).'],
  ['PARAPHERNALIA', 'Includes -ph- and -alia (drug paraphernalia).'],
  ['PENITENTIARY', 'Federal correctional institution (-ten-ti-ary).'],
  ['PERJURY', 'Lying under oath in court (per-ju-ry).'],
  ['PERMANENT', 'Ends in -nent, not -nant.'],
  ['PERMISSIBLE', 'Double S, ends in -ible (permissible force).'],
  ['PERSEVERANCE', 'Ends in -ance, not -ence (per-se-ver-ance).'],
  ['PERSONNEL', 'Double N, single L — staff/officers (unlike personal).'],
  ['PHARMACEUTICAL', 'Contains -ceut- (pharmaceutical narcotics).'],
  ['PHYSICIAN', 'Medical doctor (-si-cian).'],
  ['PLAINTIFF', 'Double F — civil complainant.'],
  ['POSSESSION', 'Two sets of double S (pos-ses-sion).'],
  ['PRECEDE', 'To come before in time (pre-cede, not preceed).'],
  ['PREJUDICE', 'Unfair preconceived bias (-dice).'],
  ['PRELIMINARY', 'Initial inquiry stage (-min-ary).'],
  ['PREMEDITATED', 'Planned in advance (-med-i-ta-ted).'],
  ['PRIVILEGE', 'Ends in -lege, no D (solicitor-client privilege).'],
  ['PROCEDURE', 'Single E after C (pro-ce-dure, not proceedure).'],
  ['PROSECUTION', 'Crown legal proceedings (-cu-tion).'],
  ['PSYCHIATRIC', 'Contains silent P and -chia- (mental health assessment).'],
  ['PURSUIT', 'Starts with PUR-, not PER- (foot pursuit).'],
  ['QUARANTINE', 'Health/agricultural containment (-an-tine).'],
  ['QUESTIONNAIRE', 'Double N, -aire ending.'],
  ['RECEIPT', 'E before I after C, silent P (property receipt).'],
  ['RECIDIVISM', 'Tendency to reoffend (re-cid-i-vism).'],
  ['RECOGNIZANCE', 'Bail release undertaking (-ni-zance).'],
  ['RECOMMENDATION', 'Single C, double M (rec-om-men-da-tion).'],
  ['RECONNAISSANCE', 'Double N, double S (tactical scouting).'],
  ['REFERRAL', 'Single F, double R (secondary inspection referral).'],
  ['REHABILITATION', 'Restoring lawful community integration (-bi-li-ta-tion).'],
  ['REINFORCEMENT', 'Retains E before -ment (re-in-force-ment).'],
  ['REPETITION', 'Second vowel is E, not I (rep-e-ti-tion).'],
  ['REQUISITION', 'Formal equipment/records request (-si-tion).'],
  ['RESIDENCE', 'Dwelling house (-dence, not -dance).'],
  ['RESISTANCE', 'Ends in -ance (resisting arrest).'],
  ['RESTITUTION', 'Court-ordered victim compensation (-tu-tion).'],
  ['RETALIATION', 'Revenge action against a witness (-a-tion).'],
  ['RETRIEVAL', 'I before E (evidence retrieval).'],
  ['RHYTHM', 'No standard vowel before Y (rh-y-th-m).'],
  ['RUMOUR', 'Canadian English uses -our (unverified rumour).'],
  ['SABOTAGE', 'Deliberate infrastructure damage (-tage).'],
  ['SCENARIO', 'Starts with SC- (patrol scenario).'],
  ['SCHEDULE', 'Starts with SCH- (shift schedule).'],
  ['SCRUTINY', 'Close critical inspection (-ti-ny).'],
  ['SEIZE', 'Exception to i-before-e: E before I (seize contraband).'],
  ['SEIZURE', 'Retains -ei- pattern (narcotics seizure).'],
  ['SEPARATE', 'Contains A-R-A, never E-R-A (sep-a-rate).'],
  ['SERGEANT', 'Contains -gea- (Staff Sergeant).'],
  ['SHERIFF', 'Single R, double F (court sheriff).'],
  ['SHIELD', 'Standard I before E (ballistic shield).'],
  ['SIEGE', 'Standard I before E — distinct from seize (armed siege).'],
  ['SIMULTANEOUS', 'Ends in -neous (simultaneous dispatches).'],
  ['SOLICITOR', 'Ends in -or (Solicitor General).'],
  ['SOVEREIGNTY', 'Contains -eig- and silent G (border sovereignty).'],
  ['SPECIMEN', 'Forensic sample (-men, not -man).'],
  ['SUBORDINATE', 'Lower-ranking officer (-di-nate).'],
  ['SUBSTANTIATE', 'Verify with proof (-ti-ate).'],
  ['SUFFOCATION', 'Double F (suf-fo-ca-tion).'],
  ['SUPERINTENDENT', 'Ends in -ent, not -ant.'],
  ['SUPERSEDE', 'Only common English word ending in -sede (not -cede).'],
  ['SUPPRESS', 'Double P, double S (suppress evidence).'],
  ['SURRENDER', 'Double R (voluntary surrender).'],
  ['SUSPENSION', 'Licence suspension (-sion).'],
  ['TECHNIQUE', 'Contains -chn- and -que (de-escalation technique).'],
  ['TEMPORARY', 'Ends in -rary (temporary detention).'],
  ['TERRITORIAL', 'Double R (territorial jurisdiction).'],
  ['TESTIMONY', 'Sworn witness evidence (-ti-mo-ny).'],
  ['THOROUGH', 'Complete and careful (-ough, not through).'],
  ['THRESHOLD', 'Single H in the middle (thresh-old).'],
  ['TOLERANCE', 'Ends in -ance (zero tolerance).'],
  ['TOXICOLOGY', 'Forensic drug/alcohol lab analysis (-col-o-gy).'],
  ['TRAFFICKING', 'Adds K before -ing (human/drug trafficking).'],
  ['TRAJECTORY', 'Projectile flight path (-jec-tory).'],
  ['TRESPASS', 'Single S in middle, double S at end.'],
  ['UNANIMOUS', 'Single N in middle (-ni-mous, unanimous verdict).'],
  ['UNCONSCIOUS', 'Includes -sci- (unconscious victim).'],
  ['VACUUM', 'Single C, double U (forensic vacuum trace).'],
  ['VENGEANCE', 'Contains -gea- (vengeance motive).'],
  ['VERBATIM', 'Word-for-word quote in officer notes (-tim).'],
  ['VICINITY', 'Surrounding area (vi-cin-i-ty).'],
  ['VIGILANCE', 'Sustained alertness (-lance).'],
  ['VULNERABLE', 'At-risk citizen classification (-ner-a-ble).'],
  ['WARRANT', 'Double R, -ant ending (search warrant).'],
  ['WHEREABOUTS', 'Closed compound starting with WHERE- (suspect whereabouts).'],
  ['WILFUL', 'Canadian legal spelling uses single L in middle (wilful obstruction).'],
];

/** 195+ Realistic Misspelled Traps (each distinct word, mapped to exact correction & rule) */
const MISSPELLED_WORDS = [
  ['ACCOMODATE', 'Accommodate', 'Missing the second "m" — always double C and double M.'],
  ['AFFADAVIT', 'Affidavit', 'Second vowel must be "i" (aff-i-da-vit), not "a".'],
  ['AMUNITION', 'Ammunition', 'Missing double "m" (am-mu-ni-tion).'],
  ['APREHEND', 'Apprehend', 'Requires double "p" (ap-pre-hend).'],
  ['ARAIGNMENT', 'Arraignment', 'Requires double "r" (ar-raign-ment).'],
  ['BALISTICS', 'Ballistics', 'Requires double "l" (bal-lis-tics).'],
  ['BARICADE', 'Barricade', 'Requires double "r" (bar-ri-cade).'],
  ['BUREACRACY', 'Bureaucracy', 'Missing the "u" inside -eau- (bureau-cracy).'],
  ['BURGLERY', 'Burglary', 'Ends in -ary, never -ery (burg-la-ry).'],
  ['CAMOFLAGE', 'Camouflage', 'Missing the silent "u" after "o" (cam-ou-flage).'],
  ['CHAUFFER', 'Chauffeur', 'French -eur ending, not -er (chauf-feur).'],
  ['CIRCUMSTANCIAL', 'Circumstantial', 'Uses -tial (from circumstance), not -cial.'],
  ['COLISION', 'Collision', 'Requires double "l" (col-li-sion).'],
  ['COLUSION', 'Collusion', 'Requires double "l" (col-lu-sion).'],
  ['COMISSIONER', 'Commissioner', 'Missing the second "m" — requires double M and double S.'],
  ['COMPLAINENT', 'Complainant', 'Ends in -ant, not -ent (com-plain-ant).'],
  ['CONCEALEMENT', 'Concealment', 'Extra "e" after "l" — spelled con-ceal-ment.'],
  ['CONSCENTIOUS', 'Conscientious', 'Missing the "i" in -scien- (con-scien-tious).'],
  ['CONCENSUS', 'Consensus', 'Spelled with "s" (-sensus), never "c".'],
  ['CONTAMENATE', 'Contaminate', 'Uses -min-, not -men- (con-tam-i-nate).'],
  ['COROBORATE', 'Corroborate', 'Requires double "r" (cor-rob-o-rate).'],
  ['COUNTERFIET', 'Counterfeit', 'Reversed vowels — exception to i-before-e (-feit).'],
  ['CREDABILITY', 'Credibility', 'Uses -i-bil-, not -a-bil- (cred-i-bil-i-ty).'],
  ['DEFENDENT', 'Defendant', 'Legal noun ends in -ant, not -ent.'],
  ['DELINQUINT', 'Delinquent', 'Ends in -quent, not -quint.'],
  ['DETERANT', 'Deterrent', 'Requires double "r" and -ent ending.'],
  ['DILLIGENCE', 'Diligence', 'Single "l" only (dil-i-gence).'],
  ['DISCREPENCY', 'Discrepancy', 'Ends in -ancy, not -ency (dis-crep-an-cy).'],
  ['DISTURBENCE', 'Disturbance', 'Ends in -ance, not -ence (dis-turb-ance).'],
  ['EMBEZZELMENT', 'Embezzlement', 'Transposed "le" — spelled em-bez-zle-ment.'],
  ['EQUIPTMENT', 'Equipment', 'Never has a "t" before -ment (e-quip-ment).'],
  ['EXAGERATE', 'Exaggerate', 'Requires double "g" (ex-ag-ger-ate).'],
  ['EXONORATE', 'Exonerate', 'Uses -er-, not -or- (ex-on-er-ate).'],
  ['EXTORSION', 'Extortion', 'Ends in -tion, not -sion (ex-tor-tion).'],
  ['FABRECATE', 'Fabricate', 'Uses "i", not "e" (fab-ri-cate).'],
  ['FACILLITATE', 'Facilitate', 'Single "l" only (fa-cil-i-tate).'],
  ['FALSIFACATION', 'Falsification', 'Uses -fi-ca-tion, not -fa-ca-tion.'],
  ['FLOURESCENT', 'Fluorescent', 'Swapped -uo- to -ou- (flu-o-res-cent).'],
  ['FORENSICK', 'Forensic', 'Never ends in "k" (fo-ren-sic).'],
  ['FORFIETURE', 'Forfeiture', 'Reversed vowels — uses -feit- (for-fei-ture).'],
  ['FRAUDULANT', 'Fraudulent', 'Ends in -lent, not -lant (fraud-u-lent).'],
  ['FUGATIVE', 'Fugitive', 'Middle vowel is "i", not "a" (fu-gi-tive).'],
  ['GREIVANCE', 'Grievance', 'Standard i-before-e rule: grie-vance.'],
  ['GAURANTEE', 'Guarantee', 'Starts with GU-, not GA- (guar-an-tee).'],
  ['GAURDIAN', 'Guardian', 'Starts with GU-, not GA- (guard-i-an).'],
  ['HIENOUS', 'Heinous', 'Uses "ei" (hei-nous), not "ie".'],
  ['HOMOCIDE', 'Homicide', 'Second vowel is "i" (hom-i-cide), not "o".'],
  ['IDENTIFACATION', 'Identification', 'Uses -ti-fi-ca-tion, not -fa-.'],
  ['ILLEGITAMATE', 'Illegitimate', 'Uses -ti-mate, not -ta-mate.'],
  ['IMEDIATE', 'Immediate', 'Requires double "m" (im-me-di-ate).'],
  ['IMIGRATION', 'Immigration', 'Requires double "m" (im-mi-gra-tion).'],
  ['IMPARCIAL', 'Impartial', 'Ends in -tial, not -cial (im-par-tial).'],
  ['INADVERTANT', 'Inadvertent', 'Ends in -ent, not -ant (in-ad-vert-ent).'],
  ['INCENDIERY', 'Incendiary', 'Ends in -ary, not -ery (in-cen-di-ary).'],
  ['INCRIMENATE', 'Incriminate', 'Uses -min-, not -men- (in-crim-i-nate).'],
  ['INDITEMENT', 'Indictment', 'Missing the silent "c" (in-dict-ment).'],
  ['INJUNCION', 'Injunction', 'Missing the "t" in -ction (in-junc-tion).'],
  ['INOCENCE', 'Innocence', 'Requires double "n" (in-no-cence).'],
  ['INTELIGENCE', 'Intelligence', 'Requires double "l" (in-tel-li-gence).'],
  ['INTEROGATE', 'Interrogate', 'Requires double "r" (in-ter-ro-gate).'],
  ['INTIMADATION', 'Intimidation', 'Uses -mi-da-tion, not -ma-.'],
  ['INVESTAGATION', 'Investigation', 'Uses -ti-ga-tion, not -ta-.'],
  ['IRELEVANT', 'Irrelevant', 'Requires double "r" (ir-rel-e-vant).'],
  ['IRESISTIBLE', 'Irresistible', 'Requires double "r" (ir-re-sist-i-ble).'],
  ['ITINERERY', 'Itinerary', 'Ends in -ary, not -ery (i-tin-er-ary).'],
  ['JEPARDY', 'Jeopardy', 'Missing the "o" in -eo- (jeop-ar-dy).'],
  ['JURISDICTON', 'Jurisdiction', 'Missing the "i" in -tion (ju-ris-dic-tion).'],
  ['JUVENILLE', 'Juvenile', 'Single "l" only (ju-ve-nile).'],
  ['KIDNAPING', 'Kidnapping', 'Canadian English doubles the "p" (kid-nap-ping).'],
  ['LEGISLATON', 'Legislation', 'Missing "i" in -tion (leg-is-la-tion).'],
  ['LEGITAMATE', 'Legitimate', 'Uses -ti-mate, not -ta-mate.'],
  ['LIASON', 'Liaison', 'Missing the second "i" in -iai- (li-ai-son).'],
  ['LITAGATION', 'Litigation', 'Uses -ti-ga-tion, not -ta-.'],
  ['MAGESTRATE', 'Magistrate', 'Uses "i", not "e" (mag-is-trate).'],
  ['MAINTAINANCE', 'Maintenance', 'Spelled main-ten-ance, not maintain-ance.'],
  ['MALICOUSE', 'Malicious', 'Ends in -cious (ma-li-cious).'],
  ['MANSLAGHTER', 'Manslaughter', 'Missing "u" in -laugh- (man-slaugh-ter).'],
  ['MEMORANDAM', 'Memorandum', 'Ends in -um, not -am (mem-o-ran-dum).'],
  ['MISAPROPRIATE', 'Misappropriate', 'Requires double "p" (mis-ap-pro-pri-ate).'],
  ['MISCELANEOUS', 'Miscellaneous', 'Requires double "l" (mis-cel-la-neous).'],
  ['MITAGATING', 'Mitigating', 'Uses -ti-gat-ing, not -ta-.'],
  ['MUNICIPLE', 'Municipal', 'Ends in -pal, not -ple (mu-nic-i-pal).'],
  ['NECESARY', 'Necessary', 'Requires double "s" (nec-es-sary).'],
  ['NEGLIGANCE', 'Negligence', 'Ends in -ence, not -ance (neg-li-gence).'],
  ['NOTORIUS', 'Notorious', 'Missing the "o" in -ious (no-to-ri-ous).'],
  ['NUISENCE', 'Nuisance', 'Ends in -ance, not -ence (nui-sance).'],
  ['OCURRENCE', 'Occurrence', 'Requires double "c" AND double "r" (oc-cur-rence).'],
  ['OMMISION', 'Omission', 'Single "m" and double "s" (o-mis-sion).'],
  ['OPORTUNITY', 'Opportunity', 'Requires double "p" (op-por-tu-ni-ty).'],
  ['PARAPHERNELIA', 'Paraphernalia', 'Ends in -alia, not -elia (par-a-pher-na-lia).'],
  ['PENITENTIERY', 'Penitentiary', 'Ends in -ary, not -ery (pen-i-ten-tia-ry).'],
  ['PERJERY', 'Perjury', 'Ends in -jury, not -jery (per-ju-ry).'],
  ['PERMANANT', 'Permanent', 'Ends in -nent, not -nant (per-ma-nent).'],
  ['PERMISSABLE', 'Permissible', 'Ends in -ible, not -able (per-mis-si-ble).'],
  ['PERSEVERENCE', 'Perseverance', 'Ends in -ance, not -ence (per-se-ver-ance).'],
  ['PERSONEL', 'Personnel', 'Requires double "n" (per-son-nel).'],
  ['PHARMACUTICAL', 'Pharmaceutical', 'Missing "e" in -ceut- (phar-ma-ceu-ti-cal).'],
  ['PHISICIAN', 'Physician', 'Uses "y" first (phy-si-cian).'],
  ['PLANTIF', 'Plaintiff', 'Requires "ai" and double "f" (plain-tiff).'],
  ['POSESSION', 'Possession', 'Requires two pairs of double "s" (pos-ses-sion).'],
  ['PRECEED', 'Precede', 'Spelled pre-cede (unlike proceed).'],
  ['PREJUDISE', 'Prejudice', 'Ends in -dice, not -dise (prej-u-dice).'],
  ['PRELIMINERY', 'Preliminary', 'Ends in -ary, not -ery (pre-lim-i-nary).'],
  ['PREMEDITETED', 'Premeditated', 'Uses -ta-ted, not -te-ted.'],
  ['PRIVILEDGE', 'Privilege', 'Never contains a "d" (priv-i-lege).'],
  ['PROCEEDURE', 'Procedure', 'Single "e" after "c" (pro-ce-dure).'],
  ['PROHIBETED', 'Prohibited', 'Uses -bi-ted, not -be-ted.'],
  ['PSYCIATRIC', 'Psychiatric', 'Missing the "h" in -ch- (psy-chi-at-ric).'],
  ['PERSUIT', 'Pursuit', 'Starts with PUR-, not PER- (pur-suit).'],
  ['QUARENTINE', 'Quarantine', 'Uses -an-, not -en- (quar-an-tine).'],
  ['QUESTIONAIRE', 'Questionnaire', 'Requires double "n" (ques-tion-naire).'],
  ['RECIEPT', 'Receipt', 'E before I after C (re-ceipt).'],
  ['RECIDAVISM', 'Recidivism', 'Uses -i-vism, not -a-vism (re-cid-i-vism).'],
  ['RECOMENDATION', 'Recommendation', 'Requires double "m" (rec-om-men-da-tion).'],
  ['RECONNAISANCE', 'Reconnaissance', 'Requires double "s" as well as double "n".'],
  ['REFERAL', 'Referral', 'Requires double "r" (re-fer-ral).'],
  ['REHABILATATION', 'Rehabilitation', 'Uses -li-ta-tion, not -la-.'],
  ['REINFORCMENT', 'Reinforcement', 'Missing the silent "e" before -ment.'],
  ['REPATITION', 'Repetition', 'Second vowel is "e" (rep-e-ti-tion).'],
  ['REQUISISION', 'Requisition', 'Ends in -tion, not -sion (req-ui-si-tion).'],
  ['RESIDANCE', 'Residence', 'Ends in -ence, not -ance (res-i-dence).'],
  ['RESISTENCE', 'Resistance', 'Ends in -ance, not -ence (re-sist-ance).'],
  ['RETREIVAL', 'Retrieval', 'Standard i-before-e: re-triev-al.'],
  ['RYTHM', 'Rhythm', 'Missing the first "h" after "r" (rh-y-th-m).'],
  ['SENARIO', 'Scenario', 'Missing the "c" in sc- (sce-nar-io).'],
  ['SHEDULE', 'Schedule', 'Missing the "c" in sch- (sched-ule).'],
  ['SCRUTENY', 'Scrutiny', 'Uses "i", not "e" (scru-ti-ny).'],
  ['SIEZE', 'Seize', 'Exception to i-before-e: spelled s-e-i-z-e.'],
  ['SIEZURE', 'Seizure', 'Uses -ei- (sei-zure), not -ie-.'],
  ['SEPERATE', 'Separate', 'Contains A-R-A (sep-a-rate), never E-R-A.'],
  ['SARGENT', 'Sergeant', 'Spelled ser-geant (with -gea-).'],
  ['SHERIF', 'Sheriff', 'Requires double "f" (sher-iff).'],
  ['SHEILD', 'Shield', 'Standard i-before-e: sh-ie-ld.'],
  ['SEIGE', 'Siege', 'Standard i-before-e: s-ie-ge (unlike seize).'],
  ['SIMULTANIOUS', 'Simultaneous', 'Ends in -neous, not -nious.'],
  ['SOLICITER', 'Solicitor', 'Ends in -or, not -er (so-lic-i-tor).'],
  ['SOVERIGNTY', 'Sovereignty', 'Missing the "e" in -reig- (sov-er-eign-ty).'],
  ['SPECIMAN', 'Specimen', 'Ends in -men, not -man (spec-i-men).'],
  ['SUBORDINAT', 'Subordinate', 'Missing the final silent "e" (sub-or-di-nate).'],
  ['SUFOCATION', 'Suffocation', 'Requires double "f" (suf-fo-ca-tion).'],
  ['SUPERINTENDANT', 'Superintendent', 'Ends in -ent, not -ant.'],
  ['SUPERCEDE', 'Supersede', 'Spelled -sede, not -cede.'],
  ['SUPERVISER', 'Supervisor', 'Ends in -or, not -er (su-per-vi-sor).'],
  ['SUPRESS', 'Suppress', 'Requires double "p" and double "s" (sup-press).'],
  ['SURENDER', 'Surrender', 'Requires double "r" (sur-ren-der).'],
  ['SURVEILANCE', 'Surveillance', 'Requires double "l" (sur-veil-lance).'],
  ['TECHNEQUE', 'Technique', 'Uses -nique, not -neque (tech-nique).'],
  ['TEMPORERY', 'Temporary', 'Ends in -ary, not -ery (tem-po-rary).'],
  ['TENENT', 'Tenant', 'Residential occupant is ten-ant (with -ant).'],
  ['TERITORIAL', 'Territorial', 'Requires double "r" (ter-ri-to-ri-al).'],
  ['TESTAMONY', 'Testimony', 'Uses -ti-, not -ta- (tes-ti-mo-ny).'],
  ['THRESHLD', 'Threshold', 'Missing "o" (thresh-old).'],
  ['TOLERENCE', 'Tolerance', 'Ends in -ance, not -ence (tol-er-ance).'],
  ['TOXICOLGY', 'Toxicology', 'Missing "o" before -logy (tox-i-col-o-gy).'],
  ['TRAFICKING', 'Trafficking', 'Requires double "f" and added "k" (traf-fick-ing).'],
  ['TRAJECTERY', 'Trajectory', 'Ends in -tory, not -tery (tra-jec-to-ry).'],
  ['TRESPAS', 'Trespass', 'Requires double "s" at end (tres-pass).'],
  ['UNANAMOUS', 'Unanimous', 'Uses -ni-, not -na- (u-nan-i-mous).'],
  ['UNCONCIOUS', 'Unconscious', 'Missing the "s" in -sci- (un-con-scious).'],
  ['UNLAWFULL', 'Unlawful', 'Suffix -ful uses a single "l" (un-law-ful).'],
  ['VACUME', 'Vacuum', 'Spelled with double "u" (vac-u-um), no silent E.'],
  ['VENGANCE', 'Vengeance', 'Missing the "e" in -gea- (ven-geance).'],
  ['VERBATUM', 'Verbatim', 'Ends in -tim, not -tum (ver-ba-tim).'],
  ['VERIFACATION', 'Verification', 'Uses -fi-ca-tion, not -fa-.'],
  ['VICINETY', 'Vicinity', 'Uses -ni-ty, not -ne-ty (vi-cin-i-ty).'],
  ['VIGILENCE', 'Vigilance', 'Ends in -ance, not -ence (vig-i-lance).'],
  ['VISABILITY', 'Visibility', 'Uses -i-bil-, not -a-bil- (vis-i-bil-i-ty).'],
  ['VOLUNTERY', 'Voluntary', 'Ends in -ary, not -ery (vol-un-tary).'],
  ['VULNERIBLE', 'Vulnerable', 'Ends in -able, not -ible (vul-ner-a-ble).'],
  ['WARANT', 'Warrant', 'Requires double "r" (war-rant).'],
  ['WEPONRY', 'Weaponry', 'Missing the "a" in weap- (weap-on-ry).'],
  ['WHERABOUTS', 'Whereabouts', 'Missing the "e" in where- (where-a-bouts).'],
  ['WITNES', 'Witness', 'Requires double "s" (wit-ness).'],
  ['ACCESORY', 'Accessory', 'Requires double "s" (ac-ces-so-ry).'],
  ['ACQUITAL', 'Acquittal', 'Requires double "t" (ac-quit-tal).'],
  ['ADMISSABLE', 'Admissible', 'Legal evidence term ends in -ible, not -able.'],
  ['AMBIGUOS', 'Ambiguous', 'Missing the second "u" in -uous (am-big-u-ous).'],
  ['ANONYMUS', 'Anonymous', 'Missing "o" in -mous (a-non-y-mous).'],
  ['APARENT', 'Apparent', 'Requires double "p" (ap-par-ent).'],
  ['ARBITERY', 'Arbitrary', 'Spelled ar-bi-trary (missing "r" and uses -ary).'],
  ['ASSASIN', 'Assassin', 'Requires two pairs of double "s" (as-sas-sin).'],
  ['ATTESTASHUN', 'Attestation', 'Standard legal suffix -tation (at-tes-ta-tion).'],
  ['AUTOPSEY', 'Autopsy', 'Ends in -sy, not -sey (au-top-sy).'],
  ['BELLIGERANT', 'Belligerent', 'Ends in -ent, not -ant (bel-lig-er-ent).'],
  ['CALENDER', 'Calendar', 'Schedule/date reference ends in -dar (cal-en-dar).'],
  ['CATAGORY', 'Category', 'Second vowel is "e" (cat-e-go-ry).'],
  ['CEMETARY', 'Cemetery', 'Uses three "e"s (cem-e-tery).'],
  ['COERCIVE', 'Coercive', null], // skipped if null
  ['COHERSION', 'Coercion', 'Ends in -cion (co-er-cion), not -sion.'],
  ['COMITMENT', 'Commitment', 'Requires double "m" (com-mit-ment).'],
  ['COMPATABLE', 'Compatible', 'Ends in -ible, not -able (com-pat-i-ble).'],
  ['CONFEDENTIAL', 'Confidential', 'Uses -fi-, not -fe- (con-fi-den-tial).'],
].filter((row) => row[2] !== null);

export function generateOacpSpellingQuestions(targetCount, startOrder, rng, tracker) {
  const results = [];
  const half = Math.floor(targetCount / 2);
  const correctPool = shuffle(CORRECT_WORDS, rng);
  const wrongPool = shuffle(MISSPELLED_WORDS, rng);

  let idx = 1;
  const pushSpelling = (word, isCorrect, correctForm, reason) => {
    const prompt = `Is the following word spelled correctly for an Ontario police incident report?\n\n"${word}"`;
    if (!tracker.add(prompt)) return false;
    results.push({
      id: `q_oacp_sp_${String(idx++).padStart(3, '0')}`,
      examId: 'exam_oacp_sspo',
      sectionId: 'sec_oacp_spelling',
      questionType: 'yes_no',
      competencyTag: 'Spelling',
      subSkillTag: 'Police Vocabulary Spelling',
      prompt,
      visualData: null,
      options: [
        { id: 'YES', label: 'Yes — Spelled Correctly' },
        { id: 'NO', label: 'No — Misspelled' },
      ],
      correctAnswer: isCorrect ? 'YES' : 'NO',
      explanation: isCorrect
        ? `"${word}" is spelled correctly. ${reason}`
        : `"${word}" is misspelled. The correct Canadian English spelling is "${correctForm}". ${reason}`,
      distractorRationales: isCorrect
        ? {
            YES: `Correct — "${word}" is accurately spelled for official court reports.`,
            NO: `Incorrect — there is no spelling error in "${word}". ${reason}`,
          }
        : {
            YES: `Trap — "${word}" contains a classic SSPO spelling error. Correct form: "${correctForm}".`,
            NO: `Correct — "${word}" should be spelled "${correctForm}". ${reason}`,
          },
      difficulty: word.length >= 11 ? 3 : word.length >= 8 ? 2 : 1,
      targetSeconds: 12,
      sortOrder: startOrder + results.length,
    });
    return true;
  };

  let cPtr = 0;
  let wPtr = 0;
  while (results.length < targetCount) {
    const wantCorrect = results.length % 2 === 0 ? cPtr < correctPool.length && cPtr < half : wPtr >= wrongPool.length;
    if (wantCorrect && cPtr < correctPool.length) {
      const [w, reason] = correctPool[cPtr++];
      pushSpelling(w, true, w, reason);
    } else if (wPtr < wrongPool.length) {
      const [w, corr, reason] = wrongPool[wPtr++];
      pushSpelling(w, false, corr, reason);
    } else if (cPtr < correctPool.length) {
      const [w, reason] = correctPool[cPtr++];
      pushSpelling(w, true, w, reason);
    } else {
      break;
    }
  }
  return results;
}

/** 160+ Curated Canadian Policing, Legal & Government Vocabulary Entries: [word, contextSentence, correctSynonym, d1, d2, d3] */
export const VOCAB_BANK = [
  ['ABSCOND', 'The suspect attempted to ABSCOND from the courthouse before bail conditions were finalized.', 'Flee secretly to evade legal authority', 'Request an adjournment', 'Testify voluntarily', 'Submit identification'],
  ['ACQUIESCE', 'After calm de-escalation, the agitated driver decided to ACQUIESCE to the roadside screening demand.', 'Comply or accept without further protest', 'Argue loudly with bystanders', 'Reverse rapidly out of the lane', 'File a formal appeal'],
  ['ADJUDICATE', 'A provincial judge was assigned to ADJUDICATE the contested traffic matter.', 'Make a formal judicial decision', 'Postpone indefinitely', 'Collect physical exhibits', 'Photograph the intersection'],
  ['ADMONISH', 'The sergeant had to ADMONISH the recruit for leaving his notebook unsecured.', 'Reprimand or warn firmly', 'Promote to detective', 'Transfer to traffic duties', 'Commend in writing'],
  ['ALLEVIATE', 'Additional traffic units were deployed to ALLEVIATE gridlock around the parade route.', 'Ease or reduce severity', 'Investigate criminally', 'Record on dashcam', 'Escalate immediately'],
  ['AMBIGUOUS', 'Because the witness statement was AMBIGUOUS, the constable asked clarifying follow-up questions.', 'Unclear or open to multiple interpretations', 'Completely fabricated', 'Written in chronological order', 'Legally binding'],
  ['AMELIORATE', 'Community outreach patrols helped AMELIORATE tensions following the neighbourhood dispute.', 'Improve or make better', 'Document for Crown disclosure', 'Restrict public access', 'Worsen noticeably'],
  ['AMICABLE', 'Both neighbours reached an AMICABLE agreement regarding the shared driveway.', 'Friendly and peaceable', 'Hostile and confrontational', 'Legally unenforceable', 'Confidential and sealed'],
  ['ANOMALY', 'The border officer flagged an ANOMALY between the declared weight and the X-ray density.', 'Irregularity or deviation from normal', 'Routine customs clearance', 'Signed diplomatic waiver', 'Mandatory rest interval'],
  ['ANTAGONIZE', 'Officers are trained never to ANTAGONIZE an already distressed individual during crisis response.', 'Provoke hostility or anger', 'Calm through active listening', 'Escort safely to paramedics', 'Interview separately'],
  ['ARBITRARY', 'Enforcement decisions must be grounded in statute rather than ARBITRARY personal preference.', 'Based on random whim rather than law', 'Reviewed by a supervisor', 'Supported by video footage', 'Uniform across provinces'],
  ['ASCERTAIN', 'First responders worked quickly to ASCERTAIN whether anyone remained trapped inside the basement.', 'Determine or find out with certainty', 'Assume without checking', 'Conceal from dispatch', 'Ignore temporarily'],
  ['ASSAILANT', 'Bystanders described the ASSAILANT as wearing a dark navy jacket and grey toque.', 'Person who commits a physical attack', 'Emergency paramedic on scene', 'Store security manager', 'Registered vehicle owner'],
  ['BELLIGERENT', 'The BELLIGERENT patron refused to leave the licensed establishment after closing time.', 'Hostile and aggressively combative', 'Cooperative and apologetic', 'Unconscious from exhaustion', 'Soft-spoken and shy'],
  ['BREVITY', 'Radio dispatchers value BREVITY during high-priority emergencies so airtime stays clear.', 'Conciseness and shortness of expression', 'Excessive technical jargon', 'Loud vocal volume', 'Delayed transmission'],
  ['CANDID', 'The witness offered a CANDID account of what she saw and admitted where her view was blocked.', 'Frank, honest, and straightforward', 'Deceptive and rehearsed', 'Written in legal Latin', 'Hostile toward investigators'],
  ['CLANDESTINE', 'Investigators uncovered a CLANDESTINE warehouse used to re-VIN stolen SUVs.', 'Secret and concealed', 'Publicly advertised', 'Municipally licensed', 'Temporarily flooded'],
  ['COERCE', 'A statement is inadmissible if officers COERCE a suspect through threats or improper inducements.', 'Force or pressure unlawfully', 'Caution under the Charter', 'Transcribe accurately', 'Record on video'],
  ['COGNIZANT', 'Patrol officers must remain COGNIZANT of pedestrian safety when activating emergency sirens.', 'Aware and mindful', 'Indifferent and distracted', 'Skeptical and doubtful', 'Legally exempt'],
  ['COHERENT', 'Despite the stressful collision, the injured cyclist gave a remarkably COHERENT statement.', 'Logical, clear, and easy to follow', 'Fragmented and nonsensical', 'Written in cursive', 'Exaggerated for effect'],
  ['COMPLICIT', 'Records showed the dispatcher was COMPLICIT in tipping off the smuggling ring.', 'Involved as an accomplice in wrongdoing', 'Unaware of any criminal act', 'Responsible for auditing logs', 'Commended for vigilance'],
  ['CONCISE', 'A CONCISE incident synopsis allows the Crown prosecutor to grasp key facts within seconds.', 'Brief yet comprehensive', 'Lengthy and repetitive', 'Speculative and emotional', 'Handwritten in ink'],
  ['CONCUR', 'Both forensic specialists CONCUR that the pry marks match the seized screwdriver.', 'Agree in opinion or finding', 'Disagree sharply', 'Refuse to testify', 'Request a new sample'],
  ['CONDUCIVE', 'Dim lighting and blind corners were CONDUCIVE to recurring after-hours break-ins.', 'Helping to produce or encourage', 'Unrelated to', 'Effective at preventing', 'Legally prohibited by'],
  ['CONFISCATE', 'Border officers will CONFISCATE undeclared prohibited weapons at primary inspection.', 'Seize officially under authority', 'Return after a warning', 'Appraise for resale', 'Mail to the traveller'],
  ['CONJECTURE', 'Police reports must state observed facts rather than personal CONJECTURE about motive.', 'Guesswork unsupported by proof', 'Certified laboratory data', 'Exact verbatim quotations', 'Time-stamped surveillance'],
  ['CONSENSUS', 'The joint task force reached a CONSENSUS on staging routes before executing the warrant.', 'General agreement among the group', 'Deadlocked disagreement', 'Secret minority protest', 'Budget shortfall'],
  ['CONSPICUOUS', 'A CONSPICUOUS dent along the passenger fender helped officers spot the fleeing van quickly.', 'Easily seen and immediately noticeable', 'Hidden beneath fresh paint', 'Microscopic under lab light', 'Unrelated to the collision'],
  ['CONTIGUOUS', 'Officers canvassed all three CONTIGUOUS commercial units sharing the same rear alley.', 'Adjacent or touching along a boundary', 'Located across the river', 'Abandoned for years', 'Owned by the municipality'],
  ['CONTRAVENE', 'Driving through a closed construction barricade will CONTRAVENE the Highway Traffic Act.', 'Violate or act contrary to a law', 'Comply strictly with', 'Clarify in court', 'Amend legislatively'],
  ['CORROBORATE', 'Doorbell camera clips helped CORROBORATE the complainant’s timeline of the break-in.', 'Confirm with independent evidence', 'Disprove completely', 'Erase accidentally', 'Postpone reviewing'],
  ['CREDIBLE', 'Independent witnesses provided CREDIBLE descriptions matching the suspect detained two blocks away.', 'Believable and trustworthy', 'Contradictory and biased', 'Inaudible on recording', 'Unverified anonymous'],
  ['CULPABLE', 'The investigation focused on determining whether reckless maintenance made the operator CULPABLE.', 'Deserving blame or legal responsibility', 'Completely exonerated', 'Entitled to compensation', 'Medically incapacitated'],
  ['CURTAIL', 'Targeted traffic blitzes helped CURTAIL late-night street racing along the industrial corridor.', 'Reduce or restrict in extent', 'Encourage indirectly', 'Document statistically', 'Relocate permanently'],
  ['DEFUSE', 'Calm posture and respectful tone enabled the constable to DEFUSE the heated parking-lot dispute.', 'Make less tense or dangerous', 'Arrest all bystanders', 'Broadcast over loudhailer', 'Suspend traffic indefinitely'],
  ['DELIBERATE', 'Tire marks showed a DELIBERATE swerve toward the curb rather than an accidental hydroplane.', 'Intentional and purposeful', 'Accidental and sudden', 'Slow and cautious', 'Mechanically caused'],
  ['DEMEANOUR', 'The report noted the driver’s slurred speech and unsteady DEMEANOUR during the roadside stop.', 'Outward behaviour and bearing', 'Vehicle registration expiry', 'Insurance deductible', 'Previous employment history'],
  ['DEPLETE', 'Prolonged perimeter containment can quickly DEPLETE available district patrol units.', 'Use up or exhaust resources', 'Double automatically', 'Modernize equipment', 'Reassign administratively'],
  ['DERELICT', 'Officers checked the DERELICT warehouse after neighbours reported smoke near the loading dock.', 'Abandoned and in poor condition', 'Newly renovated and busy', 'Federally protected', 'Heavily insured'],
  ['DETERRENT', 'Visible uniformed patrols around transit hubs act as a strong DETERRENT against opportunistic theft.', 'Something that discourages an act', 'Financial penalty after conviction', 'Emergency medical kit', 'Written witness waiver'],
  ['DETRIMENTAL', 'Posting case photos on social media is DETRIMENTAL to an active criminal prosecution.', 'Harmful or damaging', 'Helpful and clarifying', 'Legally mandatory', 'Neutral in impact'],
  ['DEVIATE', 'Trainees must never DEVIATE from chain-of-custody sealing procedures when handling narcotics.', 'Depart from an established standard', 'Follow strictly step by step', 'Record electronically', 'Verify with a partner'],
  ['DILIGENT', 'A DILIGENT search of the hedgerow uncovered the discarded licence plate.', 'Careful, thorough, and persistent', 'Hurried and careless', 'Conducted from inside a car', 'Postponed until daylight'],
  ['DISCERN', 'Through heavy coastal fog, the marine unit could barely DISCERN the unlit vessel’s hull.', 'Perceive or recognize clearly', 'Board without permission', 'Tow back to harbour', 'Ignore safely'],
  ['DISCREPANCY', 'The inspector questioned the DISCREPANCY between the invoice count and the pallets unloaded.', 'Unexpected difference or mismatch', 'Exact numerical match', 'Standard shipping fee', 'Pre-approved exemption'],
  ['DISCRETION', 'Officers exercise lawful DISCRETION when deciding between a formal warning and a bylaw citation.', 'Freedom to judge prudently within policy', 'Complete disregard for statute', 'Mandatory arrest rule', 'Secret supervisor order'],
  ['DISMANTLE', 'Emergency crews worked with police to DISMANTLE the unsafe temporary scaffolding.', 'Take apart systematically', 'Reinforce with steel cables', 'Photograph from above', 'Fence off permanently'],
  ['DISPARATE', 'Analysts linked three DISPARATE fraud complaints across Ontario to the same phone number.', 'Distinctly different or unrelated on the surface', 'Identical in every detail', 'Filed on the same minute', 'Dismissed without review'],
  ['DISPEL', 'Clear public briefings helped DISPEL online rumours after the false shelter-in-place alert.', 'Make disappear or clear away', 'Spread rapidly', 'Confirm officially', 'Translate into French'],
  ['DISSEMINATE', 'Dispatch will DISSEMINATE the missing-child Amber Alert across all regional terminals immediately.', 'Distribute or spread widely', 'Lock in a confidential vault', 'Delete after five minutes', 'Archive offline'],
  ['DIVULGE', 'Personnel must never DIVULGE confidential informant identities to unauthorized parties.', 'Reveal or disclose private information', 'Verify in a database', 'Protect vigorously', 'Summarize anonymously'],
  ['DOCILE', 'Once reassured that paramedics were en route, the frightened dog became DOCILE.', 'Calm and easily managed', 'Aggressive and snapping', 'Injured severely', 'Lost in traffic'],
  ['DURESS', 'The store clerk opened the safe only under DURESS when threatened with a metal bar.', 'Threats or unlawful pressure', 'Written company policy', 'Routine audit oversight', 'Voluntary overtime'],
  ['EGREGIOUS', 'Falsifying a sworn warrant affidavit is an EGREGIOUS breach of public trust.', 'Shockingly bad or flagrant', 'Minor and clerical', 'Technically permissible', 'Commonplace in training'],
  ['ELICIT', 'Open-ended questions help interviewers ELICIT detailed, uncontaminated witness memories.', 'Draw out or evoke a response', 'Interrupt aggressively', 'Contradict immediately', 'Discard from notes'],
  ['ELUDE', 'The suspect ran through rear laneways trying to ELUDE pursuing officers.', 'Escape from or evade skillfully', 'Surrender peacefully to', 'Signal clearly to', 'Photograph remotely'],
  ['EMULATE', 'Recruits are encouraged to EMULATE the calm professionalism of seasoned field training officers.', 'Strive to match or imitate positively', 'Criticize publicly', 'Ignore during shifts', 'Replace immediately'],
  ['ENCUMBER', 'Excessive bulky gear should not ENCUMBER an officer’s mobility during foot pursuits.', 'Burden or hinder movement', 'Protect against cold', 'Illuminate in darkness', 'Identify visually'],
  ['ENHANCE', 'High-visibility reflective chevrons ENHANCE cruiser safety during highway collision stops.', 'Improve or increase quality/effectiveness', 'Conceal from motorists', 'Reduce maintenance costs', 'Replace siren tones'],
  ['ENTICE', 'Online fraudsters often ENTICE victims with urgent promises of guaranteed investment returns.', 'Attract or tempt deceptively', 'Warn about cyber risks', 'Block from websites', 'Audit for tax compliance'],
  ['EPHEMERAL', 'Fresh tire tracks in light snow are EPHEMERAL evidence that must be photographed immediately.', 'Lasting only a very short time', 'Preserved indefinitely', 'Chemically hazardous', 'Inadmissible in court'],
  ['EQUITABLE', 'Public service officers are bound to deliver EQUITABLE treatment to every traveller.', 'Fair and impartial', 'Preferential to locals', 'Delayed by paperwork', 'Harsh and punitive'],
  ['ERRATIC', 'Multiple motorists called 911 to report an ERRATIC pickup weaving across three highway lanes.', 'Unpredictable and irregular', 'Steady and cautious', 'Parked legally on shoulder', 'Escorted by tow trucks'],
  ['ESCALATE', 'Shouting commands over one another can ESCALATE an already volatile mental-health call.', 'Increase rapidly in intensity', 'Resolve peacefully', 'Document chronologically', 'Pause temporarily'],
  ['EVADE', 'The commercial driver used back roads attempting to EVADE the mandatory weigh-scale inspection.', 'Avoid or escape from', 'Locate using GPS', 'Request assistance at', 'Register voluntarily with'],
  ['EXACERBATE', 'Blocking ambulance access with parked cruisers would EXACERBATE injuries at the crash site.', 'Make a bad situation worse', 'Resolve immediately', 'Prevent completely', 'Measure accurately'],
  ['EXCULPATORY', 'Disclosure rules require sharing EXCULPATORY CCTV footage that supports the accused’s innocence.', 'Clearing or tending to clear from guilt', 'Proving deliberate intent', 'Corrupted beyond playback', 'Restricted to civil court'],
  ['EXEMPLARY', 'The constable received a commendation for EXEMPLARY restraint during a chaotic crowd dispersal.', 'Serving as a model of excellence', 'Below minimum standards', 'Pending disciplinary review', 'Routine and unremarkable'],
  ['EXIGENT', 'Warrantless entry is legally justified only under EXIGENT circumstances such as imminent danger to life.', 'Requiring urgent immediate action', 'Scheduled weeks ahead', 'Purely administrative', 'Unrelated to safety'],
  ['EXONERATE', 'DNA testing helped EXONERATE the man who had been mistakenly identified from a blurry photo.', 'Clear officially from blame or accusation', 'Convict on appeal', 'Detain without bail', 'Question repeatedly'],
  ['EXPEDITE', 'Pre-cleared NEXUS lanes EXPEDITE low-risk travellers while officers focus on higher threats.', 'Speed up the process of', 'Halt indefinitely', 'Complicate unnecessarily', 'Inspect manually'],
  ['EXPLICIT', 'Search warrants must give EXPLICIT descriptions of the premises and items authorized for seizure.', 'Clearly and specifically stated', 'Vague and open-ended', 'Verbally implied only', 'Written in shorthand'],
  ['EXTRANEOUS', 'Good witness summaries strip out EXTRANEOUS personal opinions and keep verified facts.', 'Irrelevant or unrelated to the matter', 'Essential to prosecution', 'Recorded verbatim', 'Legally privileged'],
  ['FABRICATE', 'Attempting to FABRICATE an alibi often creates timeline contradictions under cross-examination.', 'Invent falsely or make up', 'Confirm independently', 'Forget accidentally', 'Write concisely'],
  ['FACILITATE', 'An interpreter was brought in to FACILITATE accurate communication with the elderly victim.', 'Make easier or assist smoothly', 'Delay intentionally', 'Replace sworn testimony', 'Restrict legally'],
  ['FALLACIOUS', 'The detective spotted the FALLACIOUS assumption underlying the anonymous tip.', 'Based on mistaken or unsound reasoning', 'Verified by forensics', 'Directly witnessed', 'Backed by GPS logs'],
  ['FEASIBLE', 'Dispatch evaluated whether a helicopter launch was FEASIBLE given the low freezing-rain ceiling.', 'Practical and possible to achieve', 'Prohibited by law', 'Financially profitable', 'Already completed'],
  ['FLAGRANT', 'Passing a stopped school bus with flashing red lights is a FLAGRANT public safety violation.', 'Conspicuously offensive and blatant', 'Minor and unintentional', 'Unobserved by anyone', 'Permitted on rural roads'],
  ['FORTHRIGHT', 'Supervisors expect FORTHRIGHT disclosure whenever an officer makes a clerical mistake.', 'Direct, honest, and outspoken', 'Evasive and secretive', 'Overly aggressive', 'Delayed until audit'],
  ['FRIVOLOUS', 'Repeated FRIVOLOUS 911 prank calls divert dispatchers from genuine life-threatening emergencies.', 'Not having any serious purpose or value', 'Urgent and life-saving', 'Anonymous but credible', 'Legally confidential'],
  ['FURTIVE', 'The officer noted the passenger’s FURTIVE attempts to slide a small pouch under the seat.', 'Secretive and trying to avoid notice', 'Open and cooperative', 'Relaxed and drowsy', 'Helpful to the search'],
  ['GALVANIZE', 'A wave of catalytic-converter thefts helped GALVANIZE local businesses to install shared lighting.', 'Shock or motivate into immediate action', 'Discourage from reporting', 'Divide into factions', 'Legally exempt'],
  ['GERMANE', 'Cross-examination questions must remain GERMANE to the charges before the court.', 'Directly relevant and pertinent', 'Unrelated and distracting', 'Confidential and sealed', 'Repeated unnecessarily'],
  ['GRATIFYING', 'Locating the missing senior safely before nightfall was deeply GRATIFYING for the search team.', 'Giving satisfaction or relief', 'Exhausting and pointless', 'Procedurally improper', 'Legally inconclusive'],
  ['GREGARIOUS', 'His GREGARIOUS nature made him effective at building trust during community foot patrols.', 'Sociable and enjoying company', 'Suspicious and withdrawn', 'Strict and uncompromising', 'Quiet and reserved'],
  ['HAMPER', 'Curiosity seekers crossing yellow tape can HAMPER forensic footprint collection.', 'Hinder or impede progress', 'Accelerate significantly', 'Document accurately', 'Authorize officially'],
  ['HAPHAZARD', 'A HAPHAZARD evidence locker system leads to lost exhibits and collapsed trials.', 'Lacking organization or order', 'Digitally barcoded', 'Double-locked securely', 'Audited weekly'],
  ['HEINOUS', 'Crown prosecutors seek stricter bail opposition for HEINOUS violent offences.', 'Utterly odious or shockingly wicked', 'Minor and regulatory', 'Accidental and civil', 'Uncontested administratively'],
  ['IMMINENT', 'Officers evacuated the block because a ruptured gas main posed an IMMINENT explosion risk.', 'About to happen very soon', 'Unlikely in the near term', 'Already resolved yesterday', 'Purely theoretical'],
  ['IMPARTIAL', 'Investigators must remain IMPARTIAL and follow evidence wherever it leads.', 'Fair, neutral, and unprejudiced', 'Loyal to the complainant', 'Skeptical of all experts', 'Hasty in judgment'],
  ['IMPEDE', 'Vehicles parked across fire hydrants IMPEDE emergency crews during structural fires.', 'Delay or obstruct', 'Assist significantly', 'Signal visibly to', 'Guide safely around'],
  ['IMPERATIVE', 'Preserving dashcam footage is IMPERATIVE whenever force is used during a traffic stop.', 'Of vital importance; essential', 'Optional if busy', 'Discouraged by policy', 'Completed only on request'],
  ['IMPETUOUS', 'An IMPETUOUS decision to chase through a crowded playground risks catastrophic bystander harm.', 'Acting rashly without careful thought', 'Carefully planned with dispatch', 'Approved by traffic supervisors', 'Slow and hesitant'],
  ['IMPLICATE', 'Latent fingerprints on the cash drawer helped IMPLICATE the former night-shift employee.', 'Show to be involved in a crime', 'Exclude from suspicion', 'Interview as an expert', 'Notify by mail'],
  ['IMPLICIT', 'Respect for Charter rights is IMPLICIT in every Canadian peace officer’s oath of office.', 'Understood or implied though not stated word-for-word', 'Explicitly excluded', 'Optional during night shifts', 'Applicable only in federal court'],
  ['IMPROMPTU', 'When the parade route flooded, officers organized an IMPROMPTU detour within minutes.', 'Done without advance preparation', 'Planned six months ahead', 'Cancelled permanently', 'Approved by Parliament'],
  ['INADVERTENT', 'The audit concluded the timestamp error was INADVERTENT rather than intentional tampering.', 'Unintentional or accidental', 'Deliberately concealed', 'Maliciously altered', 'Financially motivated'],
  ['INCENDIARY', 'Arson investigators seized glass bottles suspected of being INCENDIARY devices.', 'Designed to cause fires', 'Used for water testing', 'Containing harmless paint', 'Belonging to firefighters'],
  ['INCITE', 'Protesters have the right to assemble peacefully but may not INCITE violence against others.', 'Encourage or stir up unlawful behaviour', 'Prevent through mediation', 'Observe quietly', 'Record on smartphones'],
  ['INCONGRUOUS', 'Wearing a heavy winter parka in 28°C July heat looked INCONGRUOUS to loss-prevention staff.', 'Out of place or inconsistent with surroundings', 'Completely ordinary', 'Standard safety attire', 'Required by bylaw'],
  ['INDIGENOUS', 'Cultural liaison teams partner respectfully with INDIGENOUS communities across Canada.', 'Originating or occurring naturally in a region; First Nations, Inuit, and Métis peoples', 'Recently imported from abroad', 'Restricted to urban cores', 'Temporary seasonal'],
  ['INDIGENT', 'Duty counsel provides legal aid to INDIGENT accused persons who cannot afford a lawyer.', 'Experiencing severe financial need', 'Employed in public office', 'Travelling internationally', 'Refusing to identify'],
  ['INDISPUTABLE', 'Synchronized bank-vault logs and HD video provided INDISPUTABLE proof of the entry time.', 'Unable to be challenged or denied', 'Weak and circumstantial', 'Open to wide debate', 'Missing key timestamps'],
  ['INDUCE', 'Investigators must never INDUCE a confession by promising leniency they lack authority to grant.', 'Persuade or lead someone to do something', 'Record accurately on audio', 'Verify with a lawyer', 'Reject immediately'],
  ['INEPT', 'An INEPT crime-scene handoff can break continuity and jeopardize an entire investigation.', 'Clumsy or lacking necessary skill', 'Thorough and disciplined', 'Conducted ahead of schedule', 'Supervised by detectives'],
  ['INFER', 'From wet footprints leading to the rear window, the officer could INFER the point of entry.', 'Deduce or conclude from evidence', 'Guess blindly without clues', 'Erase accidentally', 'Report as an eyewitness fact'],
  ['INFRINGE', 'Unreasonable warrantless searches INFRINGE Section 8 of the Canadian Charter of Rights and Freedoms.', 'Violate or encroach upon a right', 'Uphold and strengthen', 'Clarify in training', 'Apply only to corporations'],
  ['INGENIOUS', 'The smugglers built an INGENIOUS false floor inside the flatbed trailer, yet X-rays detected it.', 'Clever, original, and inventive', 'Obvious and crude', 'Completely legal', 'Purchased commercially'],
  ['INHERENT', 'High-speed vehicle pursuits carry INHERENT risks to both officers and uninvolved motorists.', 'Existing as a permanent, essential attribute', 'Easily eliminated by sirens', 'Rarely encountered', 'Caused solely by weather'],
  ['INHIBIT', 'Heavy frost on windshield wipers can INHIBIT driver visibility during winter patrols.', 'Hinder, restrain, or prevent', 'Significantly sharpen', 'Clean automatically', 'Measure digitally'],
  ['INNOCUOUS', 'The suspicious package left near the mailbox proved to be an INNOCUOUS bundle of textbooks.', 'Not harmful or offensive', 'Volatile and explosive', 'Legally restricted', 'Marked with hazard tape'],
  ['INSIDIOUS', 'Phishing texts targeting seniors are an INSIDIOUS form of fraud that erodes life savings quietly.', 'Proceeding subtly with harmful effect', 'Loud and immediately obvious', 'Easily reversible', 'Restricted to corporate banks'],
  ['INSTIGATE', 'Security footage showed the man in the red jersey INSTIGATE the brawl by throwing the first punch.', 'Bring about or initiate deliberately', 'Break up peacefully', 'Watch from across the street', 'Call 911 immediately'],
  ['INTEGRITY', 'Public confidence in Canadian policing rests above all on officer INTEGRITY.', 'Adherence to strong moral and ethical principles', 'Physical running speed', 'Years of seniority', 'Number of citations issued'],
  ['INTENT', 'Distinguishing criminal negligence from deliberate INTENT is crucial when laying charges.', 'Purposeful state of mind or resolve', 'Physical location of witness', 'Monetary value of damage', 'Weather during offence'],
  ['INTERCEDE', 'When the verbal dispute escalated toward blows, two bystanders tried to INTERCEDE.', 'Intervene on behalf of another to mediate', 'Film silently from afar', 'Encourage both parties', 'Leave the building quickly'],
  ['INTERIM', 'An INTERIM detention order held the seized shipment pending laboratory analysis.', 'Temporary or provisional', 'Permanent and irreversible', 'Unlawful and unsigned', 'Automatic upon arrival'],
  ['INTERMITTENT', 'Witnesses reported INTERMITTENT alarm sirens sounding every few minutes from the auto shop.', 'Occurring at irregular intervals; not continuous', 'Steady and unbroken', 'Completely silent', 'Tested every Monday'],
  ['INTRACTABLE', 'What began as a minor boundary complaint evolved into an INTRACTABLE neighbourhood feud.', 'Hard to control, solve, or manage', 'Quickly resolved in minutes', 'Easily mediated by phone', 'Unnoticed by residents'],
  ['INUNDATE', 'Severe ice storms routinely INUNDATE 911 centres with hundreds of simultaneous collision calls.', 'Overwhelm with a huge volume', 'Leave completely quiet', 'Upgrade automatically', 'Redirect to email'],
  ['JEOPARDIZE', 'Sharing undercover unit radio channels would JEOPARDIZE officer safety.', 'Put into a situation of danger or risk', 'Strengthen operationally', 'Encrypt automatically', 'Verify periodically'],
  ['JUDICIOUS', 'The sergeant’s JUDICIOUS deployment of two containment cars prevented a high-speed chase.', 'Showing good judgment and sound sense', 'Reckless and impulsive', 'Excessively costly', 'Delayed unnecessarily'],
  ['LAMENTABLE', 'Delayed reporting left a LAMENTABLE gap in forensic swab preservation.', 'Regrettable or unfortunate', 'Highly commendable', 'Technically required', 'Legally beneficial'],
  ['LATENT', 'Forensic technicians dusted the glass counter for LATENT fingerprints.', 'Present but hidden or not immediately visible', 'Smudged beyond use', 'Photographed in daylight', 'Belonging to employees'],
  ['LAX', 'LAX gate-access checks allowed unauthorized vehicles into the restricted port apron.', 'Not sufficiently strict or careful', 'Excessively rigid', 'Automated with biometrics', 'Audited hourly'],
  ['LEGITIMATE', 'Border officers verify whether incoming travellers have a LEGITIMATE purpose for entry.', 'Lawful, valid, and genuine', 'Fabricated for convenience', 'Temporarily suspended', 'Unverified orally'],
  ['LENIENT', 'First-time youth offenders often receive LENIENT diversion measures focused on restitution.', 'Merciful or less severe', 'Maximum statutory custody', 'Inconsistent with policy', 'Publicly broadcast'],
  ['LIABLE', 'A commercial carrier can be held LIABLE for failing to report undeclared cargo.', 'Legally responsible or accountable', 'Exempt under treaty', 'Rewarded financially', 'Cleared automatically'],
  ['LUCID', 'Once paramedics administered glucose, the diabetic driver became LUCID and answered clearly.', 'Clear-minded and easy to understand', 'Drowsy and confused', 'Combative and loud', 'Unresponsive to speech'],
  ['MAGNANIMOUS', 'Despite the minor scratch to his bumper, the motorist was MAGNANIMOUS and declined to press conflict.', 'Generous and forgiving', 'Vindictive and petty', 'Legally obligated', 'Suspicious of police'],
  ['MALFEASANCE', 'Accepting bribes to overlook customs infractions constitutes serious official MALFEASANCE.', 'Wrongdoing or misconduct by a public official', 'Routine clerical delay', 'Authorized overtime pay', 'Mandatory safety training'],
  ['MALICIOUS', 'Keying twelve parked vehicles in one night was charged as MALICIOUS mischief.', 'Intending to do harm deliberately', 'Accidental during snowplowing', 'Unnoticed by owners', 'Covered by warranty'],
  ['MANDATORY', 'Submitting a use-of-force report is MANDATORY whenever an officer draws a conducted energy weapon.', 'Required by law or regulation', 'Optional at officer discretion', 'Completed only if injured', 'Filed annually'],
  ['MANIFEST', 'The driver’s nervousness was MANIFEST in his trembling hands and rapid breathing.', 'Clear and obvious to the eye or mind', 'Completely concealed', 'Unrelated to questioning', 'Measured by breathalyzer'],
  ['MEDIATE', 'Community constables often MEDIATE landlord-tenant disputes before they turn criminal.', 'Intervene to help opposing parties reach agreement', 'Evict tenants immediately', 'Issue criminal charges automatically', 'Draft lease contracts'],
  ['METICULOUS', 'METICULOUS note-taking allows an officer to testify accurately two years after an arrest.', 'Showing great attention to detail', 'Hurried and abbreviated', 'Written from memory weeks later', 'Shared informally online'],
  ['MITIGATE', 'Setting flares 50 metres upstream helps MITIGATE the risk of secondary highway collisions.', 'Make less severe, serious, or painful', 'Increase drastically', 'Record after the fact', 'Transfer to insurers'],
  ['NEGLIGENT', 'Leaving a loaded firearm unlocked in a hallway is legally considered NEGLIGENT storage.', 'Failing to take proper care', 'Compliant with regulations', 'Carefully secured', 'Authorized temporarily'],
  ['NEUTRALIZE', 'Hazardous-materials specialists arrived to NEUTRALIZE the spilled industrial acid safely.', 'Render harmless or ineffective', 'Dilute into storm drains', 'Photograph and leave', 'Transport in a patrol car'],
  ['NOMINAL', 'Only a NOMINAL quantity of currency was found inside the abandoned wallet.', 'Very small or token in amount', 'Exceeding reporting limits', 'Counterfeit foreign bills', 'Sealed in bank wrappers'],
  ['OBFUSCATE', 'The suspect tried to OBFUSCATE his travel history by offering conflicting dates and cities.', 'Make obscure, unclear, or confusing deliberately', 'Clarify with boarding passes', 'Confirm immediately', 'Translate accurately'],
  ['OBJECTIVE', 'Incident reports must remain strictly OBJECTIVE, avoiding emotional labels or personal bias.', 'Based purely on observable facts without bias', 'Persuasive and dramatic', 'Focused on personal opinion', 'Written in first-person slang'],
  ['OBLIVIOUS', 'Wearing noise-cancelling headphones, the pedestrian was OBLIVIOUS to the approaching emergency siren.', 'Unaware of what is happening around one', 'Startled and running', 'Waving to the officer', 'Directing traffic'],
  ['OBSTRUCT', 'Refusing to step back from an active arrest scene can OBSTRUCT officers in their lawful duty.', 'Block or deliberately hinder', 'Assist materially', 'Observe legally from afar', 'Verify independently'],
  ['OMINOUS', 'Thick black smoke billowing from the marina gave an OMINOUS sign of fuel involvement.', 'Suggesting something bad or dangerous is imminent', 'Reassuring and harmless', 'Routine during maintenance', 'Caused by morning fog'],
  ['ONEROUS', 'New digital disclosure templates reduced the ONEROUS paperwork burden on patrol constables.', 'Involving heavy effort or difficulty', 'Simple and instantaneous', 'Voluntary and rare', 'Financially lucrative'],
  ['OPAQUE', 'Heavy tint rendered the rear windows completely OPAQUE during the night-time traffic stop.', 'Not able to be seen through', 'Crystal clear and clean', 'Shattered from impact', 'Legally mandated'],
  ['OSTENSIBLE', 'His OSTENSIBLE reason for visiting the warehouse was a delivery, though his truck was empty.', 'Stated or appearing to be true, though not necessarily so', 'Proven by signed bills', 'Confirmed by security', 'Irrelevant to police'],
  ['PALPABLE', 'Tension inside the crowded lobby was PALPABLE when officers arrived.', 'So intense as to seem almost tangible/noticeable', 'Completely absent', 'Mild and playful', 'Resolved before arrival'],
  ['PARAMOUNT', 'Preserving human life is PARAMOUNT in every Canadian police tactical decision.', 'More important than anything else; supreme', 'Secondary to property value', 'Considered after paperwork', 'Equal to traffic flow'],
  ['PERFUNCTORY', 'A PERFUNCTORY glance inside the trunk failed to spot the hidden compartment.', 'Carried out hastily with minimal effort', 'Thorough and methodical', 'Assisted by K9 units', 'Documented on bodycam'],
  ['PERNICIOUS', 'Fentanyl-laced counterfeit pills have a PERNICIOUS effect on communities nationwide.', 'Having a deeply harmful, often subtle effect', 'Mild and temporary', 'Clinically approved', 'Restricted to hospitals'],
  ['PERTINENT', 'Include only PERTINENT identifiers—height, clothing, direction of travel—in initial radio BOLOs.', 'Relevant and directly applicable', 'Lengthy and speculative', 'Historical and outdated', 'Unverified hearsay'],
  ['PERVASIVE', 'A PERVASIVE smell of raw gasoline prompted immediate evacuation of the underground garage.', 'Spreading widely throughout an area', 'Faint and barely detectable', 'Confined to one bottle', 'Pleasant and harmless'],
  ['PLACATE', 'The supervisor spoke calmly to PLACATE the frustrated traveller while verifying her permit.', 'Make less angry or hostile', 'Fine for disorderly conduct', 'Escort out without explanation', 'Ignore completely'],
  ['PLAUSIBLE', 'Receipt timestamps gave the witness a PLAUSIBLE explanation for being near the alley at 23:00.', 'Seeming reasonable or probable', 'Physically impossible', 'Proven false by video', 'Unintelligible'],
  ['PRAGMATIC', 'A PRAGMATIC traffic plan rerouted commuters two blocks early instead of closing the bridge.', 'Dealing with things sensibly and realistically', 'Idealistic and unworkable', 'Unauthorized by engineers', 'Expensive and slow'],
  ['PRECARIOUS', 'The stolen sedan balanced in a PRECARIOUS position on the icy ravine embankment.', 'Dangerously insecure or unstable', 'Firmly parked on level ground', 'Towed safely to impound', 'Hidden inside a garage'],
  ['PRECLUDE', 'Strict evidence sealing helps PRECLUDE defence claims of post-seizure contamination.', 'Prevent from happening; make impossible', 'Encourage indirectly', 'Require in every trial', 'Delay temporarily'],
  ['PREDICAMENT', 'Locked out in -25°C windchill without a coat, the stranded senior faced a dangerous PREDICAMENT.', 'A difficult, unpleasant, or hazardous situation', 'Routine administrative check', 'Minor parking infraction', 'Scheduled appointment'],
  ['PROLIFIC', 'Intelligence linked the crew to a PROLIFIC series of forty commercial break-ins in six weeks.', 'Producing many instances or occurring in high volume', 'Isolated single event', 'Unsuccessful attempt', 'Unsolved historic case'],
  ['PROMPT', 'PROMPT first aid by arriving constables stabilized the bleeding victim before EMS arrived.', 'Done without delay; immediate', 'Hesitant and uncertain', 'Postponed until supervisor arrival', 'Recorded later in the shift'],
  ['PROPORTIONATE', 'Canadian law mandates that any police use of force be reasonable and PROPORTIONATE to the threat.', 'Corresponding appropriately in degree or scale', 'Maximum regardless of risk', 'Strictly verbal only', 'Unrelated to resistance'],
  ['PRUDENT', 'Given freezing rain on Highway 401, reducing cruiser speed was the PRUDENT choice.', 'Acting with care and foresight for the future', 'Reckless and impatient', 'Unnecessary for trained drivers', 'Against dispatch orders'],
  ['PUNITIVE', 'Community youth diversion seeks rehabilitation rather than purely PUNITIVE outcomes.', 'Inflicting or intended as punishment', 'Educational and supportive', 'Voluntary and informal', 'Financially compensating'],
  ['QUELL', 'Coordinated crowd management helped QUELL the post-game street disturbance without injuries.', 'Put an end to or suppress calmly', 'Provoke into spreading', 'Ignore until morning', 'Broadcast live'],
  ['RAMIFICATION', 'Officers consider the legal RAMIFICATION of every detention before questioning a citizen.', 'Consequence or outcome of an action', 'Initial complaint number', 'Physical badge weight', 'Uniform cleaning rule'],
  ['RECALCITRANT', 'The RECALCITRANT suspect refused to comply with repeated lawful commands to drop the pipe.', 'Obstinately uncooperative toward authority', 'Calm and immediately compliant', 'Unconscious on the floor', 'Hard of hearing'],
  ['RECTIFY', 'Upon spotting the typo in the licence plate number, the clerk moved immediately to RECTIFY it.', 'Put right or correct an error', 'Conceal from audit', 'Delete the entire case file', 'Repeat identically'],
  ['REDUNDANT', 'Plain-language reports remove REDUNDANT phrases like "at this point in time" or "past history".', 'No longer needed or unnecessarily repetitive', 'Legally indispensable', 'Grammatically complex', 'Factually verified'],
  ['REFUTE', 'Cell-tower triangulation logs helped REFUTE the suspect’s claim that he was out of province.', 'Prove a statement or theory to be wrong', 'Support convincingly', 'Repeat word for word', 'Ignore during trial'],
  ['REITERATE', 'The officer had to REITERATE the right-to-counsel caution slowly so the detainee understood.', 'Say again for emphasis or clarity', 'Skip to save time', 'Whisper indistinctly', 'Withdraw permanently'],
  ['RELINQUISH', 'At the checkpoint, the traveller agreed to RELINQUISH the prohibited agricultural fruit.', 'Voluntarily give up or hand over', 'Hide inside luggage', 'Sell to another passenger', 'Claim duty refund on'],
  ['REPREHENSIBLE', 'Exploiting disaster evacuees through fake charity scams is REPREHENSIBLE conduct.', 'Deserving strong condemnation or blame', 'Understandable under stress', 'Technically charitable', 'Minor clerical oversight'],
  ['RESILIENT', 'First responders build RESILIENT coping habits to handle cumulative operational stress.', 'Able to withstand or recover quickly from difficulty', 'Easily overwhelmed', 'Indifferent to victims', 'Resistant to training'],
  ['RETICENT', 'Initially RETICENT out of fear of reprisal, the witness later spoke privately with detectives.', 'Not revealing one’s thoughts or facts readily', 'Eager to speak loudly', 'Hostile and violent', 'Inconsistent deliberately'],
  ['REVOKE', 'Multiple impaired driving convictions empower courts to REVOKE driving privileges.', 'Officially cancel or withdraw', 'Renew automatically', 'Upgrade to commercial class', 'Transfer to a relative'],
  ['RIGOROUS', 'Every recruit completes RIGOROUS legal, defensive-tactics, and ethics training at the academy.', 'Extremely thorough, strict, and exacting', 'Brief and informal', 'Optional online only', 'Focused solely on sports'],
  ['SALIENT', 'Highlight the SALIENT facts—weapon type, suspect direction, injuries—in your first radio update.', 'Most noticeable, key, or important', 'Trivial and speculative', 'Hidden in appendices', 'Unrelated to safety'],
  ['SANCTION', 'Operating without a permit may trigger an administrative monetary SANCTION.', 'Official penalty for disobeying a rule', 'Public commendation', 'Automatic license extension', 'Tax rebate'],
  ['SCRUTINIZE', 'Border officers SCRUTINIZE high-risk travel documents under UV light for microprint alterations.', 'Examine or inspect very closely and thoroughly', 'Stamp without reading', 'Return immediately', 'Photocopy dimly'],
  ['SEQUESTER', 'Officers will SEQUESTER witnesses in separate rooms so their accounts do not influence each other.', 'Isolate or keep apart', 'Interview together in one group', 'Release without names', 'Transport to court'],
  ['SOLICIT', 'Investigators issued a media release to SOLICIT dashcam footage from Highway 1 commuters.', 'Ask for or try to obtain from others', 'Prohibit motorists from sharing', 'Delete from public servers', 'Purchase at auction'],
  ['SPURIOUS', 'A quick database check exposed the driver’s SPURIOUS insurance pink slip as a counterfeit.', 'Not genuine; false or fake', 'Issued by a major insurer', 'Recently renewed online', 'Slightly creased'],
  ['STANCH', 'Applying direct pressure helped STANCH the bleeding until paramedics took over.', 'Stop or restrict the flow of blood', 'Measure blood pressure', 'Clean surrounding glass', 'Record vital signs'],
  ['STRINGENT', 'Chain-of-custody logs enforce STRINGENT accountability for every seized exhibit.', 'Strict, precise, and exacting', 'Loose and informal', 'Rarely audited', 'Temporary only'],
  ['SUBSEQUENT', 'A SUBSEQUENT patrol shift located the stolen bicycle three blocks from the original scene.', 'Coming after something in time; following', 'Occurring weeks earlier', 'Cancelled due to weather', 'Unrelated to the report'],
  ['SUBSTANTIATE', 'Bank transfer receipts were required to SUBSTANTIATE the fraud victim’s loss claim.', 'Provide evidence to prove the truth of', 'Dispute formally', 'Estimate roughly', 'Dismiss without review'],
  ['SUBTLE', 'Experienced inspectors catch SUBTLE mismatches in passport font spacing.', 'Delicate or faint and difficult to detect', 'Loud and dramatic', 'Highlighted in neon ink', 'Obvious from ten metres'],
  ['SUCCINCT', 'A SUCCINCT handover briefing covers active alerts, open calls, and officer safety in two minutes.', 'Briefly and clearly expressed', 'Rambling and disorganized', 'Written in technical code', 'Delayed until mid-shift'],
  ['SUPERSEDE', 'Updated 2026 federal screening directives SUPERSEDE all prior interim memos.', 'Take the place of; replace', 'Repeat identically', 'Rely upon indefinitely', 'Contradict accidentally'],
  ['SURREPTITIOUS', 'Security cameras caught the clerk making SURREPTITIOUS cash withdrawals after closing.', 'Kept secret, especially because it would not be approved', 'Authorized by management', 'Logged on register tape', 'Witnessed by customers'],
  ['TACIT', 'Silence in response to a confusing question should never be treated as TACIT consent to search.', 'Understood or implied without being explicitly stated', 'Signed in writing', 'Witnessed by counsel', 'Recorded verbatim'],
  ['TANGIBLE', 'Officers look for TANGIBLE physical evidence such as tool marks, glass shards, or receipts.', 'Perceptible by touch; concrete and real', 'Purely speculative', 'Rumoured anonymously', 'Deleted permanently'],
  ['TENABLE', 'Without corroborating logs, the suspect’s alibi was no longer TENABLE.', 'Able to be maintained or defended logically', 'Proven beyond doubt', 'Admitted in writing', 'Translated accurately'],
  ['TENTATIVE', 'Dispatch issued a TENTATIVE suspect description pending confirmation from store CCTV.', 'Not certain or fixed; provisional', 'Verified by DNA', 'Finalized for trial', 'Completely retracted'],
  ['TERSE', 'During an active foot pursuit, radio updates should remain TERSE and clear.', 'Sparing in the use of words; brief', 'Elaborate and poetic', 'Whispered slowly', 'Sent by email'],
  ['TRANSPARENT', 'TRANSPARENT complaint oversight builds lasting public trust in municipal policing.', 'Open to public scrutiny; clear and accountable', 'Concealed from civilians', 'Handled verbally only', 'Delayed indefinitely'],
  ['UBIQUITOUS', 'Doorbell and dashcam cameras have become UBIQUITOUS sources of investigative video.', 'Present, appearing, or found everywhere', 'Rarely seen in cities', 'Prohibited in residential zones', 'Restricted to highways'],
  ['UNANIMOUS', 'The civilian oversight panel reached a UNANIMOUS recommendation on body-worn cameras.', 'Fully in agreement across all members', 'Split evenly down the middle', 'Delayed without a vote', 'Overturned by one member'],
  ['UNWARRANTED', 'Excessive shouting at a compliant bystander was deemed UNWARRANTED by the supervisor.', 'Not justified or authorized', 'Required by protocol', 'Helpful for crowd flow', 'Standard on night shifts'],
  ['UPHOLD', 'Canadian peace officers swear to UPHOLD the law impartially and protect public safety.', 'Confirm, support, or maintain', 'Amend personally', 'Ignore selectively', 'Delegate to civilians'],
  ['VALIDITY', 'Inspectors check both expiry dates and security holograms to confirm permit VALIDITY.', 'Quality of being legally or factually sound', 'Physical paper thickness', 'Cost of renewal', 'Country of printing'],
  ['VEHEMENT', 'Despite VEHEMENT denials from the driver, radar logged 142 km/h in an 80 km/h zone.', 'Showing strong, forceful feeling', 'Quiet and apologetic', 'Written in French', 'Uncertain and hesitant'],
  ['VERACITY', 'Detectives cross-check timestamps to test the VERACITY of conflicting witness statements.', 'Conformity to facts; accuracy and truthfulness', 'Length in paragraphs', 'Legibility of handwriting', 'Emotional intensity'],
  ['VIABLE', 'Negotiators worked to build a VIABLE peaceful surrender plan for the barricaded occupant.', 'Capable of working successfully; feasible', 'Impossible to execute', 'Unlawful under statute', 'Expensive and outdated'],
  ['VIGILANT', 'Border officers stay VIGILANT for signs of human trafficking at international airports.', 'Keeping careful watch for possible danger or difficulties', 'Relaxed and unconcerned', 'Focused strictly on baggage weight', 'Rushed during peak hours'],
  ['VINDICATE', 'Body-worn camera video helped VINDICATE the officer against the fabricated complaint.', 'Clear of blame or suspicion with proof', 'Reprimand formally', 'Transfer immediately', 'Suspend pending hearing'],
  ['VOLATILE', 'Domestic disputes involving alcohol and weapons can turn VOLATILE within seconds.', 'Liable to change rapidly and unpredictably for the worse', 'Predictably calm', 'Easily resolved by phone', 'Legally minor'],
  ['WAIVE', 'An accused adult may choose to WAIVE the right to a bail hearing only after informed legal advice.', 'Refrain from insisting on or voluntarily give up a right', 'Demand immediately', 'Record on video', 'Appeal to Supreme Court'],
  ['WARRANT', 'The suspicious odour alone did not WARRANT a full dismantling without supervisory approval.', 'Justify or necessitate a course of action', 'Prevent legally', 'Delay indefinitely', 'Replace written policy'],
  ['ZEALOUS', 'Overly ZEALOUS questioning that ignores a detainee’s right to silence jeopardizes admissibility.', 'Having intense, excessive fervour or enthusiasm', 'Calm and procedural', 'Slow and methodical', 'Brief and polite'],
];

/** 120+ Verbal Analogy Pairs for RCMP OEA Section 2 Part B (Word Relationships) */
export const ANALOGY_BANK = [
  ['PERIMETER', 'CONTAIN', 'WARRANT', 'AUTHORIZE', 'A perimeter is established to contain; a warrant is issued to authorize.', ['EVADE', 'CONCEAL', 'DISCARD']],
  ['WITNESS', 'TESTIMONY', 'FORENSIC LAB', 'ANALYSIS', 'A witness provides testimony; a forensic lab provides analysis.', ['PATROL', 'SIREN', 'TRAFFIC']],
  ['ARSON', 'FIRE', 'LARCENY', 'THEFT', 'Arson is the crime of unlawful fire; larceny is the crime of theft.', ['TRAFFIC', 'BAIL', 'PERJURY']],
  ['COMPASS', 'DIRECTION', 'RADAR', 'SPEED', 'A compass measures direction; police radar measures speed.', ['WEIGHT', 'TEMPERATURE', 'VOLUME']],
  ['SUBPOENA', 'ATTENDANCE', 'INJUNCTION', 'RESTRAINT', 'A subpoena compels attendance; an injunction compels restraint.', ['REWARD', 'PROMOTION', 'TRANSPORT']],
  ['STATUTE', 'LEGISLATURE', 'VERDICT', 'JURY', 'A statute is produced by a legislature; a verdict is produced by a jury.', ['DISPATCHER', 'MECHANIC', 'PASSENGER']],
  ['CORROBORATE', 'CONFIRM', 'REFUTE', 'DISPROVE', 'Corroborate means confirm; refute means disprove.', ['REPEAT', 'ASSUME', 'DELAY']],
  ['CHRONOLOGY', 'TIME', 'CARTOGRAPHY', 'MAPS', 'Chronology orders time; cartography produces maps.', ['LAWS', 'SOUNDS', 'WEIGHTS']],
  ['DE-ESCALATE', 'CALM', 'INSTIGATE', 'PROVOKE', 'De-escalate aims to calm; instigate aims to provoke.', ['SOLVE', 'PROTECT', 'RECORD']],
  ['ALIBI', 'EXONERATE', 'FINGERPRINT', 'IDENTIFY', 'An alibi serves to exonerate; a fingerprint serves to identify.', ['FORGET', 'EXAGGERATE', 'POSTPONE']],
  ['CONTRABAND', 'PROHIBITED', 'EXEMPT', 'PERMITTED', 'Contraband is prohibited; exempt goods are permitted without duty.', ['SEIZED', 'HIDDEN', 'DAMAGED']],
  ['PLAINTIFF', 'CIVIL', 'CROWN', 'CRIMINAL', 'A plaintiff initiates civil claims; the Crown prosecutes criminal charges.', ['PARKING', 'MUNICIPAL', 'MEDICAL']],
  ['CLANDESTINE', 'SECRET', 'CONSPICUOUS', 'OBVIOUS', 'Clandestine means secret; conspicuous means obvious.', ['SILENT', 'UNLAWFUL', 'TEMPORARY']],
  ['DETERRENT', 'PREVENT', 'ANTIDOTE', 'COUNTERACT', 'A deterrent serves to prevent; an antidote serves to counteract.', ['AMPLIFY', 'MEASURE', 'TRANSPORT']],
  ['PERJURY', 'LYING', 'TRESPASS', 'INTRUDING', 'Perjury is unlawful lying under oath; trespass is unlawful intruding.', ['SPEEDING', 'WAITING', 'TESTIFYING']],
  ['MANIFEST', 'CARGO', 'ROSTER', 'PERSONNEL', 'A manifest lists cargo; a roster lists personnel.', ['VEHICLES', 'STREETS', 'STATUTES']],
  ['METICULOUS', 'CARELESS', 'IMPARTIAL', 'BIASED', 'Meticulous is the antonym of careless; impartial is the antonym of biased.', ['HONEST', 'PROMPT', 'THOROUGH']],
  ['AFFIDAVIT', 'SWORN', 'RUMOUR', 'UNVERIFIED', 'An affidavit is sworn; a rumour is unverified.', ['SIGNED', 'OFFICIAL', 'BINDING']],
  ['MITIGATE', 'REDUCE', 'EXACERBATE', 'WORSEN', 'Mitigate means reduce; exacerbate means worsen.', ['RESOLVE', 'STABILIZE', 'CLARIFY']],
  ['AMBIGUOUS', 'UNCLEAR', 'EXPLICIT', 'DEFINITE', 'Ambiguous means unclear; explicit means definite.', ['VAGUE', 'HIDDEN', 'OPTIONAL']],
  ['BOLO', 'ALERT', 'CITATION', 'PENALTY', 'A BOLO is an alert; a citation issues a penalty.', ['MAP', 'UNIFORM', 'RECEIPT']],
  ['TANGIBLE', 'PHYSICAL', 'HYPOTHETICAL', 'THEORETICAL', 'Tangible means physical; hypothetical means theoretical.', ['PROVEN', 'VISIBLE', 'RECORDED']],
  ['CUSTODY', 'DETENTION', 'PAROLE', 'SUPERVISION', 'Custody involves detention; parole involves conditional supervision.', ['TRIAL', 'ARREST', 'IMMUNITY']],
  ['CONCISE', 'BRIEF', 'VERBOSE', 'WORDY', 'Concise means brief; verbose means wordy.', ['ACCURATE', 'SILENT', 'FORMAL']],
  ['PRECEDE', 'BEFORE', 'FOLLOW', 'AFTER', 'Precede means come before; follow means come after.', ['DURING', 'BESIDE', 'OUTSIDE']],
  ['BALLISTICS', 'PROJECTILES', 'TOXICOLOGY', 'POISONS', 'Ballistics studies projectiles; toxicology studies poisons and drugs.', ['WEATHER', 'TRAFFIC', 'FINANCE']],
  ['SURVEILLANCE', 'OBSERVE', 'INTERROGATION', 'QUESTION', 'Surveillance is used to observe; interrogation is used to question.', ['CONCEAL', 'PATROL', 'ESCORT']],
  ['PROPORTIONATE', 'BALANCED', 'EXCESSIVE', 'DISPROPORTIONATE', 'Proportionate means balanced; excessive means disproportionate.', ['LAWFUL', 'MINIMAL', 'PRUDENT']],
  ['VIGILANT', 'ALERT', 'OBLIVIOUS', 'UNAWARE', 'Vigilant means alert; oblivious means unaware.', ['CAUTIOUS', 'FOCUSED', 'TRAINED']],
  ['EPHEMERAL', 'FLEETING', 'PERMANENT', 'LASTING', 'Ephemeral means fleeting; permanent means lasting.', ['FRAGILE', 'HIDDEN', 'RECENT']],
  ['DISCREPANCY', 'MISMATCH', 'CONSENSUS', 'AGREEMENT', 'Discrepancy is a mismatch; consensus is agreement.', ['ERROR', 'DELAY', 'DISPUTE']],
  ['EXIGENT', 'URGENT', 'ROUTINE', 'ORDINARY', 'Exigent means urgent; routine means ordinary.', ['CRITICAL', 'SECRET', 'ILLEGAL']],
  ['IMPOUND', 'VEHICLE', 'QUARANTINE', 'PATHOGEN', 'Authorities impound a vehicle; authorities quarantine a pathogen.', ['RECEIPT', 'TICKET', 'BADGE']],
  ['BELLIGERENT', 'AGGRESSIVE', 'DOCILE', 'COMPLIANT', 'Belligerent means aggressive; docile means compliant.', ['HOSTILE', 'LOUD', 'STUBBORN']],
  ['SOLICITOR', 'LAW', 'PHYSICIAN', 'MEDICINE', 'A solicitor practises law; a physician practises medicine.', ['AVIATION', 'TRANSIT', 'ACCOUNTING']],
  ['REVOKE', 'CANCEL', 'RENEW', 'EXTEND', 'Revoke means cancel; renew means extend.', ['SUSPEND', 'DENY', 'INSPECT']],
  ['CANDID', 'HONEST', 'FURTIVE', 'SECRETIVE', 'Candid means honest; furtive means secretive.', ['LOUD', 'BRAVE', 'FORMAL']],
  ['HAMPER', 'IMPEDE', 'FACILITATE', 'ASSIST', 'Hamper means impede; facilitate means assist.', ['BLOCK', 'HALT', 'COMPLICATE']],
  ['VERBATIM', 'EXACT', 'PARAPHRASE', 'RESTATED', 'Verbatim is exact wording; a paraphrase is restated wording.', ['DELETED', 'FALSE', 'SEALED']],
  ['LATENT', 'HIDDEN', 'MANIFEST', 'VISIBLE', 'Latent means hidden; manifest means visible.', ['FAINT', 'BROKEN', 'SEALED']],
  ['NEGLIGENCE', 'CARELESSNESS', 'MALICE', 'ILL-WILL', 'Negligence stems from carelessness; malice stems from ill-will.', ['ACCIDENT', 'SPEED', 'COURTESY']],
  ['REDUNDANT', 'REPETITIVE', 'ESSENTIAL', 'NECESSARY', 'Redundant means repetitive; essential means necessary.', ['OPTIONAL', 'EXTRA', 'TRIVIAL']],
  ['INTERIM', 'TEMPORARY', 'FINAL', 'PERMANENT', 'Interim means temporary; final means permanent.', ['INITIAL', 'DRAFT', 'BRIEF']],
  ['SCRUTINIZE', 'EXAMINE', 'GLANCE', 'SKIM', 'Scrutinize means examine closely; glance means skim briefly.', ['MEMORIZE', 'RECORD', 'IGNORE']],
  ['INNOVATE', 'CREATE', 'REPLICATE', 'COPY', 'Innovate means create anew; replicate means copy.', ['DESTROY', 'DELAY', 'ASSESS']],
  ['OPAQUE', 'IMPASSABLE TO LIGHT', 'TRANSPARENT', 'CLEAR', 'Opaque blocks light; transparent is clear.', ['DARK', 'HEAVY', 'SOLID']],
  ['PROLIFIC', 'ABUNDANT', 'SCARCE', 'RARE', 'Prolific means abundant; scarce means rare.', ['FREQUENT', 'COMMON', 'DENSE']],
  ['TERSE', 'SHORT', 'RAMBLING', 'LONG-WINDED', 'Terse means short; rambling means long-winded.', ['DIRECT', 'SHARP', 'CRISP']],
  ['ELUDE', 'ESCAPE', 'APPREHEND', 'CAPTURE', 'Elude means escape; apprehend means capture.', ['FOLLOW', 'WARN', 'RELEASE']],
  ['DISSEMINATE', 'BROADCAST', 'WITHHOLD', 'RETAIN', 'Disseminate means broadcast widely; withhold means retain.', ['PUBLISH', 'CIRCULATE', 'ANNOUNCE']],
  ['CURTAIL', 'SHORTEN', 'PROLONG', 'LENGTHEN', 'Curtail means shorten; prolong means lengthen.', ['HALT', 'TRIM', 'PAUSE']],
  ['ACQUIESCE', 'YIELD', 'RESIST', 'OPPOSE', 'Acquiesce means yield; resist means oppose.', ['ACCEPT', 'AGREE', 'FOLLOW']],
  ['EQUITABLE', 'FAIR', 'ARBITRARY', 'UNFAIR', 'Equitable means fair; arbitrary means unfair/capricious.', ['LEGAL', 'EQUAL', 'UNIFORM']],
  ['SALIENT', 'PROMINENT', 'TRIVIAL', 'MINOR', 'Salient means prominent; trivial means minor.', ['VITAL', 'MAJOR', 'CENTRAL']],
  ['SPURIOUS', 'FAKE', 'AUTHENTIC', 'GENUINE', 'Spurious means fake; authentic means genuine.', ['ALTERED', 'EXPIRED', 'BLURRY']],
  ['COHERENT', 'LOGICAL', 'ERRATIC', 'INCONSISTENT', 'Coherent means logical; erratic means inconsistent.', ['ORDERLY', 'STEADY', 'CLEAR']],
  ['PRAGMATIC', 'PRACTICAL', 'IMPRACTICAL', 'UNWORKABLE', 'Pragmatic means practical; impractical means unworkable.', ['SIMPLE', 'EFFICIENT', 'SOUND']],
  ['DEFENCE', 'PROTECT', 'PROSECUTION', 'CHARGE', 'Defence seeks to protect the accused; prosecution brings the charge.', ['ACQUIT', 'RELEASE', 'GUARD']],
  ['CONVEYANCE', 'VEHICLE', 'DWELLING', 'RESIDENCE', 'A conveyance is a vehicle; a dwelling is a residence.', ['HIGHWAY', 'WARRANT', 'PERMIT']],
  ['HAZARD', 'DANGER', 'SAFEGUARD', 'PROTECTION', 'A hazard creates danger; a safeguard provides protection.', ['ACCIDENT', 'DELAY', 'ALERT']],
  ['CHRONOMETER', 'SECONDS', 'ODOMETER', 'KILOMETRES', 'A chronometer tracks seconds; an odometer tracks kilometres.', ['LITRES', 'DEGREES', 'GRAMS']],
  ['SEQUESTER', 'SEPARATE', 'CONSOLIDATE', 'COMBINE', 'Sequester means separate; consolidate means combine.', ['ISOLATE', 'DIVIDE', 'SPLIT']],
  ['EXCULPATORY', 'CLEARS', 'INCRIMINATING', 'IMPLICATES', 'Exculpatory evidence clears; incriminating evidence implicates.', ['HIDES', 'DELAYS', 'SUPPORTS']],
  ['PLACATE', 'SOOTHE', 'ANTAGONIZE', 'IRRITATE', 'Placate means soothe; antagonize means irritate.', ['CALM', 'ASSIST', 'GUIDE']],
  ['RECALCITRANT', 'DEFIANT', 'COOPERATIVE', 'WILLING', 'Recalcitrant means defiant; cooperative means willing.', ['STUBBORN', 'SILENT', 'RUDE']],
  ['INDICTMENT', 'CHARGE', 'ACQUITTAL', 'CLEARANCE', 'An indictment brings a charge; an acquittal grants legal clearance.', ['CONVICTION', 'FINE', 'ARREST']],
  ['CONTRAVENE', 'BREAK', 'UPHOLD', 'MAINTAIN', 'Contravene means break a law; uphold means maintain it.', ['VIOLATE', 'IGNORE', 'REJECT']],
  ['RECTIFY', 'FIX', 'BOTCH', 'RUIN', 'Rectify means fix; botch means ruin.', ['REPAIR', 'CHECK', 'AUDIT']],
  ['INFER', 'DEDUCE', 'GUESS', 'SPECULATE', 'Infer means deduce from evidence; guess means speculate.', ['PROVE', 'MEASURE', 'OBSERVE']],
  ['DURESS', 'COERCION', 'CONSENT', 'PERMISSION', 'Duress involves coercion; consent involves free permission.', ['THREAT', 'FEAR', 'FORCE']],
  ['VEHEMENT', 'INTENSE', 'MILD', 'GENTLE', 'Vehement means intense; mild means gentle.', ['LOUD', 'FIERCE', 'HARSH']],
  ['OMINOUS', 'THREATENING', 'FAVOURABLE', 'PROMISING', 'Ominous means threatening; favourable means promising.', ['DARK', 'RISKY', 'BLEAK']],
  ['HAPHAZARD', 'RANDOM', 'SYSTEMATIC', 'ORDERLY', 'Haphazard means random; systematic means orderly.', ['CHAOTIC', 'MESSY', 'LATE']],
  ['DEVIATE', 'STRAY', 'ADHERE', 'STICK', 'Deviate means stray from a rule; adhere means stick to it.', ['DRIFT', 'TURN', 'EXIT']],
  ['REITERATE', 'REPEAT', 'OMIT', 'SKIP', 'Reiterate means repeat; omit means skip.', ['STATE', 'READ', 'NOTE']],
  ['VINDICATE', 'JUSTIFY', 'CONDEMN', 'BLAME', 'Vindicate means justify/clear; condemn means blame.', ['PRAISE', 'DEFEND', 'EXCUSE']],
  ['RELINQUISH', 'SURRENDER', 'RETAIN', 'KEEP', 'Relinquish means surrender; retain means keep.', ['DROP', 'LOSE', 'PASS']],
  ['PRECARIOUS', 'UNSTABLE', 'SECURE', 'STABLE', 'Precarious means unstable; secure means stable.', ['SHAKY', 'RISKY', 'LOOSE']],
  ['INUNDATE', 'FLOOD', 'DEPLETE', 'DRAIN', 'Inundate means flood/overwhelm; deplete means drain.', ['FILL', 'SURGE', 'PACK']],
  ['UBIQUITOUS', 'EVERYWHERE', 'LOCALIZED', 'CONFINED', 'Ubiquitous means everywhere; localized means confined.', ['WIDESPREAD', 'GLOBAL', 'COMMON']],
  ['TRANQUIL', 'PEACEFUL', 'VOLATILE', 'UNSTABLE', 'Tranquil means peaceful; volatile means unstable.', ['CALM', 'STILL', 'GENTLE']],
  ['FORTHRIGHT', 'DIRECT', 'EVASIVE', 'INDIRECT', 'Forthright means direct; evasive means indirect.', ['BLUNT', 'FRANK', 'OPEN']],
  ['OBJECTIVE', 'FACTUAL', 'SUBJECTIVE', 'OPINIONATED', 'Objective means factual; subjective means opinionated.', ['NEUTRAL', 'EXACT', 'PROVEN']],
  ['PRECLUDE', 'PREVENT', 'ENABLE', 'ALLOW', 'Preclude means prevent; enable means allow.', ['BLOCK', 'BAR', 'STOP']],
  ['NOMINAL', 'MINIMAL', 'SUBSTANTIAL', 'LARGE', 'Nominal means minimal; substantial means large.', ['TINY', 'SLIGHT', 'BRIEF']],
  ['PARAMOUNT', 'SUPREME', 'SUBORDINATE', 'SECONDARY', 'Paramount means supreme; subordinate means secondary.', ['PRIMARY', 'TOP', 'FIRST']],
  ['PERFUNCTORY', 'SUPERFICIAL', 'THOROUGH', 'COMPLETE', 'Perfunctory means superficial; thorough means complete.', ['QUICK', 'BRIEF', 'LIGHT']],
  ['INNOCUOUS', 'HARMLESS', 'HAZARDOUS', 'DANGEROUS', 'Innocuous means harmless; hazardous means dangerous.', ['SAFE', 'MILD', 'CLEAN']],
  ['RETICENT', 'RESERVED', 'TALKATIVE', 'LOQUACIOUS', 'Reticent means reserved; talkative means loquacious.', ['SHY', 'QUIET', 'MUTE']],
  ['DIVULGE', 'REVEAL', 'CONCEAL', 'HIDE', 'Divulge means reveal; conceal means hide.', ['SHARE', 'TELL', 'POST']],
  ['ENHANCE', 'IMPROVE', 'IMPAIR', 'WEAKEN', 'Enhance means improve; impair means weaken.', ['BOOST', 'RAISE', 'ADD']],
  ['FEASIBLE', 'WORKABLE', 'IMPOSSIBLE', 'UNACHIEVABLE', 'Feasible means workable; impossible means unachievable.', ['LIKELY', 'READY', 'EASY']],
  ['GERMANE', 'RELEVANT', 'EXTRANEOUS', 'UNRELATED', 'Germane means relevant; extraneous means unrelated.', ['KEY', 'VITAL', 'LINKED']],
  ['VERACITY', 'TRUTH', 'DECEIT', 'FALSEHOOD', 'Veracity is truth; deceit is falsehood.', ['HONESTY', 'FACT', 'PROOF']],
  ['PRUDENT', 'CAUTIOUS', 'IMPETUOUS', 'RASH', 'Prudent means cautious; impetuous means rash.', ['WISE', 'CALM', 'SMART']],
  ['FLAGRANT', 'BLATANT', 'SUBTLE', 'DISCREET', 'Flagrant means blatant; subtle means discreet.', ['LOUD', 'OPEN', 'BOLD']],
  ['EXPEDITE', 'ACCELERATE', 'DELAY', 'POSTPONE', 'Expedite means accelerate; delay means postpone.', ['RUSH', 'SPEED', 'PUSH']],
  ['RESILIENT', 'TOUGH', 'FRAGILE', 'DELICATE', 'Resilient means tough; fragile means delicate.', ['STRONG', 'FIRM', 'HARDY']],
  ['SUPERSEDE', 'REPLACE', 'PRESERVE', 'MAINTAIN', 'Supersede means replace; preserve means maintain.', ['SWAP', 'UPDATE', 'SHIFT']],
  ['VIABLE', 'SUSTAINABLE', 'DEFUNCT', 'OBSOLETE', 'Viable means sustainable; defunct means obsolete.', ['ACTIVE', 'ALIVE', 'VALID']],
  ['CREDIBLE', 'BELIEVABLE', 'FALLACIOUS', 'MISLEADING', 'Credible means believable; fallacious means misleading.', ['SOUND', 'VALID', 'FACTUAL']],
  ['CONCUR', 'AGREE', 'DISSENT', 'DISAGREE', 'Concur means agree; dissent means disagree.', ['APPROVE', 'ACCEPT', 'SIGN']],
  ['OBFUSCATE', 'CONFUSE', 'CLARIFY', 'EXPLAIN', 'Obfuscate means confuse; clarify means explain.', ['BLUR', 'HIDE', 'MASK']],
];

/**
 * Rich, diverse Canadian Grammar, Punctuation, Homophone, Plain-Language & Report-Editing Rule Families.
 * Generates hundreds of genuinely distinct, court-ready sentences across 16 grammar error classes.
 */
const GRAMMAR_SUBJECTS = [
  ['Constable Patel', 'Constable Chen', 'Sergeant Moreau', 'Officer Gagnon', 'Officer Singh', 'Inspector MacLeod', 'Officer Tremblay', 'Constable Kowalski'],
  ['the complainant', 'the store manager', 'the night security guard', 'the commercial driver', 'the bystander', 'the paramedic', 'the homeowner', 'the warehouse clerk'],
  ['the suspect', 'the detained motorist', 'the unlicensed operator', 'the fleeing pedestrian', 'the freight courier', 'the passenger'],
];

const GRAMMAR_LOCATIONS = [
  'along King Street West', 'near the Humber River overpass', 'outside the Surrey SkyTrain entrance',
  'at the Port of Vancouver inspection bay', 'behind the Jasper Avenue pharmacy', 'near the Peace Bridge plaza',
  'in the Rideau Centre parking structure', 'along 17th Avenue SW in Calgary', 'near the Halifax container terminal',
  'beside the Sainte-Catherine transit exit', 'at the Ambassador Bridge commercial lane', 'along Douglas Street in Victoria',
  'outside the Winnipeg civic arena', 'near the Saskatoon riverfront trail', 'at the Coutts border crossing',
  'inside the Pearson Terminal 3 baggage hall', 'along Portage Avenue', 'near the London downtown library',
];

const GRAMMAR_TIMES = ['01:15', '02:40', '06:25', '09:10', '11:45', '14:30', '16:50', '19:20', '21:35', '23:05'];

const GRAMMAR_CITIES = [
  'Toronto', 'Ottawa', 'Hamilton', 'London', 'Kingston', 'Windsor', 'Mississauga', 'Kitchener',
  'Vancouver', 'Surrey', 'Victoria', 'Burnaby', 'Kelowna', 'Abbotsford',
  'Calgary', 'Edmonton', 'Red Deer', 'Lethbridge', 'Medicine Hat', 'Grande Prairie',
  'Winnipeg', 'Saskatoon', 'Regina', 'Halifax', 'Moncton', 'Montréal', 'Québec City',
];

const GRAMMAR_DATES = [
  'January 14', 'February 3', 'February 19', 'March 7', 'March 22', 'April 5', 'April 18',
  'May 9', 'May 27', 'June 11', 'July 4', 'July 21', 'August 8', 'August 29',
  'September 12', 'October 2', 'October 19', 'November 6', 'November 24', 'December 10',
];

export function generateGrammarEditingQuestions({
  examId,
  sectionId,
  competencyTag,
  prefix,
  count,
  startOrder,
  rng,
  tracker,
  style = 'police',
}) {
  const results = [];
  const officers = GRAMMAR_SUBJECTS[0];
  const witnesses = GRAMMAR_SUBJECTS[1];
  const suspects = GRAMMAR_SUBJECTS[2];
  const examOffset =
    {
      exam_oacp_sspo: 0,
      exam_cbsa_otee: 137,
      exam_alberta_apcat: 271,
      exam_bc_ethos: 419,
      exam_rcmp_oea: 563,
    }[examId] ?? 0;
  const docName =
    style === 'cbsa'
      ? 'CBSA inspection log'
      : examId === 'exam_bc_ethos'
        ? 'BC patrol report'
        : examId === 'exam_alberta_apcat'
          ? 'Alberta occurrence report'
          : 'Ontario incident report';

  // 10 crisp Canadian grammar/report-editing rule generators (zero bracket tags, genuine draft-editing prompts!)
  const ruleBuilders = [
    // 1. Pronoun Case (Subject vs Object: "Officer X and I" vs "Me and Officer X")
    (i) => {
      const k = i + examOffset;
      const off = officers[k % officers.length];
      const loc = GRAMMAR_LOCATIONS[(k + Math.floor(k / officers.length)) % GRAMMAR_LOCATIONS.length];
      const time = GRAMMAR_TIMES[(k * 3 + Math.floor(k / 16)) % GRAMMAR_TIMES.length];
      const action = [
        'secured the perimeter', 'interviewed both eyewitnesses', 'inspected the commercial manifest',
        'photographed the damaged lock', 'escorted the injured pedestrian to EMS', 'logged the seized electronics',
      ][k % 6];
      const prompt = `Review these draft sentences for ${off}’s ${time} ${docName} ${loc}. Which option uses pronouns accurately?`;
      return {
        subSkill: 'Pronoun Case & Subject Form',
        prompt,
        explanation: `"${off} and I" correctly uses the subjective pronoun "I" as part of the compound subject.`,
        entries: [
          {
            label: `At ${time} hours, ${off} and I ${action} ${loc}.`,
            rationale: 'Correct — subjective pronoun "I" in compound subject with clear introductory comma.',
            isCorrect: true,
          },
          {
            label: `At ${time} hours, me and ${off} ${action} ${loc}.`,
            rationale: 'Pronoun case error — "me" is objective and cannot serve as the subject.',
            isCorrect: false,
          },
          {
            label: `At ${time} hours, ${off} and myself ${action} ${loc}.`,
            rationale: 'Reflexive pronoun misuse — "myself" should not replace subjective "I".',
            isCorrect: false,
          },
          {
            label: `At ${time} hours; ${off} and me ${action} ${loc}.`,
            rationale: 'Double error: semicolon after introductory phrase plus objective pronoun "me".',
            isCorrect: false,
          },
        ],
      };
    },

    // 2. Subject-Verb Agreement ("Neither of the two...", "Each of the...", "The list of items...")
    (i) => {
      const k = i + examOffset;
      const subjPairs = [
        ['Neither of the two responding officers', 'was', 'were', 'injured during the foot pursuit'],
        ['Each of the four seized containers', 'was', 'were', 'sealed with tamper-evident tape'],
        ['Every one of the five witnesses', 'has', 'have', 'signed a dated statement'],
        ['The inventory of confiscated items', 'is', 'are', 'stored inside Locker 14B'],
        ['A series of commercial break-ins', 'has', 'have', 'been linked by CCTV timestamps'],
        ['Neither the driver nor the passenger', 'was', 'were', 'carrying valid identification'],
        ['Each of the patrol cruisers', 'requires', 'require', 'a calibrated radar check before shift'],
        ['The chain of custody for all exhibits', 'remains', 'remain', 'intact and verified'],
        ['Every box of recovered electronics', 'has', 'have', 'been logged by serial number'],
        ['The supervisor of both inspection teams', 'reviews', 'review', 'each entry before midnight'],
      ];
      const [subj, rightV, wrongV, rest] = subjPairs[k % subjPairs.length];
      const loc = GRAMMAR_LOCATIONS[(k * 3 + Math.floor(k / 10)) % GRAMMAR_LOCATIONS.length];
      const date = GRAMMAR_DATES[(k * 5 + Math.floor(k / 18)) % GRAMMAR_DATES.length];
      return {
        subSkill: 'Subject-Verb Agreement',
        prompt: `For a ${docName} filed on ${date} ${loc}, which sentence uses correct subject-verb agreement?`,
        explanation: `"${subj}" is grammatically singular, so it requires the singular verb "${rightV}" (not "${wrongV}").`,
        entries: [
          {
            label: `${subj} ${rightV} ${rest} ${loc}.`,
            rationale: `Correct — singular subject "${subj}" agrees with "${rightV}".`,
            isCorrect: true,
          },
          {
            label: `${subj} ${wrongV} ${rest} ${loc}.`,
            rationale: `Agreement error — distracted by nearby plural noun; "${subj}" requires "${rightV}".`,
            isCorrect: false,
          },
          {
            label: `${subj}, ${wrongV} ${rest} ${loc}.`,
            rationale: 'Both an unnecessary comma separating subject from verb and a verb-agreement error.',
            isCorrect: false,
          },
          {
            label: `${subj} being ${rest} ${loc}.`,
            rationale: 'Sentence fragment — missing a finite main verb.',
            isCorrect: false,
          },
        ],
      };
    },

    // 3. Homophones & Confusable Pairs (their/there/they're, affect/effect, its/it's, principal/principle, ensure/insure, fewer/less)
    (i) => {
      const pairs = [
        [
          'their / there / they’re',
          'The witnesses confirmed that their vehicle was parked over there beside the north gate.',
          'The witnesses confirmed that there vehicle was parked over their beside the north gate.',
          'The witnesses confirmed that they’re vehicle was parked over there beside the north gate.',
          'The witnesses confirmed that their vehicle was parked over they’re beside the north gate.',
          '"their" is possessive, "there" indicates location, and "they’re" contracts "they are".',
        ],
        [
          'affect / effect',
          'Heavy freezing rain did not affect radar accuracy, and the new detour took effect at 07:00 hours.',
          'Heavy freezing rain did not effect radar accuracy, and the new detour took affect at 07:00 hours.',
          'Heavy freezing rain did not affect radar accuracy, and the new detour took affect at 07:00 hours.',
          'Heavy freezing rain did not effect radar accuracy, and the new detour took effect at 07:00 hours.',
          '"affect" (verb) means to influence; "effect" (noun) means a result or operational state.',
        ],
        [
          'its / it’s',
          'The abandoned van lost its rear bumper, and it’s currently being towed to the municipal impound lot.',
          'The abandoned van lost it’s rear bumper, and its currently being towed to the municipal impound lot.',
          'The abandoned van lost its’ rear bumper, and it’s currently being towed to the municipal impound lot.',
          'The abandoned van lost it’s rear bumper, and it’s currently being towed to the municipal impound lot.',
          '"its" is possessive (no apostrophe); "it’s" is strictly the contraction of "it is".',
        ],
        [
          'fewer / less',
          'Fewer than twelve travellers waited in Secondary Lane 2, requiring less time than forecasted.',
          'Less than twelve travellers waited in Secondary Lane 2, requiring fewer time than forecasted.',
          'Less than twelve travellers waited in Secondary Lane 2, requiring less time than forecasted.',
          'Fewer than twelve travellers waited in Secondary Lane 2, requiring fewer time than forecasted.',
          'Use "fewer" for countable nouns (travellers) and "less" for uncountable quantities (time).',
        ],
        [
          'principal / principle',
          'The principal investigator emphasized the core principle of unbiased evidence collection.',
          'The principle investigator emphasized the core principal of unbiased evidence collection.',
          'The principal investigator emphasized the core principal of unbiased evidence collection.',
          'The principle investigator emphasized the core principle of unbiased evidence collection.',
          '"principal" means primary/lead; "principle" means a fundamental rule or ethical standard.',
        ],
        [
          'stationary / stationery',
          'The patrol cruiser remained stationary on the shoulder while the officer wrote notes on detachment stationery.',
          'The patrol cruiser remained stationery on the shoulder while the officer wrote notes on detachment stationary.',
          'The patrol cruiser remained stationary on the shoulder while the officer wrote notes on detachment stationary.',
          'The patrol cruiser remained stationery on the shoulder while the officer wrote notes on detachment stationery.',
          '"stationary" means not moving; "stationery" refers to writing paper and supplies.',
        ],
        [
          'ensure / insure',
          'Supervisors audit locker logs weekly to ensure continuity and verify that fleet units insure all trailers.',
          'Supervisors audit locker logs weekly to insure continuity and verify that fleet units ensure all trailers.',
          'Supervisors audit locker logs weekly to assure continuity and verify that fleet units ensure all trailers.',
          'Supervisors audit locker logs weekly to insure continuity and verify that fleet units insure all trailers.',
          '"ensure" means guarantee an outcome; "insure" relates to financial insurance coverage.',
        ],
        [
          'who / whom',
          'The inspector interviewed the clerk who unlocked the vault and the supervisor to whom the alert was sent.',
          'The inspector interviewed the clerk whom unlocked the vault and the supervisor to who the alert was sent.',
          'The inspector interviewed the clerk whom unlocked the vault and the supervisor to whom the alert was sent.',
          'The inspector interviewed the clerk who unlocked the vault and the supervisor to who the alert was sent.',
          '"who" is the subject of "unlocked", while "whom" is the object of the preposition "to".',
        ],
        [
          'then / than',
          'The suspect ran faster than expected, then vaulted the chain-link fence into the alley.',
          'The suspect ran faster then expected, than vaulted the chain-link fence into the alley.',
          'The suspect ran faster then expected, then vaulted the chain-link fence into the alley.',
          'The suspect ran faster than expected, than vaulted the chain-link fence into the alley.',
          '"than" is used for comparisons; "then" indicates sequence in time.',
        ],
        [
          'accept / except',
          'Every officer except Constable Roy was able to accept the rescheduled court subpoena.',
          'Every officer accept Constable Roy was able to except the rescheduled court subpoena.',
          'Every officer accept Constable Roy was able to accept the rescheduled court subpoena.',
          'Every officer except Constable Roy was able to except the rescheduled court subpoena.',
          '"except" means excluding; "accept" means agree to receive.',
        ],
        [
          'elicit / illicit',
          'Calm questioning helped elicit key facts regarding the illicit firearm shipment.',
          'Calm questioning helped illicit key facts regarding the elicit firearm shipment.',
          'Calm questioning helped elicit key facts regarding the elicit firearm shipment.',
          'Calm questioning helped illicit key facts regarding the illicit firearm shipment.',
          '"elicit" (verb) means draw out; "illicit" (adjective) means unlawful.',
        ],
        [
          'passed / past',
          'The silver pickup sped past the barricade and passed two stopped transit buses.',
          'The silver pickup sped passed the barricade and past two stopped transit buses.',
          'The silver pickup sped past the barricade and past two stopped transit buses.',
          'The silver pickup sped passed the barricade and passed two stopped transit buses.',
          '"past" is a preposition indicating movement beyond; "passed" is the past-tense verb.',
        ],
      ];
      const k = i + examOffset;
      const [pairName, good, b1, b2, b3, rule] = pairs[k % pairs.length];
      const city = GRAMMAR_CITIES[(k + Math.floor(k / pairs.length) * 3) % GRAMMAR_CITIES.length];
      const date = GRAMMAR_DATES[(k * 3 + Math.floor(k / pairs.length)) % GRAMMAR_DATES.length];
      return {
        subSkill: `Confusable Words (${pairName})`,
        prompt: `While editing a ${docName} from ${city} (${date}), choose the sentence that uses "${pairName}" accurately:`,
        explanation: rule,
        entries: [
          { label: good, rationale: `Correct — ${rule}`, isCorrect: true },
          { label: b1, rationale: `Reversed usage — ${rule}`, isCorrect: false },
          { label: b2, rationale: `Incorrect word choice — ${rule}`, isCorrect: false },
          { label: b3, rationale: `Incorrect word choice — ${rule}`, isCorrect: false },
        ],
      };
    },

    // 4. Apostrophes: Plurals vs Possessives (major BC ETHOS Module 4 & OACP staple!)
    (i) => {
      const k = i + examOffset;
      const off = officers[k % officers.length];
      const loc = GRAMMAR_LOCATIONS[(k * 2 + Math.floor(k / officers.length)) % GRAMMAR_LOCATIONS.length];
      const date = GRAMMAR_DATES[(k * 5 + Math.floor(k / 12)) % GRAMMAR_DATES.length];
      const nouns = [
        ['witnesses', "witness's", 'officers', "officer's", 'statements'],
        ['drivers', "driver's", 'inspectors', "inspector's", 'licences'],
        ['suspects', "suspect's", 'constables', "constable's", 'backpacks'],
        ['residents', "resident's", 'supervisors', "supervisor's", 'complaints'],
        ['passengers', "passenger's", 'agents', "agent's", 'passports'],
      ];
      const [pl1, poss1, pl2, poss2, items] = nouns[k % nouns.length];
      return {
        subSkill: 'Apostrophes (Plurals vs Possessives)',
        prompt: `Review ${off}’s ${date} ${docName} ${loc}. Which sentence uses plural and possessive apostrophes correctly?`,
        explanation: `Simple plurals ("two ${pl1}", "${pl2}") never take apostrophes; singular possession ("${off}’s") requires ’s.`,
        entries: [
          {
            label: `Two ${pl1} handed their ${items} to the ${pl2} while ${off}’s partner secured the entrance ${loc}.`,
            rationale: 'Correct — clean plurals without stray apostrophes and proper singular possessive.',
            isCorrect: true,
          },
          {
            label: `Two ${poss1} handed their ${items} to the ${pl2} while ${off}’s partner secured the entrance ${loc}.`,
            rationale: `Error — "${poss1}" mistakenly uses a possessive apostrophe for a plural noun.`,
            isCorrect: false,
          },
          {
            label: `Two ${pl1} handed their ${items} to the ${poss2} while ${off}s partner secured the entrance ${loc}.`,
            rationale: 'Error — stray apostrophe on plural and missing possessive apostrophe on officer’s name.',
            isCorrect: false,
          },
          {
            label: `Two ${poss1} handed they’re ${items} to the ${poss2} ${loc}.`,
            rationale: 'Multiple errors: plural apostrophes plus "they’re" instead of possessive "their".',
            isCorrect: false,
          },
        ],
      };
    },

    // 5. Dangling & Misplaced Modifiers (CBSA Writing & OACP Grammar staple!)
    (i) => {
      const k = i + examOffset;
      const mods = [
        [
          'After inspecting the cargo container, the officer discovered three undeclared crates.',
          'After inspecting the cargo container, three undeclared crates were discovered by the officer.',
          'Inspecting the cargo container, three undeclared crates sat inside.',
          'After inspecting the cargo container; the officer discovered three undeclared crates.',
        ],
        [
          'Arriving at the intersection within four minutes, Constable Chen administered first aid to the cyclist.',
          'Arriving at the intersection within four minutes, first aid was administered to the cyclist.',
          'Arriving at the intersection within four minutes, the cyclist’s helmet was cracked.',
          'Having arrived within four minutes, the intersection was cleared by Constable Chen.',
        ],
        [
          'Reviewing the store surveillance feed, Sergeant Moreau spotted the suspect’s wristwatch tattoo.',
          'Reviewing the store surveillance feed, the suspect’s wristwatch tattoo became visible.',
          'While reviewing the store surveillance feed, a black crowbar appeared on screen.',
          'Reviewing the store surveillance feed; Sergeant Moreau spotted the tattoo.',
        ],
        [
          'While interviewing the complainant, Officer Singh noticed a freshly pried deadbolt on the door.',
          'While interviewing the complainant, a freshly pried deadbolt was noticed on the door.',
          'Interviewing the complainant, the front door deadbolt appeared damaged.',
          'While interviewing the complainant, it was noticed a pried deadbolt.',
        ],
        [
          'Checking the passport under ultraviolet light, the border officer noticed misaligned microprint.',
          'Checking the passport under ultraviolet light, misaligned microprint appeared immediately.',
          'Checking the passport under ultraviolet light, the traveller’s suitcase was searched.',
          'Having checked the passport under UV light, an alert sounded at the desk.',
        ],
        [
          'Running south through the parking garage, the suspect dropped a silver key fob near Pillar 4.',
          'Running south through the parking garage, a silver key fob was dropped near Pillar 4.',
          'Running south through the parking garage, Pillar 4 was passed by the suspect.',
          'While running south through the garage, the suspect’s key fob fell loudly.',
        ],
      ];
      const [good, d1, d2, d3] = mods[k % mods.length];
      const city = GRAMMAR_CITIES[(k * 2 + Math.floor(k / mods.length)) % GRAMMAR_CITIES.length];
      const date = GRAMMAR_DATES[(k * 7 + Math.floor(k / 10)) % GRAMMAR_DATES.length];
      return {
        subSkill: 'Dangling & Misplaced Modifiers',
        prompt: `An officer in ${city} (${date}) drafted this sentence for a ${docName}:\n"${d1}"\n\nWhich revision eliminates the dangling modifier cleanly?`,
        explanation: 'An introductory participial phrase must be followed immediately by the person performing that action.',
        entries: [
          { label: good, rationale: 'Correct — the actor immediately follows the introductory phrase.', isCorrect: true },
          { label: d1, rationale: 'Dangling modifier — implies the inanimate object performed the opening action.', isCorrect: false },
          { label: d2, rationale: 'Misplaced/dangling modifier — grammatical subject does not match the modifier.', isCorrect: false },
          { label: d3, rationale: 'Incorrect punctuation or mismatched subject following introductory modifier.', isCorrect: false },
        ],
      };
    },

    // 6. Comma Splices & Run-On Sentences
    (i) => {
      const k = i + examOffset;
      const off = officers[(k + 1) % officers.length];
      const wit = witnesses[(k + Math.floor(k / officers.length)) % witnesses.length];
      const time = GRAMMAR_TIMES[(k + 2) % GRAMMAR_TIMES.length];
      const city = GRAMMAR_CITIES[(k * 3 + Math.floor(k / 8)) % GRAMMAR_CITIES.length];
      const good = `At ${time} hours, ${off} interviewed ${wit}; however, no surveillance footage covered the rear alley.`;
      return {
        subSkill: 'Comma Splices & Clause Joining',
        prompt: `Edit ${off}’s ${time} ${docName} from ${city} to eliminate comma splices and run-on errors:`,
        explanation: 'Two independent clauses joined by a conjunctive adverb ("however") require a semicolon before "however" and a comma after it.',
        entries: [
          {
            label: good,
            rationale: 'Correct — semicolon + "however," cleanly joins two independent clauses.',
            isCorrect: true,
          },
          {
            label: `At ${time} hours, ${off} interviewed ${wit}, however no surveillance footage covered the rear alley.`,
            rationale: 'Comma splice — a comma alone cannot join two independent clauses with "however".',
            isCorrect: false,
          },
          {
            label: `At ${time} hours ${off} interviewed ${wit} no surveillance footage covered the rear alley.`,
            rationale: 'Fused run-on sentence with zero punctuation between independent clauses.',
            isCorrect: false,
          },
          {
            label: `At ${time} hours, ${off} interviewed ${wit}, and, however, no footage covered the alley.`,
            rationale: 'Clumsy, ungrammatical double conjunction.',
            isCorrect: false,
          },
        ],
      };
    },

    // 7. Plain-Language Conciseness & Eliminating Redundancy (CBSA OTEE Writing Core!)
    (i) => {
      const k = i + examOffset;
      const pairs = [
        [
          'The inspector reviewed the declaration and referred the vehicle to secondary inspection.',
          'At this point in time, the inspector conducted a thorough review of the written declaration and proceeded to make a referral of the vehicle.',
          'The inspector personally reviewed the declaration card and then subsequently referred the motor vehicle over to secondary.',
          'Due to the fact that the inspector reviewed the declaration, the vehicle was referred by him.',
        ],
        [
          'Officers evacuated twelve residents within six minutes of the gas-leak report.',
          'In a rapid manner of six minutes total duration, officers performed an evacuation of twelve local residents.',
          'A total of twelve individual residents were evacuated out of the building by officers in six minutes of time.',
          'Officers did an evacuation of twelve residents because of the fact that a gas leak was reported.',
        ],
        [
          'The courier failed to declare $4,200 in commercial auto parts.',
          'The courier completely failed to make a truthful declaration regarding commercial auto parts valued at the sum of $4,200.',
          'In the event of inspection, it was found that the courier had not declared $4,200 worth of various different auto parts.',
          'The courier was in non-compliance with declaration requirements for $4,200 of auto parts.',
        ],
        [
          'Witnesses saw the grey hatchback turn westbound onto Oak Avenue.',
          'Eyewitnesses visually observed with their own eyes the grey-coloured hatchback vehicle turning in a westbound direction onto Oak Avenue.',
          'It was reported by witnesses that the grey hatchback proceeded to execute a westbound turn onto Oak Avenue.',
          'The grey hatchback was seen turning westbound by witnesses who were present at the scene.',
        ],
        [
          'Please submit your updated inspection log before 17:00 today.',
          'It is respectfully requested that you proceed to submit your newly updated inspection log prior to the hour of 17:00 today.',
          'At your earliest possible convenience before 17:00 today, kindly ensure the submission of your updated log.',
          'Prior to 17:00 today, your updated inspection log should be submitted by yourself.',
        ],
        [
          'The suspect dropped the crowbar and surrendered without resistance.',
          'The suspect voluntarily relinquished possession of the crowbar tool and surrendered himself without offering any resistance whatsoever.',
          'After dropping the crowbar onto the ground surface, a surrender without resistance was made by the suspect.',
          'The suspect dropped the crowbar, and he did not put up no resistance when surrendering.',
        ],
      ];
      const [good, b1, b2, b3] = pairs[k % pairs.length];
      const city = GRAMMAR_CITIES[(k + Math.floor(k / pairs.length) * 5) % GRAMMAR_CITIES.length];
      const date = GRAMMAR_DATES[(k * 3 + Math.floor(k / 7)) % GRAMMAR_DATES.length];
      return {
        subSkill: 'Plain-Language Clarity & Conciseness',
        prompt: `Rewrite this wordy ${docName} draft from ${city} (${date}) into crisp plain language:\n"${b1}"`,
        explanation: 'Plain-language government and police writing favours active verbs and eliminates wordy padding ("at this point in time", "due to the fact that", "various different").',
        entries: [
          { label: good, rationale: 'Correct — crisp active voice, zero filler or redundancy.', isCorrect: true },
          { label: b1, rationale: 'Wordy bureaucratic padding obscures the core action.', isCorrect: false },
          { label: b2, rationale: 'Contains redundant pleonasms ("subsequently... then", "various different", or passive sprawl).', isCorrect: false },
          { label: b3, rationale: 'Awkward passive construction, pronoun misuse, or double negative.', isCorrect: false },
        ],
      };
    },

    // 8. Objective vs Biased / Speculative Reporting (ETHOS Mod 4 & OACP Writing!)
    (i) => {
      const k = i + examOffset;
      const cases = [
        [
          'The driver spoke in a raised voice, paced beside the door, and declined to provide his registration twice.',
          'The driver had a terrible attitude and obviously hid something illegal inside his glovebox.',
          'The rude motorist acted suspiciously like a career criminal who hates authority.',
          'The driver was clearly guilty of impaired driving even before any test was conducted.',
        ],
        [
          'The complainant’s left forearm showed a 4 cm red abrasion; she stated her neighbour pushed her against the railing.',
          'The honest victim was brutally assaulted by her aggressive, unstable neighbour.',
          'The neighbour obviously attacked the complainant on purpose out of spite.',
          'The complainant looked completely trustworthy while her neighbour seemed shady and dishonest.',
        ],
        [
          'Upon opening the trunk, the officer observed three sealed boxes labelled "Fireworks" and photographed them in place.',
          'The smuggler idiotically tried to sneak illegal fireworks past our experienced inspection team.',
          'The trunk was stuffed with dangerous contraband clearly meant for black-market sale.',
          'Because the traveller looked nervous, we knew right away he was smuggling explosives.',
        ],
        [
          'CCTV timestamp 22:14 shows an adult wearing a dark hoodie strike the glass display case twice with a hammer.',
          'CCTV shows a desperate thief violently trashing the store to feed a drug habit.',
          'At 22:14 a reckless criminal maliciously destroyed the innocent owner’s property.',
          'Video proves the young hoodlum planned the robbery for weeks before smashing the glass.',
        ],
      ];
      const [good, b1, b2, b3] = cases[k % cases.length];
      const city = GRAMMAR_CITIES[(k * 5 + Math.floor(k / cases.length)) % GRAMMAR_CITIES.length];
      const date = GRAMMAR_DATES[(k * 7 + Math.floor(k / 5)) % GRAMMAR_DATES.length];
      return {
        subSkill: 'Objective Non-Biased Reporting',
        prompt: `Replace this biased ${docName} entry from ${city} (${date}) with strictly objective, court-admissible facts:\n"${b1}"`,
        explanation: 'Court-ready reports document observable sensory facts, measurements, and attributed statements—never assumptions about motive, character, or guilt.',
        entries: [
          { label: good, rationale: 'Correct — concrete, observable, neutral, and defensible in court.', isCorrect: true },
          { label: b1, rationale: 'Contains subjective character labels and unsupported speculation.', isCorrect: false },
          { label: b2, rationale: 'Injects emotional bias and assumptions of legal guilt.', isCorrect: false },
          { label: b3, rationale: 'Draws unverified conclusions not supported by direct observation.', isCorrect: false },
        ],
      };
    },

    // 9. Active Voice & Direct Attribution
    (i) => {
      const k = i + examOffset;
      const off = officers[(k + 2) % officers.length];
      const sus = suspects[(k + Math.floor(k / officers.length)) % suspects.length];
      const loc = GRAMMAR_LOCATIONS[(k + 4 + Math.floor(k / 12)) % GRAMMAR_LOCATIONS.length];
      const time = GRAMMAR_TIMES[(k * 3) % GRAMMAR_TIMES.length];
      return {
        subSkill: 'Active Voice in Incident Logs',
        prompt: `Convert this passive ${time} ${docName} entry into clear active voice identifying ${off}:\n"A Charter Section 10(b) caution was given to ${sus} ${loc}."`,
        explanation: 'Active voice ("Officer X cautioned the suspect") clearly identifies who performed each legal action, eliminating ambiguity during cross-examination.',
        entries: [
          {
            label: `${off} cautioned ${sus} under Section 10(b) of the Charter ${loc}.`,
            rationale: 'Correct — explicitly names the actor, verb, legal authority, and location.',
            isCorrect: true,
          },
          {
            label: `A Charter Section 10(b) caution was given to ${sus} ${loc}.`,
            rationale: 'Agentless passive voice omits WHICH officer delivered the Charter caution.',
            isCorrect: false,
          },
          {
            label: `${sus} was being cautioned by ${off} who was located ${loc}.`,
            rationale: 'Wordy passive progressive with unnecessary relative clause.',
            isCorrect: false,
          },
          {
            label: `There was a Section 10(b) Charter caution delivered onto ${sus} ${loc}.`,
            rationale: 'Weak "There was" expletive construction and incorrect preposition ("onto").',
            isCorrect: false,
          },
        ],
      };
    },

    // 10. Verb Tense Consistency & Irregular Past Participles (saw/seen, went/gone, began/begun, ran/run)
    (i) => {
      const k = i + examOffset;
      const verbs = [
        ['saw', 'seen', 'the suspect climb the loading dock'],
        ['began', 'begun', 'collecting witness contact numbers immediately'],
        ['ran', 'run', 'eastbound across the empty parking lot'],
        ['wrote', 'written', 'the serial numbers directly into his duty notebook'],
        ['spoke', 'spoken', 'calmly with the distraught store clerk'],
        ['drove', 'driven', 'slowly past the closed construction zone'],
      ];
      const [rightV, wrongV, pred] = verbs[k % verbs.length];
      const off = officers[(k + 3 + Math.floor(k / verbs.length)) % officers.length];
      const city = GRAMMAR_CITIES[(k * 2 + Math.floor(k / 6)) % GRAMMAR_CITIES.length];
      const time = GRAMMAR_TIMES[(k + 5) % GRAMMAR_TIMES.length];
      return {
        subSkill: 'Verb Tense & Irregular Verbs',
        prompt: `Correct the verb tense error in ${off}’s ${time} ${docName} (${city}):\n"${off} ${wrongV} ${pred} and immediately updated dispatch by radio."`,
        explanation: `Simple past tense requires "${rightV}" without an auxiliary verb; "${wrongV}" is a past participle requiring "had/has/have".`,
        entries: [
          {
            label: `${off} ${rightV} ${pred} and immediately updated dispatch by radio.`,
            rationale: `Correct — accurate simple past "${rightV}" paired consistently with "updated".`,
            isCorrect: true,
          },
          {
            label: `${off} ${wrongV} ${pred} and immediately updated dispatch by radio.`,
            rationale: `Verb form error — "${wrongV}" cannot be used as simple past without "had/has".`,
            isCorrect: false,
          },
          {
            label: `${off} ${rightV} ${pred} and immediately updates dispatch by radio.`,
            rationale: 'Tense shift error — jumps abruptly from past tense to present tense ("updates").',
            isCorrect: false,
          },
          {
            label: `${off} had ${rightV} ${pred} and updating dispatch by radio.`,
            rationale: 'Faulty verb structure combining "had" with simple past and unparallel "-ing".',
            isCorrect: false,
          },
        ],
      };
    },
  ];

  let counter = 0;
  while (results.length < count && counter < count * 5) {
    const builder = ruleBuilders[counter % ruleBuilders.length];
    const item = builder(counter);
    counter++;
    if (!tracker.add(item.prompt)) continue;
    const { options, correctAnswer, distractorRationales } = buildShuffledMcq(item.entries, rng);
    results.push({
      id: `${prefix}_${String(results.length + 1).padStart(3, '0')}`,
      examId,
      sectionId,
      questionType: 'editing_mcq',
      competencyTag,
      subSkillTag: item.subSkill,
      prompt: item.prompt,
      visualData: null,
      options,
      correctAnswer,
      explanation: item.explanation,
      distractorRationales,
      difficulty: (results.length % 3) + 1,
      targetSeconds: 32,
      sortOrder: startOrder + results.length,
    });
  }
  return results;
}

/** Generate BC ETHOS Module 3 Witness Statement Summarization Questions (100 distinct cases!) */
export function generateEthosWitnessSummaries(count, startOrder, rng, tracker) {
  const results = [];
  const streets = [
    'Granville Street', 'Commercial Drive', 'King George Boulevard', 'Douglas Street', 'Lonsdale Avenue',
    'Robson Street', 'Hastings Street', 'Marine Drive', 'Broadway', 'Oak Street',
    'Cambie Street', 'Fraser Street', 'Victoria Drive', 'Scott Road', 'Guildford Town Centre',
    'Metrotown Plaza', 'Pandora Avenue', 'Quadra Street', 'Columbia Street', 'St. Johns Street',
  ];
  const stores = [
    'corner bakery', 'bicycle repair shop', '24-hour pharmacy', 'coffee roastery', 'hardware store',
    'community credit union', 'electronics kiosk', 'neighbourhood florist', 'bookshop', 'convenience store',
  ];
  const suspects = [
    ['tall male in a forest-green parka and grey beanie', 'green parka, grey beanie'],
    ['woman in a yellow rain jacket carrying a black duffel', 'yellow rain jacket, black duffel'],
    ['young male wearing a navy windbreaker and red backpack', 'navy windbreaker, red backpack'],
    ['stocky male in a charcoal hoodie with white stripes on the sleeves', 'charcoal striped hoodie'],
    ['person in a maroon bomber jacket and reflective running shoes', 'maroon bomber jacket, reflective shoes'],
  ];
  const actions = [
    ['smashed the front display window with a brick and grabbed two laptops', 'broke front window with brick; stole 2 laptops'],
    ['cut the cable lock on a silver mountain bike using bolt cutters', 'cut lock with bolt cutters; stole silver mountain bike'],
    ['pried open the rear delivery door with a steel bar and took a cash box', 'pried rear door with steel bar; stole cash box'],
    ['shoved the clerk aside and took four cartons of merchandise from behind the counter', 'pushed clerk; stole 4 cartons of merchandise'],
    ['spray-painted the brick wall and smashed the exterior security light with a bat', 'vandalized wall and smashed exterior light with bat'],
  ];
  const escapes = ['northbound on foot', 'eastbound on an e-scooter', 'westbound into a white cargo van', 'southbound down the rear lane', 'northbound in a dark blue sedan'];
  const fluffPhrases = [
    'I honestly think the city never fixes the streetlights around here and my cousin had his car scratched last month too.',
    'People nowadays have zero respect for hardworking business owners, and I was already stressed because my bus was twelve minutes late.',
    'He definitely looked like the type who hangs around downtown looking for trouble, probably desperate for quick money.',
    'The rain was pouring so hard my umbrella flipped inside out, which ruined my brand-new coat before I even saw him.',
    'My neighbour told me later that she heard someone shouting two nights ago, though I was asleep then.',
  ];
  const times = ['06:45', '08:15', '11:20', '13:50', '16:10', '18:35', '20:40', '22:05', '23:15', '01:30'];
  const dates = ['March 4', 'April 12', 'May 19', 'June 8', 'July 22', 'August 14', 'September 3', 'October 27', 'November 15', 'December 6'];

  for (let i = 0; i < count; i++) {
    const st = streets[i % streets.length];
    const store = stores[(i + Math.floor(i / streets.length)) % stores.length];
    const [susFull] = suspects[(i + Math.floor(i / 15)) % suspects.length];
    const [actFull] = actions[(i * 2 + Math.floor(i / 10)) % actions.length];
    const esc = escapes[(i + Math.floor(i / 20)) % escapes.length];
    const fluff = fluffPhrases[i % fluffPhrases.length];
    const time = times[(i * 7 + Math.floor(i / 20)) % times.length];
    const date = dates[(i * 3 + Math.floor(i / 10)) % dates.length];

    const passageText = `"${fluff} Anyway, on ${date} at around ${time} hours, I was standing outside the ${store} on ${st} when I clearly saw a ${susFull}. They ${actFull}, and right after that they took off ${esc}. I really hope the judges throw the book at them!"`;
    const prompt = `Review the raw witness statement recorded on ${date} at ${time} outside the ${store} on ${st}. Which single-paragraph summary best meets BC ETHOS Module 3 standards (accurate Who, What, When, Where, How — zero fluff or bias)?`;

    if (!tracker.add(prompt)) continue;

    const correctLabel = `On ${date} at approximately ${time} hours outside the ${store} on ${st}, a ${susFull} ${actFull} before fleeing ${esc}.`;
    const wrongFluff = `During heavy rain and after a late bus on ${date}, a disrespectful ${susFull} ${actFull} on ${st} and deserves strict sentencing.`;
    const wrongMissing = `A suspect wearing a jacket committed a property offence near a local store and fled down the street during the evening.`;
    const wrongInaccurate = `On ${date} at ${time} hours, the witness’s neighbour confirmed that two armed suspects robbed the ${store} on ${st} and escaped by bus.`;

    const { options, correctAnswer, distractorRationales } = buildShuffledMcq(
      [
        {
          label: correctLabel,
          rationale: 'Correct — captures exact Date, Time, Location, Suspect description, Action, and Escape vector with zero emotional commentary.',
          isCorrect: true,
        },
        {
          label: wrongFluff,
          rationale: 'Fails ETHOS objectivity rule — retains irrelevant weather/bus complaints and personal opinion ("disrespectful", "deserves strict sentencing").',
          isCorrect: false,
        },
        {
          label: wrongMissing,
          rationale: 'Too vague — omits critical investigative details (date, time, street, clothing, weapon/tool, and escape direction).',
          isCorrect: false,
        },
        {
          label: wrongInaccurate,
          rationale: 'Factually inaccurate — introduces unverified hearsay ("neighbour confirmed") and alters the number of suspects and escape method.',
          isCorrect: false,
        },
      ],
      rng
    );

    results.push({
      id: `q_ethos_sum_${String(results.length + 1).padStart(3, '0')}`,
      examId: 'exam_bc_ethos',
      sectionId: 'sec_ethos_mod3',
      questionType: 'mcq',
      competencyTag: 'Witness Summarization',
      subSkillTag: 'Objective Key-Fact Condensation',
      prompt,
      visualData: {
        kind: 'witness_summary',
        title: `Raw Witness Statement — File #BC-${2600 + i}`,
        passageText,
      },
      options,
      correctAnswer,
      explanation: 'ETHOS Module 3 awards marks for extracting every verified Who/What/When/Where/How detail in crisp, neutral police prose while discarding hearsay, weather complaints, and bias.',
      distractorRationales,
      difficulty: (i % 3) + 1,
      targetSeconds: 65,
      sortOrder: startOrder + results.length,
    });
  }
  return results;
}

export function generateVocabQuestions({
  examId,
  sectionId,
  competencyTag,
  prefix,
  count,
  startOrder,
  rng,
  tracker,
  includeIdk = false,
  offset = 0,
}) {
  const results = [];
  const pool = shuffle(VOCAB_BANK, rng);
  const examStemBuilders = {
    exam_oacp_sspo: (word, sentence) =>
      `Read the Ontario incident report sentence:\n"${sentence}"\n\nIn this context, "${word.toLowerCase()}" most nearly means:`,
    exam_cbsa_otee: (word, sentence) =>
      `Read this border inspection note:\n"${sentence}"\n\nWhich option is closest in meaning to "${word}"?`,
    exam_rcmp_oea: (word, sentence) =>
      `In an RCMP operational briefing, you read:\n"${sentence}"\n\nWhat is the closest meaning of "${word}"?`,
    exam_alberta_apcat: (word, sentence) =>
      `Review this Alberta police report excerpt:\n"${sentence}"\n\nWhich definition best matches "${word.toLowerCase()}"?`,
    exam_bc_ethos: (word, sentence) =>
      `From a BC municipal patrol report:\n"${sentence}"\n\nChoose the option closest in meaning to "${word}":`,
  };
  const buildStem = examStemBuilders[examId] ?? ((word, sentence) => `${sentence}\n\nIn this context, "${word.toLowerCase()}" most nearly means:`);

  let idx = 0;
  while (results.length < count && idx < count * 4) {
    const entry = pool[(idx + offset) % pool.length];
    const [word, sentence, corr, d1, d2, d3] = entry;
    const prompt = buildStem(word, sentence);
    idx++;
    if (!tracker.add(prompt)) continue;

    const { options, correctAnswer, distractorRationales } = buildShuffledMcq(
      [
        { label: corr, rationale: `Correct — "${word.toLowerCase()}" means "${corr.toLowerCase()}".`, isCorrect: true },
        { label: d1, rationale: `Incorrect — does not match the contextual meaning of "${word.toLowerCase()}".`, isCorrect: false },
        { label: d2, rationale: `Incorrect — unrelated or opposite concept to "${word.toLowerCase()}".`, isCorrect: false },
        { label: d3, rationale: `Incorrect — common distractor trap not supported by the sentence.`, isCorrect: false },
      ],
      rng,
      { includeIdk }
    );

    results.push({
      id: `${prefix}_${String(results.length + 1).padStart(3, '0')}`,
      examId,
      sectionId,
      questionType: 'mcq',
      competencyTag,
      subSkillTag: includeIdk ? 'Word Meanings (5-Min Sprint)' : 'Law Enforcement Vocabulary',
      prompt,
      visualData: null,
      options,
      correctAnswer,
      explanation: `"${word}" means "${corr}" as used in Canadian public-safety and legal writing.`,
      distractorRationales,
      difficulty: (results.length % 3) + 1,
      targetSeconds: includeIdk ? 22 : 25,
      sortOrder: startOrder + results.length,
    });
  }
  return results;
}

export function generateAnalogyQuestions({
  examId,
  sectionId,
  competencyTag,
  prefix,
  count,
  startOrder,
  rng,
  tracker,
  includeIdk = true,
}) {
  const results = [];
  const pool = shuffle(ANALOGY_BANK, rng);
  for (let i = 0; i < count && i < pool.length; i++) {
    const [a, b, c, corr, relExplain, [d1, d2, d3]] = pool[i];
    const prompt = `Complete the verbal relationship:\n\n**${a}** is to **${b}** as **${c}** is to ______`;
    if (!tracker.add(prompt)) continue;

    const { options, correctAnswer, distractorRationales } = buildShuffledMcq(
      [
        { label: corr, rationale: `Correct — ${relExplain}`, isCorrect: true },
        { label: d1, rationale: `Incorrect — does not preserve the exact semantic relationship (${relExplain}).`, isCorrect: false },
        { label: d2, rationale: `Incorrect — breaks the parallel logic between the two pairs.`, isCorrect: false },
        { label: d3, rationale: `Incorrect — thematic association trap without matching the core relationship.`, isCorrect: false },
      ],
      rng,
      { includeIdk }
    );

    results.push({
      id: `${prefix}_${String(results.length + 1).padStart(3, '0')}`,
      examId,
      sectionId,
      questionType: 'mcq',
      competencyTag,
      subSkillTag: 'Word Relationships (Analogies)',
      prompt,
      visualData: null,
      options,
      correctAnswer,
      explanation: relExplain,
      distractorRationales,
      difficulty: (i % 3) + 1,
      targetSeconds: 25,
      sortOrder: startOrder + results.length,
    });
  }
  return results;
}
