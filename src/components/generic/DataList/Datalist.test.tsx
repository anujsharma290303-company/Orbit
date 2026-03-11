import { render, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import type { ColumnConfig } from "../DataList/Datalist";
import { Datalist } from "../DataList/Datalist";
import userEvent from "@testing-library/user-event";

type User = {
  id: string;
  name: string;
  age: number;
};

const columns: ColumnConfig<User>[] = [
  { key: "name", header: "Name" },
  { key: "age", header: "Age" },
];

const data: User[] = [
  { id: "1", name: "Alice", age: 25 },
  { id: "2", name: "Bob", age: 30 },
  { id: "3", name: "Charlie", age: 35 },
];

const columnsWithRender: ColumnConfig<User>[] = [
  { key: "name", header: "Name" },
  {
    key: "age",
    header: "Age",
    render: (value) => `⭐ ${value}`,
  },
];

const keyExtractor = (item: User) => item.id;
const mockkeyExtractor = vi.fn((item: User) => item.id);

describe("Datalist", () => {
  it("wraps table inside tableWrapper div", () => {
    const { container } = render(
      <Datalist data={data} columns={columns} keyExtractor={keyExtractor} />,
    );

    const table = container.querySelector("table");
    expect(table).toBeInTheDocument();
    expect(table?.parentElement).toBeInTheDocument();
    expect(table?.parentElement?.className).toContain("tableWrapper");
  });

  it("applies tableWrapper css class to wrapper div", () => {
    const { container } = render(
      <Datalist data={data} columns={columns} keyExtractor={keyExtractor} />,
    );

    const wrapper = container.querySelector("div[class*='tableWrapper']");
    expect(wrapper).toBeInTheDocument();
    expect(wrapper?.className).toContain("tableWrapper");
  });

  it("renders all column headers based on the provided column configuration", () => {
    render(
      <Datalist data={data} columns={columns} keyExtractor={keyExtractor} />,
    );

    expect(screen.getByText("Name")).toBeInTheDocument();
    expect(screen.getByText("Age")).toBeInTheDocument();
  });

  it("renders one table row for each data item", () => {
    render(
      <Datalist data={data} columns={columns} keyExtractor={keyExtractor} />,
    );

    const rows = screen.getAllByRole("row");
    
    expect(rows).toHaveLength(4);
  });

  it("applies custom render function when provided in column configuration", () => {
    render(
      <Datalist
        data={data}
        columns={columnsWithRender}
        keyExtractor={keyExtractor}
      />,
    );

    expect(screen.getByText("⭐ 25")).toBeInTheDocument();
    expect(screen.getByText("⭐ 30")).toBeInTheDocument();
    expect(screen.getByText("⭐ 35")).toBeInTheDocument();
  });

  it("uses keyExtractor to generate unique key for each row", () => {
    render(
      <Datalist
        data={data}
        columns={columnsWithRender}
        keyExtractor={mockkeyExtractor}
      />,
    );

    expect(mockkeyExtractor).toHaveBeenCalledTimes(3);
    expect(mockkeyExtractor).toHaveBeenCalledWith(data[0]);
    expect(mockkeyExtractor).toHaveBeenCalledWith(data[1]);
    expect(mockkeyExtractor).toHaveBeenCalledWith(data[2]);
  });

  it("shows correct number of skeleton rows when isLoading is true", () => {
    render(
      <Datalist
        data={data}
        columns={columns}
        keyExtractor={keyExtractor}
        isLoading={true}
        skeletonCount={3}
      />,
    );

    const skeletonRows = screen.getAllByTestId("skeleton-row");
    expect(skeletonRows).toHaveLength(3);
    expect(screen.queryByText("Alice")).not.toBeInTheDocument();
    expect(screen.queryByText("Bob")).not.toBeInTheDocument();
    expect(screen.queryByText("Charlie")).not.toBeInTheDocument();
  });

  it("renders correct number of skeleton cells per row", () => {
    render(
      <Datalist
        data={data}
        columns={columns}
        keyExtractor={keyExtractor}
        isLoading={true}
        skeletonCount={2}
      />,
    );

    const skeletonRows = screen.getAllByTestId("skeleton-row");
    skeletonRows.forEach((row) => {
      const cells = within(row).getAllByRole("cell");
      expect(cells).toHaveLength(columns.length);
    });
  });

  it("renders a Skeleton component in each skeleton cell", () => {
    render(
      <Datalist
        data={data}
        columns={columns}
        keyExtractor={keyExtractor}
        isLoading={true}
        skeletonCount={2}
      />,
    );

    const skeletonRows = screen.getAllByTestId("skeleton-row");
    const expectedSkeletons = skeletonRows.length * columns.length;
    const skeletonBlocks = screen.getAllByRole("presentation", {
      hidden: true,
    });
    expect(skeletonBlocks).toHaveLength(expectedSkeletons);
  });

  it("does not render stray text node in skeleton cells", () => {
    render(
      <Datalist
        data={data}
        columns={columns}
        keyExtractor={keyExtractor}
        isLoading={true}
        skeletonCount={1}
      />,
    );

    expect(screen.queryByText(/for undefined width/i)).not.toBeInTheDocument();
  });

  it("uses 100% as fallback skeleton width when column width is undefined", () => {
    render(
      <Datalist
        data={data}
        columns={columns}
        keyExtractor={keyExtractor}
        isLoading={true}
        skeletonCount={1}
      />,
    );

    const skeletonBlocks = screen.getAllByRole("presentation", {
      hidden: true,
    });
    skeletonBlocks.forEach((skeleton) => {
      expect(skeleton).toHaveStyle({ width: "100%" });
    });
  });

  it("shows emptyState only when data is empty and not loading", () => {
    const { rerender } = render(
      <Datalist
        data={[]}
        columns={columns}
        keyExtractor={keyExtractor}
        emptyState={<p>No Results found</p>}
      />,
    );
    expect(screen.getByText("No Results found")).toBeInTheDocument();

    rerender(
      <Datalist
        data={data}
        columns={columns}
        keyExtractor={keyExtractor}
        emptyState={<p>No Results found</p>}
      />,
    );
    expect(screen.queryByText("No Results found")).not.toBeInTheDocument();
    expect(screen.getByText("Alice")).toBeInTheDocument();
    expect(screen.getByText("Bob")).toBeInTheDocument();
    expect(screen.getByText("Charlie")).toBeInTheDocument();
  });

  it("sortable columns render a button, unsortable columns do not", async () => {
    const user = userEvent.setup();
    const handleSort = vi.fn();

    const sortableColumns: ColumnConfig<User>[] = [
      { key: "name", header: "Name", sortable: true },
      { key: "age", header: "Age" },
    ];

    render(
      <Datalist
        data={data}
        columns={sortableColumns}
        keyExtractor={keyExtractor}
        onSort={handleSort}
      />,
    );

    expect(
      screen.queryByRole("button", { name: /age/i }),
    ).not.toBeInTheDocument();

    const nameHeader = screen.getByRole("button", { name: /name/i });
    await user.click(nameHeader);
    expect(handleSort).toHaveBeenCalledWith("name", "asc");

    await user.click(nameHeader);
    expect(handleSort).toHaveBeenCalledTimes(2);
    expect(handleSort).toHaveBeenCalledWith("name", "desc");
  });

  it("shows only first page of data when pagination is set", () => {
    render(
      <Datalist
        data={data}
        columns={columns}
        keyExtractor={keyExtractor}
        pagination={{ pageSize: 2 }}
      />,
    );

    expect(screen.getByText("Alice")).toBeInTheDocument();
    expect(screen.getByText("Bob")).toBeInTheDocument();
    expect(screen.queryByText("Charlie")).not.toBeInTheDocument(); 
  });

  it("navigates to next page and shows correct data", async () => {
    const user = userEvent.setup();

    render(
      <Datalist
        data={data}
        columns={columns}
        keyExtractor={keyExtractor}
        pagination={{ pageSize: 2, showControls: true }}
      />,
    );

    expect(screen.getByText("Alice")).toBeInTheDocument();
    expect(screen.getByText("Bob")).toBeInTheDocument();
    expect(screen.queryByText("Charlie")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /next/i }));

    expect(screen.getByText("Charlie")).toBeInTheDocument();
    expect(screen.queryByText("Alice")).not.toBeInTheDocument();
    expect(screen.queryByText("Bob")).not.toBeInTheDocument();
  });
});