// Disease definitions
const diseases = {
  flu: ["fever", "cough", "headache", "body_pain"],
  cold: ["sneezing", "runny_nose", "cough"],
  malaria: ["fever", "chills", "sweating", "headache"],
  covid19: ["fever", "cough", "loss_of_taste", "shortness_of_breath"],
  diabetes: ["frequent_urination", "excessive_thirst", "fatigue", "blurred_vision"],
  heart_disease: ["chest_pain", "shortness_of_breath", "fatigue"],

  // Added diseases
  pneumonia: ["fever", "cough", "chest_pain", "shortness_of_breath"],
  asthma: ["wheezing", "shortness_of_breath", "cough", "chest_tightness"],
  hypertension: ["headache", "dizziness", "blurred_vision", "fatigue"],
  tuberculosis: ["persistent_cough", "fever", "night_sweats", "weight_loss"],
  migraine: ["headache", "nausea", "sensitivity_to_light", "sensitivity_to_sound"],
  anemia: ["fatigue", "pale_skin", "shortness_of_breath", "dizziness"]
};

// Treatments
const treatments = {
  flu: ["paracetamol", "rest", "fluids"],
  cold: ["antihistamine", "decongestant", "rest"],
  malaria: ["artemisinin_combination", "consult_doctor"],
  covid19: ["isolation", "paracetamol", "consult_doctor"],
  diabetes: ["insulin", "diet_control", "exercise"],
  heart_disease: ["aspirin", "beta_blockers", "consult_doctor"],

  // Added treatments
  pneumonia: ["antibiotics", "rest", "fluids", "consult_doctor"],
  asthma: ["inhaler", "avoid_triggers", "consult_doctor"],
  hypertension: ["antihypertensive_medication", "diet_control", "exercise"],
  tuberculosis: ["antitubercular_drugs", "consult_doctor"],
  migraine: ["pain_relief_medication", "rest_in_dark_room", "avoid_triggers"],
  anemia: ["iron_supplements", "diet_rich_in_iron", "consult_doctor"]
};

// Dangerous symptoms
const dangerous = [
  "shortness_of_breath",
  "chest_pain",
  "unconsciousness",

  // Added dangerous symptoms
  "severe_bleeding",
  "persistent_high_fever",
  "seizures",
  "severe_dizziness",
  "confusion",
  "loss_of_consciousness"
];



// Count matches
function countMatches(diseaseSymptoms, userSymptoms) {
  return diseaseSymptoms.filter(s => userSymptoms.includes(s)).length;
}

// Match percentage
function matchPercent(disease, userSymptoms) {
  const symptoms = diseases[disease];
  const total = symptoms.length;
  const matches = countMatches(symptoms, userSymptoms);
  return (matches * 100) / total;
}

// Best match
function bestMatch(userSymptoms) {
  let bestDisease = null;
  let bestPercent = 0;

  for (let disease in diseases) {
    const percent = matchPercent(disease, userSymptoms);
    if (percent > bestPercent) {
      bestPercent = percent;
      bestDisease = disease;
    }
  }
  return { disease: bestDisease, percent: bestPercent };
}

// Get suitable treatments for a disease (helper)
function getTreatmentsForDisease(diseaseKey) {
  return treatments[diseaseKey] || [];
}

// Diagnose function
// Precompute once (performance)
const allSymptoms = Object.values(diseases).flat();


