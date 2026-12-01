"""Create worked, synthetic normalization examples and complete relation lineage."""
from pathlib import Path
import json

OUT=Path(__file__).resolve().parent
schema=json.loads((OUT/'schema.json').read_text())
families=[]

def rel(name, columns, rows, key, dependencies):
    return {'name':name,'columns':columns.split('|'),'rows':rows,'key':key.split('|'),'dependencies':dependencies}

def family(fid,title,unf,one,two,three,explanations,anomalies,physical):
    families.append({'id':fid,'title':title,'source':'Synthetic teaching records derived from the assignment field contract and recorded team decisions; not client data or an existing client export. Source references are assumed already assigned by capture forms, not generated SQL surrogates.',
       'unf':unf,'stages':{stage:{'relations':rels,'explanation':explanations[i]} for i,(stage,rels) in enumerate(zip(['1NF','2NF','3NF'],[one,two,three]))},'anomalies':anomalies,'physical_tables':physical})

family('F01','Inquiry interests and contact facts',
 {'columns':['form_ref','person_ref','person_name','org_ref','org_name','pillars','support_types'],'rows':[['Q01','P01','Example Contact','O01','Example College','EDU:Education; JOB:Job creation','MENTOR:Mentoring; FUND:Funding']]},
 [rel('InquiryPillarWide','form_ref|pillar_code|pillar_label|person_ref|person_name|org_ref|org_name',[['Q01','EDU','Education','P01','Example Contact','O01','Example College'],['Q01','JOB','Job creation','P01','Example Contact','O01','Example College']],'form_ref|pillar_code',['form_ref -> person_ref, org_ref','person_ref -> current person_name','org_ref -> current org_name','pillar_code -> pillar_label']),rel('InquirySupportWide','form_ref|support_code|support_label',[['Q01','MENTOR','Mentoring'],['Q01','FUND','Funding']],'form_ref|support_code',['support_code -> support_label'])],
 [rel('Inquiry2NF','form_ref|person_ref|person_name|org_ref|org_name',[['Q01','P01','Example Contact','O01','Example College']],'form_ref',['form_ref -> person_ref, org_ref','person_ref -> current person_name','org_ref -> current org_name']),rel('InquiryPillar','form_ref|pillar_code',[['Q01','EDU'],['Q01','JOB']],'form_ref|pillar_code',[]),rel('Pillar','pillar_code|pillar_label',[['EDU','Education'],['JOB','Job creation']],'pillar_code',['pillar_code -> pillar_label']),rel('InquirySupport','form_ref|support_code',[['Q01','MENTOR'],['Q01','FUND']],'form_ref|support_code',[]),rel('SupportType','support_code|support_label',[['MENTOR','Mentoring'],['FUND','Funding']],'support_code',['support_code -> support_label'])],
 [rel('Inquiry','form_ref|person_ref|org_ref',[['Q01','P01','O01']],'form_ref',['form_ref -> person_ref, org_ref']),rel('Person','person_ref|person_name',[['P01','Example Contact']],'person_ref',['person_ref -> current person_name']),rel('Organization','org_ref|org_name',[['O01','Example College']],'org_ref',['org_ref -> current org_name']),rel('InquiryPillar','form_ref|pillar_code',[['Q01','EDU'],['Q01','JOB']],'form_ref|pillar_code',[]),rel('InquirySupport','form_ref|support_code',[['Q01','MENTOR'],['Q01','FUND']],'form_ref|support_code',[]),rel('Pillar','pillar_code|pillar_label',[['EDU','Education'],['JOB','Job creation']],'pillar_code',['pillar_code -> pillar_label']),rel('SupportType','support_code|support_label',[['MENTOR','Mentoring'],['FUND','Funding']],'support_code',['support_code -> support_label'])],
 ['Split independent lists into separate atomic relations; never invent pillar/support pairs. Both selections survive without a 2x2 cross product.','Separate facts depending only on form_ref or pillar/support_code from composite selection keys. Inquiry2NF still carries current person/organization descriptions.','Move current person and organization facts out of Inquiry. Historical submitted_name/submitted_organization are different facts and remain on inquiry_revision in the full model.'],
 ['Renaming a pillar requires many updates in the wide rows.','Deleting a sole interest row could accidentally delete the inquiry/contact facts.','Do not replace historical submitted text with current contact values.'],[t['name'] for t in schema['tables'] if t['group'] in ('Identity','CRM')])

