const SDG_KEYWORDS = [
  { num: 1, title: 'No Poverty', keys: ['poverty', 'poor', 'homeless', 'shelter', 'destitute', 'financial', 'bpl', 'slum', 'income', 'ration', 'welfare'] },
  { num: 2, title: 'Zero Hunger', keys: ['hunger', 'food', 'meal', 'nutrition', 'starve', 'farmer', 'crop', 'agriculture', 'grain', 'kitchen', 'hungry'] },
  { num: 3, title: 'Good Health & Well-Being', keys: ['health', 'hospital', 'doctor', 'medicine', 'clinic', 'medical', 'disease', 'maternal', 'blood', 'mental', 'vaccine', 'ambulance'] },
  { num: 4, title: 'Quality Education', keys: ['education', 'school', 'student', 'teacher', 'college', 'book', 'literacy', 'tuition', 'laptop', 'scholarship', 'study', 'library'] },
  { num: 5, title: 'Gender Equality', keys: ['women', 'girl', 'gender', 'female', 'self-help', 'shg', 'maternity', 'menstrual', 'widow', 'empower'] },
  { num: 6, title: 'Clean Water & Sanitation', keys: ['water', 'drinking', 'borewell', 'filter', 'sanitation', 'toilet', 'drainage', 'sewage', 'hygiene', 'tap', 'contaminated'] },
  { num: 7, title: 'Affordable & Clean Energy', keys: ['energy', 'solar', 'electricity', 'power', 'light', 'biogas', 'stove', 'grid', 'battery', 'renewable'] },
  { num: 8, title: 'Decent Work & Economic Growth', keys: ['job', 'employment', 'work', 'skill', 'training', 'wage', 'tailoring', 'vocational', 'livelihood', 'business', 'youth'] },
  { num: 9, title: 'Industry, Innovation & Infrastructure', keys: ['road', 'bridge', 'internet', 'wifi', 'infrastructure', 'innovation', 'tech', 'transport', 'digital', 'assistive'] },
  { num: 10, title: 'Reduced Inequalities', keys: ['disability', 'disabled', 'wheelchair', 'migrant', 'elderly', 'senior', 'orphan', 'minority', 'inclusion', 'accessibility'] },
  { num: 11, title: 'Sustainable Cities & Communities', keys: ['housing', 'waste', 'garbage', 'traffic', 'park', 'urban', 'community', 'slum', 'municipal', 'civic'] },
  { num: 12, title: 'Responsible Consumption & Production', keys: ['recycle', 'plastic', 'compost', 'e-waste', 'reuse', 'zero waste', 'packaging', 'sustainability'] },
  { num: 13, title: 'Climate Action', keys: ['climate', 'flood', 'drought', 'heatwave', 'disaster', 'cyclone', 'storm', 'carbon', 'warming', 'relief'] },
  { num: 14, title: 'Life Below Water', keys: ['ocean', 'sea', 'marine', 'fish', 'lake', 'pond', 'coastal', 'beach', 'mangrove', 'river'] },
  { num: 15, title: 'Life on Land', keys: ['forest', 'tree', 'sapling', 'plantation', 'wildlife', 'soil', 'land', 'animal', 'stray', 'greenery'] },
  { num: 16, title: 'Peace, Justice & Strong Institutions', keys: ['legal', 'justice', 'police', 'rights', 'law', 'crime', 'corruption', 'document', 'aadhaar', 'mediation', 'safety'] }
];

function classifyProblemSdg(text) {
  const lower = String(text || '').toLowerCase();
  if (!lower.trim()) return [];
  return SDG_KEYWORDS
    .map(g => {
      let score = 0;
      g.keys.forEach(k => {
        if (lower.includes(k)) score += k.includes(' ') ? 2 : 1;
      });
      return { num: g.num, title: g.title, score };
    })
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score);
}

module.exports = { classifyProblemSdg, SDG_KEYWORDS };
