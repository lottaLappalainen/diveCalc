import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Participants from "../../pages/Participants";
import { useSelector, useDispatch } from "react-redux";
import "@testing-library/jest-dom";

// mock react-redux 
jest.mock("react-redux", () => ({
  useSelector: jest.fn(),
  useDispatch: jest.fn(), 
}));

// mock i18n
jest.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key) => key }),
}));

// mock ParticipantForm
jest.mock("../../components/ParticipantForm", () => (props) => (
  <div data-testid="participant-form">
    MOCK_FORM
    <input
      data-testid="mock-input"
      onChange={(e) => props.onChange({ name: e.target.value })}
    />
  </div>
));

describe("Participants Page", () => {
  const mockDispatch = jest.fn();

  beforeEach(() => {
    mockDispatch.mockClear();
    useDispatch.mockReturnValue(mockDispatch);

    // default test state
    useSelector.mockImplementation((cb) =>
      cb({
        participants: { participants: [{ id: 1, firstName: "John", lastName: "Doe" }] },
        competition: { currentCompetition: 1 },
      })
    );
  });
  
  test("renders existing participants", () => {
    render(
      <MemoryRouter>
        <Participants />
      </MemoryRouter>
    );

    expect(screen.getByText("John Doe")).toBeInTheDocument();
  });

  test("shows form when Add clicked", () => {
    render(
      <MemoryRouter>
        <Participants />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText("participants.add"));
    expect(screen.getByTestId("participant-form")).toBeInTheDocument();
  });
 
  test("dispatches createParticipantAsync on form submit", () => {
    render(
      <MemoryRouter>
        <Participants />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText("participants.add"));

    const input = screen.getByTestId("mock-input");
    fireEvent.change(input, { target: { value: "TestName" } });

    fireEvent.click(screen.getByText("participants.save"));

    expect(mockDispatch).toHaveBeenCalled();
  });
  
});