family('F02','Business reports and document lists',
 {'columns':['business_ref','business_name','month','currency','sales','documents'],'rows':[['B01','Example Farm','2026-01-01','SBD:Solomon Islands dollar',1000,'D01; D02'],['B01','Example Farm','2026-02-01','SBD:Solomon Islands dollar',1200,'D02']]},
 [rel('ReportDocumentWide','business_ref|month|document_ref|business_name|currency_code|currency_label|sales',[['B01','2026-01-01','D01','Example Farm','SBD','Solomon Islands dollar',1000],['B01','2026-01-01','D02','Example Farm','SBD','Solomon Islands dollar',1000],['B01','2026-02-01','D02','Example Farm','SBD','Solomon Islands dollar',1200]],'business_ref|month|document_ref',['business_ref -> business_name','business_ref, month -> currency_code, sales','currency_code -> currency_label'])],
 [rel('Business','business_ref|business_name',[['B01','Example Farm']],'business_ref',['business_ref -> business_name']),rel('Report2NF','business_ref|month|currency_code|currency_label|sales',[['B01','2026-01-01','SBD','Solomon Islands dollar',1000],['B01','2026-02-01','SBD','Solomon Islands dollar',1200]],'business_ref|month',['business_ref, month -> currency_code, sales','currency_code -> currency_label']),rel('ReportDocument','business_ref|month|document_ref',[['B01','2026-01-01','D01'],['B01','2026-01-01','D02'],['B01','2026-02-01','D02']],'business_ref|month|document_ref',[])],
 [rel('Business','business_ref|business_name',[['B01','Example Farm']],'business_ref',['business_ref -> business_name']),rel('BusinessReport','business_ref|month|currency_code|sales',[['B01','2026-01-01','SBD',1000],['B01','2026-02-01','SBD',1200]],'business_ref|month',['business_ref, month -> currency_code, sales']),rel('Currency','currency_code|currency_label',[['SBD','Solomon Islands dollar']],'currency_code',['currency_code -> currency_label']),rel('ReportDocument','business_ref|month|document_ref',[['B01','2026-01-01','D01'],['B01','2026-01-01','D02'],['B01','2026-02-01','D02']],'business_ref|month|document_ref',[])],
 ['Unnest document references; the wide relation repeats monthly amounts, exposing the risk rather than recommending this as the final design.','Move business-only and business-month facts out of the three-part key. Keep document links separate.','Currency label depends on currency_code, not the report key; move it to Currency. Full model then versions report facts/evidence and pins issued annual inputs.'],
 ['Summing wide sales gives 3200, but correct monthly sales total is 2200.','Business name is not unique; B01 is the identity.','Headcounts are month-end snapshots, never annual sums.'],[t['name'] for t in schema['tables'] if t['group']=='Reporting'])

