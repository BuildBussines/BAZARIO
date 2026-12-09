import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import Loader from './components/Loader.jsx';
import App from './App.jsx';
import { SettingsProvider } from './services/settings';
import { CountryProvider } from './services/country';
import './styles/index.css';
createRoot(document.getElementById('root')).render(<BrowserRouter><SettingsProvider><Loader /><CountryProvider><App /></CountryProvider></SettingsProvider></BrowserRouter>);
