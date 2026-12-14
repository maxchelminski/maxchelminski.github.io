import * as THREE from 'three';
import {
  assertNever,
  type LandmarkEntry,
  type Project,
  type QualityMode,
} from '../types.ts';

type OverlayState =
  | { readonly kind: 'none' }
  | { readonly kind: 'profile' }
  | { readonly kind: 'index' }
  | { readonly kind: 'project'; readonly entry: LandmarkEntry };

export interface HudOptions {
  readonly entries: readonly LandmarkEntry[];
  readonly onSelect: (entry: LandmarkEntry) => void;
  readonly onReturnOverview: () => void;
  readonly onCycle: (delta: number) => void;
  readonly onToggleQuality: () => QualityMode;
}

export interface Hud {
  readonly setFocused: (entry: LandmarkEntry | null) => void;
  readonly setQualityLabel: (mode: QualityMode) => void;
  readonly closeOverlays: () => void;
  readonly onResize: () => void;
  readonly updateProjections: (
    camera: THREE.Camera,
    hoveredEntry: LandmarkEntry | null,
    focusedEntry: LandmarkEntry | null
  ) => void;
}

interface MarkerCache {
  readonly el: HTMLButtonElement;
  visible: boolean;
  transform: string;
  hovered: boolean;
  focused: boolean;
  dimmed: boolean;
}

interface HudDom {
  readonly markersLayer: HTMLDivElement;
  readonly drawer: HTMLElement;
  readonly indexModal: HTMLDivElement;
  readonly indexList: HTMLDivElement;
  readonly profilePopover: HTMLDivElement;
  readonly btnProfile: HTMLButtonElement;
  readonly mobileStepper: HTMLDivElement;
  readonly elStatus: HTMLSpanElement;
  readonly elTitle: HTMLHeadingElement;
  readonly elSubtitle: HTMLParagraphElement;
  readonly elDescription: HTMLParagraphElement;
  readonly elTags: HTMLDivElement;
  readonly elSimBlock: HTMLDivElement;
  readonly elSimControls: HTMLDivElement;
  readonly elArchiveBlock: HTMLDivElement;
  readonly elArchiveList: HTMLDivElement;
  readonly elLaunch: HTMLAnchorElement;
  readonly elRepo: HTMLAnchorElement;
  readonly btnQuality: HTMLButtonElement;
}

function requireEl<T extends HTMLElement>(id: string, ctor: new () => T): T {
  const el = document.getElementById(id);
  if (!(el instanceof ctor)) {
    throw new Error(`Missing or invalid element #${id}`);
  }
  return el;
}

function queryHudDom(): HudDom {
  return {
    markersLayer: requireEl('markers-layer', HTMLDivElement),
    drawer: requireEl('project-drawer', HTMLElement),
    indexModal: requireEl('index-modal', HTMLDivElement),
    indexList: requireEl('index-list', HTMLDivElement),
    profilePopover: requireEl('profile-popover', HTMLDivElement),
    btnProfile: requireEl('btn-profile', HTMLButtonElement),
    mobileStepper: requireEl('mobile-stepper', HTMLDivElement),
    elStatus: requireEl('drawer-status', HTMLSpanElement),
    elTitle: requireEl('drawer-title', HTMLHeadingElement),
    elSubtitle: requireEl('drawer-subtitle', HTMLParagraphElement),
    elDescription: requireEl('drawer-description', HTMLParagraphElement),
    elTags: requireEl('drawer-tags', HTMLDivElement),
    elSimBlock: requireEl('drawer-sim-block', HTMLDivElement),
    elSimControls: requireEl('drawer-sim-controls', HTMLDivElement),
    elArchiveBlock: requireEl('drawer-archive-block', HTMLDivElement),
    elArchiveList: requireEl('drawer-archive-list', HTMLDivElement),
    elLaunch: requireEl('drawer-launch', HTMLAnchorElement),
    elRepo: requireEl('drawer-repo', HTMLAnchorElement),
    btnQuality: requireEl('btn-quality', HTMLButtonElement),
  };
}

