const documentCategories = ['annual_report', 'governance'];
const sampleDocumentPrefix = 'accountability-sample-';

function financeSummary(finance) {
  if (!finance || typeof finance.period !== 'string' || typeof finance.currency !== 'string' ||
      !/^[A-Z]{3}$/.test(finance.currency) || !Number.isFinite(finance.received) ||
      !Array.isArray(finance.byPillar) || !finance.byPillar.every(row =>
        typeof row?.name === 'string' && Number.isFinite(row.amount))) return null;
  const { period, currency, received, byPillar } = finance;
  return { period, currency, received, byPillar: byPillar.map(({ name, amount }) => ({ name, amount })) };
}

export function registerPublicAccountability(router, { fail, wrap }, database) {
  router.get('/public/accountability', wrap(async (_req, res) => {
    const [{ rows: [publication] }, { rows: documents }] = await Promise.all([
      database.query(`
        SELECT doc.body::jsonb -> 'finance' AS finance,
          doc.body::jsonb -> 'sample' = 'true'::jsonb AS sample
        FROM src_course.content_page AS page
        JOIN src_course.safe_public_content AS doc USING (content_page_id)
        WHERE page.slug = $1 AND page.page_kind = 'policy'
          AND page.editor_key IS NULL AND page.archived_at IS NULL
      `, ['@policy/public-accountability']),
      database.query(`
        SELECT document_ref AS id, title, category
        FROM src_course.public_accountability_documents
        WHERE category = ANY($1::text[])
        ORDER BY reviewed_at DESC, document_ref
      `, [documentCategories]),
    ]);
    const sample = publication?.sample === true;
    const currentDocuments = documents.filter(doc => doc.id.startsWith(sampleDocumentPrefix) === sample);
    const entries = category => currentDocuments.filter(doc => doc.category === category)
      .map(({ id, title }) => ({ id, title }));
    const finance = financeSummary(publication?.finance);
    const data = finance || currentDocuments.length ? {
      sample,
      finance,
      annualReports: entries('annual_report'),
      governanceDocuments: entries('governance'),
    } : null;
    res.set('Cache-Control', 'no-store').json({ data });
  }));

  router.get('/public/accountability/document', wrap(async (req, res) => {
    const id = req.query.id;
    if (typeof id !== 'string' || !id) return fail(res, 404, 'not_found');
    const { rows: [file] } = await database.query(`
      SELECT doc.mime_type, file.file_bytes
      FROM src_course.public_accountability_documents AS doc
      JOIN src_course.accountability_file AS file USING (document_version_id)
      WHERE doc.document_ref = $1 AND doc.category = ANY($2::text[])
    `, [id, documentCategories]);
    if (!file) return fail(res, 404, 'not_found');
    res.set({ 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    res.attachment(file.mime_type === 'application/pdf' ? 'accountability.pdf' : 'accountability.txt');
    res.type(file.mime_type).send(file.file_bytes);
  }));
}
