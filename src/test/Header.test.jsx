
import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, test, expect, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

import Header from '../components/Header';

// Mock child components to test Header independently

vi.mock('../components/SearchBar', () => ({
  default: () => <div>Search Bar</div>
}));

vi.mock('../components/MobileMenu', () => ({
  default: ({ menuOpen, onHowToUse, onAbout, onLegend, onRecent }) => (
    menuOpen ? (
      <div>
        <button onClick={onHowToUse}>How To Use</button>
        <button onClick={onAbout}>About</button>
        <button onClick={onLegend}>Legend</button>
        <button onClick={onRecent}>Recent</button>
      </div>
    ) : null
  )
}));

vi.mock('../components/MapThemePalette', () => ({
  default: () => <div>Map Theme</div>
}));

vi.mock('../components/Filters', () => ({
  default: () => <div>Filters</div>
}));

vi.mock('../components/MyLocation', () => ({
  default: () => <button>My Location</button>
}));

// Mock AuthContext
vi.mock('../Context/AuthContext', () => ({
  useAuth: () => ({
    User: null,
    setUser: () => {},
    visitorsMode: false,
    setVisitorsMode: () => {}
  })
}));

// Common props required by Header
const props = {
  search: '',
  setSearch: () => {},
  setSelectedLocation: () => {},
  onTheme: () => {},
  setIsInfoOpen: () => {},
  darkMode: false,
  onHowToUse: vi.fn(),
  menuOpen: false,
  setMenuOpen: vi.fn(),
  onRecent: vi.fn(),
  onAbout: vi.fn(),
  onLegend: vi.fn(),
  setToastContent: () => {},
  setToastActive: () => {},
  currentLocation: null,
  setSearchBar: () => {},
  isSearchBar: true
};

// Function to render Header
function renderHeader() {
  return render(
    <MemoryRouter>
      <Header {...props} />
    </MemoryRouter>
  );
}

// Header test cases
describe('Header Testing', () => {

  test('HDR_01: Header should render successfully', () => {
    renderHeader();

    expect(document.querySelector('header')).toBeInTheDocument();
  });

  test('HDR_02: Logo should be visible', () => {
    renderHeader();

    expect(screen.getByText('Explore')).toBeInTheDocument();
    expect(screen.getByText('U.')).toBeInTheDocument();
  });

  test('HDR_03: SearchBar should be visible', () => {
    renderHeader();

    expect(screen.getByText('Search Bar')).toBeInTheDocument();
  });

  test('HDR_04: Profile button should be visible', () => {
    renderHeader();

    expect(document.querySelector('#profile-btn')).toBeInTheDocument();
  });

  test('HDR_05: My Location button should be visible', () => {
    renderHeader();

    expect(screen.getByText('My Location')).toBeInTheDocument();
  });

  test('HDR_06: Menu button should be visible', () => {
    renderHeader();

    expect(screen.getByRole('button', {
      name: 'Open menu'
    })).toBeInTheDocument();
  });

  test('HDR_07: Menu should open after clicking menu button', async () => {
    const user = userEvent.setup();

    renderHeader();

    await user.click(screen.getByRole('button', {
      name: 'Open menu'
    }));

    expect(screen.getByText('How To Use')).toBeInTheDocument();
  });

});
