import { createRoot } from 'react-dom/client';
import axios from 'axios';
import '@fortawesome/fontawesome-free/css/fontawesome.min.css';
import '@fortawesome/fontawesome-free/css/solid.min.css';
import { demoAdapter } from '../reactapp/src/demo/demoBackend';
import App from '../reactapp/src/App';

// Every request the app makes is answered in this browser. Nothing is sent out.
axios.defaults.adapter = demoAdapter;

createRoot(document.getElementById('root')).render(<App />);
