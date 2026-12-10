// Clinical symptom & synonym helper for smart medicine suggestions at POS

export const QUICK_SYMPTOM_CHIPS = [
  { label: 'Sakit Kepala', query: 'kepala' },
  { label: 'Demam / Panas', query: 'demam' },
  { label: 'Batuk', query: 'batuk' },
  { label: 'Flu / Pilek', query: 'flu' },
  { label: 'Maag / Lambung', query: 'maag' },
  { label: 'Nyeri / Pegal', query: 'nyeri' },
  { label: 'Diare / Perut', query: 'diare' },
  { label: 'Alergi / Gatal', query: 'alergi' },
  { label: 'Vitamin / Imun', query: 'vitamin' },
];

const CLINICAL_SYNONYMS = {
  kepala: ['kepala', 'sakit kepala', 'pusing', 'migrain', 'nyeri', 'analgesik', 'analgetik', 'antipiretik', 'paracetamol', 'ibuprofen', 'asam mefenamat'],
  pusing: ['pusing', 'kepala', 'sakit kepala', 'migrain', 'vertigo', 'nyeri', 'analgesik'],
  migrain: ['migrain', 'kepala', 'pusing', 'nyeri', 'analgesik'],
  demam: ['demam', 'panas', 'antipiretik', 'paracetamol', 'ibuprofen'],
  panas: ['panas', 'demam', 'antipiretik', 'paracetamol', 'ibuprofen'],
  batuk: ['batuk', 'dahak', 'kering', 'ekspektoran', 'antitusif', 'mukolitik', 'tenggorokan', 'ambroxol', 'guaifenesin'],
  pilek: ['pilek', 'flu', 'hidung', 'tersumbat', 'bersin', 'dekongestan', 'antihistamin'],
  flu: ['flu', 'pilek', 'demam', 'hidung', 'bersin', 'dekongestan'],
  maag: ['maag', 'lambung', 'asam', 'antasida', 'ulu hati', 'mual', 'omeprazole', 'lansoprazole', 'ranitidine'],
  lambung: ['lambung', 'maag', 'asam', 'antasida', 'ulu hati', 'mual', 'gerd', 'omeprazole', 'ranitidine'],
  perut: ['perut', 'maag', 'lambung', 'mual', 'muntah', 'diare', 'kembung', 'mulas'],
  mual: ['mual', 'muntah', 'maag', 'lambung', 'domperidone', 'ondansetron', 'antasida'],
  diare: ['diare', 'mencret', 'bab', 'oralit', 'loperamide', 'attapulgite', 'zinc'],
  nyeri: ['nyeri', 'sakit', 'pegal', 'linu', 'radang', 'analgesik', 'ibuprofen', 'asam mefenamat', 'paracetamol', 'diklofenak'],
  gigi: ['gigi', 'sakit gigi', 'nyeri', 'asam mefenamat', 'ibuprofen', 'paracetamol'],
  alergi: ['alergi', 'gatal', 'ruam', 'urtikaria', 'bersin', 'antihistamin', 'cetirizine', 'loratadine', 'ctm'],
  gatal: ['gatal', 'alergi', 'kulit', 'jamur', 'antihistamin', 'hidrokortison', 'ketoconazole'],
  luka: ['luka', 'antiseptik', 'infeksi', 'salep', 'povidone'],
  tenggorokan: ['tenggorokan', 'radang', 'batuk', 'serak', 'hisap'],
  vitamin: ['vitamin', 'suplemen', 'imun', 'daya tahan', 'stamina', 'lemas'],
};

function expandTerms(rawQuery) {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];

  const terms = new Set([q]);
  const words = q.split(/\s+/).filter((w) => w.length >= 2);
  words.forEach((w) => terms.add(w));

  for (const [key, synonyms] of Object.entries(CLINICAL_SYNONYMS)) {
    if (q.includes(key) || key.includes(q) || words.some((w) => key.includes(w) || w.includes(key))) {
      synonyms.forEach((syn) => terms.add(syn));
    }
  }
  return Array.from(terms);
}

/**
 * Evaluates whether a medicine matches a search query (name, active ingredient, code, or symptom/complaint).
 * Returns { matched, score, reason } so POS can rank and explain clinical suggestions.
 */
export function evaluateMedicineMatch(med, rawQuery) {
  const q = (rawQuery || '').trim().toLowerCase();
  if (!q) return { matched: true, score: 0, reason: '' };

  const name = (med.name || '').toLowerCase();
  const generic = (med.generic_name || '').toLowerCase();
  const indication = (med.indication || '').toLowerCase();
  const category = (med.category_name || '').toLowerCase();
  const itemCode = (med.item_code || '').toLowerCase();
  const barcode = (med.barcode || '').toLowerCase();
  const dosage = (med.dosage_form || '').toLowerCase();
  const extra = `${med.warning_tags || ''} ${med.special_instructions || ''}`.toLowerCase();

  // Direct exact/substring matches score highest
  if (barcode === q || itemCode === q) {
    return { matched: true, score: 100, reason: 'Kode / Barcode cocok' };
  }
  if (indication.includes(q)) {
    return { matched: true, score: 95, reason: `Cocok keluhan "${rawQuery.trim()}"` };
  }
  if (name.includes(q) || generic.includes(q)) {
    return { matched: true, score: 90, reason: 'Nama / zat aktif cocok' };
  }
  if (category.includes(q) || extra.includes(q) || dosage.includes(q) || itemCode.includes(q)) {
    return { matched: true, score: 80, reason: category.includes(q) ? `Golongan: ${med.category_name}` : 'Keterangan obat cocok' };
  }

  // Clinical symptom & synonym expansion match
  const expanded = expandTerms(q);
  for (const term of expanded) {
    if (term === q) continue;
    if (indication.includes(term)) {
      return { matched: true, score: 70, reason: `Terkait "${term}"` };
    }
    if (generic.includes(term) || name.includes(term)) {
      return { matched: true, score: 65, reason: `Saran obat (${term})` };
    }
    if (category.includes(term) || extra.includes(term)) {
      return { matched: true, score: 55, reason: `Kategori terkait (${term})` };
    }
  }

  return { matched: false, score: 0, reason: '' };
}
