//! Gender, living/deceased and occupation-field balancing for candidate review queues.

use std::collections::BTreeMap;

use super::{Field, Gender, NotableCandidate, TARGET_COUNTRIES};

/// Maps an occupation label (English, Spanish or Portuguese) to a broad field bucket.
#[must_use]
pub fn field_for_occupation(occupation: &str) -> Field {
    let lower = occupation.to_ascii_lowercase();
    let has_any = |needles: &[&str]| needles.iter().any(|needle| lower.contains(needle));

    if has_any(&[
        "footballer",
        "soccer",
        "athlete",
        "basketball",
        "tennis",
        "boxer",
        "boxeador",
        "cyclist",
        "ciclista",
        "swimmer",
        "nadador",
        "racing driver",
        "racing cyclist",
        "baseball",
        "volleyball",
        "golfer",
        "coach",
        "runner",
        "futbolista",
        "baloncestista",
        "atleta",
        "beisbolista",
        "deportista",
        "sport shooter",
        "curler",
        "curling",
    ]) {
        return Field::Sports;
    }
    if has_any(&[
        "politician",
        "político",
        "política",
        "diputado",
        "diputada",
        "senator",
        "senador",
        "president",
        "presidente",
        "governor",
        "gobernador",
        "minister",
        "ministro",
        "lawyer",
        "abogado",
        "abogada",
        "judge",
        "juez",
        "jueza",
        "diplomat",
        "diplomático",
        "diplomática",
        "activist",
        "activista",
        "revolutionary",
        "military",
        "militar",
        "partisan",
        "guerrilla",
        "guerrillero",
    ]) {
        return Field::Politics;
    }
    if has_any(&[
        "scientist",
        "científico",
        "científica",
        "physicist",
        "físico",
        "física",
        "chemist",
        "químico",
        "química",
        "biologist",
        "biólogo",
        "bióloga",
        "mathematician",
        "matemático",
        "astronomer",
        "astrónomo",
        "physician",
        "médico",
        "médica",
        "doctor",
        "engineer",
        "ingeniero",
        "ingeniera",
        "inventor",
        "inventora",
        "economist",
        "economista",
        "philosopher",
        "filósofo",
        "historian",
        "historiador",
        "archaeologist",
        "arqueólogo",
        "psychologist",
        "sociologist",
        "naturalist",
        "botanist",
        "investigator",
        "researcher",
    ]) {
        return Field::Science;
    }
    if has_any(&[
        "writer",
        "escritor",
        "escritora",
        "poet",
        "poeta",
        "novelist",
        "novelista",
        "painter",
        "pintor",
        "pintora",
        "sculptor",
        "escultor",
        "artist",
        "artista",
        "actor",
        "actress",
        "actriz",
        "musician",
        "músico",
        "cantante",
        "singer",
        "composer",
        "compositor",
        "filmmaker",
        "film director",
        "director de cine",
        "periodista",
        "journalist",
        "presenter",
        "presentador",
        "presentadora",
        "architect",
        "arquitecto",
        "arquitecta",
        "photographer",
        "fotógrafo",
        "dancer",
        "bailarín",
        "bailarina",
        "playwright",
        "dramaturgo",
        "cartoonist",
        "historietista",
        "designer",
        "diseñador",
        "cantor",
        "cantora",
    ]) {
        return Field::Arts;
    }
    Field::Other
}

/// Parses a Wikidata `P21` value (entity URI/QID or label) into a coarse gender bucket.
#[must_use]
pub fn parse_gender(raw: &str) -> Gender {
    let lower = raw.trim().to_ascii_lowercase();
    let token = lower.rsplit('/').next().unwrap_or(lower.as_str());
    match token {
        "q6581072" | "female" | "woman" | "mujer" | "mulher" => Gender::Female,
        "q6581097" | "male" | "man" | "hombre" | "homem" => Gender::Male,
        _ => Gender::Other,
    }
}

fn qid_key(qid: &str) -> (u64, &str) {
    let numeric = qid
        .strip_prefix('Q')
        .and_then(|n| n.parse::<u64>().ok())
        .unwrap_or(u64::MAX);
    (numeric, qid)
}

fn is_living(candidate: &NotableCandidate) -> bool {
    candidate.death_year.is_none()
}

fn select_for_country(group: &[NotableCandidate], per_country: usize) -> Vec<NotableCandidate> {
    let target = per_country.min(group.len());
    if target == 0 {
        return Vec::new();
    }
    let mut sorted: Vec<&NotableCandidate> = group.iter().collect();
    sorted.sort_by(|a, b| qid_key(&a.qid).cmp(&qid_key(&b.qid)));

    // Quotas: ceil(n/2) female and ceil(n/2) living, so 2 picks = 1 female + 1 living
    // (one living female + one deceased male/other, or deceased female + living male/other).
    let target_female = target.div_ceil(2);
    let target_living = target.div_ceil(2);

    let mut selected: Vec<NotableCandidate> = Vec::with_capacity(target);
    let mut used = vec![false; sorted.len()];
    let mut fields_used: Vec<Field> = Vec::new();

    while selected.len() < target {
        let female_count = selected
            .iter()
            .filter(|c| c.gender == Gender::Female)
            .count();
        let living_count = selected.iter().filter(|c| is_living(c)).count();

        let mut best: Option<((usize, usize, usize), usize)> = None;
        for (index, candidate) in sorted.iter().enumerate() {
            if used[index] {
                continue;
            }
            let next_female = female_count + usize::from(candidate.gender == Gender::Female);
            let next_living = living_count + usize::from(is_living(candidate));
            let imbalance =
                next_female.abs_diff(target_female) + next_living.abs_diff(target_living);
            let repeated_field = usize::from(
                candidate.field == Field::Other || fields_used.contains(&candidate.field),
            );
            let score = (imbalance, repeated_field, index);
            if best.is_none_or(|(best_score, _)| score < best_score) {
                best = Some((score, index));
            }
        }
        let Some((_, index)) = best else {
            break;
        };
        used[index] = true;
        let picked = sorted[index].clone();
        if !fields_used.contains(&picked.field) {
            fields_used.push(picked.field);
        }
        selected.push(picked);
    }
    selected
}

/// Selects up to `per_country` candidates for each country present, balancing gender,
/// living/deceased status and field. Deterministic for a given input set.
#[must_use]
pub fn select_balanced(
    candidates: &[NotableCandidate],
    per_country: usize,
) -> Vec<NotableCandidate> {
    let mut by_country: BTreeMap<&str, Vec<NotableCandidate>> = BTreeMap::new();
    for candidate in candidates {
        by_country
            .entry(candidate.iso2.as_str())
            .or_default()
            .push(candidate.clone());
    }

    let mut out = Vec::new();
    // Emit target countries first in launch order, then any extra countries alphabetically.
    for (iso2, _) in TARGET_COUNTRIES {
        if let Some(group) = by_country.remove(iso2) {
            out.extend(select_for_country(&group, per_country));
        }
    }
    for group in by_country.values() {
        out.extend(select_for_country(group, per_country));
    }
    out
}