function statusOrder(project: Project): number {
  switch (project.status) {
    case 'LIVE':
      return 0;
    case 'WIP':
      return 1;
    case 'ARCHIVE':
      return 2;
    default:
      return assertNever(project);
  }
}

function indexLinkLabel(project: Project): string {
  switch (project.status) {
    case 'LIVE':
      return 'OPEN ↗';
    case 'WIP':
      return 'REPO (WIP) ↗';
    case 'ARCHIVE':
      return 'ALL REPOS ↗';
    default:
      return assertNever(project);
  }
}

function createIndexCard(
  entry: LandmarkEntry,
  onFocus: (target: LandmarkEntry) => void
): HTMLDivElement {
  const { project } = entry;
  const card = document.createElement('div');
  card.className = 'index-item';
  card.style.setProperty('--item-accent', project.accent);

  const sublinksHtml =
    project.status === 'ARCHIVE'
      ? `<div class="index-sublinks">${project.archiveLinks
          .map(
            (item) =>
              `<a href="${item.url}" target="_blank" rel="noopener noreferrer">${item.title} ↗</a>`
          )
          .join('')}</div>`
      : '';

  card.innerHTML = `
    <div class="drawer-meta-row">
      <span class="drawer-status" data-status="${project.status}">${project.status}</span>
      <span class="index-subtitle-inline">${project.subtitle}</span>
    </div>
    <h3>${project.title}</h3>
    <p>${project.description}</p>
    ${sublinksHtml}
    <div class="index-item-actions">
      <a class="index-open-link" href="${project.url}" target="_blank" rel="noopener noreferrer">${indexLinkLabel(project)}</a>
      <button type="button" data-focus-id="${project.id}">3D VIEW →</button>
    </div>
  `;

  const focusBtn = card.querySelector('[data-focus-id]');
  if (focusBtn instanceof HTMLButtonElement) {
    focusBtn.addEventListener('click', () => {
      onFocus(entry);
    });
  }
  return card;
}

function renderDrawer(dom: HudDom, entry: LandmarkEntry): void {
  const { project, instance } = entry;
  dom.drawer.style.setProperty('--drawer-accent', project.accent);
  dom.elStatus.textContent = project.status;
  dom.elStatus.setAttribute('data-status', project.status);
  dom.elTitle.textContent = project.title;
  dom.elSubtitle.textContent = project.subtitle;
  dom.elDescription.textContent = project.description;
  dom.elTags.innerHTML = project.tags.map((tag) => `<span class="tag-chip">${tag}</span>`).join('');
  dom.elLaunch.href = project.url;

  const launchText = dom.elLaunch.querySelector('span');
  dom.elSimControls.innerHTML = '';
  dom.elSimBlock.style.display = 'none';
  dom.elArchiveBlock.style.display = 'none';
  dom.elArchiveList.innerHTML = '';
  dom.elRepo.style.display = 'none';

  switch (project.status) {
    case 'LIVE': {
      if (launchText) launchText.textContent = 'OPEN PROJECT';
      if (project.repoUrl) {
        dom.elRepo.href = project.repoUrl;
        dom.elRepo.style.display = 'block';
      }
      if (project.simModes.length > 1) {
        dom.elSimBlock.style.display = 'flex';
        project.simModes.forEach((mode, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = idx === 0 ? 'sim-btn is-active' : 'sim-btn';
          btn.textContent = mode.label;
          btn.addEventListener('click', () => {
            dom.elSimControls.querySelectorAll('.sim-btn').forEach((b) => {
              b.classList.remove('is-active');
            });
            btn.classList.add('is-active');
            instance.setMode(mode.id);
          });
          dom.elSimControls.appendChild(btn);
        });
        const firstMode = project.simModes[0];
        if (firstMode) instance.setMode(firstMode.id);
      }
      break;
    }
    case 'WIP': {
      if (launchText) launchText.textContent = project.ctaLabel;
      break;
    }
    case 'ARCHIVE': {
      if (launchText) launchText.textContent = project.ctaLabel;
      dom.elArchiveBlock.style.display = 'flex';
      dom.elArchiveList.innerHTML = project.archiveLinks
        .map(
          (item) => `
            <a class="archive-item" href="${item.url}" target="_blank" rel="noopener noreferrer">
              <div class="archive-item-head">
                <span class="archive-item-title">${item.title}</span>
                <span class="archive-item-arrow" aria-hidden="true">↗</span>
              </div>
              <span class="archive-item-detail">${item.detail}</span>
            </a>
          `
        )
        .join('');
      break;
    }
    default:
      assertNever(project);
  }
}

