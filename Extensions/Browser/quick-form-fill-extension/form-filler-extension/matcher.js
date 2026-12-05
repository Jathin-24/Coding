// matcher.js
// Lightweight fuzzy string matching so "Email Address*" matches
// a saved field called "email" without needing an external library.

function normalize(str) {
  return (str || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Classic Levenshtein distance
function levenshtein(a, b) {
  const m = a.length, n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

// Returns a similarity score 0-1 (1 = perfect match)
function similarity(a, b) {
  a = normalize(a);
  b = normalize(b);
  if (!a || !b) return 0;
  if (a === b) return 1;
  if (a.includes(b) || b.includes(a)) return 0.85;
  const dist = levenshtein(a, b);
  const maxLen = Math.max(a.length, b.length);
  return 1 - dist / maxLen;
}

// Common synonym groups so "phone", "mobile", "contact number" etc. all match
const SYNONYMS = {
  email: ["email", "e mail", "email address", "mail id", "mail address", "email id", "e mail id", "e mail address", "your email"],
  firstname: ["first name", "given name", "fname", "forename"],
  lastname: ["last name", "surname", "family name", "lname"],
  fullname: ["full name", "name", "your name", "candidate name", "applicant name"],
  phone: ["phone", "mobile", "contact number", "phone number", "mobile number", "cell", "whatsapp number", "contact no", "mobile no", "ph no", "telephone"],
  address: ["address", "street address", "addr", "residential address", "current address"],
  city: ["city", "town", "district"],
  state: ["state", "province", "region"],
  zip: ["zip", "zipcode", "postal code", "pincode", "pin code", "postcode"],
  country: ["country", "nation"],
  dob: ["dob", "date of birth", "birth date", "birthday", "d.o.b"],
  gender: ["gender", "sex"],
  college: ["college", "university", "institution", "school name", "college name", "institute"],
  rollno: ["roll no", "roll number", "student id", "registration number", "reg no", "enrollment number", "enrollment no", "reg. no"],
  branch: ["branch", "department", "stream", "specialization", "major"],
  year: ["year", "year of study", "academic year", "current year"],
  degree: ["degree", "qualification", "course"],
  linkedin: ["linkedin", "linkedin profile", "linkedin url"],
  github: ["github", "github profile", "github url"],
  resume: ["resume", "cv", "resume link"],
  gpa: ["gpa", "cgpa", "percentage", "marks", "aggregate"],
  company: ["company", "organization", "employer", "current company"],
  designation: ["designation", "role", "job title", "position"]
};

// Given a form field's descriptors, find the best-matching EXISTING profile
// field (used for "loose" matching so we don't create duplicate fields for
// things already saved under a differently-worded label, e.g. "mail id").
function findBestProfileFieldMatch(formFieldDescriptors, profileFields, threshold = 0.45) {
  let best = null;
  let bestScore = 0;
  for (const pf of profileFields) {
    const score = scoreMatch(pf, formFieldDescriptors);
    if (score > bestScore) {
      bestScore = score;
      best = pf;
    }
  }
  if (best && bestScore >= threshold) return { field: best, score: bestScore };
  return null;
}

function slugify(text, existingKeys = []) {
  let base = normalize(text).replace(/\s+/g, "_").slice(0, 24) || "field";
  let key = base;
  let i = 2;
  while (existingKeys.includes(key)) {
    key = `${base}_${i}`;
    i++;
  }
  return key;
}

function bestSynonymBoost(fieldKey, label) {
  const group = SYNONYMS[normalize(fieldKey).replace(/\s/g, "")];
  if (!group) return 0;
  let best = 0;
  for (const syn of group) {
    best = Math.max(best, similarity(syn, label));
  }
  return best;
}

// Given a profile field {key, label} and a form field's descriptors,
// return a confidence score 0-1
function scoreMatch(profileField, formFieldDescriptors) {
  let best = 0;
  for (const desc of formFieldDescriptors) {
    if (!desc) continue;
    best = Math.max(
      best,
      similarity(profileField.label, desc),
      similarity(profileField.key, desc),
      bestSynonymBoost(profileField.key, desc)
    );
  }
  return best;
}

if (typeof module !== "undefined") {
  module.exports = { similarity, scoreMatch, normalize, findBestProfileFieldMatch, slugify };
}
