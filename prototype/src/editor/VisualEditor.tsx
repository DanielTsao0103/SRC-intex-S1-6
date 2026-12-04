import { hostedEditor, sendPage, useWorkspace, editorMessage } from './hosted';
import { useDraftWarning } from './useDraftWarning';
import { useEditorDelivery } from './useEditorDelivery';
import { AlignmentTools, type ArrangeRequest } from './AlignmentTools';
import {
  alignmentDelta,
  contentBox,
  defaultCanvasOptions,
  distributeBoxes,
  usableBox,
  type Box,
  type AlignAction,
} from './alignment';
import { getDefaultPath } from './missionMotion';
import { readElement } from './CanvasTransform';
import { useSelectionTools } from './SelectionTools';
import { applyMotion, applyPositions, canCombine, independent, members, moveLayers, withoutMembers } from './layerSelection';
import { MotionInspector } from './MotionInspector';
import { EditorModeContext } from './editorMode';
import { ElementInspector } from './ElementInspector';
import { ElementLook } from './ElementLook';
import { bounded, effectiveLayout, breakpointFor, type ElementLayout } from './elementLayout';
import { focusAdminHeading } from '../app/focusAdminHeading';
import { Layout } from '../app/Layout';
import { useEffect, useRef, useState } from 'react';
import { HeaderInspector, MoveLink } from './HeaderInspector';
import { media, type HeaderKey, type PageHeader, type EditorPage } from './model';
import { useDemoState, getDemoState, updateDemo } from '../demo/state';
import { RenderEditorPage } from './registry';
import { PageTools, ResponsiveControls, BackupTools } from './BuilderTools';
import { SiteSettingsPanel } from './SiteSettingsPanel';
import { AutomationPanel } from './automation/AutomationPanel';
import {
  changePage,
  publishPage,
  savePage,
  travelPage,
  travelSite,
  automationSnapshot,
  applyAutomation,
  availableSlug,
} from './actions';
import {
  addableKinds,
  blankSection,
  kindNames,
  destinations,
  displayedSection,
  requiresElementLabel,
  originalPictures,
  safeHref,
  sameDocument,
  validatePage,
  type ElementValue,
  type PageDocument,
  type PageId,
  type SectionData,
  type SectionKind,
} from './model';
import { PreviewContext, type ElementSelection } from './PageComposer';
import { PreviewFrame } from './PreviewFrame';
import { timestamp, Title } from '../routes/admin/shared';
import { CanvasSettings } from './CanvasSettings';
import { PhotoFraming } from './PhotoFraming';
import { replacePhoto } from './photoFrame';
import { ImageLibraryProvider, ImagePicker, useMediaLibrary } from './ImageLibrary';
import { PhotoReview } from './PhotoReview';
import { CanvasText, textLimit, type InlineText } from './CanvasText';
import { AddToSection } from './AddToSection';
import { EditorIcon } from './EditorIcon';
import { LayerList, layerName } from './LayerList';
import './editor.css';
import './studio.css';
import './workspace.css';

const narrowCanvas = () =>
  typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 900px)').matches;
const previewDocument = () =>
  document.querySelector<HTMLIFrameElement>('iframe[title="Website preview"]')?.contentDocument;

export function VisualEditor() {
  const state = useDemoState();
  if (hostedEditor && state.role === 'Viewer')
    return (
      <>
        <Title>Website editor</Title>
        <p>
          Private website drafts are available to Admin and Staff-Editor. <a href="#/">View the public website</a>
        </p>
      </>
    );
  return <Workspace />;
}

function Workspace() {
  const { workspace, error, retry } = useWorkspace();
  useEffect(() => {
    // Replacing the loading heading releases focus. Leave sidebar navigation alone.
    if (workspace && document.activeElement === document.body) focusAdminHeading();
  }, [workspace]);
  if (hostedEditor && !workspace)
    return (
      <>
        <Title>Website editor</Title>
        {error ? (
          <p role="alert">
            {error}{' '}
            <button type="button" onClick={retry}>
              Retry loading drafts
            </button>
          </p>
        ) : (
          <p role="status">Opening saved website drafts…</p>
        )}
      </>
    );
  return <ImageLibraryProvider workspace={workspace}><EditorCanvas /></ImageLibraryProvider>;
}