function mountMarkers(
  dom: HudDom,
  entries: readonly LandmarkEntry[],
  onSelect: (entry: LandmarkEntry) => void
): { readonly markerMap: Map<string, MarkerCache>; readonly axisTags: HTMLDivElement[] } {
  const markerMap = new Map<string, MarkerCache>();
  const axisTags: HTMLDivElement[] = [];

  for (const entry of entries) {
    const { project } = entry;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'landmark-marker';
    btn.style.setProperty('--marker-accent', project.accent);
    const tagHtml =
      project.status === 'LIVE' ? '' : `<span class="marker-tag">${project.markerTag}</span>`;
    btn.innerHTML = `<span class="marker-row"><span class="marker-title">${project.title}</span>${tagHtml}</span>`;
    btn.addEventListener('click', (e: MouseEvent) => {
      e.stopPropagation();
      onSelect(entry);
    });
    dom.markersLayer.appendChild(btn);
    markerMap.set(project.id, {
      el: btn,
      visible: true,
      transform: '',
      hovered: false,
      focused: false,
      dimmed: false,
    });
  }

  for (let i = 0; i < 2; i++) {
    const tag = document.createElement('div');
    tag.className = 'axis-tag';
    tag.style.opacity = '0';
    dom.markersLayer.appendChild(tag);
    axisTags.push(tag);
  }

  return { markerMap, axisTags };
}

function bindHudControls(
  dom: HudDom,
  options: HudOptions,
  getOverlay: () => OverlayState,
  setOverlay: (next: OverlayState) => void,
  setQualityLabel: (mode: QualityMode) => void
): void {
  dom.btnProfile.addEventListener('click', (e: MouseEvent) => {
    e.stopPropagation();
    setOverlay(getOverlay().kind === 'profile' ? { kind: 'none' } : { kind: 'profile' });
  });
  requireEl('btn-close-profile', HTMLButtonElement).addEventListener('click', () => {
    setOverlay({ kind: 'none' });
  });
  dom.profilePopover.addEventListener('click', (e: MouseEvent) => {
    e.stopPropagation();
  });
  window.addEventListener('pointerdown', (e: PointerEvent) => {
    if (getOverlay().kind !== 'profile' || !(e.target instanceof Node)) return;
    if (!dom.profilePopover.contains(e.target) && !dom.btnProfile.contains(e.target)) {
      setOverlay({ kind: 'none' });
    }
  });

  requireEl('btn-close-drawer', HTMLButtonElement).addEventListener('click', options.onReturnOverview);
  requireEl('btn-overview', HTMLButtonElement).addEventListener('click', options.onReturnOverview);
  requireEl('btn-prev', HTMLButtonElement).addEventListener('click', () => {
    options.onCycle(-1);
  });
  requireEl('btn-next', HTMLButtonElement).addEventListener('click', () => {
    options.onCycle(1);
  });
  requireEl('btn-mob-prev', HTMLButtonElement).addEventListener('click', () => {
    options.onCycle(-1);
  });
  requireEl('btn-mob-next', HTMLButtonElement).addEventListener('click', () => {
    options.onCycle(1);
  });

  requireEl('btn-index', HTMLButtonElement).addEventListener('click', () => {
    setOverlay({ kind: 'index' });
  });
  requireEl('btn-close-index', HTMLButtonElement).addEventListener('click', () => {
    setOverlay({ kind: 'none' });
  });
  requireEl('btn-enter-3d', HTMLButtonElement).addEventListener('click', () => {
    setOverlay({ kind: 'none' });
  });
  dom.indexModal.addEventListener('click', (e: MouseEvent) => {
    if (e.target === dom.indexModal) setOverlay({ kind: 'none' });
  });

  dom.btnQuality.addEventListener('click', () => {
    setQualityLabel(options.onToggleQuality());
  });
}