family('F03','Business-project participation periods',
 {'columns':['business_ref','business_name','project_list'],'rows':[['B01','Example Farm','PR01:Garden [2026-01-01,2026-03-01); PR02:Training [2026-02-01,open)']]},
 [rel('ParticipationWide','business_ref|project_ref|start_on|business_name|project_name|end_on',[['B01','PR01','2026-01-01','Example Farm','Garden','2026-03-01'],['B01','PR02','2026-02-01','Example Farm','Training',None]],'business_ref|project_ref|start_on',['business_ref -> business_name','project_ref -> project_name','business_ref, project_ref, start_on -> end_on'])],
 [rel('Business','business_ref|business_name',[['B01','Example Farm']],'business_ref',['business_ref -> business_name']),rel('Project','project_ref|project_name',[['PR01','Garden'],['PR02','Training']],'project_ref',['project_ref -> project_name']),rel('ParticipationPeriod','business_ref|project_ref|start_on|end_on',[['B01','PR01','2026-01-01','2026-03-01'],['B01','PR02','2026-02-01',None]],'business_ref|project_ref|start_on',['business_ref, project_ref, start_on -> end_on'])],
 [rel('Business','business_ref|business_name',[['B01','Example Farm']],'business_ref',['business_ref -> business_name']),rel('Project','project_ref|project_name',[['PR01','Garden'],['PR02','Training']],'project_ref',['project_ref -> project_name']),rel('ParticipationPeriod','business_ref|project_ref|start_on|end_on',[['B01','PR01','2026-01-01','2026-03-01'],['B01','PR02','2026-02-01',None]],'business_ref|project_ref|start_on',['business_ref, project_ref, start_on -> end_on'])],
 ['One row per participation period; project lists are no longer stored in a cell.','Business/project names depend on only a subset of the composite episode key; remove those partial dependencies.','No additional transitive dependency is asserted. Keep 2NF design unchanged rather than inventing an unnecessary split. Full model separates enduring association from its episodes for lifecycle clarity.'],
 ['Changing project title in only one episode produces contradictory names.','A single business/project pair cannot identify repeated episodes.','Multiple project links must not multiply business financial reports.'],['project','business','project_pillar','business_pillar','business_project','participation_period'])

family('F04','Field photos and person consent',
 {'columns':['entry_ref','date','photo_subjects'],'rows':[['E01','2026-01-15','M01:[C01/P01, C02/P02]; M02:[C01/P01]']]},
 [rel('PhotoConsentWide','entry_ref|media_ref|consent_ref|occurred_on|object_key|person_ref|scope',[['E01','M01','C01','2026-01-15','photo-a.jpg','P01','public story'],['E01','M01','C02','2026-01-15','photo-a.jpg','P02','public story'],['E01','M02','C01','2026-01-15','photo-b.jpg','P01','public story']],'entry_ref|media_ref|consent_ref',['entry_ref -> occurred_on','media_ref -> object_key','consent_ref -> person_ref, scope'])],
 [rel('FieldEntry','entry_ref|occurred_on',[['E01','2026-01-15']],'entry_ref',['entry_ref -> occurred_on']),rel('Media','media_ref|object_key',[['M01','photo-a.jpg'],['M02','photo-b.jpg']],'media_ref',['media_ref -> object_key']),rel('Consent','consent_ref|person_ref|scope',[['C01','P01','public story'],['C02','P02','public story']],'consent_ref',['consent_ref -> person_ref, scope']),rel('FieldMedia','entry_ref|media_ref',[['E01','M01'],['E01','M02']],'entry_ref|media_ref',[]),rel('MediaConsent','media_ref|consent_ref',[['M01','C01'],['M01','C02'],['M02','C01']],'media_ref|consent_ref',[])],
 [rel('FieldEntry','entry_ref|occurred_on',[['E01','2026-01-15']],'entry_ref',['entry_ref -> occurred_on']),rel('Media','media_ref|object_key',[['M01','photo-a.jpg'],['M02','photo-b.jpg']],'media_ref',['media_ref -> object_key']),rel('Consent','consent_ref|person_ref|scope',[['C01','P01','public story'],['C02','P02','public story']],'consent_ref',['consent_ref -> person_ref, scope']),rel('FieldMedia','entry_ref|media_ref',[['E01','M01'],['E01','M02']],'entry_ref|media_ref',[]),rel('MediaConsent','media_ref|consent_ref',[['M01','C01'],['M01','C02'],['M02','C01']],'media_ref|consent_ref',[])],
 ['Expand each actual media/consent association; a photo may show several people.','Extract entry, media and consent facts by their determinants; retain true association rows.','Already 3NF under listed dependencies. Subject identity references Person; names are not copied into every photo. Full model adds revision-specific story consent, including stories with no photos.'],
 ['One checkbox for a photo cannot establish consent for every person.','Deleting one photograph must not erase a consent record shared by another asset.'],[t['name'] for t in schema['tables'] if t['group']=='Field'])

