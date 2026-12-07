"""Check example keys and reconstruct every wide sample from later relations."""
from __future__ import annotations

import itertools
import json
from pathlib import Path

BASE = Path(__file__).resolve().parents[1]
families = json.loads((BASE / 'model/source_families.json').read_text())['families']
results: list[dict] = []


def records(relation: dict) -> list[dict]:
    """Turn the supplied rectangular sample into named records."""
    return [dict(zip(relation['columns'], row)) for row in relation['rows']]


def join(left: list[dict], right: list[dict]) -> list[dict]:
    """Natural join on shared named attributes, retaining all facts."""
    return [{**a, **b} for a in left for b in right
            if all(a[k] == b[k] for k in a.keys() & b.keys())]


for family in families:
    for stage in ['1NF', '2NF', '3NF']:
        for relation in family['stages'][stage]['relations']:
            assert all(len(row) == len(relation['columns']) for row in relation['rows'])
            assert set(relation['key']) <= set(relation['columns'])
            keys = [tuple(row[k] for k in relation['key']) for row in records(relation)]
            assert len(keys) == len(set(keys)), (family['id'], stage, relation['name'])
    if family['id'] == 'F09':
        normalized = {r['name']: records(r) for r in family['stages']['3NF']['relations']}
        authentication = {r['form_ref']: r['auth_subject'] for r in normalized['InquiryAuthentication']}
        accounts = {r['auth_subject']: r['person_ref'] for r in normalized['Account']}
        restored = []
        for inquiry in normalized['Inquiry']:
            auth = authentication.get(inquiry['form_ref'])
            if auth is not None:
                assert accounts[auth] == inquiry['person_ref'], 'Authenticated account/person mismatch'
            restored.append({**inquiry, 'auth_subject': auth})
        for target in [family['unf'], *family['stages']['1NF']['relations']]:
            selected = restored
            if target.get('name') == 'AuthenticatedInquiryWide':
                selected = [r for r in restored if r['auth_subject'] is not None]
            if target.get('name') == 'GuestInquiry':
                selected = [r for r in restored if r['auth_subject'] is None]
            expected = {tuple(row) for row in target['rows']}
            actual = {tuple(r[c] for c in target['columns']) for r in selected}
            results.append({'family': family['id'], 'wide_relation': target.get('name', 'Original including guest'),
                            'reconstructed_from': ['Inquiry LEFT JOIN InquiryAuthentication', 'Account identity consistency'],
                            'same_sample_rows': actual == expected})
        continue
    for target in family['stages']['1NF']['relations']:
        wanted = set(target['columns'])
        expected = {tuple(r[c] for c in target['columns']) for r in records(target)}
        candidates = []
        role = {'F05': 'giver', 'F06': 'worker', 'F08': 'author'}.get(family['id'])
        for relation in family['stages']['3NF']['relations']:
            relation = dict(relation)
            if relation['name'] == 'Person' and role:
                relation['columns'] = [v.replace('person_', role + '_') for v in relation['columns']]
            if set(relation['columns']) <= wanted:
                candidates.append(relation)
        found: list[str] | None = None
        # Retain every relevant link table, even if these tiny samples could
        # coincidentally reconstruct without it (for example ExportItem).
        for count in [len(candidates)]:
            for chosen in itertools.combinations(candidates, count):
                if set().union(*(set(r['columns']) for r in chosen)) != wanted:
                    continue
                # Every added table must join an existing attribute. A coincidental
                # Cartesian product from one-row samples is not a lossless join.
                combined = records(chosen[0])
                remaining = list(chosen[1:])
                while remaining and combined:
                    next_relation = next((r for r in remaining if set(r['columns']) & combined[0].keys()), None)
                    if next_relation is None:
                        combined = []
                        break
                    remaining.remove(next_relation)
                    combined = join(combined, records(next_relation))
                actual = {tuple(r[c] for c in target['columns']) for r in combined}
                if actual == expected:
                    found = [r['name'] for r in chosen]
                    break
            if found:
                break
        results.append({'family': family['id'], 'wide_relation': target['name'],
                        'reconstructed_from': found, 'same_sample_rows': found is not None})

report = {'scope': 'Synthetic sample keys and stage reconstruction, with an explicit optional left join for guest authentication; not a universal dependency proof.',
          'family_count': len(families), 'checks': results}
(BASE / 'review/sample-reconstruction.json').write_text(json.dumps(report, indent=2) + '\n')
print(json.dumps(report, indent=2))
assert all(row['same_sample_rows'] for row in results), 'Review unreconstructed examples; do not claim a pass.'
