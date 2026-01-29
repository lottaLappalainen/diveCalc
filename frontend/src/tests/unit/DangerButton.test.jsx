import { render, screen, fireEvent } from "@testing-library/react";
import DangerButton from "../../components/ui/DangerButton";

describe("DangerButton", () => {
  test("renders children text", () => {
    render(<DangerButton>Delete</DangerButton>);
    expect(screen.getByText("Delete")).toBeInTheDocument();
  });

  test("calls onClick when clicked", () => {
    const mockFn = jest.fn();
    render(<DangerButton onClick={mockFn}>Delete</DangerButton>);

    fireEvent.click(screen.getByText("Delete"));

    expect(mockFn).toHaveBeenCalledTimes(1);
  });

  test("accepts a custom className", () => {
    render(<DangerButton className="extra">Delete</DangerButton>);
    const btn = screen.getByText("Delete");

    expect(btn.className).toContain("extra");
  });

  test("uses default button type='button'", () => {
    render(<DangerButton>Delete</DangerButton>);
    expect(screen.getByText("Delete")).toHaveAttribute("type", "button");
  });

  test("uses provided type prop", () => {
    render(<DangerButton type="submit">Save</DangerButton>);
    expect(screen.getByText("Save")).toHaveAttribute("type", "submit");
  });
});