family('F05','Gift allocations and giver identity',
 {'columns':['gift_ref','giver_ref','giver_name','currency','amount','allocations'],'rows':[['G01','P01','Example Contact','USD',100,'1:PR01=60; 2:PR02=40']]},
 [rel('GiftAllocationWide','gift_ref|allocation_no|giver_ref|giver_name|currency_code|gift_amount|project_ref|allocation_amount',[['G01',1,'P01','Example Contact','USD',100,'PR01',60],['G01',2,'P01','Example Contact','USD',100,'PR02',40]],'gift_ref|allocation_no',['gift_ref -> giver_ref, currency_code, gift_amount','giver_ref -> current giver_name','gift_ref, allocation_no -> project_ref, allocation_amount'])],
 [rel('Gift2NF','gift_ref|giver_ref|giver_name|currency_code|gift_amount',[['G01','P01','Example Contact','USD',100]],'gift_ref',['gift_ref -> giver_ref, currency_code, gift_amount','giver_ref -> current giver_name']),rel('GiftAllocation','gift_ref|allocation_no|project_ref|allocation_amount',[['G01',1,'PR01',60],['G01',2,'PR02',40]],'gift_ref|allocation_no',['gift_ref, allocation_no -> project_ref, allocation_amount'])],
 [rel('Gift','gift_ref|giver_ref|currency_code|gift_amount',[['G01','P01','USD',100]],'gift_ref',['gift_ref -> giver_ref, currency_code, gift_amount']),rel('Person','person_ref|person_name',[['P01','Example Contact']],'person_ref',['person_ref -> current person_name']),rel('GiftAllocation','gift_ref|allocation_no|project_ref|allocation_amount',[['G01',1,'PR01',60],['G01',2,'PR02',40]],'gift_ref|allocation_no',['gift_ref, allocation_no -> project_ref, allocation_amount'])],
 ['Unnest allocation rows but retain original receipt identity.','Gift amount and giver facts depend on gift_ref only; remove them from allocation rows.','Current giver name depends on giver_ref. Original gift remains one receipt of 100, not two receipts of 100. Final model distinguishes person/organization legal giver and representative.'],
 ['Summing repeated gift amount in the 1NF illustration produces 200 instead of 100.','Unallocated gifts need zero allocation rows, not a fake project.'],['donation','donation_revision','donation_review','donation_allocation','donation_event'])

family('F06','Work sessions and split minutes',
 {'columns':['work_ref','worker_ref','worker_name','date','class','minutes','allocations'],'rows':[['W01','P02','Example Worker','2026-01-15','volunteer',60,'1:PR01=40; 2:PR02=20']]},
 [rel('WorkAllocationWide','work_ref|allocation_no|worker_ref|worker_name|work_date|actual_minutes|project_ref|minutes',[['W01',1,'P02','Example Worker','2026-01-15',60,'PR01',40],['W01',2,'P02','Example Worker','2026-01-15',60,'PR02',20]],'work_ref|allocation_no',['work_ref -> worker_ref, work_date, actual_minutes','worker_ref -> current worker_name','work_ref, allocation_no -> project_ref, minutes'])],
 [rel('Work2NF','work_ref|worker_ref|worker_name|work_date|actual_minutes',[['W01','P02','Example Worker','2026-01-15',60]],'work_ref',['work_ref -> worker_ref, work_date, actual_minutes','worker_ref -> current worker_name']),rel('WorkAllocation','work_ref|allocation_no|project_ref|minutes',[['W01',1,'PR01',40],['W01',2,'PR02',20]],'work_ref|allocation_no',['work_ref, allocation_no -> project_ref, minutes'])],
 [rel('Work','work_ref|worker_ref|work_date|actual_minutes',[['W01','P02','2026-01-15',60]],'work_ref',['work_ref -> worker_ref, work_date, actual_minutes']),rel('Person','person_ref|person_name',[['P02','Example Worker']],'person_ref',['person_ref -> current person_name']),rel('WorkAllocation','work_ref|allocation_no|project_ref|minutes',[['W01',1,'PR01',40],['W01',2,'PR02',20]],'work_ref|allocation_no',['work_ref, allocation_no -> project_ref, minutes'])],
 ['One atomic allocation per row; 60 actual minutes is repeated only to expose the source anomaly.','Session facts depend on only work_ref; allocation minutes depend on the entire composite key.','Move current worker name to Person. Actual minutes is independently measured; allocation sum must reconcile to it at approval.'],
 ['Joining two allocations must not turn one hour into two.','Worked-by, recorded-by and reviewed-by are different relationships.'],['work_log','work_revision','work_review','work_allocation'])

