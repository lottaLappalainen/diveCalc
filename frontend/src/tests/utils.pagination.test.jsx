import React, {act} from "react";
import { render, screen } from "@testing-library/react";
import usePagination from "../utils/usePagination";

function TestComponent({ items, pageSize = 12, onRender }) {
  const pagination = usePagination(items, pageSize);
  // callback to inspect hook output
  React.useEffect(() => {
    onRender(pagination);
  }, [pagination, onRender]);

  return null;
}

describe("usePagination hook (component-based test)", () => {
  const items = Array.from({ length: 25 }, (_, i) => `item${i + 1}`);

  test("returns correct initial values with default pageSize", () => {
    let hookData;
    render(<TestComponent items={items} onRender={(data) => (hookData = data)} />);

    expect(hookData.page).toBe(1);
    expect(hookData.totalCount).toBe(25);
    expect(hookData.totalPages).toBe(3);
    expect(hookData.pagedData).toHaveLength(12);
    expect(hookData.pagedData[0]).toBe("item1");
  });

  test("changes page correctly", () => {
    let hookData;
    render(<TestComponent items={items} pageSize={10} onRender={(data) => (hookData = data)} />);

    expect(hookData.page).toBe(1);
    expect(hookData.pagedData[0]).toBe("item1");

    act(() => {
      hookData.setPage(2);
    });

    expect(hookData.page).toBe(2);
    expect(hookData.pagedData[0]).toBe("item11");

    act(() => {
      hookData.setPage(3);
    });

    expect(hookData.page).toBe(3);
    expect(hookData.pagedData[0]).toBe("item21");
    expect(hookData.pagedData).toHaveLength(5);
  });

  test("caps page to totalPages if set higher", () => {
    let hookData;
    render(<TestComponent items={items} pageSize={10} onRender={(data) => (hookData = data)} />);

    act(() => {
      hookData.setPage(5);
    });

    expect(hookData.page).toBe(3);
  });

  test("caps page to 1 if set lower", () => {
    let hookData;
    render(<TestComponent items={items} pageSize={10} onRender={(data) => (hookData = data)} />);

    act(() => {
      hookData.setPage(-1);
    });

    expect(hookData.page).toBe(1);
  });

  test("handles empty array", () => {
    let hookData;
    render(<TestComponent items={[]} onRender={(data) => (hookData = data)} />);

    expect(hookData.totalCount).toBe(0);
    expect(hookData.totalPages).toBe(1);
    expect(hookData.pagedData).toEqual([]);
  });

  test("updates pagedData when items change", () => {
    let hookData;
    const { rerender } = render(
      <TestComponent items={["a", "b", "c"]} pageSize={2} onRender={(data) => (hookData = data)} />
    );

    expect(hookData.totalCount).toBe(3);
    expect(hookData.totalPages).toBe(2);
    expect(hookData.pagedData).toEqual(["a", "b"]);

    rerender(<TestComponent items={["x", "y"]} pageSize={2} onRender={(data) => (hookData = data)} />);
    expect(hookData.totalCount).toBe(2);
    expect(hookData.totalPages).toBe(1);
    expect(hookData.pagedData).toEqual(["x", "y"]);
  });
});
