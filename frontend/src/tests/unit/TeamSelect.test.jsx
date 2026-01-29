// frontend/src/tests/unit/TeamSelect.test.jsx
import { render, screen, fireEvent } from "@testing-library/react";
import TeamSelect from "../../components/TeamSelect";

// REDUX MOCK 
jest.mock("react-redux", () => ({
  useDispatch: () => jest.fn(),
  useSelector: (cb) =>
    cb({
      teams: {
        teams: [
          { id: 1, teamName: "Team A" },
          { id: 2, teamName: "Team B" },
        ],
      },
    }),
}));

// Mock i18n 
jest.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key) => key }),
}));

describe("TeamSelect Component", () => {
  test("renders team dropdown with options", () => {
    render(<TeamSelect onChange={() => {}} />);

    expect(screen.getByText("Team A")).toBeInTheDocument();
    expect(screen.getByText("Team B")).toBeInTheDocument();
  });

  test("selecting an existing team triggers onChange", () => {
    const onChange = jest.fn();

    render(<TeamSelect onChange={onChange} />);

    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "1" },
    });

    expect(onChange).toHaveBeenCalledWith(1);
  });

  test("selecting create option triggers allowCreate()", () => {
    const allowCreate = jest.fn();

    render(<TeamSelect onChange={() => {}} allowCreate={allowCreate} />);

    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "__create__" },
    });

    expect(allowCreate).toHaveBeenCalled();
  });

  test("helper text renders", () => {
    render(
      <TeamSelect
        onChange={() => {}}
        helperText="HELLO_WORLD"
      />
    );

    expect(screen.getByText("HELLO_WORLD")).toBeInTheDocument();
  });
});