family('F07','Payroll handoff without rebuilding payroll',
 {'columns':['batch_ref','provider_ref','provider_name','period','employee_items'],'rows':[['X01','PAY01','Example Provider','2026-01','EMP01/W02/EXT01; EMP02/W03/EXT02']]},
 [rel('ExportWide','batch_ref|work_ref|provider_ref|provider_name|employee_ref|external_employee_ref',[['X01','W02','PAY01','Example Provider','EMP01','EXT01'],['X01','W03','PAY01','Example Provider','EMP02','EXT02']],'batch_ref|work_ref',['batch_ref -> provider_ref','provider_ref -> provider_name','provider_ref, employee_ref -> external_employee_ref','work_ref -> employee_ref'])],
 [rel('Batch2NF','batch_ref|provider_ref|provider_name',[['X01','PAY01','Example Provider']],'batch_ref',['batch_ref -> provider_ref','provider_ref -> provider_name']),rel('WorkEmployee','work_ref|employee_ref',[['W02','EMP01'],['W03','EMP02']],'work_ref',['work_ref -> employee_ref']),rel('EmployeeMapping','provider_ref|employee_ref|external_employee_ref',[['PAY01','EMP01','EXT01'],['PAY01','EMP02','EXT02']],'provider_ref|employee_ref',['provider_ref, employee_ref -> external_employee_ref']),rel('ExportItem','batch_ref|work_ref',[['X01','W02'],['X01','W03']],'batch_ref|work_ref',[])],
 [rel('Batch','batch_ref|provider_ref',[['X01','PAY01']],'batch_ref',['batch_ref -> provider_ref']),rel('Provider','provider_ref|provider_name',[['PAY01','Example Provider']],'provider_ref',['provider_ref -> provider_name']),rel('WorkEmployee','work_ref|employee_ref',[['W02','EMP01'],['W03','EMP02']],'work_ref',['work_ref -> employee_ref']),rel('EmployeeMapping','provider_ref|employee_ref|external_employee_ref',[['PAY01','EMP01','EXT01'],['PAY01','EMP02','EXT02']],'provider_ref|employee_ref',['provider_ref, employee_ref -> external_employee_ref']),rel('ExportItem','batch_ref|work_ref',[['X01','W02'],['X01','W03']],'batch_ref|work_ref',[])],
 ['Unnest batch items. Provider identity is not inferred from employee name.','Extract batch facts and work-to-worker relationship. Mapping depends on employee plus provider, not employee alone.','Provider name moves from Batch to Provider. Full model pins approved paid-work revisions; no tax, pay-rate or bank fields are added.'],
 ['Two providers may use the same external employee number.','Re-downloading a batch is not a second approved payroll instruction.'],['employee_profile','payroll_provider','payroll_mapping','payroll_export_batch','payroll_export_item'])

family('F08','Content versions and reviewed output provenance',
 {'columns':['page_slug','revision','title','author_ref','author_name','source_entries'],'rows':[['impact',1,'Example results','P03','Example Editor','E01; E02']]},
 [rel('ContentSourceWide','page_slug|version_no|entry_ref|title|author_ref|author_name',[['impact',1,'E01','Example results','P03','Example Editor'],['impact',1,'E02','Example results','P03','Example Editor']],'page_slug|version_no|entry_ref',['page_slug, version_no -> title, author_ref','author_ref -> current author_name'])],
 [rel('ContentRevision2NF','page_slug|version_no|title|author_ref|author_name',[['impact',1,'Example results','P03','Example Editor']],'page_slug|version_no',['page_slug, version_no -> title, author_ref','author_ref -> current author_name']),rel('ContentSource','page_slug|version_no|entry_ref',[['impact',1,'E01'],['impact',1,'E02']],'page_slug|version_no|entry_ref',[])],
 [rel('ContentRevision','page_slug|version_no|title|author_ref',[['impact',1,'Example results','P03']],'page_slug|version_no',['page_slug, version_no -> title, author_ref']),rel('Person','person_ref|person_name',[['P03','Example Editor']],'person_ref',['person_ref -> current person_name']),rel('ContentSource','page_slug|version_no|entry_ref',[['impact',1,'E01'],['impact',1,'E02']],'page_slug|version_no|entry_ref',[])],
 ['Separate repeated source-entry references; body is an authored document, not a substitute for relational business tables.','Revision facts depend only on page/version; remove them from each source link.','Current author facts belong to Person. Approved output and email body snapshots intentionally preserve what was reviewed/sent, rather than being editable master copies.'],
 ['Changing a current author profile must not rewrite historic submitted evidence.','AI draft generation is not permission to send; delivery needs approval and an idempotent outbox key.'],[t['name'] for t in schema['tables'] if t['group'] in ('Publication','Operations')])

