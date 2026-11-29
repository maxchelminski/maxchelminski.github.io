import * as THREE from 'three';

/**
 * Manages projected 3D labels, the focus project drawer, the profile bio popover,
 * and the responsive 2D Directory (which also serves as the clean default landing view on mobile portrait).
 */
export class HudController {
  constructor({
    entries,
    onSelect,
    onReturnOverview,
    onCycle,
    onToggleSound,
    onToggleQuality,
  }) {
    this.entries = entries;
    this.onSelect = onSelect;
    this.onReturnOverview = onReturnOverview;
    this.onCycle = onCycle;

    this.markersLayer = document.getElementById('markers-layer');
    this.drawer = document.getElementById('project-drawer');
    this.indexModal = document.getElementById('index-modal');
    this.indexList = document.getElementById('index-list');
    this.profilePopover = document.getElementById('profile-popover');
    this.btnProfile = document.getElementById('btn-profile');
    this.mobileStepper = document.getElementById('mobile-stepper');

    this.elStatus = document.getElementById('drawer-status');
    this.elTitle = document.getElementById('drawer-title');
    this.elSubtitle = document.getElementById('drawer-subtitle');
    this.elDescription = document.getElementById('drawer-description');
    this.elTags = document.getElementById('drawer-tags');
    this.elSimBlock = document.getElementById('drawer-sim-block');
    this.elSimControls = document.getElementById('drawer-sim-controls');
    this.elArchiveBlock = document.getElementById('drawer-archive-block');
    this.elArchiveList = document.getElementById('drawer-archive-list');
    this.elLaunch = document.getElementById('drawer-launch');
    this.elRepo = document.getElementById('drawer-repo');

    this.btnSound = document.getElementById('btn-sound');
    this.btnQuality = document.getElementById('btn-quality');

    this.markerMap = new Map();
    this.axisTags = [];
    this.tmpProj = new THREE.Vector3();

    this._buildMarkers();
    this._buildIndexModal();
    this._bindButtons(onToggleSound, onToggleQuality);

    // Default narrow portrait mobile devices cleanly to the editorial directory
    if (window.innerWidth < 760 && window.innerHeight > window.innerWidth) {
      this.openIndex();
    }
  }

