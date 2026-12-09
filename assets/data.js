/* The New 90 - shared content.
   Cancer numbers: American Cancer Society, "Cancer statistics, 2026" (model-based US estimates; survival = 5-year relative survival, diagnoses 2015-2021).
   Other evidence: see SOURCES below. Have a clinician review all text before launch. */

window.SOURCES = [
  { t: "Cancer statistics, 2026 (Siegel et al., CA: A Cancer Journal for Clinicians)", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12798275/" },
  { t: "American Cancer Society: 2026 statistics press release", u: "https://pressroom.cancer.org/cancer-statistics-report-2026" },
  { t: "American Cancer Society Guideline for Diet and Physical Activity for Cancer Prevention", u: "https://www.cancer.org/healthy/eat-healthy-get-active/acs-guidelines-nutrition-physical-activity-cancer-prevention.html" },
  { t: "American Cancer Society Guidelines for the Early Detection of Cancer", u: "https://www.cancer.org/cancer/screening/american-cancer-society-guidelines-for-the-early-detection-of-cancer.html" },
  { t: "USPSTF: Vitamin, mineral and multivitamin supplementation to prevent cardiovascular disease and cancer", u: "https://www.uspreventiveservicestaskforce.org/uspstf/recommendation/vitamin-supplementation-to-prevent-cvd-and-cancer-preventive-medication" },
  { t: "NIH Research Matters: Healthy habits can lengthen life (Harvard cohorts)", u: "https://www.nih.gov/news-events/nih-research-matters/healthy-habits-can-lengthen-life" },
  { t: "American Heart Association: Life's Essential 8 and life expectancy (Circulation, 2023)", u: "https://www.heart.org/en/news/2023/04/11/people-who-follow-these-8-heart-health-metrics-may-live-years-longer" },
  { t: "Harvard Nutrition Source: Dietary Guidelines for Americans 2025-2030", u: "https://nutritionsource.hsph.harvard.edu/2026/01/09/dietary-guidelines-for-americans-2025-2030-progress-on-added-sugar-protein-hype-saturated-fat-contradictions/" },
  { t: "NIH Office of Dietary Supplements: Vitamin D fact sheet", u: "https://ods.od.nih.gov/factsheets/vitaminD-healthProfessional/" },
  { t: "PREDIMED: Primary prevention of cardiovascular disease with a Mediterranean diet", u: "https://pubmed.ncbi.nlm.nih.gov/23432189/" }
];

/* Habit pillars for "The New 90" */
window.PILLARS = [
  { n: "Never smoke, or quit", stat: "7.4 yrs", note: "Non-smokers had about 7.4 more years of life expectancy at 50 than the heaviest smokers.", src: "Life's Essential 8 study" },
  { n: "Move most days", stat: "4.6 yrs", note: "The most active adults lived about 4.6 years longer than the least active. ACS target: 150 to 300 minutes of moderate activity a week.", src: "AHA / ACS" },
  { n: "Eat mostly real food", stat: "Plants first", note: "Vegetables, fruit, whole grains, legumes, nuts, fish and olive oil. Limit added sugar, processed meat and refined grains.", src: "ACS / Dietary Guidelines" },
  { n: "Sleep 7 to 9 hours", stat: "5 yrs", note: "Adults sleeping the recommended 7 to 9 hours lived about 5 years longer than those sleeping far too little or too much.", src: "Life's Essential 8 study" },
  { n: "Keep a healthy weight", stat: "BMI 18.5-24.9", note: "One of the five habits tied to more years of life and more years free of chronic disease in two large Harvard cohorts.", src: "Harvard cohorts" },
  { n: "Go easy on alcohol", stat: "Less is better", note: "ACS: it is best not to drink. If you do, no more than 1 drink a day for women or 2 for men.", src: "ACS" },
  { n: "Know your numbers", stat: "4.9 yrs", note: "Better blood sugar control was linked to about 4.9 more years. Also track blood pressure and cholesterol with your clinician.", src: "Life's Essential 8 study" },
  { n: "Get screened on time", stat: "Age 45", note: "ACS recommends colorectal cancer screening starting at 45 for people at average risk. Ask your doctor about other screenings.", src: "ACS" }
];

/* Cancers that are not a separate 3D organ in the explorer */
window.OTHER_CANCERS = [
  { n: "Prostate", cases: 333830, deaths: 36320, surv: 98, tip: "Talk with your doctor about screening at the age that fits your risk." },
  { n: "Female breast", cases: 321910, deaths: 42140, surv: 92, tip: "Regular mammograms, healthy weight, activity and limiting alcohol." },
  { n: "Melanoma of the skin", cases: 112000, deaths: 8510, surv: 95, tip: "Sun protection, no tanning beds, and checking skin for changing moles." },
  { n: "Leukemia", cases: 67790, deaths: 23910, surv: 68, tip: "Not smoking and avoiding known chemical exposures; most cases have no clear preventable cause." },
  { n: "Esophagus", cases: 22530, deaths: 16290, surv: 22, tip: "Do not smoke, limit alcohol, and ask about persistent reflux or trouble swallowing." },
  { n: "Cervix", cases: 13490, deaths: 4200, surv: 68, tip: "HPV vaccination and regular cervical screening prevent most cases." }
];

/* Each organ. step.part names are highlighted in the 3D model. */
window.ORGANS = [
  {
    id: "heart", name: "Heart & blood vessels", system: "Cardiovascular", color: "#ff5d5d",
    tag: "A fist-sized pump that never takes a day off.",
    fn: "The heart pumps oxygen-rich blood to every tissue and sends used blood back to the lungs. At rest it moves about 5 liters a minute and beats around 100,000 times a day.",
    steps: [
      { h: "Used blood comes home", p: "Oxygen-poor blood returns from the body through the large veins (vena cavae) into the right atrium.", part: "vc" },
      { h: "The right side feeds the lungs", p: "The right ventricle pushes that blood through the pulmonary artery to the lungs to pick up oxygen.", part: "rv" },
      { h: "Fresh blood returns", p: "Oxygen-rich blood comes back from the lungs into the left atrium.", part: "la" },
      { h: "The left side feeds the body", p: "The strong left ventricle pumps blood out through the aorta to every organ.", part: "lv" },
      { h: "Lub-dub", p: "The two heart sounds come from valves closing. They keep blood moving one way.", part: "lv" }
    ],
    facts: ["About 100,000 beats per day", "Four chambers and four valves", "Coronary arteries feed the heart muscle itself"],
    cancer: null,
    alt: { big: "8.9 years", label: "more life expectancy at age 50 for people with the highest vs lowest Life's Essential 8 scores", note: "Cancer that starts in the heart is very rare. The heart's big story is cardiovascular disease: about 42% of that life-expectancy gain was tied to fewer cardiovascular deaths. (Observational study of 23,003 US adults.)" },
    screen: "Know your blood pressure, cholesterol and blood sugar. Ask your clinician how often to check them.",
    prevent: ["Do not smoke or vape; if you do, quitting at any age helps", "Control blood pressure, cholesterol and blood sugar", "Aim for 150 to 300 minutes of moderate activity a week", "Sleep 7 to 9 hours", "Keep a healthy weight", "Eat a Mediterranean-style pattern"],
    foods: [["Extra-virgin olive oil", "Core of the Mediterranean pattern tested in the PREDIMED trial"], ["Nuts", "Also part of the PREDIMED diets"], ["Fatty fish (salmon, sardines)", "Eat 2 servings a week as part of a heart-healthy pattern"], ["Beans and lentils", "Fiber and protein with little saturated fat"], ["Vegetables, berries and whole grains", "Fiber, potassium and polyphenols"]],
    limit: ["Added sugar and sugary drinks", "Processed meats", "Salty packaged foods", "Refined grains"],
    supps: [["Multivitamin", "insufficient", "USPSTF: evidence is not enough to recommend for or against using them to prevent heart disease or cancer."], ["Vitamin E and beta-carotene", "avoid", "USPSTF recommends against them for preventing heart disease or cancer."], ["Fish oil (omega-3)", "mixed", "Eating fish is well supported. Evidence for supplements is mixed, so ask your clinician."], ["Potassium and magnesium", "food", "Get them from food. Kidney disease and some medicines make extra amounts risky."]]
  },
  {
    id: "lungs", name: "Lungs", system: "Respiratory", color: "#6fb7ff",
    tag: "Two lobed sponges that trade carbon dioxide for oxygen.",
    fn: "Lungs bring oxygen into the blood and remove carbon dioxide. A healthy adult at rest breathes roughly 12 to 20 times a minute.",
    steps: [
      { h: "Breathe in", p: "The diaphragm tightens and flattens and the rib muscles lift the chest. Air flows in through the nose and trachea.", part: "trachea" },
      { h: "Air branches", p: "The windpipe splits again and again into smaller and smaller airways, like a tree.", part: "bronchi" },
      { h: "The gas swap", p: "In hundreds of millions of tiny air sacs (alveoli), oxygen passes into the blood and carbon dioxide passes out.", part: "lungs" },
      { h: "Breathe out", p: "The diaphragm relaxes, the lungs recoil, and carbon dioxide leaves the body.", part: "diaphragm" }
    ],
    facts: ["Right lung has 3 lobes, left lung has 2", "Air passages branch like an upside-down tree", "Smoke damages the tiny cilia that sweep out debris"],
    cancer: { site: "Lung & bronchus", cases: 229410, deaths: 124990, surv: 28, note: "Lung cancer causes more cancer deaths than any other type, more than colorectal and pancreatic combined. Smoking drives about 182,830 US cancer deaths in 2026 across all cancer types. Lung cancer rates are falling, 3% a year in men and 1.3% in women (2013 to 2022)." },
    screen: "Annual low-dose CT screening is for adults roughly 50 to 80 with a heavy smoking history. Ask your doctor whether you qualify.",
    prevent: ["Never smoke; if you smoke, quit (every quit attempt moves you closer)", "Avoid secondhand smoke", "Test your home for radon", "Protect yourself from workplace dust, asbestos and fumes", "Stay active so your lungs and heart work well together", "Check air quality on smoky days"],
    foods: [["Vegetables and fruit", "Part of an overall healthy pattern; no food replaces not smoking"], ["Plenty of water", "Helps keep airway mucus thin"]],
    limit: ["Tobacco in every form", "Beta-carotene supplements (see below)"],
    supps: [["Beta-carotene", "avoid", "Supplements raised lung cancer risk in smokers in major trials. USPSTF recommends against them."], ["Vitamin C, E or antioxidant blends", "insufficient", "No supplement has been shown to prevent lung cancer. Quitting smoking is the proven step."]]
  },
  {
    id: "brain", name: "Brain & spinal cord", system: "Nervous", color: "#f0a6b4",
    tag: "About 86 billion neurons running on roughly a fifth of your energy.",
    fn: "The brain controls thought, memory, movement, senses and automatic functions like breathing. The spinal cord carries signals between the brain and body.",
    steps: [
      { h: "Frontal lobe", p: "Planning, decisions, personality and voluntary movement. Speech production is usually on the left side.", part: "frontal" },
      { h: "Parietal lobe", p: "Touch, body position and spatial awareness.", part: "parietal" },
      { h: "Temporal lobe", p: "Hearing, understanding language and forming memories.", part: "temporal" },
      { h: "Occipital lobe", p: "Vision. It sits at the back of the head.", part: "occipital" },
      { h: "Cerebellum", p: "Balance and smooth, coordinated movement.", part: "cerebellum" }
    ],
    facts: ["Uses about 20% of the body's resting energy", "The folded surface fits more brain into the skull", "The spinal cord runs inside the spine"],
    cancer: { site: "Brain & other nervous system", cases: 24740, deaths: 18350, surv: 33, note: "There is no proven way to prevent most brain tumors. Protecting everyday brain health still matters: blood pressure, activity, sleep, hearing and head protection." },
    screen: "No routine screening for brain tumors. See a doctor promptly for new severe headaches, seizures, vision changes or weakness.",
    prevent: ["Keep blood pressure in a healthy range", "Stay physically active", "Sleep 7 to 9 hours", "Do not smoke; limit alcohol", "Wear helmets and seat belts", "Stay socially and mentally engaged; treat hearing loss"],
    foods: [["Leafy greens and berries", "Part of Mediterranean and MIND-style patterns linked to healthier aging"], ["Fatty fish", "Regular fish intake is linked to better brain outcomes in observational studies"], ["Nuts and olive oil", "Healthy fats common to brain-friendly patterns"], ["Whole grains and beans", "Steady energy for the brain"]],
    limit: ["Heavy alcohol", "Ultra-processed snacks and sugary drinks"],
    supps: [["Any supplement for memory or dementia prevention", "insufficient", "No supplement has been proven to prevent dementia."], ["Vitamin B12", "specific", "Matters if you are deficient (more common after 50 or on a vegan diet). Your clinician can test."], ["Ginkgo and 'brain boosters'", "insufficient", "Trials have not shown protection against cognitive decline."]]
  },
  {
    id: "liver", name: "Liver", system: "Digestive", color: "#b5482d",
    tag: "The body's chemistry plant, over 500 jobs under one roof.",
    fn: "The liver filters blood coming from the gut, makes bile for fat digestion, stores energy and processes medicines and alcohol.",
    steps: [
      { h: "Filters gut blood", p: "Blood from the intestines passes through the liver first, where nutrients are processed and toxins are broken down.", part: "liver" },
      { h: "Makes bile", p: "Bile helps digest fat. The gallbladder stores and releases it.", part: "gb" },
      { h: "Stores and releases energy", p: "The liver stores sugar as glycogen and releases it between meals.", part: "liver" },
      { h: "Processes medicines and alcohol", p: "Too much alcohol, fat buildup or certain viruses can scar the liver over time.", part: "liver" }
    ],
    facts: ["The largest solid organ inside the body", "Can regrow after partial removal", "Fatty liver disease is common and often silent"],
    cancer: { site: "Liver", cases: 42340, deaths: 30980, surv: 22, note: "Liver cancer incidence is rising in women, about 2% a year. Five-year survival has improved from 7% to 22% since the mid-1990s." },
    screen: "Ask about hepatitis B vaccination and one-time hepatitis C testing. People with cirrhosis or chronic hepatitis B may need regular imaging.",
    prevent: ["Get the hepatitis B vaccine", "Get tested for hepatitis C; it can be cured", "Limit or avoid alcohol", "Keep a healthy weight to prevent fatty liver", "Do not smoke", "Tell your doctor about every supplement and herbal product you take"],
    foods: [["Coffee", "Linked in observational studies to lower liver cancer risk"], ["Vegetables and whole grains", "Fiber supports healthy weight and blood sugar"], ["Olive oil and fish", "Replace saturated fat with unsaturated fat"], ["Water", "Better than sugary drinks, which promote fatty liver"]],
    limit: ["Alcohol", "Sugary drinks", "Ultra-processed foods"],
    supps: [["'Detox' and herbal products", "avoid", "Some can injure the liver. Check with your doctor first."], ["High-dose vitamin A", "avoid", "Too much is toxic to the liver."], ["Milk thistle and similar", "insufficient", "Not proven to prevent liver disease."]]
  },
  {
    id: "stomach", name: "Stomach", system: "Digestive", color: "#e58b6a",
    tag: "A stretchy acid bath that turns meals into liquid.",
    fn: "The stomach churns food with acid and enzymes, starts protein digestion and releases small portions into the small intestine.",
    steps: [
      { h: "Stores and stretches", p: "It expands to hold about a liter of food and fluid.", part: "stomach" },
      { h: "Acid and enzymes", p: "Acid kills many germs and enzymes begin breaking down protein.", part: "stomach" },
      { h: "Churns", p: "Muscle waves mix food into a thick liquid called chyme.", part: "stomach" },
      { h: "Releases slowly", p: "A valve lets small amounts into the small intestine at a time.", part: "stomach" }
    ],
    facts: ["Lining renews every few days", "H. pylori bacteria cause most ulcers", "Muscle wall has three layers"],
    cancer: { site: "Stomach", cases: 31510, deaths: 10740, surv: 38, note: "Infection with H. pylori, a high-salt diet, heavily smoked or salt-preserved foods and smoking raise risk." },
    screen: "No routine screening in the US for average risk. Ask about H. pylori testing if you have ulcers, family history, or persistent symptoms.",
    prevent: ["Do not smoke", "Test and treat H. pylori when advised", "Limit salt-preserved and heavily smoked foods", "Eat plenty of vegetables and fruit", "Keep a healthy weight"],
    foods: [["Fresh fruit and vegetables", "Linked to lower stomach cancer risk"], ["Fresh or lightly seasoned foods", "Instead of salt-cured and pickled foods"], ["Whole grains", "Fiber and steady digestion"]],
    limit: ["Salt-cured, pickled and heavily smoked foods", "Alcohol", "Tobacco"],
    supps: [["Antioxidant or vitamin supplements", "insufficient", "No supplement has been proven to prevent stomach cancer."], ["Frequent NSAID pain relievers", "avoid", "They can irritate the stomach lining; use only as directed."]]
  },
  {
    id: "pancreas", name: "Pancreas", system: "Digestive & endocrine", color: "#e5c16b",
    tag: "Makes digestive enzymes and the hormone that manages blood sugar.",
    fn: "The pancreas releases enzymes into the small intestine to digest food and makes insulin and glucagon to keep blood sugar steady.",
    steps: [
      { h: "Digestive enzymes", p: "Enzymes flow through a duct into the small intestine to break down fat, protein and carbohydrate.", part: "pancreas" },
      { h: "Insulin", p: "After a meal, insulin helps cells take up sugar from the blood.", part: "pancreas" },
      { h: "Glucagon", p: "Between meals, glucagon signals the liver to release stored sugar.", part: "pancreas" }
    ],
    facts: ["Sits behind the stomach", "Head, body and tail", "Diabetes involves this organ"],
    cancer: { site: "Pancreas", cases: 67530, deaths: 52740, surv: 13, note: "Survival has tripled since the mid-1990s, from 4% to 13%, but it remains low. Part of that rise is from finding slow-growing neuroendocrine tumors by chance." },
    screen: "No routine screening for the general public. People with strong family history or certain inherited conditions should ask about specialized programs.",
    prevent: ["Do not smoke", "Keep a healthy weight", "Limit alcohol", "Manage diabetes and blood sugar", "Eat mostly plants and whole foods"],
    foods: [["Vegetables, fruit and whole grains", "Support healthy weight and blood sugar"], ["Legumes", "Slow-digesting carbohydrate"], ["Water instead of sugary drinks", "Reduces sugar load"]],
    limit: ["Alcohol", "Sugary drinks", "Processed meat", "Tobacco"],
    supps: [["Any supplement for pancreas protection", "insufficient", "None is proven. Weight, smoking and alcohol are the big levers."]]
  },
  {
    id: "intestines", name: "Intestines (gut)", system: "Digestive", color: "#f09e8c",
    tag: "Six meters of absorption, plus trillions of microbes.",
    fn: "The small intestine absorbs most nutrients. The large intestine absorbs water and is home to trillions of microbes that help digest fiber.",
    steps: [
      { h: "Small intestine", p: "About 6 meters long. Tiny folds and finger-like villi give it huge surface area to absorb nutrients.", part: "small" },
      { h: "Large intestine (colon)", p: "About 1.5 meters. It absorbs water and forms stool.", part: "large" },
      { h: "Gut microbes", p: "Fiber feeds gut microbes, which produce compounds that nourish the cells lining the colon.", part: "large" },
      { h: "Immune and nerve links", p: "The gut contains a lot of immune tissue and its own network of nerves, which is why gut and mood influence each other.", part: "small" }
    ],
    facts: ["Small intestine about 6 m, large about 1.5 m", "Trillions of microbes live here", "Fiber is the key fuel for good gut microbes"],
    cancer: { site: "Colon & rectum", cases: 158850, deaths: 55230, surv: 65, note: "Colorectal cancer is the second leading cause of cancer death. Overall rates are down, but incidence is rising about 2.9% a year in people under 50. Screening can find and remove polyps before they become cancer." },
    screen: "ACS recommends starting colorectal cancer screening at 45 for people at average risk. Options include colonoscopy and stool tests. Earlier if you have family history or symptoms.",
    prevent: ["Get screened starting at 45", "Eat more fiber: whole grains, beans, vegetables, fruit", "Limit red and processed meat", "Limit alcohol", "Stay active and keep a healthy weight", "Do not smoke"],
    foods: [["Beans and lentils", "High in fiber; feeds good gut microbes"], ["Whole grains (oats, barley, brown rice)", "Fiber and resistant starch"], ["Vegetables and fruit", "Variety feeds a variety of microbes"], ["Yogurt and kefir", "Fermented foods may support gut microbes"], ["Nuts and seeds", "Fiber and healthy fats"]],
    limit: ["Processed meats", "Red meat in large amounts", "Alcohol", "Refined grains"],
    supps: [["Fiber from food", "food", "Food first. Fiber supplements can help some people; ask your clinician."], ["Probiotics", "mixed", "Benefits depend on the strain and the condition. Not proven for general prevention."], ["Calcium or vitamin D for colon cancer", "insufficient", "Evidence is not strong enough to recommend them for that purpose."]]
  },
  {
    id: "kidneys", name: "Kidneys", system: "Urinary", color: "#a63a4a",
    tag: "Two fist-sized filters with about a million units each.",
    fn: "The kidneys filter waste and extra fluid from the blood, balance salts, help control blood pressure and make urine.",
    steps: [
      { h: "Filter", p: "Each kidney has about a million filters called nephrons that clean the blood.", part: "kidneys" },
      { h: "Rebalance", p: "Most filtered water and useful salts are taken back into the blood.", part: "kidneys" },
      { h: "Make urine", p: "Waste and extra fluid leave through the ureters to the bladder.", part: "ureters" },
      { h: "Blood pressure link", p: "Kidneys help control blood pressure, and high blood pressure can damage them.", part: "kidneys" }
    ],
    facts: ["About a million nephrons in each kidney", "Right kidney sits slightly lower", "High blood pressure and diabetes are the leading threats"],
    cancer: { site: "Kidney & renal pelvis", cases: 80450, deaths: 15160, surv: 79, note: "Smoking, obesity and high blood pressure raise risk. Many kidney cancers are found early because they show up on imaging done for other reasons." },
    screen: "No routine screening for average risk. Tell your doctor about blood in the urine or persistent flank pain.",
    prevent: ["Do not smoke", "Keep a healthy weight", "Control blood pressure and blood sugar", "Limit sodium", "Avoid regular heavy use of NSAID painkillers", "Stay well hydrated"],
    foods: [["Vegetables and fruit", "Part of a DASH-style pattern that helps blood pressure"], ["Whole grains and beans", "Support weight and blood sugar"], ["Water", "Helps prevent stones"]],
    limit: ["Salt and salty packaged foods", "Sugary drinks", "Processed meat"],
    supps: [["Any supplement if you have kidney disease", "avoid", "Many are cleared by the kidneys. Ask your clinician before taking any."], ["High-dose vitamin C", "avoid", "Large doses can raise the risk of kidney stones in some people."], ["Unregulated herbal products", "avoid", "Some contain substances that can damage the kidneys."]]
  },
  {
    id: "bladder", name: "Bladder", system: "Urinary", color: "#e8b098",
    tag: "A muscular balloon that holds up to a few hundred milliliters.",
    fn: "The bladder stores urine until you are ready to release it. Its wall stretches as it fills and squeezes to empty.",
    steps: [
      { h: "Fills", p: "Urine arrives from the kidneys through the ureters.", part: "bladder" },
      { h: "Signals", p: "At about 200 ml you start to feel the urge. It can hold roughly 400 to 600 ml.", part: "bladder" },
      { h: "Empties", p: "The wall muscle squeezes while the sphincter relaxes.", part: "bladder" }
    ],
    facts: ["Holds about 400 to 600 ml", "Urge starts around 200 ml", "Lined with a stretchy, protective tissue"],
    cancer: { site: "Urinary bladder", cases: 84530, deaths: 17870, surv: 79, note: "Smoking is the leading risk factor. Some workplace chemicals also raise risk. Blood in the urine should always be checked." },
    screen: "No routine screening. See a doctor for blood in the urine, even once.",
    prevent: ["Do not smoke", "Reduce workplace chemical exposure (dyes, rubber, some metals)", "See a doctor about blood in the urine", "Stay hydrated"],
    foods: [["Water", "Hydration is a reasonable habit, though no food has been proven to prevent bladder cancer"], ["Vegetables and fruit", "General healthy pattern"]],
    limit: ["Tobacco in every form"],
    supps: [["Herbal products containing aristolochic acid", "avoid", "Linked to urinary tract cancers and kidney damage."], ["Any supplement to 'prevent bladder cancer'", "insufficient", "None is proven. Not smoking is the main step."]]
  },
  {
    id: "skeleton", name: "Skeleton", system: "Skeletal", color: "#eadfc4",
    tag: "206 bones that hold you up, protect organs and make blood cells.",
    fn: "Bones support the body, protect the brain, heart and lungs, give muscles something to pull on, store calcium and make blood cells in the marrow.",
    steps: [
      { h: "Support and shape", p: "An adult skeleton has 206 bones.", part: "skeleton" },
      { h: "Protection", p: "The skull shields the brain, the rib cage shields the heart and lungs, the spine surrounds the spinal cord.", part: "skeleton" },
      { h: "Movement", p: "Muscles pull on bones across joints to produce movement.", part: "skeleton" },
      { h: "Blood cell factory", p: "Red and white blood cells and platelets are made in bone marrow.", part: "skeleton" },
      { h: "Mineral bank", p: "Bones store calcium and release it when the body needs it.", part: "skeleton" }
    ],
    facts: ["206 bones in an adult", "Bone is living tissue that rebuilds itself", "Peak bone mass is reached in young adulthood"],
    cancer: null,
    alt: { big: "206", label: "bones in the adult skeleton", note: "Bone health is mostly about preventing fractures and osteoporosis. Weight-bearing exercise, enough calcium and vitamin D, not smoking, and fall prevention matter most." },
    screen: "Ask your clinician about bone density testing based on age, sex and risk factors.",
    prevent: ["Do weight-bearing and strength exercise", "Get enough calcium and vitamin D from food and sun-safe habits", "Do not smoke; limit alcohol", "Prevent falls: good lighting, balance work, vision checks", "Ask about bone density testing"],
    foods: [["Dairy or fortified alternatives", "Calcium and often vitamin D"], ["Leafy greens (kale, bok choy)", "Calcium"], ["Fish with soft bones (sardines, canned salmon)", "Calcium and vitamin D"], ["Protein foods: fish, beans, eggs, poultry", "Bones need protein too"]],
    limit: ["Heavy alcohol", "Tobacco"],
    supps: [["Vitamin D", "specific", "Helpful if you are low or at risk. Your clinician can check your level; NIH explains intake and risks."], ["Calcium", "specific", "Aim for food first. Extra supplements are not for everyone; ask your clinician."]]
  }
];

window.LEVELS = {
  food: { t: "Food first", c: "#7ee2a0" },
  specific: { t: "Specific people", c: "#7ec8ff" },
  mixed: { t: "Mixed evidence", c: "#ffd37a" },
  insufficient: { t: "Not proven", c: "#c3b8ff" },
  avoid: { t: "Avoid / caution", c: "#ff8f8f" }
};

/* Videos page: add hand-picked YouTube IDs here (the part after v= in the URL). */
window.DOCTOR_PICKS = [
  /* { id: "VIDEO_ID", title: "Video title", note: "Why I recommend it" } */
];

window.VIDEO_TOPICS = [
  { t: "How the heart works", q: "how the heart works" },
  { t: "How the lungs work", q: "how the lungs work breathing" },
  { t: "Gut health and fiber", q: "gut health fiber microbiome" },
  { t: "Mediterranean diet basics", q: "Mediterranean diet basics" },
  { t: "Blood pressure: know your numbers", q: "high blood pressure explained" },
  { t: "Sleep and your health", q: "sleep health explained" },
  { t: "Exercise for longevity", q: "exercise longevity" },
  { t: "Quitting smoking", q: "how to quit smoking" },
  { t: "Cancer screening", q: "cancer screening explained" },
  { t: "Bone health", q: "bone health osteoporosis" }
];

window.VIDEO_CHANNELS = [
  { n: "Mayo Clinic", p: "Mayo Clinic" },
  { n: "American Heart Association", p: "American Heart Association" },
  { n: "NHS", p: "NHS" },
  { n: "Cleveland Clinic", p: "Cleveland Clinic" }
];

window.VIDEO_PAGES = [
  { t: "American Heart Association: House Calls video series", u: "https://www.heart.org/en/health-topics/house-calls" },
  { t: "Cleveland Clinic: heart and vascular patient videos", u: "https://my.clevelandclinic.org/departments/heart/patient-education/videos/heart-vascular-disease-videos" },
  { t: "NHS cardiac patient health videos", u: "https://www.england.nhs.uk/north-west/north-west-coast-strategic-clinical-networks/our-networks/cardiac/cardiac-patient-health-videos/" },
  { t: "Patient.info: heart and blood videos", u: "https://patient.info/video/heart-conditions" }
];