function projectToScreen(
  vec: THREE.Vector3,
  camera: THREE.Camera,
  width: number,
  height: number
): { readonly inFront: boolean; readonly sx: number; readonly sy: number } {
  vec.project(camera);
  return {
    inFront: vec.z > -1 && vec.z < 1,
    sx: (vec.x * 0.5 + 0.5) * width,
    sy: (-vec.y * 0.5 + 0.5) * height,
  };
}

function updateAxisTags(
  axisTags: readonly HTMLDivElement[],
  tmpProj: THREE.Vector3,
  camera: THREE.Camera,
  focusedEntry: LandmarkEntry | null,
  viewport: { readonly width: number; readonly height: number }
): void {
  const anchors = focusedEntry?.instance.getAxisAnchors?.();
  if (!anchors) {
    for (const tag of axisTags) {
      if (tag.style.opacity !== '0') tag.style.opacity = '0';
    }
    return;
  }

  anchors.forEach((anchor, idx) => {
    const tag = axisTags[idx];
    if (!tag) return;
    const { inFront, sx, sy } = projectToScreen(
      tmpProj.copy(anchor.worldPos),
      camera,
      viewport.width,
      viewport.height
    );
    if (!inFront) {
      tag.style.opacity = '0';
      return;
    }
    const rx = Math.round(sx * 2) * 0.5;
    const ry = Math.round(sy * 2) * 0.5;
    tag.textContent = anchor.label;
    tag.style.color = anchor.color;
    tag.style.opacity = '0.92';
    tag.style.transform = `translate3d(${String(rx)}px, ${String(ry)}px, 0) translate(-50%, -50%)`;
  });
}

function syncMarkerClasses(
  cache: MarkerCache,
  hovered: boolean,
  focused: boolean,
  dimmed: boolean
): void {
  if (cache.hovered !== hovered) {
    cache.hovered = hovered;
    cache.el.classList.toggle('is-hovered', hovered);
  }
  if (cache.focused !== focused) {
    cache.focused = focused;
    cache.el.classList.toggle('is-focused', focused);
  }
  if (cache.dimmed !== dimmed) {
    cache.dimmed = dimmed;
    cache.el.classList.toggle('is-dimmed', dimmed);
  }
}

function updateMarkerElement(
  cache: MarkerCache,
  entry: LandmarkEntry,
  tmpProj: THREE.Vector3,
  camera: THREE.Camera,
  viewport: { readonly width: number; readonly height: number; readonly margin: number },
  hoveredEntry: LandmarkEntry | null,
  focusedEntry: LandmarkEntry | null
): void {
  const { position, labelOffset } = entry.project;
  tmpProj.set(
    position[0] + labelOffset[0],
    entry.groundY + labelOffset[1],
    position[2] + labelOffset[2]
  );
  const { inFront, sx, sy } = projectToScreen(tmpProj, camera, viewport.width, viewport.height);
  const inBounds =
    sx >= viewport.margin && sx <= viewport.width - viewport.margin && sy >= 56 && sy <= viewport.height - 40;
  const visible = inFront && inBounds;

  if (cache.visible !== visible) {
    cache.visible = visible;
    cache.el.style.display = visible ? 'flex' : 'none';
  }
  if (visible) {
    const transform = `translate3d(${String(Math.round(sx * 2) * 0.5)}px, ${String(Math.round(sy * 2) * 0.5)}px, 0) translate(-50%, -100%)`;
    if (cache.transform !== transform) {
      cache.transform = transform;
      cache.el.style.transform = transform;
    }
  }
  const focused = focusedEntry === entry;
  syncMarkerClasses(cache, hoveredEntry === entry, focused, focusedEntry !== null && !focused);
}

