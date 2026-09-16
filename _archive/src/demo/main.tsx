import React from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/app.css';
import './demo.css';
import Gallery from './Gallery';

const el = document.getElementById('root');
if (el) createRoot(el).render(<React.StrictMode><Gallery /></React.StrictMode>);
