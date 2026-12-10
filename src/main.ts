import React from 'react';
import {createRoot} from 'react-dom/client';
import {App} from './ui/App';
import './ui/styles.css';
const root=document.getElementById('root');
if(!root)throw Error('#root element not found');
createRoot(root).render(React.createElement(App));