function mountIndexCards(
  indexList: HTMLDivElement,
  entries: readonly LandmarkEntry[],
  onFocus: (target: LandmarkEntry) => void
): void {
  const sortedEntries = [...entries].sort((a, b) => statusOrder(a.project) - statusOrder(b.project));
  for (const entry of sortedEntries) {
    indexList.appendChild(createIndexCard(entry, onFocus));
  }
}

export function createHud(options: HudOptions): Hud {
  const dom = queryHudDom();
  requireEl('mobile-bio-content', HTMLDivElement).innerHTML = requireEl(
    'profile-bio-content',
    HTMLDivElement
  ).innerHTML;
  const { markerMap, axisTags } = mountMarkers(dom, options.entries, options.onSelect);
  const tmpProj = new THREE.Vector3();
  const viewport = {
    width: window.innerWidth,
    height: window.innerHeight,
    margin: window.innerWidth < 640 ? 24 : -50,
  };
  let overlay: OverlayState = { kind: 'none' };

  function setOverlay(next: OverlayState): void {
    overlay = next;
    const isProfile = next.kind === 'profile';
    const isIndex = next.kind === 'index';
    const isProject = next.kind === 'project';

    dom.profilePopover.classList.toggle('is-open', isProfile);
    dom.profilePopover.setAttribute('aria-hidden', String(!isProfile));
    dom.btnProfile.setAttribute('aria-expanded', String(isProfile));
    dom.indexModal.classList.toggle('is-open', isIndex);
    dom.indexModal.setAttribute('aria-hidden', String(!isIndex));
    if (next.kind === 'project') renderDrawer(dom, next.entry);
    dom.drawer.classList.toggle('is-open', isProject);
    dom.drawer.setAttribute('aria-hidden', String(!isProject));
    dom.mobileStepper.classList.toggle('is-hidden', isProject);
  }

  function setQualityLabel(mode: QualityMode): void {
    const label = dom.btnQuality.querySelector('.label');
    if (label) label.textContent = mode === 'eco' ? 'ECO' : 'HIGH';
  }

  mountIndexCards(dom.indexList, options.entries, (target) => {
    setOverlay({ kind: 'none' });
    options.onSelect(target);
  });
  bindHudControls(dom, options, () => overlay, setOverlay, setQualityLabel);

  const isPortraitMobile = viewport.width < 760 && viewport.height > viewport.width;
  setOverlay(isPortraitMobile ? { kind: 'index' } : { kind: 'profile' });

  return {
    setFocused(entry: LandmarkEntry | null): void {
      setOverlay(entry ? { kind: 'project', entry } : { kind: 'none' });
    },
    setQualityLabel,
    closeOverlays(): void {
      if (overlay.kind === 'profile' || overlay.kind === 'index') {
        setOverlay({ kind: 'none' });
      }
    },
    onResize(): void {
      viewport.width = window.innerWidth;
      viewport.height = window.innerHeight;
      viewport.margin = viewport.width < 640 ? 24 : -50;
    },
    updateProjections(
      camera: THREE.Camera,
      hoveredEntry: LandmarkEntry | null,
      focusedEntry: LandmarkEntry | null
    ): void {
      for (const entry of options.entries) {
        const cache = markerMap.get(entry.project.id);
        if (cache) {
          updateMarkerElement(cache, entry, tmpProj, camera, viewport, hoveredEntry, focusedEntry);
        }
      }
      updateAxisTags(axisTags, tmpProj, camera, focusedEntry, viewport);
    },
  };
}