function diagnose() {
  const input = document.getElementById("symptomsInput").value.trim();
  const resultBox = document.getElementById("result");


  if (!input) {
    resultBox.innerHTML = "No symptoms were reported.";
    return;
  }
  


  // Convert input string into a cleaned array of corrected symptoms
  const userSymptoms = input
    .split(",")
    .map(symptom => symptom.trim().toLowerCase())
    .filter(symptom => symptom.length > 0) // remove empty entries
    .map(symptom => correctSymptom(symptom, allSymptoms));

  // Check dangerous symptoms (list which ones matched)
  const dangerousFound = userSymptoms.filter(s => dangerous.includes(s));
  if (dangerousFound.length > 0) {
    resultBox.innerHTML = `
      <b>Warning:</b> Serious symptoms detected! Go to the emergency room immediately.<br><br>
      <b>Detected dangerous symptoms:</b><br>
      ${dangerousFound.map(s => " - " + s).join("<br>")}
    `;
    return;
  }

  // Top-3 matches (still uses the same scoring logic)
  const scored = Object.keys(diseases)
    .map(disease => ({ disease, rawPercent: matchPercent(disease, userSymptoms) }))
    .sort((a, b) => b.rawPercent - a.rawPercent);

  const topRaw = scored.slice(0, 3);
  const rawSum = topRaw.reduce((sum, x) => sum + x.rawPercent, 0);

  // Normalize so all displayed candidates share the same 100% budget.
  const top = rawSum > 0
    ? topRaw.map(x => ({ disease: x.disease, percent: (x.rawPercent / rawSum) * 100 }))
    : topRaw.map(x => ({ disease: x.disease, percent: 0 }));

  const best = top[0];


  if (!best || !best.disease) {
    resultBox.innerHTML = "Sorry, no matching disease found. Please provide more symptoms.";
    return;
  }

  const recognizedSymptomsHtml = userSymptoms
    .map(s => {
      const ar = symptomTranslations[s] ? ` (${symptomTranslations[s]})` : "";
      return `- ${s}${ar}`;
    })
    .join("<br>");

  // Always show treatment suggestions for the top candidate (even if confidence is low)
  const top3Html = top
    .map((x, idx) => `#${idx + 1}: ${x.disease} (${x.percent.toFixed(2)}%)`)
    .join("<br>");

  const meds = getTreatmentsForDisease(best.disease);
  const medsHtml = meds.length ? meds.map(m => " - " + m).join("<br>") : " - (no treatment data)";

  if (best.percent >= 60) {
    resultBox.innerHTML = `
      <b>Diagnosis:</b> ${best.disease} (${best.percent.toFixed(2)}%)<br>
      <b>Top candidates:</b><br>
      ${top3Html}<br><br>
      <b>Suitable treatment for your top diagnosis:</b><br>
      ${medsHtml}<br><br>
      <b>Recognized symptoms (EN / AR):</b><br>
      ${recognizedSymptomsHtml}<br><br>
      <i>This diagnosis is unreliable. Treatment suggestions are for educational purposes only—please consult a doctor.</i>
    `;

  } else {
    const top3Html = top
      .map((x, idx) => `#${idx + 1}: ${x.disease} (${x.percent.toFixed(2)}%)`)
      .join("<br>");

    resultBox.innerHTML = `
      <b>Not enough match confidence.</b><br>
      <b>Top candidates:</b><br>
      ${top3Html}<br><br>
      <b>Recognized symptoms (EN / AR):</b><br>
      ${recognizedSymptomsHtml}<br><br>
      Please provide more symptoms to increase accuracy.
    `;
  }
}


// Show loading overlay
function showLoading() {
  document.getElementById("loadingOverlay").style.display = "flex";
}

// Hide loading overlay
function hideLoading() {
  document.getElementById("loadingOverlay").style.display = "none";
}

showLoading();
setTimeout(hideLoading, 3000); // auto-hide after 3 seconds

// Utility: Levenshtein distance (edit distance)
function levenshtein(a, b) {
  const matrix = Array.from({ length: a.length + 1 }, () =>
    Array(b.length + 1).fill(0)
  );

  for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,      // deletion
        matrix[i][j - 1] + 1,      // insertion
        matrix[i - 1][j - 1] + cost // substitution
      );
    }
  }
  return matrix[a.length][b.length];
}

// Find closest symptom
function correctSymptom(inputSymptom, allSymptoms) {
  let bestMatch = inputSymptom;
  let minDistance = Infinity;

  allSymptoms.forEach(symptom => {
    const distance = levenshtein(inputSymptom, symptom);
    if (distance < minDistance && distance <= 2) { // allow small typos
      minDistance = distance;
      bestMatch = symptom;
    }
  });

  return bestMatch;
}

// English → Arabic translations
const symptomTranslations = {
  fever: "حمى",
  cough: "سعال",
  headache: "صداع",
  body_pain: "آلام الجسم",
  sneezing: "عطس",
  runny_nose: "سيلان الأنف",
  chills: "قشعريرة",
  sweating: "تعرق",
  loss_of_taste: "فقدان حاسة التذوق",
  shortness_of_breath: "ضيق التنفس",
  frequent_urination: "كثرة التبول",
  excessive_thirst: "عطش شديد",
  fatigue: "إرهاق",
  blurred_vision: "تشوش الرؤية",
  chest_pain: "ألم الصدر",
  wheezing: "صفير التنفس",
  dizziness: "دوخة",
  nausea: "غثيان",
  sensitivity_to_light: "حساسية للضوء",
  sensitivity_to_sound: "حساسية للصوت",
  pale_skin: "شحوب الجلد",
  night_sweats: "تعرق ليلي",
  weight_loss: "فقدان الوزن",
  unconsciousness: "فقدان الوعي"
};

// Show all symptoms with translations
document.getElementById("showSymptomsBtn").addEventListener("click", () => {
  const symptomsList = document.getElementById("symptomsList");
  symptomsList.style.display = symptomsList.style.display === "none" ? "block" : "none";

  if (symptomsList.style.display === "block") {
    let html = "<h3>Available Symptoms</h3><ul>";

    Object.entries(symptomTranslations).forEach(([eng, ar]) => {
      html += `<li><b>${eng}</b> — ${ar}</li>`;
    });
    html += "</ul>";
    symptomsList.innerHTML = html;
  }
});