function EditorCanvas() {
  const { images, uploading } = useMediaLibrary();
  const saveButton = useRef<HTMLButtonElement>(null);
  const restoreMenu = useRef<HTMLElement>(null);
  const state = useDemoState();
  const [pageId, setPageId] = useState<PageId>(() => {
    const previous = hostedEditor && window.history.state?.editorPage;
    return typeof previous === 'string' && Object.hasOwn(state.editor, previous) ? previous : 'home';
  });
  const [selectedId, setSelectedId] = useState('hero');
  const [canvasOptions, setCanvasOptions] = useState(defaultCanvasOptions);
  const [revertTarget, setRevertTarget] = useState<'saved' | 'published' | null>(null);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [collapsed, setCollapsed] = useState<string | null>(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [panel, setPanel] = useState('canvas');
  const [inline, setInline] = useState<InlineText | null>(null);
  const [photoId, setPhotoId] = useState<string | null>(null);
  const [width, setWidth] = useState(() => (narrowCanvas() ? 390 : 1280));
  const [inspect, setInspect] = useState(true);
  const [insert, setInsert] = useState(false);
  const [compare, setCompare] = useState(false);
  const [advanced, setAdvancedState] = useState(() => {
    try { return localStorage.getItem('src-editor-advanced') === 'true'; } catch { return false; }
  });
  function setAdvanced(next: boolean): void {
    setAdvancedState(next);
    try { localStorage.setItem('src-editor-advanced', String(next)); } catch { /* private mode */ }
  }
  const [feedback, setFeedback] = useState<{ message: string; saved?: boolean }>({ message: '' });
  const setNotice = (message: string) => setFeedback({ message });
  const [height, setHeight] = useState(() => (narrowCanvas() ? 844 : 900));
  const [selection, setPrimary] = useState<ElementSelection | null>(null);
  const [additional, setAdditional] = useState<string[]>([]);
  const [marquee, setMarquee] = useState(false);
  const [header, setHeader] = useState<HeaderKey>();
  function setElement(item: ElementSelection | null) {
    setHeader(undefined);
    setPrimary(item);
    setAdditional([]);
    setMarquee(false);
  }
  const [catalog, setCatalog] = useState<ElementSelection[]>([]);
  // Keep selection by stable ID. Undo may remove both overrides, at which
  // point the original text and link are available in the fresh canvas catalog.
  const element = selection && (catalog.find((item) => item.id === selection.id) ?? selection);
  const previousPanel = useRef(panel);
  useEffect(() => {
    const changed = previousPanel.current !== panel;
    previousPanel.current = panel;
    if (!changed || !narrowCanvas()) return;
    const destination =
      panel === 'pages'
        ? '.editor-outline select'
        : panel === 'inspector'
          ? '.inspector-heading h2'
          : '.editor-preview-host';
    document.querySelector<HTMLElement>(destination)?.focus({ preventScroll: true });
  }, [panel]);
  const pages = Object.values(state.editor).map((p) => {
    const changed = p.draft !== p.saved && !sameDocument(p.draft, p.saved);
    const unsaved = changed || (hostedEditor && p.custom && !p.version);
    let status = '';
    if (p.linked) status = ' · Read only';
    else if (hostedEditor && unsaved) status = ' · Unsaved';
    else if (p.draft.meta?.archived) status = ' · Archived';
    else if (hostedEditor ? (p.version || p.custom) && p.revisions.at(-1)?.id !== p.publishedRevision :
      !p.publishedRevision) status = ' · Draft';
    return {
      id: p.id,
      label: (p.draft.meta?.label || p.id) + status,
      href: '#' + p.draft.meta?.slug,
      changed,
      unsaved,
    };
  });
  useDraftWarning(hostedEditor && pages.some((option) => option.unsaved));
  const page = state.editor[pageId] || state.editor.home;
  const delivery = useEditorDelivery(page.id, page.published);
  const { busy, unconfirmed, pending: progress } = delivery;
  const current = pages.find((p) => p.id === pageId) || pages[0];
  const editable = state.role !== 'Viewer' && !busy && !uploading && !page.linked;
  const choosePage = (id: string) => {
    // Remember just this tab's selection. Reload still fetches the authorized draft from the server.
    if (hostedEditor) window.history.replaceState({ ...window.history.state, editorPage: id }, '');
    setPageId(id);
    setCollapsed(null);
    setReviewOpen(false);
    scrollSection();
    setInline(null);
    setPhotoId(null);
    setPanel('canvas');
    setCatalog([]);
    setSelectedId('hero');
    setElement(null);
    setRevertTarget(null);
    setNotice('');
  };
  const originalSelection = page.draft.sections.find((s) => s.id === selectedId) || page.draft.sections[0];
  const selected = displayedSection(originalSelection);
  const index = page.draft.sections.indexOf(originalSelection);
  const protectedSource = (section: SectionData) =>
    section.kind === 'builtin' &&
    (['accountability', 'evidence'].includes(section.slot) || page.draft.template === 'impact');
  const protectedText = (section: SectionData) => hostedEditor && protectedSource(section);
  const override = element && selected.elements?.[element.id];
  // Undo can restore a group after just one of its members was selected.
  // Resolve membership from the current draft so the next drag moves the whole group.
  const activeIds = element ? [element.id, ...additional] : [];
  const peers = new Set([...activeIds, ...activeIds.flatMap(id => members(selected, id))]);
  const selectedItems = independent(Array.from(peers).flatMap((id): ElementSelection[] => {
    const item = catalog.find(layer => layer.id === id);
    if (item) return [item];
    // New copies already exist in the draft before the iframe publishes its next catalog.
    const value = selected.elements?.[id];
    if (value?.copy) return [{ id, text: value.text ?? '', href: value.href, kind: 'text' }];
    return element?.id === id ? [element] : [];
  }));
  const selectionIds = selectedItems.map(item => item.id);
  const missingLabel =
    !!element &&
    (requiresElementLabel(element.id) || element.href !== undefined || !!override?.copy) &&
    override?.text?.trim() === '';
  const invalidLink = override?.href !== undefined && !safeHref(override.href);
  const dirty = current.changed;
  const errors = validatePage(page.draft);
  if (!availableSlug(page.draft.meta?.slug || '/', pageId)) errors.push('Choose a unique page address.');
  const savedWithoutChanges = hostedEditor && !!page.version && !dirty;
  const notice = feedback.saved && dirty ? '' : feedback.message;
  const hasPublicPage =
    !hostedEditor || (!page.published.meta?.archived && (!page.custom || page.publishedRevision > 0));
  const heroLabel = catalog.find((item) => item.id === 'hero-wordmark');
  const latestPublished = !!page.publishedRevision && page.publishedRevision === page.revisions.at(-1)?.id;
  const publishedState = unconfirmed ? 'Unverified' : page.published.meta?.archived ? 'Archived' : 'Published';
  const publication = page.publishedRevision ? publishedState + ' version ' + page.publishedRevision : '';
  const showPublication = hostedEditor && latestPublished && !current.unsaved;
  function draftStatus() {
    if (progress) return progress;
    if (current.unsaved) return 'Unsaved changes';
    if (!hostedEditor) return 'Saved in session';
    if (unconfirmed) return 'Live status unknown';
    if (showPublication) return publication;
    return page.version ? 'Saved privately · v' + page.revisions.at(-1)?.id : 'Original version';
  }
  // Before the first publication, hosted built-ins use the original template as
  // their published document. A new custom page has no such recovery source.
  const originalTemplate =
    hostedEditor &&
    !page.custom &&
    !page.publishedRevision &&
    !page.published.meta?.archived &&
    !page.draft.meta?.archived;
  const canRestorePublic =
    editable && (originalTemplate || !!page.publishedRevision) && !sameDocument(page.draft, page.published);
  const recoverySource = originalTemplate
    ? 'original template'
    : page.publishedRevision && page.published.meta?.archived
      ? 'archived version'
      : 'published version';
  const unavailable = (id?: string) => !!id && !!images && !images.includes(id);
  const unapproved = page.draft.sections.filter(section =>
    unavailable(section.image) || Object.values({ ...originalPictures(page.draft.template, section), ...section.pictures }).some(unavailable));
  if (unapproved.length) errors.push('Choose a reviewed photo for each unavailable image.');
  const canSave = editable && !errors.length && !savedWithoutChanges;
  const saveFirst = hostedEditor && current.unsaved;
  const readyForReview =
    editable &&
    !delivery.reloadRequired &&
    (!dirty || saveFirst) &&
    !errors.length &&
    (!hostedEditor || saveFirst || (!!page.version && !latestPublished));
  const canPublish = readyForReview && !unapproved.length;
  function selectLayer(item: ElementSelection) {
    // A layer may be below the fold or beyond the edge of a magnified canvas.
    selectMany(selected.id, [item], false, !item.screenReaderOnly);
    if (item.screenReaderOnly) return;
    setPanel('canvas');
    setInspect(true);
    requestAnimationFrame(() => {
      const node = previewDocument()?.querySelector<HTMLElement>(
        `[data-section-id="${selected.id}"] [data-edit-id="${item.id}"]`,
      );
      node?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
    });
  }
  function focusSection(id: string) {
    setSelectedId(id);
    setElement(null);
    setInsert(false);
    setPhotoId(null);
    scrollSection(id);
  }
  function scrollSection(id?: string) {
    // On a phone the scaled viewport can scroll inside its own smaller pane.
    // Only explicit page and outline jumps should reset that outer position.
    const d = previewDocument();
    const view = d?.defaultView;
    if (!view) return;
    const node = id ? d.querySelector<HTMLElement>(`[data-section-id="${id}"]`) : null;
    const pane = view.frameElement?.closest<HTMLElement>('.editor-preview-host');
    pane?.scrollTo?.({ top: 0, left: 0, behavior: 'instant' });
    const top = node ? Math.max(0, node.getBoundingClientRect().top + view.scrollY - 8) : 0;
    if (view.scrollY !== top || view.scrollX) view.scrollTo({ top, left: 0, behavior: 'instant' });
    // WebKit routes pointer and scroll input through this surface in the host.
    const surface = pane?.querySelector<HTMLElement>('.canvas-input');
    if (surface) surface.scrollTop = (view.scrollY * surface.clientWidth) / Math.max(1, view.innerWidth);
  }
  function reviewPhoto(item: SectionData) {
    setFocused(false);
    setReviewOpen(false);
    focusSection(item.id);
    setPanel('inspector');
    setPhotoId(item.id);
    requestAnimationFrame(() => document.querySelector<HTMLElement>('.editor-media summary')?.focus());
  }
  function chooseItems(section: string, items: ElementSelection[], stayOnCanvas = false) {
    const [picked, ...rest] = independent(items);
    // A section photo sits in a frame that can be moved; choosing the photo selects that frame so it can be dragged,
    // and the framing controls still open for the picture itself.
    let first = picked;
    if (picked?.id === 'field-image') {
      const frame = previewDocument()?.querySelector<HTMLElement>(`[data-section-id="${section}"] [data-edit-id="field-image"]`)?.parentElement?.closest<HTMLElement>('[data-edit-id]:not([data-edit-id="field-image"])');
      if (frame?.dataset.editId?.startsWith('auto-')) first = { ...picked, id: frame.dataset.editId, kind: 'decoration' };
    }
    setSelectedId(section);
    setElement(first ?? null);
    setAdditional(rest.map(item => item.id));
    setPhotoId(picked?.id === 'field-image' ? section : null);
    if (first && !stayOnCanvas && narrowCanvas()) setPanel('inspector');
  }
  function selectHeader(key: HeaderKey) {
    setElement(null);
    setHeader(key);
    setInline(null);
    setFocused(false);
    setPanel('inspector');
  }
  // One header serves every page, and it is stored with Home.
  const sharedHeader = (draft: boolean) => pageId === 'home'
    ? (draft ? page.draft : page.published).header
    : (draft ? state.editor.home?.draft : state.editor.home?.published)?.header;
  function changeHeader(next?: PageHeader) {
    if (editable) changePage(pageId, doc => ({ ...doc, header: next }));
  }
  const targets = Object.values(state.editor).filter(row =>
    row.id !== pageId && !row.linked && !row.draft.meta?.archived && row.draft.template !== 'impact');
  function moveButton(to: string, sectionId: string, text: string, href: string) {
    const target = targets.find(row => row.id === to);
    if (!editable || !target || !safeHref(href) || !text.trim() || (!header && !element)) return;
    const id = 'copy-' + crypto.randomUUID();
    const destination = { ...target.draft, sections: target.draft.sections.map(row =>
      row.id === sectionId ? { ...row, elements: { ...row.elements, [id]: { copy: 'link' as const, text, href } } } : row) };
    if (validatePage(destination).length) return setNotice('Fix the destination page before moving this button.');
    const source = { ...page.draft };
    if (header) source.header = { ...source.header, [header]: { ...source.header?.[header], hidden: true } };
    else if (element) source.sections = source.sections.map(row => {
      if (row.id !== selected.id) return row;
      const elements = { ...row.elements };
      if (elements[element.id]?.copy) delete elements[element.id];
      else elements[element.id] = { ...elements[element.id], href, hidden:true };
      return { ...row, elements, groups: withoutMembers(row.groups, [element.id]) };
    });
    // Commit both local drafts together, retaining independent page histories.
    const changed = (row: EditorPage, draft: EditorPage['draft']) =>
      ({ ...row, draft, past: [...row.past, row.draft].slice(-60), future: [] });
    updateDemo(old => ({ ...old, editor: { ...old.editor,
      [pageId]: changed(page, source), [to]: changed(target, destination) } }));
    setElement(null);
    setNotice('Moved to ' + target.draft.meta?.label + '. Save and publish both pages separately.');
  }
  function activateElement(section: string, item: ElementSelection) {
    const control = item.control || item.href !== undefined;
    selectMany(section, [item], false, !control && !item.screenReaderOnly && item.kind !== 'image');
    if (control && !item.screenReaderOnly) {
      setFocused(false);
      requestAnimationFrame(() => {
        const text = document.querySelector<HTMLTextAreaElement>('.editor-inspector [aria-label="Element text"]');
        text?.scrollIntoView?.({ block: 'nearest' });
        if (item.id.endsWith('-question')) text?.focus({ preventScroll: true });
      });
    }
  }
  function selectMany(section: string, items: ElementSelection[], additive: boolean, stayOnCanvas = false) {
    const row = page.draft.sections.find(s => s.id === section);
    if (!row) return;
    const next = new Map<string, ElementSelection>();
    if (additive && section === selected.id) {
      for (const item of selectedItems.filter(canCombine)) next.set(item.id, item);
    }
    for (const item of items) {
      next.set(item.id, item);
      if (!canCombine(item)) continue;
      for (const id of members(row, item.id)) {
        if (next.has(id)) continue;
        const node = previewDocument()?.querySelector<HTMLElement>(
          `[data-section-id="${section}"] [data-edit-id="${id}"]`,
        );
        if (!node) continue;
        const peer = readElement(node);
        if (canCombine(peer)) next.set(id, peer);
      }
    }
    chooseItems(section, [...next.values()], stayOnCanvas);
  }
  function selectItem(section: string, item: ElementSelection) {
    selectMany(section, [item], false);
  }
  function animateMission(item: ElementSelection) {
    selectItem(selected.id, item);
    // Wait for the new inspector to mount before moving keyboard focus into it.
    requestAnimationFrame(() => {
      const panel = document.querySelector<HTMLDetailsElement>('.editor-inspector .motion-inspector');
      if (!panel) return;
      panel.open = true;
      panel.querySelector('summary')?.focus({ preventScroll: true });
      panel.scrollIntoView({ block: 'nearest' });
    });
  }
  function toggleElement(section: string, item: ElementSelection) {
    if (!canCombine(item) || section !== selected.id) return selectItem(section, item);
    if (selectionIds.includes(item.id)) {
      const remove = members(selected, item.id);
      chooseItems(section, selectedItems.filter(layer => !remove.includes(layer.id)));
    } else selectMany(section, [item], true);
  }
  function editText(section: string, item: ElementSelection) {
    const target = previewDocument()?.querySelector<HTMLElement>(
      `[data-section-id="${section}"] [data-edit-id="${item.id}"]`,
    );
    const row = page.draft.sections.find((s) => s.id === section);
    if (
      !editable ||
      !target ||
      !row ||
      protectedText(row) ||
      item.kind === 'image' ||
      item.kind === 'decoration'
    )
      return;
    const initial = item.field
      ? (displayedSection(row)[item.field] ?? '')
      : (row.elements?.[item.id]?.text ?? item.text);
    setInline({ section, element: item, target, initial });
  }
  function setOverride(id: string, value?: ElementValue) {
    // Empty overrides must not turn a reset into a new, apparently dirty draft.
    const elements = { ...selected.elements };
    const next = { ...value };
    if (next.layout) {
      next.layout = Object.fromEntries(
        Object.entries(next.layout).filter(([, style]) => Object.keys(style).length),
      );
      if (!Object.keys(next.layout).length) delete next.layout;
    }
    if (Object.keys(next).length) elements[id] = next;
    else delete elements[id];
    update({ elements: Object.keys(elements).length ? elements : undefined });
  }
  function changeText(item: ElementSelection, text: string) {
    if (item.field) update({ [item.field]: text });
    else update({ elements: { ...selected.elements, [item.id]: { ...selected.elements?.[item.id], text } } });
  }
  useEffect(() => {
    document.querySelector('.editor-inspector')?.scrollTo?.({ top: 0 });
  }, [selected.id, element?.id, pageId]);
  useEffect(() => {
    if (!inline) return;
    // A modal inside an iframe cannot block the parent toolbar on its own.
    const shell = document.querySelector<HTMLElement>('.visual-editor');
    const inactive = Array.from(
      shell?.querySelectorAll<HTMLElement>(
        '.editor-topbar,.editor-title-row,.editor-outline,.editor-inspector,.canvas-toolbar,.canvas-dock,.editor-panel-tabs,.editor-review,.canvas-options',
      ) ?? [],
    );
    inactive.forEach((node) => (node.inert = true));
    return () => inactive.forEach((node) => (node.inert = false));
  }, [inline]);
  function save() {
    if (!canSave) return;
    if (hostedEditor) return void persist(false);
    savePage(pageId);
    setNotice('Draft saved in memory. Public page unchanged.');
  }
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's' && !e.altKey && !e.shiftKey) {
        e.preventDefault();
        if (inline) return;
        // Number fields keep partial input until blur. Send the next render's
        // draft and validation result, never the value before the last keystroke.
        if (
          e.target instanceof HTMLInputElement &&
          (e.target.type === 'number' || e.target.classList.contains('hex-value'))
        ) {
          const button = saveButton.current;
          e.target.blur();
          requestAnimationFrame(() => {
            if (button?.isConnected && button === saveButton.current) button.click();
          });
        } else save();
      }
    }
    const frame = previewDocument()?.defaultView;
    window.addEventListener('keydown', shortcut);
    frame?.addEventListener('keydown', shortcut);
    return () => {
      window.removeEventListener('keydown', shortcut);
      frame?.removeEventListener('keydown', shortcut);
    };
  });
  async function persist(publish: boolean, target = page) {
    const needsSave = publish && (saveFirst || target !== page);
    setNotice(publish ? 'Publishing…' : 'Saving draft…');
    try {
      await delivery.write(publish, () => sendPage(target, publish, needsSave));
      const nextStep = unapproved.length ? 'Review photos before publishing.' :
        hasPublicPage ? 'The live page is unchanged.' : 'Publish when ready.';
      const message = !publish ? 'Draft saved privately. ' + nextStep : page.draft.meta?.archived
        ? 'Archived. This page is hidden from visitors.'
        : 'Published to the website. Live page verified.';
      setFeedback({ saved: true, message });
    } catch (error) {
      const saved = getDemoState().editor[page.id];
      const savedFirst = needsSave && saved && saved.version === (page.version ?? 0) + 1;
      setNotice((savedFirst ? 'Draft saved. ' : '') + editorMessage(error));
    }
  }
  async function recheck() {
    try {
      await delivery.recheck();
      setNotice(page.published.meta?.archived ? 'Verified. This page is hidden from visitors.' :
        'Verified live version ' + page.publishedRevision + '.');
    } catch (error) {
      setNotice(editorMessage(error));
    }
  }
  const update = (patch: Partial<SectionData>, sectionId = selected.id): void =>
    changePage(pageId, (doc) => ({
      ...doc,
      sections: doc.sections.map((s) => (s.id === sectionId ? { ...s, ...patch } : s)),
    }));
  function transformElement(
    sectionId: string,
    elementId: string,
    patch: ElementLayout,
    expected: PageDocument,
  ): void {
    if (!editable || getDemoState().editor[pageId]?.draft !== expected) {
      setNotice('Draft changed during the gesture. Please try again.');
      return;
    }
    const bp = breakpointFor(width);
    const row = expected.sections.find(s => s.id === sectionId);
    if (!row) return;
    let patches = { [elementId]: patch };
    if (selectionIds.length > 1 && selectionIds.includes(elementId) && sectionId === selected.id) {
      const start = effectiveLayout(row.elements?.[elementId]?.layout, bp);
      const delta: ElementLayout = {};
      if (patch.x !== undefined) delta.x = patch.x - (start.x ?? 0);
      if (patch.y !== undefined) delta.y = patch.y - (start.y ?? 0);
      patches = moveLayers(row, selectionIds, bp, delta);
    }
    // A first drag can begin in a different section before React has
    // committed its selection. Write to the original pointer target.
    // Items placed by percentage keep their meaning on every screen: a drag becomes a percent of the section.
    const frame = previewDocument()?.querySelector<HTMLElement>(`[data-section-id="${sectionId}"]`)?.getBoundingClientRect();
    for (const [id, move] of Object.entries(patches)) {
      const start = effectiveLayout(row.elements?.[id]?.layout, bp);
      if (frame?.width && move.x !== undefined && start.anchorX === undefined && start.blockAlign === undefined && start.textAlign === undefined) {
        // Dropping something in the middle saves "centered", which holds on every screen size, not a pixel offset.
        const doc = previewDocument();
        const node = doc?.querySelector<HTMLElement>(`[data-section-id="${sectionId}"] [data-edit-id="${id}"]`);
        const parent = node?.parentElement?.getBoundingClientRect();
        const box = node?.getBoundingClientRect();
        // Work from the natural position, then add the new offset the way the page will scale it.
        const natural = box && node ? box.left + box.width / 2 - (parseFloat(getComputedStyle(node).translate) || 0) : 0;
        const factor = Math.min(1, (doc?.documentElement.clientWidth ?? 1280) / 1280);
        const middle = natural + move.x * factor;
        const near = (center: number) => Math.abs(middle - center) < 24;
        if (box && node && ((parent && near(parent.left + parent.width / 2)) || near(frame.left + frame.width / 2))) {
          const text = node.matches('h1,h2,h3,h4,h5,h6,p,li,a,button,span,small,figcaption,label');
          patches[id] = { ...move, x: 0, ...(text ? { textAlign: 1 } : { blockAlign: 1 }) };
          continue;
        }
      }
      if (!frame?.width || !frame.height || (start.anchorX === undefined && start.anchorY === undefined)) continue;
      const next = { ...move };
      if (move.x !== undefined && start.anchorX !== undefined) {
        next.anchorX = bounded('anchorX', start.anchorX + ((move.x - (start.x ?? 0)) / frame.width) * 100);
        next.x = start.x ?? 0;
      }
      if (move.y !== undefined && start.anchorY !== undefined) {
        next.anchorY = bounded('anchorY', start.anchorY + ((move.y - (start.y ?? 0)) / frame.height) * 100);
        next.y = start.y ?? 0;
      }
      patches[id] = next;
    }
    update({ elements: applyPositions(row, bp, patches) }, sectionId);
    setNotice('Position and size updated in draft. Undo is available.');
  }
  /** Adds an item on top of any unprotected section, positioned by percentage so it scales with the screen. */
  function addPlaced(sectionId: string, value: ElementValue, at = { x: 50, y: 50 }) {
    const row = page.draft.sections.find(item => item.id === sectionId);
    if (!editable || !row || protectedSource(row)) return;
    if (Object.keys(row.elements ?? {}).length >= 100) { setNotice('This section is full. Try a different section.'); return; }
    const id = 'copy-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
    const layout = { desktop: { anchorX: bounded('anchorX', at.x), anchorY: bounded('anchorY', at.y), ...(value.copy === 'image' ? { width: 420 } : {}) } };
    update({ elements: { ...row.elements, [id]: { ...value, layout } } }, sectionId);
    if (sectionId !== selected.id) { setSelectedId(sectionId); setElement(null); }
    else requestAnimationFrame(() => chooseItems(sectionId, [{ id, text: '', kind: value.copy === 'image' ? 'decoration' : 'text' }]));
    setNotice('Added on top of the section and centered on it. Drag it anywhere, it keeps its place when the window gets smaller. Undo removes it.');
  }
  function dropPhoto(sectionId: string, photoId: string, x: number, y: number) {
    const photo = media.find(item => item.id === photoId);
    if (photo) addPlaced(sectionId, { copy: 'image', image: photo.id, text: photo.alt }, { x, y });
  }
  const history = (direction: 'undo' | 'redo') => {
    if (!editable || inline) return;
    travelPage(pageId, direction);
    setNotice(direction === 'undo' ? 'Last draft change undone.' : 'Draft change redone.');
  };
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (!editable || inline) return;
      const target = event.target as HTMLElement;
      if (target.closest?.('input,textarea,select,[contenteditable=true]')) return;
      if ((event.metaKey || event.ctrlKey) && ['z', 'y'].includes(event.key.toLowerCase())) {
        event.preventDefault();
        const direction = event.key.toLowerCase() === 'y' || event.shiftKey ? 'redo' : 'undo';
        if (target.closest?.('.site-settings-panel')) {
          travelSite(direction);
          setNotice(`Website settings ${direction === 'undo' ? 'undone' : 'redone'}.`);
        } else history(direction);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [pageId, editable, inline]);
  useEffect(() => {
    // A resize observer can deliver the previous catalog during paste. Keep the
    // draft selection until both the model and the canvas have dropped the copy.
    if (element && !selected.elements?.[element.id]?.copy &&
        !catalog.some((item) => item.id === element.id)) setElement(null);
  }, [catalog]);
  function arrangeElements(request: ArrangeRequest): void {
    if (!editable) return;
    const doc = document.querySelector<HTMLIFrameElement>('iframe[title="Website preview"]')?.contentDocument;
    const section = Array.from(doc?.querySelectorAll<HTMLElement>('[data-section-id]') || []).find(
      (node) => node.dataset.sectionId === selected.id,
    );
    if (!section) {
      setNotice('Select a visible section before aligning.');
      return;
    }
    const nodes = Array.from(section.querySelectorAll<HTMLElement>('[data-edit-id]'));
    const chosen = request.ids
      .map((id) => nodes.find((node) => node.dataset.editId === id))
      .filter((node): node is HTMLElement => !!node && usableBox(node.getBoundingClientRect()));
    if (
      chosen.length !== request.ids.length ||
      chosen.some((node) =>
        chosen.some((other) => other !== node && (node.contains(other) || other.contains(node))),
      )
    ) {
      setNotice(
        'Choose visible, separate elements before arranging. Nested elements cannot be arranged together.',
      );
      return;
    }
    const boxes = chosen.map((node) => node.getBoundingClientRect());
    let reference: Box;
    const referenceNode = nodes.find((node) => node.dataset.editId === request.reference);
    if (request.reference === 'parent') reference = contentBox(chosen[0], section);
    else if (request.reference === 'section') reference = section.getBoundingClientRect();
    else if (request.reference === 'selection') {
      const left = Math.min(...boxes.map((b) => b.left)),
        top = Math.min(...boxes.map((b) => b.top));
      reference = {
        left,
        top,
        width: Math.max(...boxes.map((b) => b.right)) - left,
        height: Math.max(...boxes.map((b) => b.bottom)) - top,
      };
    } else if (referenceNode) reference = referenceNode.getBoundingClientRect();
    else {
      setNotice('Choose an available alignment reference.');
      return;
    }
    if (!usableBox(reference)) {
      setNotice('This layout has no measurable content area. Choose another reference.');
      return;
    }
    const bp = breakpointFor(width),
      patches: Record<string, ElementLayout> = {};
    const axis = request.action.endsWith('-x') ? 'x' : 'y';
    const spacing = request.action.startsWith('distribute') || request.action.startsWith('gap');
    const distribution = spacing
      ? distributeBoxes(boxes, axis, request.action.startsWith('gap') ? request.gap : undefined)
      : null;
    if (spacing && !distribution) {
      setNotice(
        'These elements overlap along that direction. Use an exact gap or choose a different selection.',
      );
      return;
    }
    for (let i = 0; i < chosen.length; i++) {
      const id = chosen[i].dataset.editId!,
        old = effectiveLayout(selected.elements?.[id]?.layout, bp);
      let patch: ElementLayout;
      if (spacing) patch = { [axis]: (old[axis] || 0) + distribution!.offsets[i] };
      else if (request.action === 'match-width' || request.action === 'match-height') {
        if (!referenceNode) return;
        const key = request.action === 'match-width' ? 'width' : 'height';
        patch = { [key]: key === 'width' ? referenceNode.offsetWidth : referenceNode.offsetHeight };
      } else {
        const delta = alignmentDelta(boxes[i], reference, request.action as AlignAction);
        patch = { x: (old.x || 0) + delta.x, y: (old.y || 0) + delta.y };
      }
      if (
        Object.entries(patch).some(
          ([key, value]) => Math.abs(bounded(key as keyof ElementLayout, value) - value) > 0.02,
        )
      ) {
        setNotice('That arrangement exceeds the canvas limits. Move the selection closer together first.');
        return;
      }
      patches[id] = patch;
    }
    update({ elements: applyPositions(selected, bp, patches) });
    setNotice(
      `${chosen.length} element${chosen.length === 1 ? '' : 's'} arranged for ${bp}. Undo reverses the whole action.`,
    );
  }
  const selectionTools = useSelectionTools({
    section: selected,
    selected: selectedItems,
    protectedContent: protectedSource(selected),
    enabled: editable && inspect && !inline && !selected.hidden,
    update,
    choose: items => chooseItems(selected.id, items),
    notify: setNotice,
    preview: previewDocument,
  });
  function move(from: number, to: number): void {
    if (from < 1 || to < 1 || to >= page.draft.sections.length) return;
    changePage(pageId, (doc) => {
      const sections = [...doc.sections];
      const [section] = sections.splice(from, 1);
      sections.splice(to, 0, section);
      return { ...doc, sections };
    });
    setNotice(`Section moved to position ${to + 1}. Public page unchanged.`);
  }
  function add(kind: Exclude<SectionKind, 'builtin'>): void {
    const id = `added-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const section: SectionData = blankSection(kind, id);
    const name = section.name;
    changePage(pageId, (doc) => ({
      ...doc,
      sections: [...doc.sections.slice(0, index + 1), section, ...doc.sections.slice(index + 1)],
    }));
    setSelectedId(id);
    setElement(null);
    setPanel('inspector');
    setInsert(false);
    setNotice(`${name} added after the selected section.`);
  }
  function duplicate(): void {
    const copy = { ...selected, id: `copy-${Date.now()}`, name: `${selected.name} copy` };
    changePage(pageId, (doc) => ({
      ...doc,
      sections: [...doc.sections.slice(0, index + 1), copy, ...doc.sections.slice(index + 1)],
    }));
    setSelectedId(copy.id);
    setElement(null);
    setNotice('Section duplicated in draft.');
  }
  function remove(): void {
    const next = page.draft.sections[Math.max(0, index - 1)].id;
    changePage(pageId, (doc) => ({ ...doc, sections: doc.sections.filter((s) => s.id !== selected.id) }));
    setSelectedId(next);
    setElement(null);
    setNotice('Section removed from draft. Undo is available.');
  }
  return (
    <EditorModeContext.Provider value={{ advanced }}>
    <div className="visual-editor" data-panel={panel} data-focused={focused} data-advanced={advanced}>
      <header className="workspace-bar">
        <div className="editor-title-row">
          <Title>Website editor</Title>
          <span className="workspace-crumb" aria-hidden="true">/</span>
          <strong className="workspace-page">{page.draft.meta?.label || pageId}</strong>
        </div>
        <div className="editor-topbar">
          <div className="editor-save-state" aria-live="polite" aria-atomic="true">
            <span className={busy ? 'checking-dot' : current.unsaved || unconfirmed ? 'dirty-dot' : 'saved-dot'} />
            {draftStatus()}
            {publication && !showPublication && !busy && !unconfirmed && <small>{publication}</small>}
          </div>
          <div className="editor-toolbar-actions">
            <div className="mode-switch" data-view-only role="group" aria-label="Editing mode">
              <button type="button" aria-pressed={!advanced} onClick={() => setAdvanced(false)}>Simple</button>
              <button type="button" aria-pressed={advanced} onClick={() => setAdvanced(true)}>Advanced</button>
            </div>
            <button
              className="button-secondary"
              aria-pressed={compare}
              data-view-only
              onClick={() => setCompare(!compare)}
              title="Show the live page next to your changes"
            >
              Before and after
            </button>
            <button
              className="button-secondary"
              disabled={!editable || !page.past.length}
              onClick={() => history('undo')}
              title="Undo (Ctrl/Cmd+Z)"
            >
              <EditorIcon name="undo" size={17} /><span className="visually-hidden">Undo</span>
            </button>
            <button
              className="button-secondary"
              disabled={!editable || !page.future.length}
              onClick={() => history('redo')}
              title="Redo (Ctrl/Cmd+Shift+Z)"
            >
              <EditorIcon name="redo" size={17} /><span className="visually-hidden">Redo</span>
            </button>
            <details
              className="editor-restore-menu"
              onKeyDown={(event) => {
                if (event.key === 'Escape') {
                  event.currentTarget.removeAttribute('open');
                  event.currentTarget.querySelector('summary')?.focus();
                }
              }}
            >
              <summary ref={restoreMenu} aria-label="Restore" title="Restore a previous version"><EditorIcon name="history" size={17} /><span>Restore</span></summary>
              <div className="editor-recovery">
                <h3>Revert page changes</h3>
                <button
                  className="button-secondary"
                  disabled={!editable || !dirty}
                  onClick={(event) => {
                    setRevertTarget('saved');
                    event.currentTarget.closest('details')?.removeAttribute('open');
                  }}
                >
                  Revert to saved draft
                </button>
                <button
                  className="button-secondary"
                  disabled={!canRestorePublic}
                  onClick={(event) => {
                    setRevertTarget('published');
                    event.currentTarget.closest('details')?.removeAttribute('open');
                  }}
                >
                  Restore {recoverySource}
                </button>
                <p className="editor-hint">
                  Restoring changes only the draft. You can undo it.
                </p>
              </div>
            </details>
            {hasPublicPage && (
              <a
                className="editor-site-link"
                href={hostedEditor ? '#' + page.published.meta?.slug : current.href}
                title="View public page"
                target={hostedEditor ? '_blank' : undefined}
                rel={hostedEditor ? 'noopener' : undefined}
                aria-label={hostedEditor ? 'View public page in a new tab' : 'View public page'}
              >
                <EditorIcon name="external" /> <span>View public page</span>
              </a>
            )}
            <button
              ref={saveButton}
              className="button-secondary editor-save"
              disabled={!canSave}
              onClick={save}
              title="Save private draft (⌘/Ctrl S)"
            >
              Save draft
            </button>
            <button
              className="editor-publish"
              disabled={!canPublish}
              aria-describedby={unapproved.length ? 'editor-photos' : undefined}
              onClick={() => {
                if (hostedEditor) return void persist(true);
                publishPage(pageId);
                setNotice('Saved revision published to the local demo. Nothing deployed or saved to a server.');
              }}
            >
              {!hostedEditor ? 'Publish (demo)' :
                saveFirst && canPublish ? 'Save & publish' : 'Publish'}
            </button>
          </div>
        </div>
      </header>
      {!!unapproved.length && (
        <div className="editor-review" id="editor-photos" data-expanded={reviewOpen}>
          <EditorIcon name="alert" size={15} />
          <button type="button" className="review-toggle" disabled={state.role === 'Viewer'} aria-expanded={reviewOpen}
            onClick={() => setReviewOpen(!reviewOpen)}>
            {unapproved.length === 1 ? '1 photo needs review' : unapproved.length + ' photos need review'}
            <EditorIcon name="arrow" size={14} />
          </button>
          <span>
            {unapproved.length === 1 ? '1 photo needs review' : unapproved.length + ' photos need review'}{' '}
            before publishing
          </span>
          {unapproved.map((s) => (
            <button type="button" key={s.id} disabled={!editable} onClick={() => reviewPhoto(s)}>
              {s.name}
            </button>
          ))}
        </div>
      )}
      <p className="editor-notice" role="status" data-tone={unconfirmed ? 'warning' : feedback.saved && notice && !errors.length ? 'success' : undefined}>
        {page.linked
          ? 'Read only. Linked media or field evidence requires source review.'
          : errors[0] || notice || ''}
        {delivery.reloadRequired ? <button type="button" className="verify-live" disabled={busy}
          onClick={() => window.location.reload()}>Reload editor</button> : unconfirmed && <button type="button" className="verify-live" disabled={busy} onClick={recheck}>
          Check live version
        </button>}
      </p>
      {revertTarget && (
        <div className="editor-revert-confirm" role="group" aria-label="Confirm draft restore">
          <p>
            Replace this draft with the {revertTarget === 'saved' ? 'last saved version' : recoverySource}?
            The public page stays unchanged. You can undo this.
          </p>
          <button
            disabled={revertTarget === 'saved' ? !editable || !dirty : !canRestorePublic}
            onClick={() => {
              changePage(pageId, () => page[revertTarget]);
              setNotice('Draft restored. The public page is unchanged. You can undo this.');
              setRevertTarget(null);
              restoreMenu.current?.focus();
            }}
          >
            Restore draft
          </button>
          <button
            autoFocus
            className="button-secondary"
            onClick={() => {
              setRevertTarget(null);
              restoreMenu.current?.focus();
            }}
          >
            Cancel restore
          </button>
        </div>
      )}
      <div className="editor-panel-tabs" role="group" aria-label="Editor panels">
        {['pages', 'canvas', 'inspector'].map((tab) => (
          <button
            disabled={busy || state.role === 'Viewer'}
            key={tab}
            aria-pressed={panel === tab}
            onClick={() => { setPanel(tab); setFocused(false); }}
          >
            <EditorIcon name={tab === 'pages' ? 'layers' : tab === 'inspector' ? 'inspect' : 'frame'} />{tab}
          </button>
        ))}
      </div>
      <div className="editor-layout">
        <aside className="editor-outline" aria-label="Pages and sections">
          <label className="editor-field page-switch">
            <span><EditorIcon name="page" />Page</span>
            <select
              aria-label="Page"
              disabled={busy}
              value={pageId}
              onChange={(e) => {
                choosePage(e.target.value);
                setInsert(false);
              }}
            >
              {pages.map((p) => (
                <option value={p.id} key={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="button-secondary" disabled={!editable || pageId !== 'home'} aria-pressed={!!header}
            title={pageId === 'home' ? 'Edit the header shown on every page' : 'The header is the same on every page. Open the Home page to edit it.'}
            onClick={() => { scrollSection(); selectHeader('login'); }}>{pageId === 'home' ? 'Edit header' : 'Header: edit on Home'}</button>
          <PageTools
            hosted={hostedEditor}
            pageId={pageId}
            select={choosePage}
            readOnly={!editable}
            notice={setNotice}
          />
          <div className="editor-outline-heading">
            <h2><EditorIcon name="layers" /> Layers</h2>
            <span>{page.draft.sections.length}</span>
          </div>
          <ol className="section-outline">
            {page.draft.sections.map((section, i) => (
              <li
                key={section.id}
                draggable={editable && i > 0}
                onDragStart={(event) => {
                  event.dataTransfer.setData('text/plain', section.id);
                  event.dataTransfer.effectAllowed = 'move';
                }}
                onDragOver={(event) => {
                  if (editable && i > 0) event.preventDefault();
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  if (!editable) return;
                  const from = page.draft.sections.findIndex(
                    (s) => s.id === event.dataTransfer.getData('text/plain'),
                  );
                  move(from, i);
                }}
              >
                <div className="section-row" data-current={section.id === selected.id}>
                  <button
                    disabled={!editable}
                    type="button"
                    className="section-choose"
                    title={i ? 'Drag to reorder or use Arrange in the inspector' : 'The welcome section stays first'}
                    aria-pressed={section.id === selected.id}
                    onClick={() => {
                      focusSection(section.id);
                      setPanel('inspector');
                    }}
                  >
                    <span className="section-grip" aria-hidden="true">
                      <EditorIcon name={section.hidden ? 'hidden' : 'frame'} size={15} />
                    </span>
                    <span>
                      {section.name}
                      {section.hidden && <small className="visually-hidden">Hidden on page</small>}
                    </span>
                  </button>
                  {section.id === selected.id && !!catalog.length && (
                    <button type="button" className="layer-toggle" disabled={!editable} aria-expanded={collapsed !== section.id}
                      aria-label={`Toggle layers in ${section.name}`}
                      onClick={() => setCollapsed(collapsed === section.id ? null : section.id)}>
                      <EditorIcon name="arrow" size={14} />
                    </button>
                  )}
                </div>
                {section.id === selected.id && collapsed !== section.id && !!catalog.length && (
                  <LayerList items={catalog} selected={selectionIds} choose={selectLayer} disabled={!editable} />
                )}
              </li>
            ))}
          </ol>
          <button
            className="insert-toggle button-secondary"
            disabled={!editable || page.draft.sections.length >= 24}
            aria-expanded={insert}
            onClick={() => setInsert(!insert)}
          >
            + Add section
          </button>
          {insert && (
            <div className="section-library">
              <h3>Insert after selection</h3>
              {addableKinds.map((kind) => (
                <button
                  key={kind}
                  disabled={!editable}
                  className="button-secondary"
                  onClick={() => add(kind)}
                >
                  {kindNames[kind]}{' '}
                  <span aria-hidden="true">+</span>
                </button>
              ))}
            </div>
          )}
          <div className="editor-site-tools">
            <a className="editor-site-link" href="#/admin/home">
              <EditorIcon name="back" /> Back to workspace
            </a>
            {hostedEditor && (
              <a className="editor-site-link" href="#/admin/settings?task=website&media=header-logo">
                <EditorIcon name="image" /> Logos and menu photos
              </a>
            )}
            {hostedEditor && (
              <a className="editor-site-link" href="#/admin/settings?task=website">
                <EditorIcon name="menu" /> Navigation and footer
              </a>
            )}
            {!hostedEditor && (
              <>
                <button
                  className="button-secondary"
                  disabled={!editable}
                  aria-expanded={toolsOpen}
                  onClick={() => setToolsOpen(!toolsOpen)}
                >
                  Website tools
                </button>
                <button
                  className="button-secondary"
                  disabled={!editable}
                  aria-expanded={toolsOpen}
                  onClick={() => setToolsOpen(true)}
                >
                  Navigation
                </button>
              </>
            )}
          </div>
        </aside>
        <section className="editor-stage" aria-label="Page canvas">
          <div className="canvas-toolbar">
            <CanvasSettings {...{ width, height, setWidth, setHeight, canvasOptions, setCanvasOptions }} />
            <div className="device-controls" role="group" aria-label="Preview size">
              {(
                [
                  [1280, 'Desktop'],
                  [768, 'Tablet'],
                  [390, 'Mobile'],
                ] as const
              ).map(([size, label]) => (
                <button
                  key={size} title={label} aria-label={label}
                  disabled={busy || state.role === 'Viewer'}
                  aria-pressed={width === size}
                  onClick={() => {
                    setWidth(size);
                    setHeight(size === 390 ? 844 : size === 768 ? 1024 : 900);
                  }}
                >
                  <EditorIcon name={size === 1280 ? 'desktop' : size === 768 ? 'tablet' : 'mobile'} size={17} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
            <button
              className="preview-toggle"
              title={inspect ? 'Preview mode' : 'Back to editing'}
              aria-label={inspect ? 'Preview mode' : 'Back to editing'}
              disabled={busy || state.role === 'Viewer'}
              aria-pressed={!inspect}
              onClick={() => { setMarquee(false); setInspect(!inspect); }}
            >
              <EditorIcon name={inspect ? 'preview' : 'edit'} />
              <span>{inspect ? 'Preview' : 'Edit'}</span>
            </button>
          </div>
          <a
            className="skip-canvas"
            href="#selected-section"
            onClick={(e) => {
              e.preventDefault();
              setFocused(false);
              setPanel('inspector');
              requestAnimationFrame(() => document.querySelector<HTMLElement>('#selected-section')?.focus());
            }}
          >
            Skip preview to inspector
          </a>
          {compare && (
            <div className="compare-grid">
              <div>
                <h3 className="compare-label">Before: live page</h3>
                <PreviewFrame width={width} height={height}>
                  <Layout pageHeader={sharedHeader(false)} path={page.published.meta?.slug || '/'} onReset={() => {}} preview>
                    <RenderEditorPage id={pageId} document={page.published} />
                  </Layout>
                </PreviewFrame>
              </div>
              <div>
                <h3 className="compare-label">After: your changes</h3>
                <PreviewFrame width={width} height={height}>
                  <Layout pageHeader={sharedHeader(true)} path={page.draft.meta?.slug || '/'} onReset={() => {}} preview>
                    <RenderEditorPage id={pageId} document={page.draft} />
                  </Layout>
                </PreviewFrame>
              </div>
            </div>
          )}
          {!compare && (
          <>
          <PreviewFrame width={width} height={height} inspect={inspect && editable}
            tools={state.role === 'Viewer' ? undefined : { focused, toggleFocus: () => setFocused(!focused), marquee, setMarquee }}>
            <PreviewContext.Provider
              value={{
                canvasOptions,
                history,
                page: pageId,
                document: page.draft,
                breakpoint: breakpointFor(width),
                transform: transformElement,
                selected: selected.id,
                element: element?.id,
                catalog: setCatalog,
                inspect: inspect && editable,
                select: (id) => {
                  setSelectedId(id);
                  setElement(null);
                  setPhotoId(null);
                  setPanel('inspector');
                },
                marquee,
                selectionIds,
                selectMany,
                activateElement,
                headerTools: { selected: header, select: selectHeader, arrange: order => {
                  const value = page.draft.header;
                  changeHeader({ ...value, layout: { ...value?.layout, [breakpointFor(width)]: order } });
                } },
                toggleElement,
                dropPhoto,
                selectElement: (id, item) => selectMany(id, [item], false, !item.screenReaderOnly),
                editText,
              }}
            >
              <Layout pageHeader={sharedHeader(true)} path={page.draft.meta?.slug || '/'} onReset={() => {}} preview>
                <RenderEditorPage id={pageId} document={page.draft} />
              </Layout>
            </PreviewContext.Provider>
          </PreviewFrame>
          </>
          )}
          {inline && (
            <CanvasText
              item={inline}
              close={(text) => {
                if (text !== undefined && text !== inline.initial && selected.id === inline.section)
                  changeText(inline.element, text);
                setInline(null);
              }}
            />
          )}
          <p className="canvas-caption motion-caption">
            Drag to set a point. Arrows fine-tune it. Shift moves 10 units. Escape cancels a drag.
          </p>
          <p className="canvas-caption layout-caption">
            {!inspect
              ? 'Preview only: navigation stays in the editor.'
              : marquee
                ? 'Drag across items in one section. Choose Box select again to cancel.'
                : selectionIds.length > 1
                  ? 'Drag to move together. Shift-click to change the selection. Ctrl or ⌘ + G groups it.'
                  : element && element.kind !== 'image'
                ? `Arrows move 1 px. Shift + arrows move 10 px. ${element.kind === 'text' && !protectedText(selected) ? 'Enter edits text. ' : ''}Esc selects the section.`
                : 'Double-click text to edit. Click a photo to edit it. Drag across it or Shift-click to select items.'}
          </p>
        </section>
        <aside className="editor-inspector" aria-label="Section inspector">
          <datalist id="editor-page-links">
            <option value="#/login">Login</option>
            {pages.filter(row => !state.editor[row.id].draft.meta?.archived).map(row =>
              <option key={row.id} value={row.href}>{row.label}</option>)}
          </datalist>
          {header ? <HeaderInspector selected={header} header={page.draft.header} settings={state.site.draft}
            breakpoint={breakpointFor(width)} select={selectHeader} change={changeHeader}
            close={() => setElement(null)} move={moveButton} targets={targets} disabled={!editable} /> : <>
          <div className="inspector-heading">
            <div className="selection-identity">
              <h2 id="selected-section" tabIndex={-1}>
                <EditorIcon name={element?.kind === 'image' ? 'image' : element ? 'layers' : 'frame'} />
                <span>{selected.name}</span>
              </h2>
              {element && <span title={layerName(element)}>{selectionIds.length > 1
                ? selectionIds.length + ' selected' : layerName(element)}</span>}
            </div>
            {element && (
              <button
                className="button-secondary"
                onClick={() => {
                  setElement(null);
                  setPhotoId(null);
                }}
                disabled={!editable}
              >
                Section
              </button>
            )}
          </div>
          {selected.slot === 'intro' && page.draft.template === 'home' && !element && editable && inspect && !selected.hidden && (
            <div className="mission-shortcuts" role="group" aria-label="Mission animation">
              {catalog.filter(item => item.id === 'mission-copy' || item.id === 'mission-video').map(item => (
                <button type="button" key={item.id} className="button-secondary" onClick={() => animateMission(item)}>
                  {item.id === 'mission-copy' ? 'Animate text' : 'Animate video'}
                </button>
              ))}
            </div>
          )}
          {!!catalog.length && (
            <label className="editor-field">
              Elements
              <select
                aria-label="Elements"
                disabled={!editable}
                value={element?.id || ''}
                onChange={(e) => {
                  const item = catalog.find((item) => item.id === e.target.value);
                  if (item) selectItem(selected.id, item);
                  else {
                    setElement(null);
                    setPhotoId(null);
                  }
                }}
              >
                <option value="">Choose an element, or click it</option>
                {catalog.map((item) => (
                  <option key={item.id} value={item.id}>
                    {layerName(item)}
                  </option>
                ))}
              </select>
            </label>
          )}
          {editable && inspect && !inline && (
            <AddToSection sections={page.draft.sections.filter(row => !protectedSource(row) && !row.hidden).map(row => ({ id: row.id, name: row.name }))}
              current={selected.id} disabled={!editable} add={addPlaced} />
          )}
          {!element && Object.entries(selected.elements ?? {}).map(([id, item]) => item.hidden && !id.startsWith('auto-') &&
            <button key={id} className="button-secondary" disabled={!editable}
              onClick={() => { const next = { ...item }; delete next.hidden; setOverride(id, next); }}>
              Restore {item.text ?? id.replaceAll('-', ' ')}
            </button>)}
          {selectionTools}
          {advanced && element && !element.screenReaderOnly && (
            <MotionInspector
              key={[pageId, selected.id, element.id].join('/')}
              motion={override?.motion}
              direct={inspect && !marquee && !inline && !selected.hidden}
              defaultPath={getDefaultPath(pageId, selected.slot, element.id)}
              disabled={!editable}
              editText={element.kind === 'text' && selectionIds.length === 1 && !protectedText(selected)
                ? () => editText(selected.id, element) : undefined}
              showInspector={() => {
                setFocused(false);
                if (narrowCanvas()) setPanel('inspector');
                else requestAnimationFrame(() => document.querySelector<HTMLElement>('#selected-section')?.focus());
              }}
              targets={(phase) => {
                // Preview the coordinated row without selecting or editing the other column.
                const ids = phase === 'path' && selectionIds.length === 1 &&
                  getDefaultPath(pageId, selected.slot, element.id)
                  ? ['mission-copy', 'mission-video']
                  : selectionIds;
                return ids.flatMap(id => {
                  const node = previewDocument()?.querySelector<HTMLElement>(
                    `[data-section-id="${selected.id}"] [data-edit-id="${id}"]`,
                  );
                  if (!node) return [];
                  const motion = selected.elements?.[id]?.motion;
                  const path = motion?.path ?? getDefaultPath(pageId, selected.slot, id);
                  return [{ node, motion: { ...motion, path }, selected: selectionIds.includes(id) }];
                });
              }}
              showCanvas={() => { if (narrowCanvas()) setPanel('canvas'); }}
              target={() => previewDocument()?.querySelector<HTMLElement>(
                `[data-section-id="${selected.id}"] [data-edit-id="${element.id}"]`,
              )}
              change={(motion, phase) => update({ elements: applyMotion(selected, selectionIds, motion, phase) })}
            />
          )}
          {element && element.kind !== 'image' && (
            <div className="element-inspector">
              {protectedText(selected) && (
                <p className="editor-hint">
                  You can adjust the layout. Evidence and its links stay with the approved source.
                </p>
              )}
              {selectionIds.length > 1 && (
                <p className="editor-hint">Movement and animation apply to the selection. Text and appearance below apply to the primary element.</p>
              )}
              {!protectedText(selected) && element.kind !== 'decoration' && (
                <label className="editor-field">
                  Element text
                  <textarea
                    aria-label="Element text"
                    aria-invalid={missingLabel}
                    aria-describedby={missingLabel ? 'editor-label-error' : undefined}
                    readOnly={!editable}
                    maxLength={textLimit(element)}
                    value={
                      element.field
                        ? selected[element.field] || ''
                        : (selected.elements?.[element.id]?.text ?? element.text)
                    }
                    onChange={(e) => changeText(element, e.target.value)}
                  />
                  {missingLabel && (
                    <small className="editor-field-error" id="editor-label-error">
                      Add a visible label.
                    </small>
                  )}
                </label>
              )}
              {!protectedText(selected) && element.detail !== undefined && (
                <label className="editor-field">
                  {element.id.endsWith('-question') ? 'Answer text' : 'Description'}
                  <textarea maxLength={1200} readOnly={!editable} value={element.detail} onChange={e => {
                    const key = element.id.endsWith('-question') ? element.id.replace(/-question$/, '-answer') : element.id + '-detail';
                    setOverride(key, { ...selected.elements?.[key], text: e.target.value });
                  }} />
                </label>
              )}
              {!protectedText(selected) && element.href !== undefined && <>
                <label className="editor-field">
                  Link destination
                  <input list="editor-page-links" readOnly={!editable} aria-invalid={invalidLink}
                    aria-describedby="editor-link-help" placeholder="Use original action"
                    value={element.field === 'button' ? selected.href ?? '' : override?.href ?? element.href}
                    onChange={e => {
                      const href = e.target.value;
                      if (element.field === 'button') update({ href });
                      else {
                        const next: ElementValue = { ...override, href };
                        if (!href && !next.copy) delete next.href;
                        setOverride(element.id, next);
                      }
                    }}/>
                  <small id="editor-link-help" className={invalidLink ? 'editor-field-error' : undefined}>
                    Choose a page or enter an https:// link. Clear to restore the original action.
                  </small>
                </label>
                {selectionIds.length === 1 && !!element.href && <MoveLink key={element.id} targets={targets}
                  disabled={!editable} move={moveButton} text={element.text} href={element.href} />}
              </>}
              {(element.id.startsWith('auto-') || !!override?.copy) && !protectedSource(selected) && (
                <button type="button" className={override?.hidden ? 'button-secondary' : 'button-danger'} disabled={!editable}
                  onClick={() => {
                    if (override?.copy) {
                      const elements = { ...selected.elements };
                      delete elements[element.id];
                      update({ elements: Object.keys(elements).length ? elements : undefined });
                      setElement(null);
                      setNotice('Deleted. Undo brings it back.');
                    } else if (override?.hidden) {
                      setOverride(element.id, (({ hidden: _hidden, ...rest }) => rest)(override));
                    } else {
                      setOverride(element.id, { ...override, hidden: true });
                      setNotice('Removed from the page. Pick it in the Elements list and choose Show this element to bring it back, or press Undo.');
                    }
                  }}>
                  {override?.hidden ? 'Show this element' : 'Delete this element'}
                </button>
              )}
              <ElementInspector
                key={[pageId, selected.id, element.id, breakpointFor(width)].join('/')}
                element={element}
                value={selected.elements?.[element.id]}
                breakpoint={breakpointFor(width)}
                readOnly={!editable}
                change={(value) => {
                  const bp = breakpointFor(width);
                  const patch = value.layout?.[bp];
                  const prior = override?.layout?.[bp];
                  if (selectionIds.length > 1 && patch &&
                      ((patch.x !== undefined && prior?.x !== patch.x) ||
                       (patch.y !== undefined && prior?.y !== patch.y))) {
                    transformElement(selected.id, element.id, {
                      x: prior?.x !== patch.x ? patch.x : undefined,
                      y: prior?.y !== patch.y ? patch.y : undefined,
                    }, page.draft);
                  } else setOverride(element.id, value);
                }}
              />
              {advanced && <details className="inspector-fold">
                <summary>Align & space</summary>
                <AlignmentTools
                  key={`${pageId}-${selected.id}-${element.id}`}
                  element={element}
                  catalog={catalog.filter(canCombine)}
                  ids={selectionIds}
                  toggle={item => toggleElement(selected.id, item)}
                  readOnly={!editable}
                  arrange={arrangeElements}
                />
              </details>}
              {override?.copy === 'image' && (
                <label className="editor-field">
                  Picture
                  <select value={override.image} disabled={!editable}
                    onChange={event => setOverride(element.id, { ...override, image: event.target.value,
                      text: media.find(item => item.id === event.target.value)?.alt ?? override.text })}>
                    {media.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                  </select>
                </label>
              )}
              <button
                className="button-secondary"
                disabled={!editable || !selected.elements?.[element.id]}
                onClick={() => {
                  const value = selected.elements?.[element.id];
                  setOverride(element.id, value?.copy
                    ? { copy: value.copy, text: value.text, ...(value.metric ? { metric: value.metric } : {}), ...(value.image ? { image: value.image } : {}), ...(value.href ? { href: value.href } : {}) }
                    : undefined);
                  setElement(null);
                }}
              >
                {element.field ? 'Reset all screen styles' : 'Reset this element'}
              </button>
            </div>
          )}
          {!element && (
            <>
              {heroLabel && page.draft.template === 'home' && selected.slot === 'hero' && (
                <label className="editor-field">
                  Visible title
                  <textarea
                    aria-label="Visible title"
                    maxLength={textLimit(heroLabel)}
                    readOnly={!editable}
                    value={selected.elements?.[heroLabel.id]?.text ?? heroLabel.text}
                    onChange={(e) => changeText(heroLabel, e.target.value)}
                  />
                </label>
              )}
              {selected.fields.includes('title') && (
                <label className="editor-field">
                  {pageId === 'home' && selected.slot === 'hero'
                    ? 'Headline draft (screen readers)'
                    : 'Heading'}
                  <textarea
                    name="headline"
                    readOnly={!editable}
                    maxLength={160}
                    value={selected.title || ''}
                    onChange={(e) => update({ title: e.target.value })}
                  />
                  <small>{selected.title?.length || 0}/160</small>
                </label>
              )}
              {selected.fields.includes('body') && (
                <label className="editor-field">
                  {pageId === 'home' && selected.slot === 'hero'
                    ? 'Supporting text (screen readers)'
                    : 'Supporting text'}
                  <textarea
                    readOnly={!editable}
                    maxLength={1200}
                    value={selected.body || ''}
                    onChange={(e) => update({ body: e.target.value })}
                  />
                </label>
              )}
            </>
          )}
          {selected.kind === 'cta' && (!element || element.field === 'button') && (
            <>
              {!element && (
                <label className="editor-field">
                  Button label
                  <input
                    readOnly={!editable}
                    maxLength={60}
                    value={selected.button || ''}
                    onChange={(e) => update({ button: e.target.value })}
                  />
                </label>
              )}
              <label className="editor-field">
                Button destination
                <select
                  disabled={!editable}
                  value={selected.href}
                  onChange={(e) => update({ href: e.target.value })}
                >
                  {destinations.map(([href, label]) => (
                    <option key={href} value={href}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}
          {!element && !selected.fields.length && !catalog.length && (
            <div className="protected-content">
              <strong>Connected content</strong>
              <p>
                This component keeps its approved links, source labels and data rules. You can arrange it, but
                cannot type over impact figures or attribution.
              </p>
            </div>
          )}
          {element?.photo && element.photo.id === (element.id === 'field-image'
            ? selected.image ?? element.photoKey : selected.pictures?.[element.id] ?? element.photoKey) && (
              <PhotoFraming
                key={[pageId, selected.id, element.photo.id, breakpointFor(width)].join('/')}
                photo={element.photo}
                breakpoint={breakpointFor(width)}
                value={selected.elements?.[element.id]}
                disabled={!editable}
                change={(value) => setOverride(element.id, value)}
              />
            )}
          {element?.kind === 'image' && !protectedSource(selected) && (
            <ElementLook value={selected.elements?.[element.id]} breakpoint={breakpointFor(width)} readOnly={!editable} photo
              change={value => setOverride(element.id, value)} />
          )}
          {catalog.filter(item => item.kind === 'image' && item.id !== 'field-image' &&
            (!element || item.id === element.id)).map(item => (
            <ImagePicker key={[pageId, selected.id, item.id, !!element].join('/')}
              kind="photo" label={item.text || item.id} disabled={!editable} original={item.photoKey}
              value={selected.pictures?.[item.id]} onChange={image => {
                if (image === selected.pictures?.[item.id]) return;
                update(replacePhoto(selected, image, item.id));
                setNotice('Picture updated in the draft. Publish to show it on the website.');
              }} />
          ))}
          {(!element || element.id === 'field-image') &&
            (selected.fields.includes('image') ||
              catalog.some((item) => item.id === 'field-image') ||
              !!selected.image) && (
              <details
                className="editor-media"
                key={pageId + '/' + selected.id}
                open={photoId === selected.id}
                onToggle={(e) => {
                  if (e.currentTarget.open) setPhotoId(selected.id);
                  else setPhotoId(null);
                }}
              >
                <summary>Image library</summary>
                <PhotoReview
                  section={selected}
                  images={images}
                  disabled={!editable}
                  apply={(image) => {
                    if (image === selected.image) return;
                    update(replacePhoto(selected, image));
                    setNotice('Photo updated in the draft. Undo restores the previous photo and framing.');
                  }}
                />
              </details>
            )}
          {!element && (
            <>
              {
                <>
                  <div className="inspector-divider" />
                  <h3>Layout</h3>
                  <label className="editor-field">
                    Color theme
                    <select
                      disabled={!editable}
                      value={selected.theme}
                      onChange={(e) => update({ theme: e.target.value as SectionData['theme'] })}
                    >
                      <option value="original">Original design</option>
                      <option value="light">Light</option>
                      <option value="blue">Soft blue</option>
                      <option value="sand">Sand</option>
                      <option value="navy">Navy</option>
                    </select>
                  </label>
                  <label className="editor-field">
                    Section spacing
                    <select
                      disabled={!editable}
                      value={selected.spacing}
                      onChange={(e) => update({ spacing: e.target.value as SectionData['spacing'] })}
                    >
                      <option value="original">Original spacing</option>
                      <option value="compact">Compact</option>
                      <option value="roomy">Roomy</option>
                    </select>
                  </label>
                </>
              }
              <ResponsiveControls section={selected} width={width} update={update} readOnly={!editable} />
              <div className="inspector-divider" />
              <h3>Arrange</h3>
              <div className="arrange-buttons">
                <button
                  className="button-secondary"
                  disabled={!editable || index <= 1}
                  onClick={() => move(index, index - 1)}
                >
                  Move up
                </button>
                <button
                  className="button-secondary"
                  disabled={!editable || index === 0 || index === page.draft.sections.length - 1}
                  onClick={() => move(index, index + 1)}
                >
                  Move down
                </button>
                <button
                  className="button-secondary"
                  disabled={!editable || index === 0 || page.draft.sections.length >= 24}
                  onClick={duplicate}
                >
                  Duplicate
                </button>
                <button
                  className="button-secondary"
                  disabled={!editable || index === 0}
                  onClick={() => {
                    update({ hidden: !selected.hidden });
                    setNotice(selected.hidden ? 'Section shown in draft.' : 'Section hidden in draft.');
                  }}
                >
                  {selected.hidden ? 'Show section' : 'Hide section'}
                </button>
                <button
                  className="button-secondary editor-remove"
                  disabled={!editable || index === 0}
                  onClick={remove}
                >
                  Remove section
                </button>
              </div>
            </>
          )}
          <details className="editor-history">
            <summary>
              Version history <span>{page.revisions.length}</span>
            </summary>
            {hostedEditor && !!page.publishedRevision && !unconfirmed && (
              <button className="button-secondary" type="button" disabled={busy} onClick={recheck}>
                Check live version
              </button>
            )}
            <p>{page.revisions.length ? 'Restoring only changes the draft. Save and publish to apply it.' :
              'Save your first draft to start version history.'}</p>
            {[...page.revisions].reverse().map((revision) => (
              <div className="revision-row" key={revision.id}>
                <strong>
                  Version {revision.id}
                  {page.publishedRevision === revision.id ? ' · ' + (busy ? 'Checking' : publishedState) : ''}
                </strong>
                <small>
                  {revision.actor} · {timestamp(revision.at)}
                </small>
                <button
                  className="button-secondary"
                  disabled={!editable}
                  onClick={() => {
                    changePage(pageId, () => revision.document);
                    setNotice(
                      'Revision restored to draft; save it before publishing. Withdrawn media stays hidden.',
                    );
                  }}
                >
                  Restore revision {revision.id} to draft
                </button>
              </div>
            ))}
          </details>
          {!!errors.length && (
            <div className="editor-validation">
              <h3>Before publishing</h3>
              <ul>
                {errors.map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
            </div>
          )}
          <p className="editor-hint editor-session-note">
            {hostedEditor
              ? 'Save draft keeps changes private. Publish updates the live page.'
              : 'Edits stay in this session. Reload or Reset erases edits. Publishing changes this local preview, not GitHub or the live website.'}
          </p>
          </>}
        </aside>
      </div>
      {!hostedEditor && (
        <aside className="editor-utilities" aria-label="Website tools" hidden={!toolsOpen}>
          <div className="editor-tools-heading">
            <h2>Website tools</h2>
            <button disabled={!editable} className="button-secondary" onClick={() => setToolsOpen(false)}>
              Close tools
            </button>
          </div>
          <SiteSettingsPanel readOnly={!editable} />
          <BackupTools readOnly={!editable} notice={setNotice} />
          <AutomationPanel
            readOnly={!editable}
            snapshot={() => ({
              ...automationSnapshot(),
              visibleElements: Array.from(
                document
                  .querySelector<HTMLIFrameElement>('iframe[title="Website preview"]')
                  ?.contentDocument?.querySelectorAll<HTMLElement>('[data-edit-id]') || [],
              ).map((el) => ({
                pageId,
                sectionId: el.closest('[data-section-id]')?.getAttribute('data-section-id'),
                elementId: el.dataset.editId,
                text: el.textContent,
                href: el.getAttribute('href'),
              })),
            })}
            apply={applyAutomation}
          />
        </aside>
      )}
    </div>
    </EditorModeContext.Provider>
  );
}
