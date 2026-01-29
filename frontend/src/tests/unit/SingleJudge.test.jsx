import { render, screen, fireEvent } from "@testing-library/react";
import SingleJudge from "../../pages/SingleJudge";
import { MemoryRouter } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";

// Mock react-router params
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useParams: () => ({ id: "1" }),
  useNavigate: () => jest.fn(),
}));

// Mock Redux
jest.mock("react-redux", () => ({
  useSelector: jest.fn(),
  useDispatch: jest.fn(),
  shallowEqual: () => true,
}));

// Mock i18n
jest.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key) => key }),
}));

// Mock JudgeForm
jest.mock("../../components/JudgeForm", () => (props) => (
  <div data-testid="judge-form">
    MOCK_JUDGE_FORM
    <button onClick={() => props.onChange({ firstName: "Updated" })}>
      CHANGE
    </button>
  </div>
));

describe("SingleJudge Page", () => {
  const mockDispatch = jest.fn();

  beforeEach(() => {
    useDispatch.mockReturnValue(mockDispatch);

    // Mock Redux state
    useSelector.mockImplementation((callback) =>
      callback({
        judges: { judges: [{ id: 1, firstName: "Alice", lastName: "Brown" }] },
        events: { byId: { 5: { id: 5, eventName: "Spring Cup", judges: [{ judgeId: 1 }] } } },
      })
    );
  });

  afterEach(() => jest.clearAllMocks());

  test("renders judge header", () => {
    render(
      <MemoryRouter>
        <SingleJudge />
      </MemoryRouter>
    );

    expect(screen.getByText("Alice Brown")).toBeInTheDocument();
  });

  test("modify form dispatches update", () => {
    render(
      <MemoryRouter>
        <SingleJudge />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText("common.modifyJudge"));

    expect(mockDispatch).toHaveBeenCalled();
  });

  test("delete judge triggers dispatch", () => {
    global.confirm = () => true;

    render(
      <MemoryRouter>
        <SingleJudge />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText("common.deleteJudge"));

    expect(mockDispatch).toHaveBeenCalled();
  });
  
});
