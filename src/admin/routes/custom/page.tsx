import { defineRouteConfig } from "@medusajs/admin-sdk";
import { ChatBubbleLeftRight } from "@medusajs/icons";
import { Badge, Container, Heading } from "@medusajs/ui";
import { sdk } from "../../lib/config";
import { useQuery } from "@tanstack/react-query";
import {
  createDataTableColumnHelper,
  createDataTableFilterHelper,
  DataTablePaginationState,
  DataTableFilteringState,
  DataTableSortingState,
  useDataTable,
  DataTable,
} from "@medusajs/ui";
import { HttpTypes, ProductStatus } from "@medusajs/framework/types";
import { useNavigate } from "react-router-dom";
import {
  SingleColumnLayout,
} from "../../layouts/single-column";
import { useState, useMemo } from "react";

const columnHelper = createDataTableColumnHelper<HttpTypes.AdminProduct>();

const columns = [
  columnHelper.accessor("title", {
    header: "Title",
    // Enables sorting for the column.
    enableSorting: true,
    // If omitted, the header will be used instead if it's a string,
    // otherwise the accessor key (id) will be used.
    sortLabel: "Title",
    // If omitted the default value will be "A-Z"
    sortAscLabel: "A-Z",
    // If omitted the default value will be "Z-A"
    sortDescLabel: "Z-A",
  }),
  columnHelper.accessor("status", {
    header: "Status",
    cell: ({ getValue }) => {
      const status = getValue();
      return (
        <Badge color={status === "published" ? "green" : "grey"} size="xsmall">
          {status === "published" ? "Published" : "Draft"}
        </Badge>
      );
    },
  }),
];

const filterHelper = createDataTableFilterHelper<HttpTypes.AdminProduct>();

const filters = [
  filterHelper.accessor("status", {
    type: "select",
    label: "Status",
    options: [
      {
        label: "Published",
        value: "published",
      },
      {
        label: "Draft",
        value: "draft",
      },
    ],
  }),
];

const limit = 15;

const CustomPage = () => {
  const [pagination, setPagination] = useState<DataTablePaginationState>({
    pageSize: limit,
    pageIndex: 0,
  });
  const [search, setSearch] = useState<string>("");
  const [filtering, setFiltering] = useState<DataTableFilteringState>({});
  const [sorting, setSorting] = useState<DataTableSortingState | null>(null);

  const navigate = useNavigate();

  const offset = useMemo(() => {
    return pagination.pageIndex * limit;
  }, [pagination]);
  const statusFilters = useMemo(() => {
    return (filtering.status || []) as ProductStatus;
  }, [filtering]);

  const { data, isLoading } = useQuery({
    queryFn: () =>
      sdk.admin.product.list({
        limit,
        offset,
        q: search,
        status: statusFilters,
        order: sorting ? `${sorting.desc ? "-" : ""}${sorting.id}` : undefined,
      }),
    queryKey: [
      [
        "products",
        limit,
        offset,
        search,
        statusFilters,
        sorting?.id,
        sorting?.desc,
      ],
    ],
  });


  const table = useDataTable({
    columns,
    data: data?.products || [],
    getRowId: (row) => row.id,
    rowCount: data?.count || 0,
    isLoading,
  
    onRowClick: (event, row) => {
      // Handle row click, for example
      navigate(`/products/${row.id}`);
    },
    search:{
      state: search,
      onSearchChange: setSearch,
      debounce: 100 
    }
  });




  return (
    <Container className="divide-y p-0">
      <SingleColumnLayout>
        <DataTable instance={table}>
          <DataTable.Toolbar className="flex flex-col items-start justify-between gap-2 md:flex-row md:items-center">
            <Heading>Products</Heading>
            <div className="flex gap-2">
              <DataTable.Search placeholder="Search..." />
            </div>
          </DataTable.Toolbar>
          <DataTable.Table />
        </DataTable>
      </SingleColumnLayout>
    </Container>
  );
};

export const config = defineRouteConfig({
  label: "Custom Route",
  icon: ChatBubbleLeftRight,
});

export const handle = {
  breadcrumb: () => "Custom Route",
};

export default CustomPage;
