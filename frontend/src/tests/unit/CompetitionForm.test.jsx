import { render, screen, fireEvent } from "@testing-library/react";
import CompetitionForm from "../../components/CompetitionForm";
import { useDispatch, useSelector } from "react-redux";

// MOCK REDUX
jest.mock("react-redux", () => ({
  useDispatch: jest.fn(),
  useSelector: jest.fn(),
}));

// MOCK i18n
jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key) => key, // return translation key
  }),
}));

// MOCK rulesAsyncActions to avoid axios calls 
jest.mock("../../actions/thunk/rulesAsyncActions", () => ({
  loadAvailableRulesets: jest.fn(() => ({ type: "LOAD_RULESETS" })),
}));

// Mock VITE import.meta.env 
global.import = { meta: { env: { VITE_BACKEND_URL: "http://localhost:3000" } } };

describe("CompetitionForm Component", () => {
  const mockDispatch = jest.fn();

  beforeEach(() => {
    useDispatch.mockReturnValue(mockDispatch);

    // Mock Redux state
    useSelector.mockImplementation((cb) =>
      cb({
        rules: { availableRules: ["FINA", "Custom"] },
      })
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });
 
  // 1. Rendering Tests
  
  test("renders General tab by default", () => {
    render(<CompetitionForm values={{}} onChange={() => {}} />);

    expect(screen.getByText("competition.general")).toBeInTheDocument();
  });
 
  // 2. Tab Switching Tests

  test("switches to Web tab when clicking the button", () => {
    render(<CompetitionForm values={{}} onChange={() => {}} />);

    const webButton = screen.getByRole("button", { name: "competition.web" });
    fireEvent.click(webButton);

    expect(screen.getByText("competition.webId")).toBeInTheDocument();
  });
 
  // 3. Input change behavior

  test("calls onChange when name input value changes", () => {
    const handleChange = jest.fn();

    const { container } = render(
      <CompetitionForm values={{ name: "" }} onChange={handleChange} />
    );

    const nameInput = container.querySelector('input[name="name"]');

    fireEvent.change(nameInput, {
      target: { value: "Test Competition" },
    });

    expect(handleChange).toHaveBeenCalledTimes(1);
  });

  // 4. Ruleset dropdown renders correctly

  test("renders ruleset options from Redux state", () => {
    const { container } = render(
      <CompetitionForm values={{}} onChange={() => {}} />
    );

    const select = container.querySelector('select[name="ruleset"]');

    expect(select).toBeInTheDocument();
    expect(select.children.length).toBe(3); 
    expect(screen.getByText("FINA")).toBeInTheDocument();
    expect(screen.getByText("Custom")).toBeInTheDocument();
  });

  // 5. Initial values populate inputs

  test("populates input fields with values provided via props", () => {
    const { container } = render(
      <CompetitionForm
        values={{
          name: "Helsinki Open",
          place: "Helsinki",
        }}
        onChange={() => {}}
      />
    );

    const nameInput = container.querySelector('input[name="name"]');
    const placeInput = container.querySelector('input[name="place"]');

    expect(nameInput.value).toBe("Helsinki Open");
    expect(placeInput.value).toBe("Helsinki");
  });
  
});