  _buildMarkers() {
    for (const entry of this.entries) {
      const { project } = entry;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'landmark-marker';
      btn.style.setProperty('--marker-accent', project.accent);
      const tagHtml = project.markerTag
        ? `<span class="marker-tag">${project.markerTag}</span>`
        : '';
      btn.innerHTML = `<span class="marker-row"><span class="marker-title">${project.title}</span>${tagHtml}</span>`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.onSelect(entry);
      });
      this.markersLayer.appendChild(btn);
      this.markerMap.set(project.id, btn);
    }

    for (let i = 0; i < 2; i++) {
      const tag = document.createElement('div');
      tag.className = 'axis-tag';
      tag.style.opacity = '0';
      this.markersLayer.appendChild(tag);
      this.axisTags.push(tag);
    }
  }

  _buildIndexModal() {
    this.indexList.innerHTML = '';
    // Display LIVE featured projects first in the directory, followed by WIP and ARCHIVE
    const orderRank = { LIVE: 0, WIP: 1, ARCHIVE: 2 };
    const sortedEntries = [...this.entries].sort(
      (a, b) => (orderRank[a.project.status] ?? 9) - (orderRank[b.project.status] ?? 9)
    );

    for (const entry of sortedEntries) {
      const { project } = entry;
      const card = document.createElement('div');
      card.className = 'index-item';
      card.style.setProperty('--item-accent', project.accent);

      const linkLabel =
        project.status === 'WIP'
          ? 'REPO (WIP) ↗'
          : project.status === 'ARCHIVE'
            ? 'ALL REPOS ↗'
            : 'OPEN ↗';

      const linkHtml = project.url
        ? `<a class="index-open-link" href="${project.url}" target="_blank" rel="noopener noreferrer">${linkLabel}</a>`
        : `<span class="index-upcoming">${project.status}</span>`;

      const archivePreviewHtml =
        project.archiveLinks && project.archiveLinks.length > 0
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
        ${archivePreviewHtml}
        <div class="index-item-actions">
          ${linkHtml}
          <button type="button" data-focus-id="${project.id}">3D VIEW →</button>
        </div>
      `;

      card.querySelector('[data-focus-id]').addEventListener('click', () => {
        this.closeIndex();
        this.onSelect(entry);
      });
      this.indexList.appendChild(card);
    }
  }

  _bindButtons(onToggleSound, onToggleQuality) {
    this.btnProfile.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleProfile();
    });
    document.getElementById('btn-close-profile').addEventListener('click', () => {
      this.closeProfile();
    });
    this.profilePopover.addEventListener('click', (e) => {
      e.stopPropagation();
    });
    window.addEventListener('pointerdown', (e) => {
      if (
        this.profilePopover.classList.contains('is-open') &&
        !this.profilePopover.contains(e.target) &&
        !this.btnProfile.contains(e.target)
      ) {
        this.closeProfile();
      }
    });

    document.getElementById('btn-close-drawer').addEventListener('click', () => this.onReturnOverview());
    document.getElementById('btn-overview').addEventListener('click', () => this.onReturnOverview());
    document.getElementById('btn-prev').addEventListener('click', () => this.onCycle(-1));
    document.getElementById('btn-next').addEventListener('click', () => this.onCycle(1));

    document.getElementById('btn-mob-prev').addEventListener('click', () => this.onCycle(-1));
    document.getElementById('btn-mob-next').addEventListener('click', () => this.onCycle(1));

    document.getElementById('btn-index').addEventListener('click', () => {
      this.closeProfile();
      this.openIndex();
    });
    document.getElementById('btn-close-index').addEventListener('click', () => this.closeIndex());
    document.getElementById('btn-enter-3d').addEventListener('click', () => this.closeIndex());
    this.indexModal.addEventListener('click', (e) => {
      if (e.target === this.indexModal) this.closeIndex();
    });

    this.btnSound.addEventListener('click', () => {
      const enabled = onToggleSound();
      this.btnSound.setAttribute('aria-pressed', String(enabled));
    });

    this.btnQuality.addEventListener('click', () => {
      const mode = onToggleQuality();
      this.btnQuality.querySelector('.label').textContent = mode === 'eco' ? 'ECO' : 'HIGH';
    });
  }

  toggleProfile() {
    const isOpen = this.profilePopover.classList.toggle('is-open');
    this.profilePopover.setAttribute('aria-hidden', String(!isOpen));
    this.btnProfile.setAttribute('aria-expanded', String(isOpen));
  }

  closeProfile() {
    this.profilePopover.classList.remove('is-open');
    this.profilePopover.setAttribute('aria-hidden', 'true');
    this.btnProfile.setAttribute('aria-expanded', 'false');
  }

  openIndex() {
    this.indexModal.classList.add('is-open');
    this.indexModal.setAttribute('aria-hidden', 'false');
  }

  closeIndex() {
    this.indexModal.classList.remove('is-open');
    this.indexModal.setAttribute('aria-hidden', 'true');
  }

  setFocused(entry) {
    this.closeProfile();
    if (!entry) {
      this.drawer.classList.remove('is-open');
      this.drawer.setAttribute('aria-hidden', 'true');
      if (this.mobileStepper) this.mobileStepper.classList.remove('is-hidden');
      return;
    }

    if (this.mobileStepper) this.mobileStepper.classList.add('is-hidden');

    const { project, instance } = entry;
    this.drawer.style.setProperty('--drawer-accent', project.accent);
    this.elStatus.textContent = project.status;
    this.elStatus.setAttribute('data-status', project.status);
    this.elTitle.textContent = project.title;
    this.elSubtitle.textContent = project.subtitle;
    this.elDescription.textContent = project.description;

    this.elTags.innerHTML = project.tags
      .map((t) => `<span class="tag-chip">${t}</span>`)
      .join('');

    this.elSimControls.innerHTML = '';
    const modes = project.simModes || [];
    if (modes.length > 0) {
      this.elSimBlock.style.display = 'flex';
      modes.forEach((mode, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `sim-btn${idx === 0 ? ' is-active' : ''}`;
        btn.textContent = mode.label;
        btn.addEventListener('click', () => {
          this.elSimControls.querySelectorAll('.sim-btn').forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          if (instance.setMode) instance.setMode(mode.id);
        });
        this.elSimControls.appendChild(btn);
      });
      if (instance.setMode) instance.setMode(modes[0].id);
    } else {
      this.elSimBlock.style.display = 'none';
    }

    const archiveLinks = project.archiveLinks || [];
    if (archiveLinks.length > 0) {
      this.elArchiveBlock.style.display = 'flex';
      this.elArchiveList.innerHTML = archiveLinks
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
    } else {
      this.elArchiveBlock.style.display = 'none';
      this.elArchiveList.innerHTML = '';
    }

    if (project.url) {
      this.elLaunch.href = project.url;
      this.elLaunch.classList.remove('is-disabled');
      this.elLaunch.querySelector('span').textContent = project.ctaLabel || 'OPEN PROJECT';
    } else {
      this.elLaunch.href = '#';
      this.elLaunch.classList.add('is-disabled');
      this.elLaunch.querySelector('span').textContent = 'WORK IN PROGRESS';
    }

    if (project.repoUrl) {
      this.elRepo.href = project.repoUrl;
      this.elRepo.style.display = 'block';
    } else {
      this.elRepo.style.display = 'none';
    }

    this.drawer.classList.add('is-open');
    this.drawer.setAttribute('aria-hidden', 'false');
  }

  updateProjections(camera, hoveredEntry, focusedEntry) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const isNarrow = w < 640;

    for (const entry of this.entries) {
      const el = this.markerMap.get(entry.project.id);
      if (!el) continue;

      this.tmpProj.set(
        entry.project.position[0] + entry.project.labelOffset[0],
        entry.groundY + entry.project.labelOffset[1],
        entry.project.position[2] + entry.project.labelOffset[2]
      );
      this.tmpProj.project(camera);

      const inFront = this.tmpProj.z < 1.0 && this.tmpProj.z > -1.0;
      const sx = (this.tmpProj.x * 0.5 + 0.5) * w;
      const sy = (-this.tmpProj.y * 0.5 + 0.5) * h;

      // On narrow screens, fade markers gently near left/right screen edges so labels don't pile up clipped
      const margin = isNarrow ? 24 : -50;
      if (!inFront || sx < margin || sx > w - margin || sy < 56 || sy > h - 40) {
        el.style.display = 'none';
      } else {
        el.style.display = 'flex';
        el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -100%)`;
      }

      el.classList.toggle('is-hovered', hoveredEntry === entry);
      el.classList.toggle('is-focused', focusedEntry === entry);
      el.classList.toggle('is-dimmed', Boolean(focusedEntry && focusedEntry !== entry));
    }

    const showAxes = Boolean(focusedEntry && focusedEntry.instance.getAxisAnchors);
    if (showAxes) {
      const anchors = focusedEntry.instance.getAxisAnchors();
      anchors.forEach((a, idx) => {
        const tag = this.axisTags[idx];
        if (!tag) return;
        this.tmpProj.copy(a.worldPos).project(camera);
        if (this.tmpProj.z < 1 && this.tmpProj.z > -1) {
          const sx = (this.tmpProj.x * 0.5 + 0.5) * w;
          const sy = (-this.tmpProj.y * 0.5 + 0.5) * h;
          tag.textContent = a.label;
          tag.style.color = a.color;
          tag.style.opacity = '0.92';
          tag.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%)`;
        } else {
          tag.style.opacity = '0';
        }
      });
    } else {
      this.axisTags.forEach((tag) => {
        tag.style.opacity = '0';
      });
    }
  }
}
