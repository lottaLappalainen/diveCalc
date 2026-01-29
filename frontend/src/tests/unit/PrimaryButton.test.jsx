import { render, screen, fireEvent } from "@testing-library/react";
import PrimaryButton from "../../components/ui/PrimaryButton";

describe("PrimaryButton Component", () => {
  test("renders button children text", () => {
    render(<PrimaryButton>Save</PrimaryButton>);
    expect(screen.getByText("Save")).toBeInTheDocument();
  });

  test("calls onClick handler when clicked", () => {
    const mockFn = jest.fn();
    render(<PrimaryButton onClick={mockFn}>Submit</PrimaryButton>);

    fireEvent.click(screen.getByText("Submit"));
    expect(mockFn).toHaveBeenCalledTimes(1);
  });

  test("applies custom className when provided", () => {
    render(<PrimaryButton className="extra-style">Styled</PrimaryButton>);
    const btn = screen.getByText("Styled");

    expect(btn.className).toContain("extra-style");
  });

  test("default type is button", () => {
    render(<PrimaryButton>Default</PrimaryButton>);
    expect(screen.getByText("Default")).toHaveAttribute("type", "button");
  });

  test("uses the provided type prop", () => {
    render(<PrimaryButton type="submit">Send</PrimaryButton>);
    expect(screen.getByText("Send")).toHaveAttribute("type", "submit");
  });
});
