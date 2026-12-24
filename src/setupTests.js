import '@testing-library/jest-dom';
import { TextDecoder, TextEncoder } from 'util';

// React Router needs these, and Jest's jsdom does not provide them.
Object.assign(global, { TextDecoder, TextEncoder });
window.scrollTo = () => {};