# Authentication is optional, so show the populated authenticated subset separately
# from a guest. This avoids pretending that SQL NULL behaves like an ordinary key.
auth_rows=[['Q11','AUTH01','P01'],['Q12','AUTH01','P01']]
guest_rows=[['Q13','P02']]
family('F09','Optional inquiry authentication and person identity',
 {'columns':['form_ref','auth_subject','person_ref'],'rows':[['Q11','AUTH01','P01'],['Q12','AUTH01','P01'],['Q13',None,'P02']]},
 [rel('AuthenticatedInquiryWide','form_ref|auth_subject|person_ref',auth_rows,'form_ref',['form_ref -> auth_subject','auth_subject -> person_ref; applies to the authenticated subset']),rel('GuestInquiry','form_ref|person_ref',guest_rows,'form_ref',['form_ref -> person_ref'])],
 [rel('AuthenticatedInquiry2NF','form_ref|auth_subject|person_ref',auth_rows,'form_ref',['form_ref -> auth_subject','auth_subject -> person_ref; transitive dependency remains']),rel('GuestInquiry','form_ref|person_ref',guest_rows,'form_ref',['form_ref -> person_ref'])],
 [rel('Inquiry','form_ref|person_ref',[['Q11','P01'],['Q12','P01'],['Q13','P02']],'form_ref',['form_ref -> actual submitter person_ref']),rel('InquiryAuthentication','form_ref|auth_subject',[['Q11','AUTH01'],['Q12','AUTH01']],'form_ref',['form_ref -> auth_subject used for this submission']),rel('Account','auth_subject|person_ref',[['AUTH01','P01']],'auth_subject',['auth_subject -> person_ref'])],
 ['Atomic source rows use one form reference as key. Separate the authenticated subset from guest rows for precise dependency analysis; no empty-string or fabricated account for guests.',
  'The single-attribute source key has no partial dependency, so 2NF makes no change. On authenticated rows form_ref -> auth_subject -> person_ref remains transitive.',
  'Separate authentication provenance and account identity. Inquiry retains actual submitter identity for every submission. Reconstruct original rows with Inquiry LEFT JOIN InquiryAuthentication ON form_ref, then LEFT JOIN Account ON auth_subject; assert account person equals inquiry person when authenticated. Guest Q13 keeps its person and NULL account. These cross-relation identity constraints do not place account->person twice in one relation.'],
 ['Changing account identity in one wide row could disagree with another inquiry from the same account.','An inner join would drop guest Q13; optional authentication requires a left join.','Actual submitter identity and authenticated-account provenance are different facts; preserve both without repeating their determinants in one relation.'],
 ['inquiry','inquiry_authentication','account'])

# Every final table has a family owner; shared lookups are referenced without duplication.
owners={name:f['id'] for f in families for name in f['physical_tables']}
for t in schema['tables']:
    if t['name'] not in owners:
        owners[t['name']]='F03' if t['group']=='Programs' else 'F02'
        next(f for f in families if f['id']==owners[t['name']])['physical_tables'].append(t['name'])

