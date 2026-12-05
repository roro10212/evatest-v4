import React from 'react';
import { createRoot } from 'react-dom/client';
import PieHost from './PieHost.jsx';
import './pie-host.css';

const montar = () => {
  if (document.getElementById('pie-host-root')) return;
  const el = document.createElement('div');
  el.id = 'pie-host-root';
  document.body.appendChild(el);
  createRoot(el).render(<PieHost />);
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar);
else montar();
