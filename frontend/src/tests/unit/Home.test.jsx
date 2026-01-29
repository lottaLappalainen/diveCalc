// frontend/src/tests/unit/Home.test.jsx
import { render, screen, fireEvent } from "@testing-library/react";
import Home from "../../pages/Home";
import { useNavigate } from "react-router-dom";

// MOCK react-router-dom 
jest.mock("react-router-dom", () => ({
  useNavigate: jest.fn(),
}));

// MOCK i18n (react-i18next) 
jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key) => key, // return translation key only
  }),
}));

// MOCK WaveBackground 
jest.mock("../../components/layout/WaveBackground", () => () => (
  <div data-testid="wave-bg">MOCK_WAVE</div>
));

// MOCK LanguageSelector
jest.mock("../../components/LanguageSelector", () => () => (
  <div data-testid="lang-selector">LANGUAGE_SELECTOR</div>
));

describe("Home Page", () => {
  const mockNavigate = jest.fn();

  beforeEach(() => {
    useNavigate.mockReturnValue(mockNavigate);
    mockNavigate.mockClear();
  });

  test("renders logo and title", () => {
    render(<Home />);

    expect(screen.getByAltText("Logo")).toBeInTheDocument();
    expect(screen.getByText("DiveEvent")).toBeInTheDocument();
    expect(screen.getByText("PRO")).toBeInTheDocument();
  });

  test("renders language selector", () => {
    render(<Home />);
    expect(screen.getByTestId("lang-selector")).toBeInTheDocument();
  });

  test("renders buttons for creating competition and managing rules", () => {
    render(<Home />);

    expect(screen.getByText("home.createCompetition")).toBeInTheDocument();
    expect(screen.getByText("home.manageRules")).toBeInTheDocument();
  });

  test("clicking Create Competition navigates to /competition", () => {
    render(<Home />);

    fireEvent.click(screen.getByText("home.createCompetition"));

    expect(mockNavigate).toHaveBeenCalledWith("/competition");
  });

  test("clicking Manage Rules navigates to /rulesets", () => {
    render(<Home />);

    fireEvent.click(screen.getByText("home.manageRules"));

    expect(mockNavigate).toHaveBeenCalledWith("/rulesets");
  });

  test("renders wave background", () => {
    render(<Home />);
    expect(screen.getByTestId("wave-bg")).toBeInTheDocument();
  });
});
