import { render, screen, fireEvent } from "@testing-library/react";
import SingleParticipant from "../../pages/SingleParticipant";

// MOCK react-redux 
jest.mock("react-redux", () => ({
  useDispatch: () => jest.fn(),
  useSelector: jest.fn(),
  shallowEqual: () => {}
}));

// MOCK react-router
jest.mock("react-router-dom", () => ({
  useParams: () => ({ id: "1" }),
  useNavigate: () => jest.fn(),
}));

// MOCK i18n 
jest.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key) => key })
}));

// MOCK ParticipantForm
jest.mock("../../components/ParticipantForm", () => () => (
  <div data-testid="participant-form">MOCK_FORM</div>
));

describe("SingleParticipant Page", () => {
  let mockDispatch;

  beforeEach(() => {
    mockDispatch = jest.fn();
    jest.spyOn(require("react-redux"), "useDispatch").mockReturnValue(mockDispatch);

    // Mock Redux state
    require("react-redux").useSelector.mockImplementation((selector) =>
      selector({
        participants: {
          participants: [
            { id: 1, firstName: "Alice", lastName: "Blue", birthMonth: 5, birthYear: 2005 }
          ]
        },
        events: {
          byId: {
            10: { id: 10, eventName: "Spring Cup", divers: [] }
          }
        }
      })
    );
  });

  afterEach(() => jest.clearAllMocks());
  
  test("renders participant header", () => {
    render(<SingleParticipant />);
    expect(screen.getByText("Alice Blue (5/2005)")).toBeInTheDocument();
  });
  
  test("renders ParticipantForm", () => {
    render(<SingleParticipant />);
    expect(screen.getByTestId("participant-form")).toBeInTheDocument();
  });
 
  test("Modify dispatches updateParticipantAsync", () => {
    render(<SingleParticipant />);

    fireEvent.click(screen.getByText("participants.modify"));

    expect(mockDispatch).toHaveBeenCalled();
  });

  test("Delete calls confirm and dispatch", () => {
    window.confirm = jest.fn(() => true);

    render(<SingleParticipant />);

    fireEvent.click(screen.getByText("participants.delete"));

    expect(window.confirm).toHaveBeenCalled();
    expect(mockDispatch).toHaveBeenCalled();
  });
  
  test("Selecting event updates dropdown", () => {
    render(<SingleParticipant />);

    const select = screen.getByRole("combobox");
    fireEvent.change(select, { target: { value: "10" } });

    expect(select.value).toBe("10");
  });
 
  test("Add to event without selecting event triggers error", () => {
    render(<SingleParticipant />);

    fireEvent.click(screen.getByText("participants.addToEventButton"));

    expect(mockDispatch).toHaveBeenCalled();
  });
  
  
});
