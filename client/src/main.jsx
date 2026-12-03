import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { SettingsProvider } from './services/settings';
import { CountryProvider } from './services/country';
import './styles/index.css';
createRoot(document.getElementById('root')).render(<BrowserRouter><SettingsProvider><CountryProvider><App /></CountryProvider></SettingsProvider></BrowserRouter>);
