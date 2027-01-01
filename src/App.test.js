import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

// [FIX] CRA's Jest cannot load react-router-dom v7 (it fails on "react-router/dom"),
// so the router is replaced with a tiny stand-in for this test.
jest.mock('react-router-dom', () => {
  const React = require('react');
  const Pass = ({ children }) => React.createElement(React.Fragment, null, children);
  return {
    MemoryRouter: Pass,
    Routes: Pass,
    Route: ({ element }) => element,
    Navigate: () => null,
    Link: ({ children, to }) => React.createElement('a', { href: to }, children),
  };
});

// [FIX] the old test looked for the removed "learn react" link; the app now opens on the login page
test('renders the sign in page', () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>
  );
  expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
});
