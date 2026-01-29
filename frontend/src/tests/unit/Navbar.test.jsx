// frontend/src/tests/unit/Navbar.test.jsx
import { render, screen, fireEvent } from "@testing-library/react";
import Navbar from "../../components/Navbar";
import { MemoryRouter } from "react-router-dom";

// MOCK react-router-dom
const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  Link: ({ to, children, ...rest }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
  useNavigate: () => mockNavigate,
  useLocation: () => ({ pathname: "/participants" }),
}));

// MOCK i18n 
jest.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key) => key }),
}));

// MOCK LanguageSelector 
jest.mock("../../components/LanguageSelector", () => () => (
  <div data-testid="lang-selector">LANGUAGE_SELECTOR</div>
));

describe("Navbar Component", () => {
  beforeEach(() => mockNavigate.mockClear());
  
  test("renders logo and brand text", () => {
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    expect(screen.getByAltText("DiveEvent Logo")).toBeInTheDocument();
    expect(screen.getByText("DiveEvent")).toBeInTheDocument();
    expect(screen.getByText("PRO")).toBeInTheDocument();
  });

  test("clicking logo navigates to home page", () => {
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText("DiveEvent"));
    expect(mockNavigate).toHaveBeenCalledWith("/");
  });
  
  test("renders LanguageSelector", () => {
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    expect(screen.getByTestId("lang-selector")).toBeInTheDocument();
  });

  test("renders all navigation items", () => {
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    const navItems = [
      "navbar.competition",
      "navbar.events",
      "navbar.eventGroups",
      "navbar.participants",
      "navbar.judges",
      "navbar.teams",
      "navbar.schedule",
      "navbar.print",
      "navbar.results",
      "navbar.publicDisplay",
      "navbar.rules",
    ];

    navItems.forEach((label) => {
      expect(screen.getByText(label)).toBeInTheDocument();
    });
  });

  test("highlights active navigation item", () => {
    // active route = /participants (mocked useLocation)
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    const activeItem = screen.getByText("navbar.participants");

    // Check that active class is applied
    expect(activeItem.parentElement.className).toMatch(/bg-blue-50/);
    expect(activeItem.parentElement.className).toMatch(/text-blue-700/);
  });
  
  test("clicking a navigation link triggers navigation", () => {
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    const compLink = screen.getByText("navbar.competition");
    fireEvent.click(compLink);

    // Link uses <a href="...">, but navbar logo uses navigate()
    expect(compLink.closest("a").getAttribute("href")).toBe("/competition");
  });
 
  test("renders Back to Menu link", () => {
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    expect(screen.getByText("common.back")).toBeInTheDocument();
  });
});