for family in families:
    aliases={'F01':'Authenticated provenance is split into InquiryAuthentication(inquiry_ref,auth_subject): account determines person, so account and person determinants are not both repeated in Inquiry. Guest inquiries have no authentication row. Join inquiry selections through InquiryPillar membership; never infer links from a Cartesian product.', 'F05':'Role alias: Gift.giver_ref joins Person.person_ref; Person.person_name reconstructs giver_name.', 'F06':'Role alias: Work.worker_ref joins Person.person_ref; Person.person_name reconstructs worker_name.', 'F08':'Role alias: author_ref joins Person.person_ref; Person.person_name reconstructs author_name.'}
    for stage in family['stages'].values():
        stage['explanation'] += ' '+aliases.get(family['id'],'')
data={'notice':'All worked records are synthetic. This is a designed source model derived from requirements, not a claim that client source data was supplied. Stable source references are explicit assumptions; generated bigint surrogate keys are added only in the final physical map. Samples show representative columns; stage_catalog.json supplies complete relation/field lineage for all final tables.', 'families':families}
(OUT/'source_families.json').write_text(json.dumps(data,indent=2)+'\n')

# Replace generated FK IDs with source/candidate-key references for a full pre-surrogate catalog.
byname={t['name']:t for t in schema['tables']}
def source_key(name, trail=()):
    if name in trail:
        return [name+'_source_ref']
    t=byname[name]
    chosen=t['natural_key']
    out=[]
    for col in chosen:
        fk=next((f for f in t['foreign_keys'] if f['columns']==[col]),None)
        if fk:
            prefix=col.removesuffix('_id')
            out += [prefix+'__'+k for k in source_key(fk['ref_table'],trail+(name,))]
        elif col==name+'_id':
            out.append(name+'_source_ref')
        else:
            out.append(col)
    return out

catalog=[]
for t in schema['tables']:
    fkmap={f['columns'][0]:f for f in t['foreign_keys'] if len(f['columns'])==1}
    cols=[]
    for c in t['columns']:
        if c['name']==t['name']+'_id' and c['name'] not in t['natural_key']:
            continue
        if c['name'] in fkmap:
            fk=fkmap[c['name']]
            cols += [c['name'].removesuffix('_id')+'__'+k for k in source_key(fk['ref_table'])]
        elif c['name']==t['name']+'_id':
            cols.append(t['name']+'_source_ref')
        else:
            cols.append(c['name'])
    # Membership facts already arrive atomically in this constructed source; only the worked
    # wide-family rows require decomposition. Do not invent fake failures for already-3NF tables.
    catalog.append({'physical_table':t['name'],'family':owners[t['name']],'natural_relation':t['name']+'_NK','columns':list(dict.fromkeys(cols)),'candidate_key':source_key(t['name']),'physical_key':t['primary_key'],'physical_unique_keys':t['unique_keys'],'normalization_notes':t['normalization_notes'],'lineage':'Representative family decomposition plus complete natural-key extension; supporting rows not repeated in the worked sample are atomic input relations already in 3NF under listed dependencies. No additional split asserted.','stage_status':{'1NF':'Atomic source/supporting relation; see family wide-table examples for repeating groups and dependency defects.','2NF':'Partial dependencies removed in family examples; supporting relation unchanged when no partial dependency exists.','3NF':'Current descriptive facts in parent tables; revision snapshots are intentional facts. Complete natural-key schema shown here.','Surrogate':'Generated primary IDs replace long reference keys where useful; natural/source uniqueness retained.'}})
for rel in catalog:
    if rel['physical_table']=='field_revision':
        rel['columns']=[c for c in rel['columns'] if not c.startswith('base_revision__field_entry')]
        rel['normalization_notes']+=' Base revision refers to this same entry; only base version is required in the source-key form.'
    if rel['physical_table']=='annual_issue_month':
        rel['columns']=['business_ref','period_start','period_end','issue_no','report_month','report_version_no']
        rel['candidate_key']=['business_ref','period_start','period_end','issue_no','report_month']
        rel['normalization_notes']+=' Canonicalized shared business key; one month per issue determines the pinned monthly version. SQL trigger enforces this alternate key across references.'
(OUT/'stage_catalog.json').write_text(json.dumps({'relations':catalog},indent=2)+'\n')
print(f'{len(families)} families; {len(catalog)} complete relation mappings')
