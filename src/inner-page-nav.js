import { enableHeaderCapsule } from './header-capsule.js';
const header = document.querySelector('.site-header[data-compact-on-scroll]');
if (header) enableHeaderCapsule(header);
