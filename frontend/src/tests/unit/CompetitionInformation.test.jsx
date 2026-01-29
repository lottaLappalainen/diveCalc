import { render, screen, fireEvent } from "@testing-library/react";
import CompetitionInformation from "../../pages/CompetitionInformation";
import { useDispatch, useSelector } from "react-redux";

// MOCK REACT-REDUX 
jest.mock("react-redux", () => ({
  useDispatch: jest.fn(),
  useSelector: jest.fn(),
}));

// MOCK i18n 
jest.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (k) => k }),
}));

// MOCK Async Thunks
jest.mock("../../actions/thunk/competitionAsyncActions", () => ({
  listCompetitionsAsync: jest.fn(() => ({ type: "LIST" })),
  selectCompetitionAsync: jest.fn((id) => ({ type: "SELECT", id })),
  createCompetitionAsync: jest.fn(() => ({ type: "CREATE" })),
  updateCompetitionAsync: jest.fn(() => ({ type: "UPDATE" })),
  deleteCompetitionAsync: jest.fn(() => ({ type: "DELETE" })),
}));

jest.mock("../../actions/thunk/rulesAsyncActions", () => ({
  loadAvailableRulesets: jest.fn(() => ({ type: "LOAD_RULESETS" })),
  loadRulesData: jest.fn(() => ({ type: "LOAD_RULES_DATA" })),
}));

// MOCK CompetitionForm 
// simplifying the test by mocking the nested form completely

jest.mock("../../components/CompetitionForm", () => (props) => (
  <div>
    <p>MOCK_FORM</p>
    <input
      data-testid="name-input"
      name="name"
      value={props.values.name || ""}
      onChange={(e) => props.onChange(e)}
    />
  </div>
));

// SETUP 
const mockDispatch = jest.fn();

describe("CompetitionInformation Page", () => {
  beforeEach(() => {
    mockDispatch.mockClear();
    useDispatch.mockReturnValue(mockDispatch);

    useSelector.mockImplementation((cb) =>
      cb({
        competition: {
          currentCompetition: null,
          list: [
            { id: 1, name: "Comp 1", startDate: "2024-01-01" },
            { id: 2, name: "Comp 2", startDate: "2024-02-01" },
          ],
        },
        rules: { availableRules: ["FINA", "Custom"] },
      })
    );
  });

  afterEach(() => jest.clearAllMocks());

  // TESTS 

test("renders competition dropdown", () => {
  render(<CompetitionInformation />);
  
  expect(
    screen.getByText((text) => text.trim().startsWith("competition.selectCompetition"))
  ).toBeInTheDocument();

  expect(screen.getByRole("option", { name: /Comp 1/ })).toBeInTheDocument();
});

  test("shows Create button when no competition selected", () => {
    render(<CompetitionInformation />);

    expect(screen.getByText("competition.create")).toBeInTheDocument();
  });

  test("dispatches selectCompetitionAsync when selecting competition", () => {
    render(<CompetitionInformation />);

    const select = screen.getByRole("combobox");

    fireEvent.change(select, { target: { value: "1" } });

    expect(mockDispatch).toHaveBeenCalled();
  });

  test("typing in the form triggers onChange", () => {
    render(<CompetitionInformation />);

    const input = screen.getByTestId("name-input");

    fireEvent.change(input, { target: { value: "New Name" } });

    expect(input.value).toBe("New Name");
  });

  test("dispatches createCompetitionAsync when Create is clicked", () => {
    render(<CompetitionInformation />);

    fireEvent.click(screen.getByText("competition.create"));

    expect(mockDispatch).toHaveBeenCalled();
  });
});
