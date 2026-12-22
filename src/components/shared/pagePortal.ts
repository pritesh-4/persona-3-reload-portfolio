import { type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/**
 * Lift a dialog out of the scrolling page: its size container would otherwise
 * trap `position: fixed` under the header.
 */
export const pagePortal = (node: ReactNode) =>
  createPortal(node, document.querySelector('.pl-page') ?? document.body);
