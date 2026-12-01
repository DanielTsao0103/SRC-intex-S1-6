# IS 402 normalization discussion

This is a working discussion record, not the required Excel workbook or a completed 3NF proof. The [course requirement](../prd-readable.md#2-course-constraints-and-evidence) calls for separate workbook tabs for original/unstructured data, 1NF, 2NF, 3NF, then 3NF with surrogate IDs, followed by an ERD and PostgreSQL create/populate SQL that matches the app.

## Confirmed source decisions

- Drew, December 1: public users need logins and may have distinct donor, funder and partner roles/profiles.
- Drew, December 1: a project or business may belong to multiple pillars.
- Drew, December 1: a person may simultaneously be a personal donor, funder and institutional representative (for example, president), and the institution may offer volunteers. Public role categories are **not mutually exclusive**.

## Modeling consequence to test during normalization

Use one identity for a person, separate role/affiliation facts, and a distinct organization record. An affiliation can carry a position such as president and dates. A personal submission and an institutional submission must identify the acting person and, when applicable, the represented organization. The earlier [ERD draft in PR #13](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/13) gives funder and partner profiles a single organization FK; that is a provisional simplification. The normalization exercise should test whether an account–organization affiliation table is needed, especially if a person can represent several institutions or one institution has several representatives. Do not silently change or claim approval of the ERD before the source-data and dependency steps are complete.

## Proposed first teaching example

Begin with one raw inquiry that has submitter name/email, organization and position, multiple pillars, and multiple support interests. Show the repeating values in the original-data tab. In 1NF make values atomic and identify the natural row key. In 2NF remove attributes dependent on only part of a composite key. In 3NF remove transitive dependencies such as organization details and pillar/support labels. Add surrogate IDs only in the final separate tab, so synthetic IDs do not hide the partial-dependency reasoning. Then repeat the process for field observations, media/consent and the remaining launch data before revising the ERD.

## Open scope decision

Does the Thursday system record only interest/inquiries about donations and volunteering, or also actual gifts, volunteer signups, assignments and hours? These require different source records and tables. No real payment or volunteer fulfillment is inferred from an inquiry.
