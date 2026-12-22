import { type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/**
 * Lift a dialog out of the scrolling stage: its perspective and stacking
 * context would otherwise trap `position: fixed` under the page header.
 * Targets the page shell, where the --ed-* tokens are defined.
 */
export const pagePortal = (node: ReactNode) =>
  createPortal(node, document.querySelector('.p3r-internal-page') ?? document.body);
